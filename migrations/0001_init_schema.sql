-- Migration number: 0001 	 2025-12-04T13:54:40.943Z

-- Subscriptions table
CREATE TABLE IF NOT EXISTS subscriptions (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  email TEXT NOT NULL UNIQUE,
  notification_preferences TEXT NOT NULL, -- JSON: {incidents: 'all|critical|none', maintenance: boolean, components: []}
  verification_token TEXT,
  verified INTEGER DEFAULT 0,
  active INTEGER DEFAULT 1,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX idx_subscriptions_email ON subscriptions(email);
CREATE INDEX idx_subscriptions_active ON subscriptions(active);
CREATE INDEX idx_subscriptions_verified ON subscriptions(verified);

-- Webhooks table
CREATE TABLE IF NOT EXISTS webhooks (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  webhook_url TEXT NOT NULL,
  service_type TEXT NOT NULL, -- slack, teams, zapier
  notification_types TEXT NOT NULL, -- JSON: ['incident', 'maintenance', 'status_change']
  active INTEGER DEFAULT 1,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  last_triggered_at TEXT,
  failure_count INTEGER DEFAULT 0
);

CREATE INDEX idx_webhooks_active ON webhooks(active);
CREATE INDEX idx_webhooks_service_type ON webhooks(service_type);

-- Notification history table
CREATE TABLE IF NOT EXISTS notification_history (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  incident_id TEXT NOT NULL,
  incident_name TEXT,
  notified_at TEXT NOT NULL DEFAULT (datetime('now')),
  notification_type TEXT NOT NULL, -- email, slack, teams, zapier
  recipients_count INTEGER DEFAULT 0,
  success INTEGER DEFAULT 1
);

CREATE INDEX idx_notification_history_incident ON notification_history(incident_id);
CREATE INDEX idx_notification_history_notified_at ON notification_history(notified_at);

-- Status cache table
CREATE TABLE IF NOT EXISTS status_cache (
  id INTEGER PRIMARY KEY CHECK (id = 1), -- Single row table
  last_status TEXT NOT NULL, -- JSON: full status data
  last_checked TEXT NOT NULL DEFAULT (datetime('now')),
  last_incident_id TEXT,
  incidents_hash TEXT, -- Hash of current incidents for change detection
  maintenance_hash TEXT -- Hash of current maintenance for change detection
);

-- Insert initial cache row
INSERT OR IGNORE INTO status_cache (id, last_status) VALUES (1, '{}');
