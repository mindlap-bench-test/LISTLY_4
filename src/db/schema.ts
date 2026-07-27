export const SCHEMA_SQL = `
CREATE TABLE IF NOT EXISTS page_visits (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  url TEXT NOT NULL,
  domain TEXT NOT NULL DEFAULT '',
  title TEXT,
  summary TEXT,
  keywords TEXT NOT NULL DEFAULT '[]',
  topics TEXT NOT NULL DEFAULT '[]',
  entities TEXT NOT NULL DEFAULT '[]',
  reading_duration_seconds INTEGER,
  visit_count INTEGER NOT NULL DEFAULT 1,
  notes TEXT,
  highlights TEXT NOT NULL DEFAULT '[]',
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);

CREATE INDEX IF NOT EXISTS idx_page_visits_domain ON page_visits(domain);
CREATE INDEX IF NOT EXISTS idx_page_visits_created_at ON page_visits(created_at);
`;
