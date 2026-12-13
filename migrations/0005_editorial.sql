CREATE TABLE editorial_revisions (
 seq INTEGER PRIMARY KEY AUTOINCREMENT,
 owner TEXT NOT NULL,
 lead TEXT NOT NULL,
 brand TEXT NOT NULL,
 story TEXT NOT NULL,
 revision INTEGER NOT NULL,
 research INTEGER NOT NULL,
 assignment INTEGER NOT NULL,
 created TEXT NOT NULL,
 draft TEXT NOT NULL CHECK(json_valid(draft)),
 decision TEXT,
 previous TEXT,
 package_id TEXT,
 snapshot TEXT,
 digest TEXT,
 CHECK ((decision IS NULL AND package_id IS NULL AND snapshot IS NULL AND digest IS NULL)
 OR (decision IS NOT NULL AND json_valid(decision) AND package_id IS NOT NULL AND snapshot IS NOT NULL AND json_valid(snapshot) AND digest IS NOT NULL))
) STRICT;
CREATE INDEX editorial_by_owner ON editorial_revisions(owner,lead,brand,seq DESC);
