-- Migration number: 0002 	 2026-01-06

-- Add components column to webhooks for region filtering
ALTER TABLE webhooks ADD COLUMN components TEXT DEFAULT NULL;

-- Track notified events to prevent duplicate notifications
CREATE TABLE IF NOT EXISTS notified_events (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  event_id TEXT NOT NULL,
  event_type TEXT NOT NULL, -- 'incident' or 'maintenance'
  last_update_id TEXT NOT NULL, -- Track the last update we sent
  notified_at TEXT NOT NULL DEFAULT (datetime('now')),
  UNIQUE(event_id, event_type)
);

CREATE INDEX idx_notified_events_event ON notified_events(event_id, event_type);
