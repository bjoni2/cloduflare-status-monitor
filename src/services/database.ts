import type { D1Database } from '@cloudflare/workers-types';
import type { Subscription, Webhook, NotificationPreferences } from '../types';

export class DatabaseService {
    constructor(private db: D1Database) {}

    // Subscriptions
    async createSubscription(email: string, preferences: NotificationPreferences, verificationToken: string): Promise<void> {
        await this.db
            .prepare(
                'INSERT INTO subscriptions (email, notification_preferences, verification_token, verified, active) VALUES (?, ?, ?, 0, 1)'
            )
            .bind(email, JSON.stringify(preferences), verificationToken)
            .run();
    }

    async createSubscriptionVerified(email: string, preferences: NotificationPreferences): Promise<void> {
        await this.db
            .prepare(
                'INSERT INTO subscriptions (email, notification_preferences, verified, active) VALUES (?, ?, 1, 1)'
            )
            .bind(email, JSON.stringify(preferences))
            .run();
    }

    async createSubscriptionDirect(email: string, preferences: NotificationPreferences): Promise<void> {
        await this.db
            .prepare(
                'INSERT INTO subscriptions (email, notification_preferences, verified, active) VALUES (?, ?, 1, 1)'
            )
            .bind(email, JSON.stringify(preferences))
            .run();
    }

    async updateSubscriptionPreferences(email: string, preferences: NotificationPreferences): Promise<void> {
        await this.db
            .prepare('UPDATE subscriptions SET notification_preferences = ?, updated_at = datetime("now") WHERE email = ?')
            .bind(JSON.stringify(preferences), email)
            .run();
    }

    async getSubscriptionByEmail(email: string): Promise<Subscription | null> {
        const result = await this.db
            .prepare('SELECT * FROM subscriptions WHERE email = ?')
            .bind(email)
            .first<Subscription>();
        return result;
    }

    async unsubscribe(email: string): Promise<void> {
        await this.db
            .prepare('UPDATE subscriptions SET active = 0, updated_at = datetime("now") WHERE email = ?')
            .bind(email)
            .run();
    }

    async reactivateSubscription(email: string, preferences: NotificationPreferences): Promise<void> {
        await this.db
            .prepare('UPDATE subscriptions SET active = 1, verified = 1, notification_preferences = ?, updated_at = datetime("now") WHERE email = ?')
            .bind(JSON.stringify(preferences), email)
            .run();
    }

    async getActiveVerifiedSubscriptions(): Promise<Subscription[]> {
        const result = await this.db
            .prepare('SELECT * FROM subscriptions WHERE active = 1 AND verified = 1')
            .all<Subscription>();
        return result.results || [];
    }

    // Webhooks
    async createWebhook(webhookUrl: string, serviceType: string, notificationTypes: string[], components: string[] = []): Promise<number> {
        const result = await this.db
            .prepare(
                'INSERT INTO webhooks (webhook_url, service_type, notification_types, components) VALUES (?, ?, ?, ?) RETURNING id'
            )
            .bind(webhookUrl, serviceType, JSON.stringify(notificationTypes), JSON.stringify(components))
            .first<{ id: number }>();
        return result?.id || 0;
    }

    async getWebhookById(id: number): Promise<Webhook | null> {
        const result = await this.db
            .prepare('SELECT * FROM webhooks WHERE id = ?')
            .bind(id)
            .first<Webhook>();
        return result;
    }

    async getActiveWebhooks(): Promise<Webhook[]> {
        const result = await this.db
            .prepare('SELECT * FROM webhooks WHERE active = 1')
            .all<Webhook>();
        return result.results || [];
    }

    async getWebhookByUrl(webhookUrl: string): Promise<Webhook | null> {
        const result = await this.db
            .prepare('SELECT * FROM webhooks WHERE webhook_url = ? AND active = 1')
            .bind(webhookUrl)
            .first<Webhook>();
        return result;
    }

