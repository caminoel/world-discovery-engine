CREATE TABLE `reading_study` (
	`owner` text NOT NULL,
	`topic` text NOT NULL,
	`version` text NOT NULL,
	`question` text NOT NULL,
	`notes` text NOT NULL,
	PRIMARY KEY(`owner`, `topic`)
);
--> statement-breakpoint
CREATE TABLE `reading_signals` (
	`owner` text NOT NULL,
	`topic` text NOT NULL,
	`kind` text NOT NULL,
	`theme` text NOT NULL,
	PRIMARY KEY(`owner`, `topic`)
);
--> statement-breakpoint
CREATE TABLE `reading_mode` (
	`owner` text PRIMARY KEY NOT NULL,
	`mode` text NOT NULL
);
--> statement-breakpoint
CREATE TABLE `reading_queue` (
	`owner` text NOT NULL,
	`topic` text NOT NULL,
	`result` text,
	PRIMARY KEY(`owner`, `topic`)
);
