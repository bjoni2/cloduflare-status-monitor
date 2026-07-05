import { Hono } from 'hono';
import type { CloudflareBindings } from '../types';
import { DatabaseService } from '../services/database';
import { EmailService } from '../services/email';
import { CloudflareStatusAPI } from '../services/cloudflare-api';
import { validateEmail, validateNotificationPreferences } from '../utils/validators';
import { generateToken, verifyToken } from '../utils/jwt';

const subscriptions = new Hono<{ Bindings: CloudflareBindings }>();

subscriptions.post('/', async (c) => {
    const db = new DatabaseService(c.env.DB);
    const emailService = new EmailService(
        c.env.BREVO_API_KEY,
        c.env.BREVO_FROM_EMAIL,
        c.env.BREVO_FROM_NAME
    );
    const api = new CloudflareStatusAPI();

    try {
        const body = await c.req.json();
        const { email, notification_preferences } = body;

        if (!validateEmail(email)) {
            return c.json({ error: 'Invalid email address' }, 400);
        }

        if (!validateNotificationPreferences(notification_preferences)) {
            return c.json({ error: 'Invalid notification preferences' }, 400);
        }

        // Check if already subscribed
        const existing = await db.getSubscriptionByEmail(email);
        if (existing && existing.active) {
            // Update preferences if already subscribed
            await db.updateSubscriptionPreferences(email, notification_preferences);
            return c.json({ 
                message: 'Subscription preferences updated successfully!',
                status: 'updated'
            });
        }

        if (existing && !existing.active) {
            // Reactivate subscription
            await db.reactivateSubscription(email, notification_preferences);
        } else {
            // Create new subscription (no verification needed)
            await db.createSubscriptionDirect(email, notification_preferences);
        }

        // Send welcome email with current status
        try {
            const status = await api.getStatus();
            await emailService.sendWelcomeEmail(
                email,
                status.status.description,
                status.status.indicator
            );
        } catch (emailError) {
            console.error('Failed to send welcome email:', emailError);
        }

        return c.json({
            message: 'You are now subscribed! Check your inbox for a welcome email with current Cloudflare status.',
            status: 'subscribed'
        });
    } catch (error) {
        console.error('Subscribe error:', error);
        return c.json({ error: 'Failed to create subscription. Please try again.' }, 500);
    }
});

subscriptions.post('/cancel', async (c) => {
    const db = new DatabaseService(c.env.DB);

    try {
        const body = await c.req.json();
        const { email } = body;

        if (!validateEmail(email)) {
            return c.json({ error: 'Invalid email address' }, 400);
        }

        const existing = await db.getSubscriptionByEmail(email);
        if (!existing) {
            return c.json({ error: 'Email not found in subscriptions' }, 404);
        }

        await db.unsubscribe(email);

        return c.json({ message: 'Successfully unsubscribed from all notifications' });
    } catch (error) {
        console.error('Unsubscribe error:', error);
        return c.json({ error: 'Failed to unsubscribe' }, 500);
    }
});

subscriptions.get('/verify/:token', async (c) => {
    const db = new DatabaseService(c.env.DB);
    const emailService = new EmailService(
        c.env.BREVO_API_KEY,
        c.env.BREVO_FROM_EMAIL,
        c.env.BREVO_FROM_NAME
    );
    const api = new CloudflareStatusAPI();

    try {
        const token = c.req.param('token');

        const decoded = await verifyToken(token, c.env.JWT_SECRET);
        if (!decoded) {
            return c.redirect('/verified?success=false');
        }

        const subscription = await db.getSubscriptionByToken(token);
        if (!subscription) {
            return c.redirect('/verified?success=false');
        }

        await db.verifySubscription(decoded.email);

        // Send welcome email with current status
        try {
            const status = await api.getStatus();
            await emailService.sendWelcomeEmail(
                decoded.email,
                status.status.description,
                status.status.indicator
            );
        } catch (emailError) {
            console.error('Failed to send welcome email:', emailError);
            // Don't fail verification if welcome email fails
        }

        // Redirect to verified page
        return c.redirect('/verified?success=true');
    } catch (error) {
        console.error('Verify error:', error);
        return c.redirect('/verified?success=false');
    }
});

export default subscriptions;
