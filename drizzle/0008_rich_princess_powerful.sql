CREATE TABLE `auditLogs` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`userName` varchar(255),
	`action` enum('CREATE','UPDATE','DELETE','VIEW','LOGIN','LOGOUT','EXPORT','IMPORT') NOT NULL,
	`module` varchar(100) NOT NULL,
	`entityType` varchar(100),
	`entityId` int,
	`entityName` varchar(255),
	`oldValues` text,
	`newValues` text,
	`ipAddress` varchar(45),
	`userAgent` text,
	`description` text,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `auditLogs_id` PRIMARY KEY(`id`)
);
