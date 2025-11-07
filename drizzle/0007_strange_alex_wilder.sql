CREATE TABLE `accountRegisters` (
	`id` int AUTO_INCREMENT NOT NULL,
	`accountId` int NOT NULL,
	`transactionId` int NOT NULL,
	`transactionDate` timestamp NOT NULL,
	`debit` int NOT NULL DEFAULT 0,
	`credit` int NOT NULL DEFAULT 0,
	`balance` int NOT NULL,
	`description` text,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `accountRegisters_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `accountingSettings` (
	`id` int AUTO_INCREMENT NOT NULL,
	`settingKey` varchar(100) NOT NULL,
	`settingValue` text NOT NULL,
	`settingType` varchar(50) NOT NULL,
	`description` text,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `accountingSettings_id` PRIMARY KEY(`id`),
	CONSTRAINT `accountingSettings_settingKey_unique` UNIQUE(`settingKey`)
);
--> statement-breakpoint
CREATE TABLE `accountingTransactions` (
	`id` int AUTO_INCREMENT NOT NULL,
	`transactionDate` timestamp NOT NULL,
	`transactionType` enum('Debit','Credit','Transfer','Journal') NOT NULL,
	`accountId` int NOT NULL,
	`amount` int NOT NULL,
	`description` text,
	`reference` varchar(100),
	`bankAccountId` int,
	`vendorId` int,
	`customerId` int,
	`isReconciled` boolean NOT NULL DEFAULT false,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `accountingTransactions_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `bankAccounts` (
	`id` int AUTO_INCREMENT NOT NULL,
	`accountName` varchar(200) NOT NULL,
	`bankName` varchar(200) NOT NULL,
	`accountNumber` varchar(100) NOT NULL,
	`accountType` enum('Checking','Savings','Credit Card','Money Market') NOT NULL,
	`balance` int NOT NULL DEFAULT 0,
	`currency` varchar(10) NOT NULL DEFAULT 'USD',
	`isActive` boolean NOT NULL DEFAULT true,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `bankAccounts_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `bills` (
	`id` int AUTO_INCREMENT NOT NULL,
	`billNumber` varchar(50) NOT NULL,
	`vendorId` int NOT NULL,
	`billDate` timestamp NOT NULL,
	`dueDate` timestamp NOT NULL,
	`amount` int NOT NULL,
	`paidAmount` int NOT NULL DEFAULT 0,
	`status` enum('Unpaid','Partially Paid','Paid','Overdue') NOT NULL DEFAULT 'Unpaid',
	`description` text,
	`reference` varchar(100),
	`accountId` int,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `bills_id` PRIMARY KEY(`id`),
	CONSTRAINT `bills_billNumber_unique` UNIQUE(`billNumber`)
);
--> statement-breakpoint
CREATE TABLE `budgets` (
	`id` int AUTO_INCREMENT NOT NULL,
	`budgetName` varchar(200) NOT NULL,
	`fiscalYear` int NOT NULL,
	`accountId` int NOT NULL,
	`budgetedAmount` int NOT NULL,
	`actualAmount` int NOT NULL DEFAULT 0,
	`variance` int NOT NULL DEFAULT 0,
	`period` enum('Monthly','Quarterly','Annually') NOT NULL DEFAULT 'Monthly',
	`startDate` timestamp NOT NULL,
	`endDate` timestamp NOT NULL,
	`isActive` boolean NOT NULL DEFAULT true,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `budgets_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `chartOfAccounts` (
	`id` int AUTO_INCREMENT NOT NULL,
	`accountCode` varchar(50) NOT NULL,
	`accountName` varchar(200) NOT NULL,
	`accountType` enum('Asset','Liability','Equity','Revenue','Expense') NOT NULL,
	`accountSubType` varchar(100),
	`parentAccountId` int,
	`description` text,
	`balance` int NOT NULL DEFAULT 0,
	`isActive` boolean NOT NULL DEFAULT true,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `chartOfAccounts_id` PRIMARY KEY(`id`),
	CONSTRAINT `chartOfAccounts_accountCode_unique` UNIQUE(`accountCode`)
);
--> statement-breakpoint
CREATE TABLE `checks` (
	`id` int AUTO_INCREMENT NOT NULL,
	`checkNumber` varchar(50) NOT NULL,
	`bankAccountId` int NOT NULL,
	`payee` varchar(200) NOT NULL,
	`amount` int NOT NULL,
	`checkDate` timestamp NOT NULL,
	`memo` text,
	`status` enum('Pending','Cleared','Void','Cancelled') NOT NULL DEFAULT 'Pending',
	`vendorId` int,
	`billId` int,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `checks_id` PRIMARY KEY(`id`),
	CONSTRAINT `checks_checkNumber_unique` UNIQUE(`checkNumber`)
);
--> statement-breakpoint
CREATE TABLE `journalEntries` (
	`id` int AUTO_INCREMENT NOT NULL,
	`entryNumber` varchar(50) NOT NULL,
	`entryDate` timestamp NOT NULL,
	`description` text,
	`reference` varchar(100),
	`totalDebit` int NOT NULL DEFAULT 0,
	`totalCredit` int NOT NULL DEFAULT 0,
	`isBalanced` boolean NOT NULL DEFAULT false,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `journalEntries_id` PRIMARY KEY(`id`),
	CONSTRAINT `journalEntries_entryNumber_unique` UNIQUE(`entryNumber`)
);
--> statement-breakpoint
CREATE TABLE `journalEntryLines` (
	`id` int AUTO_INCREMENT NOT NULL,
	`journalEntryId` int NOT NULL,
	`accountId` int NOT NULL,
	`debit` int NOT NULL DEFAULT 0,
	`credit` int NOT NULL DEFAULT 0,
	`description` text,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `journalEntryLines_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `reconciliations` (
	`id` int AUTO_INCREMENT NOT NULL,
	`bankAccountId` int NOT NULL,
	`reconciliationDate` timestamp NOT NULL,
	`statementBalance` int NOT NULL,
	`bookBalance` int NOT NULL,
	`difference` int NOT NULL,
	`status` enum('In Progress','Completed','Discrepancy') NOT NULL DEFAULT 'In Progress',
	`notes` text,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `reconciliations_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `transfers` (
	`id` int AUTO_INCREMENT NOT NULL,
	`transferNumber` varchar(50) NOT NULL,
	`transferDate` timestamp NOT NULL,
	`fromAccountId` int NOT NULL,
	`toAccountId` int NOT NULL,
	`amount` int NOT NULL,
	`description` text,
	`reference` varchar(100),
	`status` enum('Pending','Completed','Cancelled') NOT NULL DEFAULT 'Pending',
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `transfers_id` PRIMARY KEY(`id`),
	CONSTRAINT `transfers_transferNumber_unique` UNIQUE(`transferNumber`)
);
--> statement-breakpoint
CREATE TABLE `vendors` (
	`id` int AUTO_INCREMENT NOT NULL,
	`vendorName` varchar(200) NOT NULL,
	`companyName` varchar(200),
	`email` varchar(320),
	`phone` varchar(50),
	`website` varchar(200),
	`address` text,
	`city` varchar(100),
	`state` varchar(100),
	`zipCode` varchar(20),
	`country` varchar(100) DEFAULT 'United States',
	`taxId` varchar(50),
	`paymentTerms` varchar(100),
	`isActive` boolean NOT NULL DEFAULT true,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `vendors_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
ALTER TABLE `accountRegisters` ADD CONSTRAINT `accountRegisters_accountId_chartOfAccounts_id_fk` FOREIGN KEY (`accountId`) REFERENCES `chartOfAccounts`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `accountRegisters` ADD CONSTRAINT `accountRegisters_transactionId_accountingTransactions_id_fk` FOREIGN KEY (`transactionId`) REFERENCES `accountingTransactions`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `accountingTransactions` ADD CONSTRAINT `accountingTransactions_accountId_chartOfAccounts_id_fk` FOREIGN KEY (`accountId`) REFERENCES `chartOfAccounts`(`id`) ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `accountingTransactions` ADD CONSTRAINT `accountingTransactions_bankAccountId_bankAccounts_id_fk` FOREIGN KEY (`bankAccountId`) REFERENCES `bankAccounts`(`id`) ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `accountingTransactions` ADD CONSTRAINT `accountingTransactions_vendorId_vendors_id_fk` FOREIGN KEY (`vendorId`) REFERENCES `vendors`(`id`) ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `accountingTransactions` ADD CONSTRAINT `accountingTransactions_customerId_customers_id_fk` FOREIGN KEY (`customerId`) REFERENCES `customers`(`id`) ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `bills` ADD CONSTRAINT `bills_vendorId_vendors_id_fk` FOREIGN KEY (`vendorId`) REFERENCES `vendors`(`id`) ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `bills` ADD CONSTRAINT `bills_accountId_chartOfAccounts_id_fk` FOREIGN KEY (`accountId`) REFERENCES `chartOfAccounts`(`id`) ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `budgets` ADD CONSTRAINT `budgets_accountId_chartOfAccounts_id_fk` FOREIGN KEY (`accountId`) REFERENCES `chartOfAccounts`(`id`) ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `chartOfAccounts` ADD CONSTRAINT `chartOfAccounts_parentAccountId_chartOfAccounts_id_fk` FOREIGN KEY (`parentAccountId`) REFERENCES `chartOfAccounts`(`id`) ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `checks` ADD CONSTRAINT `checks_bankAccountId_bankAccounts_id_fk` FOREIGN KEY (`bankAccountId`) REFERENCES `bankAccounts`(`id`) ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `checks` ADD CONSTRAINT `checks_vendorId_vendors_id_fk` FOREIGN KEY (`vendorId`) REFERENCES `vendors`(`id`) ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `checks` ADD CONSTRAINT `checks_billId_bills_id_fk` FOREIGN KEY (`billId`) REFERENCES `bills`(`id`) ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `journalEntryLines` ADD CONSTRAINT `journalEntryLines_journalEntryId_journalEntries_id_fk` FOREIGN KEY (`journalEntryId`) REFERENCES `journalEntries`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `journalEntryLines` ADD CONSTRAINT `journalEntryLines_accountId_chartOfAccounts_id_fk` FOREIGN KEY (`accountId`) REFERENCES `chartOfAccounts`(`id`) ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `reconciliations` ADD CONSTRAINT `reconciliations_bankAccountId_bankAccounts_id_fk` FOREIGN KEY (`bankAccountId`) REFERENCES `bankAccounts`(`id`) ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `transfers` ADD CONSTRAINT `transfers_fromAccountId_bankAccounts_id_fk` FOREIGN KEY (`fromAccountId`) REFERENCES `bankAccounts`(`id`) ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `transfers` ADD CONSTRAINT `transfers_toAccountId_bankAccounts_id_fk` FOREIGN KEY (`toAccountId`) REFERENCES `bankAccounts`(`id`) ON DELETE restrict ON UPDATE no action;