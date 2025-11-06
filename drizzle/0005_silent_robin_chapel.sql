ALTER TABLE `notifications` MODIFY COLUMN `staffId` int;--> statement-breakpoint
ALTER TABLE `notifications` MODIFY COLUMN `type` enum('info','success','warning','error') NOT NULL DEFAULT 'info';--> statement-breakpoint
ALTER TABLE `notifications` ADD `userId` int NOT NULL;--> statement-breakpoint
ALTER TABLE `notifications` ADD `module` varchar(50);--> statement-breakpoint
ALTER TABLE `notifications` ADD `relatedId` int;--> statement-breakpoint
ALTER TABLE `notifications` ADD `isRead` int DEFAULT 0 NOT NULL;--> statement-breakpoint
ALTER TABLE `notifications` DROP COLUMN `read`;