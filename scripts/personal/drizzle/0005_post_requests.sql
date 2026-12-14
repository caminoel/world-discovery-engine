CREATE TABLE `post_requests` (
	`owner` text NOT NULL,
	`topic` text NOT NULL,
	`ticket` text NOT NULL,
	`result` text,
	PRIMARY KEY(`owner`, `topic`)
);
--> statement-breakpoint
CREATE UNIQUE INDEX `post_requests_ticket_unique` ON `post_requests` (`ticket`);