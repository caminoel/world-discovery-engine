-- An action and its resulting snapshot are one atomic append.
CREATE TABLE notebook_events (
  seq INTEGER PRIMARY KEY AUTOINCREMENT,
  owner TEXT NOT NULL,
  lead TEXT NOT NULL,
  action TEXT NOT NULL,
  active INTEGER NOT NULL CHECK (active IN (0,1)),
  saved INTEGER NOT NULL CHECK (saved IN (0,1)),
  actions TEXT NOT NULL CHECK (json_valid(actions) AND json_type(actions) = 'array'),
  occurred TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
) STRICT;
CREATE INDEX notebook_by_owner ON notebook_events(owner, lead, seq DESC);
