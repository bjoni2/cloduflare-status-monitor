import { Hono } from 'hono';
import type { CloudflareBindings, WebhookServiceType, NotificationType, Webhook } from '../types';
import { DatabaseService } from '../services/database';
import { NotificationService } from '../services/notifications';
import { CloudflareStatusAPI } from '../services/cloudflare-api';
import { validateWebhookUrl } from '../utils/validators';

const webhooks = new Hono<{ Bindings: CloudflareBindings }>();

// Helper function to get real Cloudflare status for test notifications
async function getRealStatusPayload(notificationService: NotificationService) {
	const api = new CloudflareStatusAPI();
	
	// Try to get unresolved incidents first
	const { incidents } = await api.getUnresolvedIncidents();
	if (incidents.length > 0) {
		// Return real incident data
		return notificationService.createIncidentPayload(incidents[0]);
	}
	
	// Try active maintenance
	const { scheduled_maintenances } = await api.getActiveMaintenance();
	if (scheduled_maintenances.length > 0) {
		return notificationService.createMaintenancePayload(scheduled_maintenances[0]);
	}
	
	// No active issues - get current status
	const status = await api.getStatus();
	return {
		event_type: 'status_change' as const,
		severity: 'none' as const,
		title: 'Cloudflare Status: All Systems Operational',
		description: `Current status: ${status.status.description}. All Cloudflare services are operating normally. This is a test notification to confirm your webhook is working correctly.`,
		status: status.status.indicator,
		url: 'https://www.cloudflarestatus.com',
		timestamp: new Date().toISOString(),
		affected_components: [],
	};
}

webhooks.post('/register', async (c) => {
	const db = new DatabaseService(c.env.DB);

	try {
		const body = await c.req.json();
		const { webhook_url, service_type, notification_types, components = [] } = body;

		if (!validateWebhookUrl(webhook_url)) {
			return c.json({ error: 'Invalid webhook URL. Must be HTTPS.' }, 400);
		}

		const validServiceTypes: WebhookServiceType[] = ['slack', 'teams', 'zapier'];
		if (!validServiceTypes.includes(service_type)) {
			return c.json({ error: 'Invalid service type. Must be slack, teams, or zapier.' }, 400);
		}

		const validNotificationTypes: NotificationType[] = ['incident', 'maintenance', 'status_change'];
		if (!Array.isArray(notification_types) || !notification_types.every((t) => validNotificationTypes.includes(t))) {
			return c.json({ error: 'Invalid notification types' }, 400);
		}

		// Check if webhook already exists
		const existing = await db.getWebhookByUrl(webhook_url);
		if (existing) {
			return c.json({ 
				error: 'This webhook URL is already registered. To update, please unsubscribe first and register again.',
				webhook_id: existing.id 
			}, 400);
		}

		const id = await db.createWebhook(webhook_url, service_type, notification_types, components);

		return c.json({
			message: 'Webhook registered successfully',
			webhook_id: id,
			unsubscribe_info: 'To unsubscribe, send a POST request to /api/webhooks/unsubscribe with your webhook_url'
		});
	} catch (error) {
		console.error('Register webhook error:', error);
		return c.json({ error: 'Failed to register webhook' }, 500);
	}
});

// Unsubscribe webhook by URL
webhooks.post('/unsubscribe', async (c) => {
	const db = new DatabaseService(c.env.DB);

	try {
		const body = await c.req.json();
		const { webhook_url } = body;

		if (!webhook_url) {
			return c.json({ error: 'webhook_url is required' }, 400);
		}

		const deleted = await db.deleteWebhookByUrl(webhook_url);

		if (deleted) {
			return c.json({ message: 'Webhook unsubscribed successfully' });
		} else {
			return c.json({ error: 'Webhook not found or already unsubscribed' }, 404);
		}
	} catch (error) {
		console.error('Unsubscribe webhook error:', error);
		return c.json({ error: 'Failed to unsubscribe webhook' }, 500);
	}
});