    async deleteWebhookByUrl(webhookUrl: string): Promise<boolean> {
        const result = await this.db
            .prepare('UPDATE webhooks SET active = 0 WHERE webhook_url = ?')
            .bind(webhookUrl)
            .run();
        return (result.meta?.changes || 0) > 0;
    }

    async deleteWebhook(id: number): Promise<void> {
        await this.db
            .prepare('UPDATE webhooks SET active = 0 WHERE id = ?')
            .bind(id)
            .run();
    }

    async updateWebhookLastTriggered(id: number): Promise<void> {
        await this.db
            .prepare('UPDATE webhooks SET last_triggered_at = datetime("now") WHERE id = ?')
            .bind(id)
            .run();
    }

    async incrementWebhookFailureCount(id: number): Promise<void> {
        await this.db
            .prepare('UPDATE webhooks SET failure_count = failure_count + 1 WHERE id = ?')
            .bind(id)
            .run();
    }

    async resetWebhookFailureCount(id: number): Promise<void> {
        await this.db
            .prepare('UPDATE webhooks SET failure_count = 0 WHERE id = ?')
            .bind(id)
            .run();
    }

    // Notified Events tracking - prevent duplicate notifications
    async hasBeenNotified(eventId: string, eventType: 'incident' | 'maintenance', updateId: string): Promise<boolean> {
        const result = await this.db
            .prepare('SELECT last_update_id FROM notified_events WHERE event_id = ? AND event_type = ?')
            .bind(eventId, eventType)
            .first<{ last_update_id: string }>();
        
        // If no record exists, it hasn't been notified
        if (!result) return false;
        
        // If the update ID matches, we've already sent this exact update
        return result.last_update_id === updateId;
    }

    async markAsNotified(eventId: string, eventType: 'incident' | 'maintenance', updateId: string): Promise<void> {
        await this.db
            .prepare(`
                INSERT INTO notified_events (event_id, event_type, last_update_id, notified_at)
                VALUES (?, ?, ?, datetime('now'))
                ON CONFLICT(event_id, event_type) DO UPDATE SET
                    last_update_id = excluded.last_update_id,
                    notified_at = datetime('now')
            `)
            .bind(eventId, eventType, updateId)
            .run();
    }

    async cleanupOldNotifiedEvents(daysOld: number = 30): Promise<void> {
        await this.db
            .prepare(`DELETE FROM notified_events WHERE notified_at < datetime('now', '-' || ? || ' days')`)
            .bind(daysOld)
            .run();
    }

    // Notification History
    async logNotification(
        incidentId: string,
        incidentName: string,
        notificationType: string,
        recipientsCount: number,
        success: boolean
    ): Promise<void> {
        await this.db
            .prepare(
                'INSERT INTO notification_history (incident_id, incident_name, notification_type, recipients_count, success) VALUES (?, ?, ?, ?, ?)'
            )
            .bind(incidentId, incidentName, notificationType, recipientsCount, success ? 1 : 0)
            .run();
    }

    // Status Cache
    async getStatusCache(): Promise<{
        last_status: string;
        last_checked: string;
        last_incident_id: string | null;
        incidents_hash: string | null;
        maintenance_hash: string | null;
    } | null> {
        const result = await this.db
            .prepare('SELECT * FROM status_cache WHERE id = 1')
            .first<{
                last_status: string;
                last_checked: string;
                last_incident_id: string | null;
                incidents_hash: string | null;
                maintenance_hash: string | null;
            }>();
        return result;
    }

    async updateStatusCache(
        status: string,
        lastIncidentId: string | null,
        incidentsHash: string,
        maintenanceHash: string
    ): Promise<void> {
        await this.db
            .prepare(
                'UPDATE status_cache SET last_status = ?, last_checked = datetime("now"), last_incident_id = ?, incidents_hash = ?, maintenance_hash = ? WHERE id = 1'
            )
            .bind(status, lastIncidentId, incidentsHash, maintenanceHash)
            .run();
    }
}
