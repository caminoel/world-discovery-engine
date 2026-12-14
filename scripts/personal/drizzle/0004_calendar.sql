CREATE TABLE `editorial_outlines` (
	`owner` text NOT NULL,
	`month` text NOT NULL,
	`brand` text NOT NULL,
	`channel` text NOT NULL,
	`version` text NOT NULL,
	`picks` text NOT NULL,
	PRIMARY KEY(`owner`, `month`, `brand`, `channel`)
);
--> statement-breakpoint
CREATE TABLE `source_visits` (
	`owner` text NOT NULL,
	`topic` text NOT NULL,
	`checked` text NOT NULL,
	`fingerprint` text NOT NULL,
	PRIMARY KEY(`owner`, `topic`)
);