webhooks.post('/test', async (c) => {
	const db = new DatabaseService(c.env.DB);
	const notificationService = new NotificationService();

	try {
		const body = await c.req.json();
		const { webhook_id } = body;

		const webhook = await db.getWebhookById(webhook_id);
		if (!webhook) {
			return c.json({ error: 'Webhook not found' }, 404);
		}

		// Get real Cloudflare status for the test notification
		const testPayload = await getRealStatusPayload(notificationService);

		let success = false;
		switch (webhook.service_type) {
			case 'slack':
				success = await notificationService.sendSlackNotification(webhook, testPayload);
				break;
			case 'teams':
				success = await notificationService.sendTeamsNotification(webhook, testPayload);
				break;
			case 'zapier':
				success = await notificationService.sendZapierNotification(webhook, testPayload);
				break;
		}

		if (success) {
			await db.updateWebhookLastTriggered(webhook_id);
			return c.json({ message: 'Test notification sent successfully' });
		} else {
			return c.json({ error: 'Failed to send test notification' }, 500);
		}
	} catch (error) {
		console.error('Test webhook error:', error);
		return c.json({ error: 'Failed to test webhook' }, 500);
	}
});

// Test webhook URL directly (without registering)
webhooks.post('/test-url', async (c) => {
	const notificationService = new NotificationService();

	try {
		const body = await c.req.json();
		const { webhook_url, service_type } = body;

		if (!validateWebhookUrl(webhook_url)) {
			return c.json({ error: 'Invalid webhook URL. Must be HTTPS.' }, 400);
		}

		const validServiceTypes: WebhookServiceType[] = ['slack', 'teams', 'zapier'];
		if (!validServiceTypes.includes(service_type)) {
			return c.json({ error: 'Invalid service type.' }, 400);
		}

		// Get real Cloudflare status for the test notification
		const testPayload = await getRealStatusPayload(notificationService);

		// Create a temporary webhook object for testing
		const tempWebhook: Webhook = {
			id: 0,
			webhook_url,
			service_type,
			notification_types: '["incident"]',
			active: 1,
			created_at: new Date().toISOString(),
			last_triggered_at: null,
			failure_count: 0,
			components: null,
		};

		let success = false;
		switch (service_type) {
			case 'slack':
				success = await notificationService.sendSlackNotification(tempWebhook, testPayload);
				break;
			case 'teams':
				success = await notificationService.sendTeamsNotification(tempWebhook, testPayload);
				break;
			case 'zapier':
				success = await notificationService.sendZapierNotification(tempWebhook, testPayload);
				break;
		}

		if (success) {
			return c.json({ message: 'Test notification sent successfully! Check your channel.' });
		} else {
			return c.json({ error: 'Failed to send notification. Please check your webhook URL.' }, 500);
		}
	} catch (error) {
		console.error('Test webhook URL error:', error);
		return c.json({ error: 'Failed to test webhook' }, 500);
	}
});

webhooks.delete('/delete/:id', async (c) => {
	const db = new DatabaseService(c.env.DB);

	try {
		const id = parseInt(c.req.param('id'));

		await db.deleteWebhook(id);

		return c.json({ message: 'Webhook deleted successfully' });
	} catch (error) {
		console.error('Delete webhook error:', error);
		return c.json({ error: 'Failed to delete webhook' }, 500);
	}
});

// Zapier catch webhook endpoint
webhooks.post('/zapier', async (c) => {
	try {
		const body = await c.req.json();

		// Log the received data (in production, you might want to validate and process this)
		console.log('Received Zapier webhook:', body);

		return c.json({ message: 'Webhook received successfully' });
	} catch (error) {
		console.error('Zapier webhook error:', error);
		return c.json({ error: 'Failed to process webhook' }, 500);
	}
});

export default webhooks;
