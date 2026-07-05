import { D1Database } from "@cloudflare/workers-types";

export type CloudflareBindings = {
	DB: D1Database;
	JWT_SECRET: string;
	BREVO_API_KEY?: string;
	BREVO_FROM_EMAIL?: string;
	BREVO_FROM_NAME?: string;
	SLACK_WEBHOOK_SECRET?: string;
	TEAMS_WEBHOOK_SECRET?: string;
	FRONTEND_URL?: string;
};

export type NotificationPreferences = {
	incidents: 'all' | 'critical' | 'major' | 'none';
	maintenance: boolean;
	upcoming_maintenance: boolean;
	components: string[];
};

export type WebhookServiceType = 'slack' | 'teams' | 'zapier';

export type NotificationType = 'incident' | 'maintenance' | 'status_change';

export interface Subscription {
	id: number;
	email: string;
	notification_preferences: string;
	verification_token: string | null;
	verified: number;
	active: number;
	created_at: string;
	updated_at: string;
}

export interface Webhook {
	id: number;
	webhook_url: string;
	service_type: WebhookServiceType;
	notification_types: string;
	active: number;
	created_at: string;
	last_triggered_at: string | null;
	failure_count: number;
	components: string | null; // JSON array of component IDs/names to watch
}

export interface CloudflareStatus {
	page: {
		id: string;
		name: string;
		url: string;
		updated_at: string;
	};
	status: {
		indicator: string;
		description: string;
	};
}

export interface CloudflareIncident {
	id: string;
	name: string;
	status: string;
	created_at: string;
	updated_at: string;
	monitoring_at: string | null;
	resolved_at: string | null;
	impact: string;
	shortlink: string;
	incident_updates: Array<{
		id: string;
		status: string;
		body: string;
		created_at: string;
		updated_at: string;
	}>;
	components: Array<{
		id: string;
		name: string;
		status: string;
	}>;
}

export interface CloudflareMaintenance {
	id: string;
	name: string;
	status: string;
	created_at: string;
	updated_at: string;
	scheduled_for: string;
	scheduled_until: string;
	shortlink: string;
	incident_updates: Array<{
		id: string;
		status: string;
		body: string;
		created_at: string;
	}>;
	components?: Array<{
		id: string;
		name: string;
		status: string;
	}>;
}

export interface CloudflareComponent {
	id: string;
	name: string;
	status: string;
	created_at: string;
	updated_at: string;
	position: number;
	description: string | null;
	group_id: string | null;
}

export interface WebhookPayload {
	event_type: NotificationType;
	severity: 'critical' | 'major' | 'minor' | 'none';
	title: string;
	description: string;
	status: string;
	url: string;
	timestamp: string;
	affected_components: string[];
}

// Track which incidents/maintenance have been notified
export interface NotifiedEvent {
	id: number;
	event_id: string;
	event_type: 'incident' | 'maintenance';
	last_update_id: string; // Track the last update we notified about
	notified_at: string;
}
