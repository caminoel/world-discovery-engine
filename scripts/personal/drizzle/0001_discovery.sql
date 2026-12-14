CREATE TABLE `curiosity_runs` (
	`seq` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`owner` text NOT NULL,
	`created` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) NOT NULL,
	`snapshot` text NOT NULL,
	CONSTRAINT "curiosity_snapshot" CHECK(json_valid(snapshot))
);
--> statement-breakpoint
CREATE INDEX `curiosity_by_owner` ON `curiosity_runs` (`owner`,`seq`);--> statement-breakpoint
CREATE TABLE `experience_runs` (
	`seq` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`owner` text NOT NULL,
	`created` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) NOT NULL,
	`snapshot` text NOT NULL,
	CONSTRAINT "experience_snapshot" CHECK(json_valid(snapshot))
);
--> statement-breakpoint
CREATE INDEX `experience_by_owner` ON `experience_runs` (`owner`,`seq`);--> statement-breakpoint
CREATE TABLE `notebook_events` (
	`seq` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`owner` text NOT NULL,
	`lead` text NOT NULL,
	`action` text NOT NULL,
	`active` integer NOT NULL,
	`saved` integer NOT NULL,
	`actions` text NOT NULL,
	`occurred` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) NOT NULL,
	CONSTRAINT "event_state" CHECK(active IN (0,1) AND saved IN (0,1) AND json_valid(actions) AND json_type(actions)='array')
);
--> statement-breakpoint
CREATE INDEX `notebook_by_owner` ON `notebook_events` (`owner`,`lead`,`seq`);--> statement-breakpoint
CREATE TABLE `research_revisions` (
	`seq` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`owner` text NOT NULL,
	`lead` text NOT NULL,
	`created` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) NOT NULL,
	`action` text NOT NULL,
	`reason` text NOT NULL,
	`policy` integer NOT NULL,
	`draft` text NOT NULL,
	`review` text,
	CONSTRAINT "research_state" CHECK(action IN ('draft','review','reopen','flag') AND json_valid(draft) AND (review IS NULL OR json_valid(review)))
);
--> statement-breakpoint
CREATE INDEX `research_by_owner` ON `research_revisions` (`owner`,`lead`,`seq`);--> statement-breakpoint
CREATE TABLE `editorial_revisions` (
	`seq` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`owner` text NOT NULL,
	`lead` text NOT NULL,
	`brand` text NOT NULL,
	`story` text NOT NULL,
	`revision` integer NOT NULL,
	`research` integer NOT NULL,
	`assignment` integer NOT NULL,
	`created` text NOT NULL,
	`draft` text NOT NULL,
	`decision` text,
	`previous` text,
	`package_id` text,
	`snapshot` text,
	`digest` text,
	CONSTRAINT "valid_draft" CHECK(json_valid(draft)),
	CONSTRAINT "package_state" CHECK((decision IS NULL AND package_id IS NULL AND snapshot IS NULL AND digest IS NULL)
 OR (decision IS NOT NULL AND json_valid(decision) AND package_id IS NOT NULL AND snapshot IS NOT NULL AND json_valid(snapshot) AND digest IS NOT NULL))
);
--> statement-breakpoint
CREATE INDEX `editorial_by_owner` ON `editorial_revisions` (`owner`,`lead`,`brand`,`seq`);