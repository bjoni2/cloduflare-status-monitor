import type { CloudflareBindings, CloudflareIncident, CloudflareMaintenance, Subscription, NotificationPreferences, Webhook } from '../types';
import { DatabaseService } from '../services/database';
import { CloudflareStatusAPI } from '../services/cloudflare-api';
import { NotificationService } from '../services/notifications';
import { EmailService } from '../services/email';

export async function handleScheduled(env: CloudflareBindings): Promise<void> {
	console.log('Running scheduled status check...');

	const db = new DatabaseService(env.DB);
	const api = new CloudflareStatusAPI();
	const notificationService = new NotificationService();
	const emailService = new EmailService(
		env.BREVO_API_KEY,
		env.BREVO_FROM_EMAIL,
		env.BREVO_FROM_NAME
	);

	try {
		// Fetch current status
		const [incidents, maintenance] = await Promise.all([
			api.getUnresolvedIncidents(),
			api.getActiveMaintenance(),
		]);

		// Get active webhooks and subscribers
		const [activeWebhooks, subscribers] = await Promise.all([
			db.getActiveWebhooks(),
			db.getActiveVerifiedSubscriptions()
		]);

		console.log(`Found ${activeWebhooks.length} webhooks and ${subscribers.length} subscribers`);
		console.log(`Found ${incidents.incidents.length} active incidents and ${maintenance.scheduled_maintenances.length} active maintenance`);

		// Process incidents - only notify for NEW updates
		for (const incident of incidents.incidents) {
			const latestUpdateId = incident.incident_updates[0]?.id || incident.id;
			
			// Check if we've already notified about this specific update
			const alreadyNotified = await db.hasBeenNotified(incident.id, 'incident', latestUpdateId);
			
			if (alreadyNotified) {
				console.log(`Skipping incident ${incident.id} - already notified for update ${latestUpdateId}`);
				continue;
			}

			console.log(`Processing NEW incident update: ${incident.name} (update: ${latestUpdateId})`);
			await processIncident(incident, activeWebhooks, subscribers, db, notificationService, emailService);
			
			// Mark as notified
			await db.markAsNotified(incident.id, 'incident', latestUpdateId);
		}

		// Process maintenance - only notify for NEW updates
		for (const maint of maintenance.scheduled_maintenances) {
			const latestUpdateId = maint.incident_updates[0]?.id || maint.id;
			
			// Check if we've already notified about this specific update
			const alreadyNotified = await db.hasBeenNotified(maint.id, 'maintenance', latestUpdateId);
			
			if (alreadyNotified) {
				console.log(`Skipping maintenance ${maint.id} - already notified for update ${latestUpdateId}`);
				continue;
			}

			console.log(`Processing NEW maintenance update: ${maint.name} (update: ${latestUpdateId})`);
			await processMaintenance(maint, activeWebhooks, subscribers, db, notificationService, emailService);
			
			// Mark as notified
			await db.markAsNotified(maint.id, 'maintenance', latestUpdateId);
		}

		// Cleanup old notified events (older than 30 days)
		await db.cleanupOldNotifiedEvents(30);
		
		console.log('Status check completed');
	} catch (error) {
		console.error('Scheduled handler error:', error);
	}
}

function shouldNotifySubscriber(subscriber: Subscription, incidentImpact: string, isIncident: boolean): boolean {
	try {
		const prefs: NotificationPreferences = JSON.parse(subscriber.notification_preferences);
		
		if (!isIncident) {
			return prefs.maintenance === true;
		}

		switch (prefs.incidents) {
			case 'all':
				return true;
			case 'critical':
				return incidentImpact === 'critical';
			case 'major':
				return incidentImpact === 'critical' || incidentImpact === 'major';
			case 'none':
				return false;
			default:
				return true;
		}
	} catch {
		return true; // Default to notify if preferences can't be parsed
	}
}

function shouldNotifyWebhook(webhook: Webhook, affectedComponents: string[]): boolean {
	// If no components filter is set, notify for all
	if (!webhook.components) return true;
	
	try {
		const watchedComponents: string[] = JSON.parse(webhook.components);
		
		// If empty array, notify for all
		if (watchedComponents.length === 0) return true;
		
		// Check if any affected component matches watched components
		return affectedComponents.some(comp => 
			watchedComponents.some(watched => 
				comp.toLowerCase().includes(watched.toLowerCase()) ||
				watched.toLowerCase().includes(comp.toLowerCase())
			)
		);
	} catch {
		return true; // Default to notify if parsing fails
	}
}

function shouldNotifySubscriberForComponents(subscriber: Subscription, affectedComponents: string[]): boolean {
	try {
		const prefs: NotificationPreferences = JSON.parse(subscriber.notification_preferences);
		
		// If no components filter is set, notify for all
		if (!prefs.components || prefs.components.length === 0) return true;
		
		// Check if any affected component matches watched components
		return affectedComponents.some(comp => 
			prefs.components.some(watched => 
				comp.toLowerCase().includes(watched.toLowerCase()) ||
				watched.toLowerCase().includes(comp.toLowerCase())
			)
		);
	} catch {
		return true;
	}
}

