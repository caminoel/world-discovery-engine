-- Freeze inputs and results together. Personal feedback stays in notebook_events.
CREATE TABLE experience_runs (
  seq INTEGER PRIMARY KEY AUTOINCREMENT,
  owner TEXT NOT NULL,
  created TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  snapshot TEXT NOT NULL CHECK (json_valid(snapshot))
) STRICT;
CREATE INDEX experience_by_owner ON experience_runs(owner, seq DESC);
