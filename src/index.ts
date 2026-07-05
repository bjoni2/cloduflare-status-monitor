import { Hono } from 'hono';
import { cors } from 'hono/cors';
import type { CloudflareBindings } from './types';
import subscriptions from './routes/subscriptions';
import status from './routes/status';
import webhooks from './routes/webhooks';
import { handleScheduled } from './handlers/scheduled';
import { homePage, verifiedPage } from './views/pages';
import { EmailService } from './services/email';
import { DatabaseService } from './services/database';
import { CloudflareStatusAPI } from './services/cloudflare-api';

const app = new Hono<{ Bindings: CloudflareBindings }>();

// Middleware
app.use('/*', cors());

// Serve frontend pages
app.get('/', (c) => c.html(homePage));
app.get('/verified', (c) => c.html(verifiedPage));

// Health check
app.get('/health', (c) => {
    return c.json({
        status: 'operational',
        timestamp: new Date().toISOString()
    });
});

// Manual trigger for testing (since cron doesn't run in dev mode)
app.get('/api/trigger-check', async (c) => {
    try {
        await handleScheduled(c.env);
        return c.json({ 
            message: 'Status check triggered successfully',
            timestamp: new Date().toISOString()
        });
    } catch (error) {
        console.error('Manual trigger error:', error);
        return c.json({ error: 'Failed to trigger status check' }, 500);
    }
});

// Test email endpoint - sends a test email with real Cloudflare status to all verified subscribers
app.post('/api/test-email', async (c) => {
    try {
        const db = new DatabaseService(c.env.DB);
        const emailService = new EmailService(
            c.env.BREVO_API_KEY,
            c.env.BREVO_FROM_EMAIL,
            c.env.BREVO_FROM_NAME
        );
        const api = new CloudflareStatusAPI();

        // Get real Cloudflare status
        const [{ incidents }, { scheduled_maintenances }, statusData] = await Promise.all([
            api.getUnresolvedIncidents(),
            api.getActiveMaintenance(),
            api.getStatus()
        ]);

        let emailTitle: string;
        let emailDescription: string;
        let severity: string;

        if (incidents.length > 0) {
            // Send real incident data
            const incident = incidents[0];
            emailTitle = incident.name;
            emailDescription = incident.incident_updates[0]?.body || `Impact: ${incident.impact}. Status: ${incident.status}`;
            severity = incident.impact;
        } else if (scheduled_maintenances.length > 0) {
            // Send real maintenance data
            const maint = scheduled_maintenances[0];
            emailTitle = maint.name;
            emailDescription = maint.incident_updates[0]?.body || `Scheduled: ${maint.scheduled_for} to ${maint.scheduled_until}`;
            severity = 'maintenance';
        } else {
            // All systems operational
            emailTitle = 'Cloudflare Status: All Systems Operational';
            emailDescription = `Current status: ${statusData.status.description}. All Cloudflare services are operating normally. This is a test notification to confirm your email subscription is working correctly.`;
            severity = 'none';
        }

        const subscribers = await db.getActiveVerifiedSubscriptions();
        let successCount = 0;

        for (const subscriber of subscribers) {
            const success = await emailService.sendIncidentNotification(
                subscriber.email,
                emailTitle,
                emailDescription,
                severity,
                'https://www.cloudflarestatus.com'
            );
            if (success) successCount++;
        }

        return c.json({
            message: `Test emails sent to ${successCount}/${subscribers.length} subscribers`,
            status: incidents.length > 0 ? 'incident' : scheduled_maintenances.length > 0 ? 'maintenance' : 'operational',
            timestamp: new Date().toISOString()
        });
    } catch (error) {
        console.error('Test email error:', error);
        return c.json({ error: 'Failed to send test emails' }, 500);
    }
});

// Mount API routes
app.route('/api/subscribe', subscriptions);
app.route('/api', status);
app.route('/api/webhooks', webhooks);

// Scheduled handler for cron triggers
export default {
    fetch: app.fetch,
    scheduled: async (event: ScheduledEvent, env: CloudflareBindings, ctx: ExecutionContext) => {
        ctx.waitUntil(handleScheduled(env));
    },
};
