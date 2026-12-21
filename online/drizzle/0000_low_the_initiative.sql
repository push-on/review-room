CREATE TABLE `clips` (
	`id` text PRIMARY KEY NOT NULL,
	`name` text NOT NULL,
	`size` integer NOT NULL,
	`created` integer NOT NULL,
	`revision` integer DEFAULT 0 NOT NULL,
	`edits` text DEFAULT '{"notes":[],"cuts":[],"status":"In review"}' NOT NULL
);
