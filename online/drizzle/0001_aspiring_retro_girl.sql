CREATE TABLE `boards` (
	`id` text PRIMARY KEY NOT NULL,
	`rev` integer NOT NULL,
	`summary` text NOT NULL,
	`data` text NOT NULL,
	`trashed` integer DEFAULT 0 NOT NULL
);
--> statement-breakpoint
CREATE TABLE `preferences` (
	`id` text PRIMARY KEY NOT NULL,
	`value` text NOT NULL,
	`rev` integer NOT NULL
);
--> statement-breakpoint
CREATE TABLE `removed` (
	`id` text PRIMARY KEY NOT NULL,
	`expires` integer NOT NULL,
	`data` text NOT NULL
);
