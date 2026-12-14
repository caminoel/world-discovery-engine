CREATE TABLE `issues` (
	`day` text PRIMARY KEY NOT NULL,
	`payload` text NOT NULL
);
--> statement-breakpoint
CREATE TABLE `favorites` (
	`owner` text NOT NULL,
	`topic` text NOT NULL,
	PRIMARY KEY(`owner`, `topic`)
);
--> statement-breakpoint
CREATE TABLE `books` (
	`owner` text NOT NULL,
	`topic` text NOT NULL,
	`version` text NOT NULL,
	`history` text NOT NULL,
	PRIMARY KEY(`owner`, `topic`)
);
--> statement-breakpoint
CREATE TABLE `preferences` (
	`owner` text PRIMARY KEY NOT NULL,
	`lenses` text NOT NULL
);
--> statement-breakpoint
CREATE TABLE `delivery` (
	`setting` text PRIMARY KEY NOT NULL,
	`mode` text NOT NULL
);
