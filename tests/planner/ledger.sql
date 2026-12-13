-- Ephemeral local D1 only. This file is outside the production migrations directory.
CREATE TABLE planner_attempts (
  seq INTEGER PRIMARY KEY AUTOINCREMENT,
  owner TEXT NOT NULL,
  lead TEXT NOT NULL,
  brand TEXT NOT NULL,
  delivery_key TEXT NOT NULL,
  package_id TEXT NOT NULL,
  revision INTEGER NOT NULL,
  digest TEXT NOT NULL,
  previous TEXT,
  state TEXT NOT NULL,
  receipt TEXT CHECK(receipt IS NULL OR json_valid(receipt)),
  recorded TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
) STRICT;
CREATE INDEX attempt_history ON planner_attempts(owner,lead,brand,seq DESC);
