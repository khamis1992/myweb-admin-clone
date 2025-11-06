CREATE TABLE `dashboardPresets` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`name` varchar(100) NOT NULL,
	`visibleWidgets` text NOT NULL,
	`widgetOrder` text NOT NULL,
	`isDefault` boolean NOT NULL DEFAULT false,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `dashboardPresets_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
DROP TABLE `dashboardPreferences`;--> statement-breakpoint
ALTER TABLE `dashboardPresets` ADD CONSTRAINT `dashboardPresets_userId_users_id_fk` FOREIGN KEY (`userId`) REFERENCES `users`(`id`) ON DELETE cascade ON UPDATE no action;