async function processIncident(
	incident: CloudflareIncident,
	webhooks: Webhook[],
	subscribers: Subscription[],
	db: DatabaseService,
	notificationService: NotificationService,
	emailService: EmailService
): Promise<void> {
	const payload = notificationService.createIncidentPayload(incident);
	const affectedComponentNames = incident.components.map(c => c.name);

	let webhookSuccessCount = 0;
	let emailSuccessCount = 0;

	// Send webhook notifications
	for (const webhook of webhooks) {
		const notificationTypes = JSON.parse(webhook.notification_types);
		if (!notificationTypes.includes('incident')) continue;
		
		// Check component filter
		if (!shouldNotifyWebhook(webhook, affectedComponentNames)) {
			console.log(`Skipping webhook ${webhook.id} - component filter doesn't match`);
			continue;
		}

		let success = false;
		try {
			switch (webhook.service_type) {
				case 'slack':
					success = await notificationService.sendSlackNotification(webhook, payload);
					break;
				case 'teams':
					success = await notificationService.sendTeamsNotification(webhook, payload);
					break;
				case 'zapier':
					success = await notificationService.sendZapierNotification(webhook, payload);
					break;
			}

			if (success) {
				webhookSuccessCount++;
				await db.updateWebhookLastTriggered(webhook.id);
				await db.resetWebhookFailureCount(webhook.id);
			} else {
				await db.incrementWebhookFailureCount(webhook.id);
			}
		} catch (error) {
			console.error(`Failed to send to webhook ${webhook.id}:`, error);
			await db.incrementWebhookFailureCount(webhook.id);
		}
	}

	// Send email notifications to subscribers
	for (const subscriber of subscribers) {
		if (!shouldNotifySubscriber(subscriber, incident.impact, true)) {
			continue;
		}
		
		// Check component filter
		if (!shouldNotifySubscriberForComponents(subscriber, affectedComponentNames)) {
			console.log(`Skipping subscriber ${subscriber.email} - component filter doesn't match`);
			continue;
		}

		try {
			const success = await emailService.sendIncidentNotification(
				subscriber.email,
				incident.name,
				incident.incident_updates[0]?.body || 'No details available',
				incident.impact,
				incident.shortlink || 'https://www.cloudflarestatus.com'
			);
			if (success) {
				emailSuccessCount++;
				console.log(`Email sent to ${subscriber.email}`);
			}
		} catch (error) {
			console.error(`Failed to send email to ${subscriber.email}:`, error);
		}
	}

	// Log notification
	const totalSuccess = webhookSuccessCount + emailSuccessCount;
	await db.logNotification(incident.id, incident.name, 'incident', totalSuccess, totalSuccess > 0);
	console.log(`Incident ${incident.name}: ${webhookSuccessCount} webhooks, ${emailSuccessCount} emails sent`);
}

async function processMaintenance(
	maintenance: CloudflareMaintenance,
	webhooks: Webhook[],
	subscribers: Subscription[],
	db: DatabaseService,
	notificationService: NotificationService,
	emailService: EmailService
): Promise<void> {
	const payload = notificationService.createMaintenancePayload(maintenance);
	const affectedComponentNames = maintenance.components?.map(c => c.name) || [];

	let webhookSuccessCount = 0;
	let emailSuccessCount = 0;

	// Send webhook notifications
	for (const webhook of webhooks) {
		const notificationTypes = JSON.parse(webhook.notification_types);
		if (!notificationTypes.includes('maintenance')) continue;
		
		// Check component filter (if maintenance has components)
		if (affectedComponentNames.length > 0 && !shouldNotifyWebhook(webhook, affectedComponentNames)) {
			console.log(`Skipping webhook ${webhook.id} - component filter doesn't match`);
			continue;
		}

		let success = false;
		try {
			switch (webhook.service_type) {
				case 'slack':
					success = await notificationService.sendSlackNotification(webhook, payload);
					break;
				case 'teams':
					success = await notificationService.sendTeamsNotification(webhook, payload);
					break;
				case 'zapier':
					success = await notificationService.sendZapierNotification(webhook, payload);
					break;
			}

			if (success) {
				webhookSuccessCount++;
				await db.updateWebhookLastTriggered(webhook.id);
				await db.resetWebhookFailureCount(webhook.id);
			} else {
				await db.incrementWebhookFailureCount(webhook.id);
			}
		} catch (error) {
			console.error(`Failed to send to webhook ${webhook.id}:`, error);
			await db.incrementWebhookFailureCount(webhook.id);
		}
	}

	// Send email notifications to subscribers
	for (const subscriber of subscribers) {
		if (!shouldNotifySubscriber(subscriber, 'none', false)) {
			continue;
		}
		
		// Check component filter (if maintenance has components)
		if (affectedComponentNames.length > 0 && !shouldNotifySubscriberForComponents(subscriber, affectedComponentNames)) {
			console.log(`Skipping subscriber ${subscriber.email} - component filter doesn't match`);
			continue;
		}

		try {
			const success = await emailService.sendIncidentNotification(
				subscriber.email,
				`Scheduled Maintenance: ${maintenance.name}`,
				maintenance.incident_updates[0]?.body || 'No details available',
				'maintenance',
				maintenance.shortlink || 'https://www.cloudflarestatus.com'
			);
			if (success) {
				emailSuccessCount++;
				console.log(`Maintenance email sent to ${subscriber.email}`);
			}
		} catch (error) {
			console.error(`Failed to send maintenance email to ${subscriber.email}:`, error);
		}
	}

	// Log notification
	const totalSuccess = webhookSuccessCount + emailSuccessCount;
	await db.logNotification(maintenance.id, maintenance.name, 'maintenance', totalSuccess, totalSuccess > 0);
	console.log(`Maintenance ${maintenance.name}: ${webhookSuccessCount} webhooks, ${emailSuccessCount} emails sent`);
}
