CREATE TABLE research_revisions (
 seq INTEGER PRIMARY KEY AUTOINCREMENT,
 owner TEXT NOT NULL,
 lead TEXT NOT NULL,
 created TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
 action TEXT NOT NULL CHECK(action IN ('draft','review','reopen','flag')),
 reason TEXT NOT NULL,
 policy INTEGER NOT NULL,
 draft TEXT NOT NULL CHECK(json_valid(draft)),
 review TEXT CHECK(review IS NULL OR json_valid(review))
) STRICT;
CREATE INDEX research_by_owner ON research_revisions(owner,lead,seq DESC);

-- A credibility flag revokes prior review even if the flag is later undone.
CREATE TRIGGER reopen_on_flag AFTER INSERT ON notebook_events
WHEN NEW.action='Not Credible' AND NEW.active=1
BEGIN
 INSERT INTO research_revisions(owner,lead,action,reason,policy,draft)
 SELECT owner,lead,'flag','',policy,draft FROM research_revisions
 WHERE owner=NEW.owner AND lead=NEW.lead ORDER BY seq DESC LIMIT 1;
END;
