import type { CloudflareIncident, CloudflareMaintenance, WebhookPayload, Webhook } from '../types';

export class NotificationService {
	async sendSlackNotification(webhook: Webhook, payload: WebhookPayload): Promise<boolean> {
		const color = payload.severity === 'critical' ? 'danger' : payload.severity === 'major' ? 'warning' : 'good';

		const slackPayload = {
			attachments: [
				{
					color,
					title: payload.title,
					title_link: payload.url,
					text: payload.description,
					fields: [
						{
							title: 'Status',
							value: payload.status,
							short: true,
						},
						{
							title: 'Severity',
							value: payload.severity,
							short: true,
						},
						{
							title: 'Affected Components',
							value: payload.affected_components.join(', ') || 'None',
							short: false,
						},
					],
					footer: 'Cloudflare Status Monitor',
					ts: Math.floor(new Date(payload.timestamp).getTime() / 1000),
				},
			],
		};

		try {
			const response = await fetch(webhook.webhook_url, {
				method: 'POST',
				headers: {
					'Content-Type': 'application/json',
				},
				body: JSON.stringify(slackPayload),
			});

			return response.ok;
		} catch (error) {
			console.error('Slack notification failed:', error);
			return false;
		}
	}

	async sendTeamsNotification(webhook: Webhook, payload: WebhookPayload): Promise<boolean> {
		// Microsoft Teams Workflow (Power Automate) requires Adaptive Card format
		const themeColor = payload.severity === 'critical' ? 'attention' : payload.severity === 'major' ? 'warning' : 'good';
		
		const adaptiveCard = {
			type: 'AdaptiveCard',
			$schema: 'http://adaptivecards.io/schemas/adaptive-card.json',
			version: '1.4',
			body: [
				{
					type: 'TextBlock',
					text: '🔔 Cloudflare Status Alert',
					weight: 'bolder',
					size: 'large',
					wrap: true,
				},
				{
					type: 'TextBlock',
					text: payload.title,
					weight: 'bolder',
					size: 'medium',
					wrap: true,
					color: themeColor,
				},
				{
					type: 'TextBlock',
					text: payload.description,
					wrap: true,
				},
				{
					type: 'FactSet',
					facts: [
						{
							title: 'Status',
							value: payload.status,
						},
						{
							title: 'Severity',
							value: payload.severity || 'N/A',
						},
						{
							title: 'Affected',
							value: payload.affected_components.join(', ') || 'None',
						},
						{
							title: 'Time',
							value: new Date(payload.timestamp).toLocaleString(),
						},
					],
				},
			],
			actions: [
				{
					type: 'Action.OpenUrl',
					title: 'View Status Page',
					url: payload.url,
				},
			],
		};

		// Teams Workflow expects the card wrapped in an "attachments" array
		const teamsPayload = {
			type: 'message',
			attachments: [
				{
					contentType: 'application/vnd.microsoft.card.adaptive',
					contentUrl: null,
					content: adaptiveCard,
				},
			],
		};

		try {
			const response = await fetch(webhook.webhook_url, {
				method: 'POST',
				headers: {
					'Content-Type': 'application/json',
				},
				body: JSON.stringify(teamsPayload),
			});

			return response.ok;
		} catch (error) {
			console.error('Teams notification failed:', error);
			return false;
		}
	}

	async sendZapierNotification(webhook: Webhook, payload: WebhookPayload): Promise<boolean> {
		try {
			const response = await fetch(webhook.webhook_url, {
				method: 'POST',
				headers: {
					'Content-Type': 'application/json',
				},
				body: JSON.stringify(payload),
			});

			return response.ok;
		} catch (error) {
			console.error('Zapier notification failed:', error);
			return false;
		}
	}

	createIncidentPayload(incident: CloudflareIncident): WebhookPayload {
		return {
			event_type: 'incident',
			severity: this.mapImpactToSeverity(incident.impact),
			title: incident.name,
			description: incident.incident_updates[0]?.body || 'No description available',
			status: incident.status,
			url: incident.shortlink || 'https://www.cloudflarestatus.com',
			timestamp: incident.created_at,
			affected_components: incident.components.map((c) => c.name),
		};
	}

	createMaintenancePayload(maintenance: CloudflareMaintenance): WebhookPayload {
		return {
			event_type: 'maintenance',
			severity: 'none',
			title: maintenance.name,
			description: maintenance.incident_updates[0]?.body || 'No description available',
			status: maintenance.status,
			url: maintenance.shortlink || 'https://www.cloudflarestatus.com',
			timestamp: maintenance.scheduled_for,
			affected_components: [],
		};
	}

	private mapImpactToSeverity(impact: string): 'critical' | 'major' | 'minor' | 'none' {
		switch (impact.toLowerCase()) {
			case 'critical':
				return 'critical';
			case 'major':
				return 'major';
			case 'minor':
				return 'minor';
			default:
				return 'none';
		}
	}
}
