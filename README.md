# Cloudflare Status Monitor

A comprehensive status monitoring system for Cloudflare services built with Hono.js on Cloudflare Workers.

## Features

- 📧 Email subscriptions with customizable notification preferences
- 🔔 Webhook integrations (Slack, Microsoft Teams, Zapier)
- ⏰ Automated monitoring with 5-minute cron triggers
- 📊 Real-time status tracking of Cloudflare services
- 🗄️ D1 database for persistent storage
- 🔐 Email verification with JWT tokens

## Setup

### 1. Install Dependencies

```bash
npm install
```

### 2. Configure Environment Variables

Create a `.dev.vars` file in the root directory:

```
JWT_SECRET=your-secret-key-change-this-in-production
EMAIL_API_KEY=your-email-api-key-optional
FRONTEND_URL=http://localhost:8787
```

For production, add these secrets using:

```bash
wrangler secret put JWT_SECRET
wrangler secret put EMAIL_API_KEY
```

### 3. Run Database Migrations

```bash
# Run migrations locally
npm run db:migrate:local

# Run migrations in production
npm run db:migrate
```

### 4. Development

```bash
npm run dev
```

### 5. Deploy

```bash
npm run deploy
```

## API Endpoints

### Subscriptions

- `POST /api/subscribe` - Subscribe to notifications
- `POST /api/unsubscribe` - Unsubscribe from notifications
- `DELETE /api/unsubscribe` - Unsubscribe from notifications
- `GET /api/verify/:token` - Verify email address

### Status

- `GET /api/status` - Current Cloudflare status
- `GET /api/incidents` - All incidents
- `GET /api/incidents/unresolved` - Active incidents only
- `GET /api/maintenance/active` - Active maintenance windows
- `GET /api/maintenance/upcoming` - Upcoming maintenance windows
- `GET /api/maintenance/all` - All maintenance windows
- `GET /api/components` - Component status

### Webhooks

- `POST /api/webhooks/register` - Register a webhook
- `POST /api/webhooks/test` - Test webhook delivery
- `DELETE /api/webhooks/delete/:id` - Remove webhook
- `POST /api/webhooks/zapier` - Zapier catch webhook endpoint

## Example Usage

### Subscribe to Notifications

```bash
curl -X POST http://localhost:8787/api/subscribe \
  -H "Content-Type: application/json" \
  -d '{
    "email": "user@example.com",
    "notification_preferences": {
      "incidents": "all",
      "maintenance": true,
      "upcoming_maintenance": true,
      "components": []
    }
  }'
```

### Register Slack Webhook

```bash
curl -X POST http://localhost:8787/api/webhooks/register \
  -H "Content-Type: application/json" \
  -d '{
    "webhook_url": "https://hooks.slack.com/services/YOUR/WEBHOOK/URL",
    "service_type": "slack",
    "notification_types": ["incident", "maintenance"]
  }'
```

### Get Current Status

```bash
curl http://localhost:8787/api/status
```

## Database Schema

- **subscriptions** - Email subscriptions with preferences
- **webhooks** - Webhook configurations for Slack/Teams/Zapier
- **notification_history** - Log of sent notifications
- **status_cache** - Cached status for change detection

## Monitoring

The system automatically checks Cloudflare's status every 5 minutes via cron triggers. When changes are detected:

1. New incidents or maintenance windows trigger notifications
2. Webhooks are called for registered services
3. Email notifications are sent to verified subscribers (when email service is configured)
4. All notifications are logged in the database

## Configuration

Edit `wrangler.jsonc` to configure:

- D1 database binding
- Cron schedule
- Environment variables

## Type Generation

Generate TypeScript types based on your Worker configuration:

```bash
npm run cf-typegen
```

## Email Notifications Setup with Mailjet

The system uses Mailjet for sending verification and notification emails.

### Setup Mailjet

1. Sign up at [Mailjet](https://www.mailjet.com)
2. Go to Account Settings → API Keys
3. Copy your API Key and Secret Key
4. Add to `.dev.vars`:
   ```
   MAILJET_API_KEY=your-mailjet-api-key
   MAILJET_API_SECRET=your-mailjet-api-secret
   MAILJET_FROM_EMAIL=noreply@yourdomain.com
   MAILJET_FROM_NAME=Cloudflare Status Monitor
   ```
5. For production, set these as secrets:
   ```bash
   wrangler secret put MAILJET_API_KEY
   wrangler secret put MAILJET_API_SECRET
   wrangler secret put MAILJET_FROM_EMAIL
   wrangler secret put MAILJET_FROM_NAME
   ```

### Testing Without Email

If Mailjet credentials are not configured:
- A verification URL is displayed on the screen (for development)
- Users can click the link to verify their subscription
- Perfect for local testing!

## Features

- ✅ **Beautiful Web Interface** - Subscribe/unsubscribe with a modern UI
- ✅ **Email Verification** - Secure JWT-based email verification
- ✅ **Flexible Notifications** - Choose incident levels and maintenance alerts
- ✅ **Webhook Support** - Integrate with Slack, Teams, and Zapier
- ✅ **Automated Monitoring** - Cron job checks status every 5 minutes
- ✅ **Smart Change Detection** - Only notifies on actual changes
- ✅ **Duplicate Prevention** - Handles re-subscriptions gracefully

## License

MIT
