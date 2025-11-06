import { int, mysqlEnum, mysqlTable, text, timestamp, varchar, decimal, date, boolean, bigint } from "drizzle-orm/mysql-core";

// =====================================================
// 1. AUTHENTICATION & USERS
// =====================================================

export const users = mysqlTable("users", {
  id: int("id").autoincrement().primaryKey(),
  openId: varchar("openId", { length: 64 }).notNull().unique(),
  name: text("name"),
  email: varchar("email", { length: 320 }),
  loginMethod: varchar("loginMethod", { length: 64 }),
  role: mysqlEnum("role", ["user", "admin"]).default("user").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  lastSignedIn: timestamp("lastSignedIn").defaultNow().notNull(),
});

export const staff = mysqlTable("staff", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").references(() => users.id, { onDelete: "cascade" }),
  firstName: varchar("firstName", { length: 100 }).notNull(),
  lastName: varchar("lastName", { length: 100 }).notNull(),
  email: varchar("email", { length: 320 }).notNull().unique(),
  phone: varchar("phone", { length: 50 }),
  position: varchar("position", { length: 100 }),
  department: varchar("department", { length: 100 }),
  active: boolean("active").default(true),
  profileImage: text("profileImage"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export const roles = mysqlTable("roles", {
  id: int("id").autoincrement().primaryKey(),
  name: varchar("name", { length: 100 }).notNull().unique(),
  description: text("description"),
  permissions: text("permissions"), // JSON string
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export const staffRoles = mysqlTable("staffRoles", {
  id: int("id").autoincrement().primaryKey(),
  staffId: int("staffId").references(() => staff.id, { onDelete: "cascade" }).notNull(),
  roleId: int("roleId").references(() => roles.id, { onDelete: "cascade" }).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

// =====================================================
// 2. CUSTOMER MANAGEMENT
// =====================================================

export const customers = mysqlTable("customers", {
  id: int("id").autoincrement().primaryKey(),
  company: varchar("company", { length: 255 }).notNull(),
  vatNumber: varchar("vatNumber", { length: 100 }),
  phone: varchar("phone", { length: 50 }),
  website: varchar("website", { length: 255 }),
  address: text("address"),
  city: varchar("city", { length: 100 }),
  state: varchar("state", { length: 100 }),
  zipCode: varchar("zipCode", { length: 20 }),
  country: varchar("country", { length: 100 }),
  active: boolean("active").default(true),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export const customerContacts = mysqlTable("customerContacts", {
  id: int("id").autoincrement().primaryKey(),
  customerId: int("customerId").references(() => customers.id, { onDelete: "cascade" }).notNull(),
  firstName: varchar("firstName", { length: 100 }).notNull(),
  lastName: varchar("lastName", { length: 100 }).notNull(),
  email: varchar("email", { length: 320 }).notNull(),
  phone: varchar("phone", { length: 50 }),
  position: varchar("position", { length: 100 }),
  isPrimary: boolean("isPrimary").default(false),
  active: boolean("active").default(true),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export const customerGroups = mysqlTable("customerGroups", {
  id: int("id").autoincrement().primaryKey(),
  name: varchar("name", { length: 100 }).notNull().unique(),
  description: text("description"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export const customerGroupMembers = mysqlTable("customerGroupMembers", {
  id: int("id").autoincrement().primaryKey(),
  customerId: int("customerId").references(() => customers.id, { onDelete: "cascade" }).notNull(),
  groupId: int("groupId").references(() => customerGroups.id, { onDelete: "cascade" }).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

// =====================================================
// 3. PROJECT MANAGEMENT
// =====================================================

export const projects = mysqlTable("projects", {
  id: int("id").autoincrement().primaryKey(),
  name: varchar("name", { length: 255 }).notNull(),
  description: text("description"),
  customerId: int("customerId").references(() => customers.id, { onDelete: "set null" }),
  status: mysqlEnum("status", ["Not Started", "In Progress", "On Hold", "Cancelled", "Finished"]).default("Not Started"),
  startDate: date("startDate"),
  deadline: date("deadline"),
  billingType: mysqlEnum("billingType", ["Fixed Rate", "Project Hours", "Task Hours"]).default("Fixed Rate"),
  totalRate: int("totalRate"), // Using int instead of decimal
  createdBy: int("createdBy").references(() => staff.id),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export const projectMembers = mysqlTable("projectMembers", {
  id: int("id").autoincrement().primaryKey(),
  projectId: int("projectId").references(() => projects.id, { onDelete: "cascade" }).notNull(),
  staffId: int("staffId").references(() => staff.id, { onDelete: "cascade" }).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export const tasks = mysqlTable("tasks", {
  id: int("id").autoincrement().primaryKey(),
  name: varchar("name", { length: 255 }).notNull(),
  description: text("description"),
  projectId: int("projectId").references(() => projects.id, { onDelete: "set null" }),
  status: mysqlEnum("status", ["Not Started", "In Progress", "Testing", "Awaiting Feedback", "Complete"]).default("Not Started"),
  priority: mysqlEnum("priority", ["Low", "Medium", "High", "Urgent"]).default("Medium"),
  startDate: date("startDate"),
  dueDate: date("dueDate"),
  assignedTo: int("assignedTo").references(() => staff.id),
  createdBy: int("createdBy").references(() => staff.id),
  billable: boolean("billable").default(false),
  hourlyRate: int("hourlyRate"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export const taskAssignees = mysqlTable("taskAssignees", {
  id: int("id").autoincrement().primaryKey(),
  taskId: int("taskId").references(() => tasks.id, { onDelete: "cascade" }).notNull(),
  staffId: int("staffId").references(() => staff.id, { onDelete: "cascade" }).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

// =====================================================
// 4. SALES & FINANCE
// =====================================================

export const taxRates = mysqlTable("taxRates", {
  id: int("id").autoincrement().primaryKey(),
  name: varchar("name", { length: 100 }).notNull(),
  rate: int("rate").notNull(), // Percentage as integer (e.g., 15 for 15%)
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export const items = mysqlTable("items", {
  id: int("id").autoincrement().primaryKey(),
  description: varchar("description", { length: 255 }).notNull(),
  longDescription: text("longDescription"),
  rate: int("rate").notNull(),
  taxRateId: int("taxRateId").references(() => taxRates.id, { onDelete: "set null" }),
  unit: varchar("unit", { length: 50 }),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export const invoices = mysqlTable("invoices", {
  id: int("id").autoincrement().primaryKey(),
  number: varchar("number", { length: 100 }).notNull().unique(),
  customerId: int("customerId").references(() => customers.id, { onDelete: "cascade" }).notNull(),
  projectId: int("projectId").references(() => projects.id, { onDelete: "set null" }),
  status: mysqlEnum("status", ["Draft", "Not Sent", "Sent", "Unpaid", "Partially Paid", "Paid", "Overdue", "Cancelled"]).default("Draft"),
  date: date("date").notNull(),
  dueDate: date("dueDate").notNull(),
  subtotal: int("subtotal").default(0),
  total: int("total").default(0),
  discountPercent: int("discountPercent").default(0),
  discountTotal: int("discountTotal").default(0),
  adjustment: int("adjustment").default(0),
  currency: varchar("currency", { length: 10 }).default("USD"),
  terms: text("terms"),
  clientNote: text("clientNote"),
  adminNote: text("adminNote"),
  createdBy: int("createdBy").references(() => staff.id),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export const invoiceItems = mysqlTable("invoiceItems", {
  id: int("id").autoincrement().primaryKey(),
  invoiceId: int("invoiceId").references(() => invoices.id, { onDelete: "cascade" }).notNull(),
  description: varchar("description", { length: 255 }).notNull(),
  longDescription: text("longDescription"),
  quantity: int("quantity").notNull(),
  rate: int("rate").notNull(),
  taxRateId: int("taxRateId").references(() => taxRates.id, { onDelete: "set null" }),
  amount: int("amount").notNull(),
  orderPosition: int("orderPosition"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export const estimates = mysqlTable("estimates", {
  id: int("id").autoincrement().primaryKey(),
  number: varchar("number", { length: 100 }).notNull().unique(),
  customerId: int("customerId").references(() => customers.id, { onDelete: "cascade" }).notNull(),
  projectId: int("projectId").references(() => projects.id, { onDelete: "set null" }),
  status: mysqlEnum("status", ["Draft", "Not Sent", "Sent", "Expired", "Declined", "Accepted"]).default("Draft"),
  date: date("date").notNull(),
  expiryDate: date("expiryDate"),
  subtotal: int("subtotal").default(0),
  total: int("total").default(0),
  discountPercent: int("discountPercent").default(0),
  discountTotal: int("discountTotal").default(0),
  adjustment: int("adjustment").default(0),
  currency: varchar("currency", { length: 10 }).default("USD"),
  terms: text("terms"),
  clientNote: text("clientNote"),
  adminNote: text("adminNote"),
  createdBy: int("createdBy").references(() => staff.id),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export const estimateItems = mysqlTable("estimateItems", {
  id: int("id").autoincrement().primaryKey(),
  estimateId: int("estimateId").references(() => estimates.id, { onDelete: "cascade" }).notNull(),
  description: varchar("description", { length: 255 }).notNull(),
  longDescription: text("longDescription"),
  quantity: int("quantity").notNull(),
  rate: int("rate").notNull(),
  taxRateId: int("taxRateId").references(() => taxRates.id, { onDelete: "set null" }),
  amount: int("amount").notNull(),
  orderPosition: int("orderPosition"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export const proposals = mysqlTable("proposals", {
  id: int("id").autoincrement().primaryKey(),
  subject: varchar("subject", { length: 255 }).notNull(),
  customerId: int("customerId").references(() => customers.id, { onDelete: "cascade" }).notNull(),
  projectId: int("projectId").references(() => projects.id, { onDelete: "set null" }),
  status: mysqlEnum("status", ["Draft", "Sent", "Open", "Revised", "Declined", "Accepted"]).default("Draft"),
  date: date("date").notNull(),
  openTill: date("openTill"),
  subtotal: int("subtotal").default(0),
  total: int("total").default(0),
  discountPercent: int("discountPercent").default(0),
  discountTotal: int("discountTotal").default(0),
  adjustment: int("adjustment").default(0),
  currency: varchar("currency", { length: 10 }).default("USD"),
  content: text("content"),
  createdBy: int("createdBy").references(() => staff.id),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export const payments = mysqlTable("payments", {
  id: int("id").autoincrement().primaryKey(),
  invoiceId: int("invoiceId").references(() => invoices.id, { onDelete: "cascade" }).notNull(),
  amount: int("amount").notNull(),
  paymentMode: varchar("paymentMode", { length: 100 }),
  paymentDate: date("paymentDate").notNull(),
  transactionId: varchar("transactionId", { length: 255 }),
  note: text("note"),
  createdBy: int("createdBy").references(() => staff.id),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export const creditNotes = mysqlTable("creditNotes", {
  id: int("id").autoincrement().primaryKey(),
  number: varchar("number", { length: 100 }).notNull().unique(),
  customerId: int("customerId").references(() => customers.id, { onDelete: "cascade" }).notNull(),
  invoiceId: int("invoiceId").references(() => invoices.id, { onDelete: "set null" }),
  status: mysqlEnum("status", ["Open", "Closed", "Void"]).default("Open"),
  date: date("date").notNull(),
  subtotal: int("subtotal").default(0),
  total: int("total").default(0),
  currency: varchar("currency", { length: 10 }).default("USD"),
  terms: text("terms"),
  clientNote: text("clientNote"),
  adminNote: text("adminNote"),
  createdBy: int("createdBy").references(() => staff.id),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

// =====================================================
// 5. SUPPORT SYSTEM
// =====================================================

export const ticketDepartments = mysqlTable("ticketDepartments", {
  id: int("id").autoincrement().primaryKey(),
  name: varchar("name", { length: 100 }).notNull().unique(),
  description: text("description"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export const ticketServices = mysqlTable("ticketServices", {
  id: int("id").autoincrement().primaryKey(),
  name: varchar("name", { length: 100 }).notNull().unique(),
  description: text("description"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export const tickets = mysqlTable("tickets", {
  id: int("id").autoincrement().primaryKey(),
  ticketNumber: varchar("ticketNumber", { length: 100 }).notNull().unique(),
  subject: varchar("subject", { length: 255 }).notNull(),
  customerId: int("customerId").references(() => customers.id, { onDelete: "set null" }),
  contactId: int("contactId").references(() => customerContacts.id, { onDelete: "set null" }),
  departmentId: int("departmentId").references(() => ticketDepartments.id),
  serviceId: int("serviceId").references(() => ticketServices.id, { onDelete: "set null" }),
  status: mysqlEnum("status", ["Open", "In Progress", "Answered", "On Hold", "Closed"]).default("Open"),
  priority: mysqlEnum("priority", ["Low", "Medium", "High", "Urgent"]).default("Medium"),
  assignedTo: int("assignedTo").references(() => staff.id, { onDelete: "set null" }),
  createdBy: int("createdBy"),
  lastReplyAt: timestamp("lastReplyAt"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export const ticketReplies = mysqlTable("ticketReplies", {
  id: int("id").autoincrement().primaryKey(),
  ticketId: int("ticketId").references(() => tickets.id, { onDelete: "cascade" }).notNull(),
  message: text("message").notNull(),
  staffId: int("staffId").references(() => staff.id, { onDelete: "set null" }),
  contactId: int("contactId").references(() => customerContacts.id, { onDelete: "set null" }),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

// =====================================================
// 6. HR & TIMESHEETS
// =====================================================

export const departments = mysqlTable("departments", {
  id: int("id").autoincrement().primaryKey(),
  name: varchar("name", { length: 100 }).notNull().unique(),
  description: text("description"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export const timesheets = mysqlTable("timesheets", {
  id: int("id").autoincrement().primaryKey(),
  staffId: int("staffId").references(() => staff.id, { onDelete: "cascade" }).notNull(),
  taskId: int("taskId").references(() => tasks.id, { onDelete: "set null" }),
  projectId: int("projectId").references(() => projects.id, { onDelete: "set null" }),
  startTime: timestamp("startTime").notNull(),
  endTime: timestamp("endTime"),
  hours: int("hours"), // Store as minutes or hundredths of hours
  description: text("description"),
  billable: boolean("billable").default(true),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export const leaveTypes = mysqlTable("leaveTypes", {
  id: int("id").autoincrement().primaryKey(),
  name: varchar("name", { length: 100 }).notNull().unique(),
  daysPerYear: int("daysPerYear").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export const leaveRequests = mysqlTable("leaveRequests", {
  id: int("id").autoincrement().primaryKey(),
  staffId: int("staffId").references(() => staff.id, { onDelete: "cascade" }).notNull(),
  leaveTypeId: int("leaveTypeId").references(() => leaveTypes.id).notNull(),
  startDate: date("startDate").notNull(),
  endDate: date("endDate").notNull(),
  days: int("days").notNull(),
  reason: text("reason"),
  status: mysqlEnum("status", ["Pending", "Approved", "Rejected"]).default("Pending"),
  approvedBy: int("approvedBy").references(() => staff.id, { onDelete: "set null" }),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

// =====================================================
// 7. DOCUMENTS & CONTRACTS
// =====================================================

export const documentFolders = mysqlTable("documentFolders", {
  id: int("id").autoincrement().primaryKey(),
  name: varchar("name", { length: 255 }).notNull(),
  parentFolderId: int("parentFolderId"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export const documents = mysqlTable("documents", {
  id: int("id").autoincrement().primaryKey(),
  name: varchar("name", { length: 255 }).notNull(),
  filePath: text("filePath").notNull(),
  fileSize: bigint("fileSize", { mode: "number" }),
  fileType: varchar("fileType", { length: 100 }),
  folderId: int("folderId").references(() => documentFolders.id, { onDelete: "set null" }),
  customerId: int("customerId").references(() => customers.id, { onDelete: "set null" }),
  projectId: int("projectId").references(() => projects.id, { onDelete: "set null" }),
  uploadedBy: int("uploadedBy").references(() => staff.id),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export const contracts = mysqlTable("contracts", {
  id: int("id").autoincrement().primaryKey(),
  subject: varchar("subject", { length: 255 }).notNull(),
  customerId: int("customerId").references(() => customers.id, { onDelete: "cascade" }).notNull(),
  contractType: varchar("contractType", { length: 100 }),
  startDate: date("startDate").notNull(),
  endDate: date("endDate"),
  contractValue: int("contractValue"),
  description: text("description"),
  content: text("content"),
  signed: boolean("signed").default(false),
  signatureDate: date("signatureDate"),
  createdBy: int("createdBy").references(() => staff.id),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

// =====================================================
// 8. LEADS & SUBSCRIPTIONS
// =====================================================

export const leadSources = mysqlTable("leadSources", {
  id: int("id").autoincrement().primaryKey(),
  name: varchar("name", { length: 100 }).notNull().unique(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export const leadStatuses = mysqlTable("leadStatuses", {
  id: int("id").autoincrement().primaryKey(),
  name: varchar("name", { length: 100 }).notNull().unique(),
  orderPosition: int("orderPosition"),
  color: varchar("color", { length: 20 }),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export const leads = mysqlTable("leads", {
  id: int("id").autoincrement().primaryKey(),
  name: varchar("name", { length: 255 }).notNull(),
  company: varchar("company", { length: 255 }),
  email: varchar("email", { length: 320 }),
  phone: varchar("phone", { length: 50 }),
  website: varchar("website", { length: 255 }),
  address: text("address"),
  city: varchar("city", { length: 100 }),
  state: varchar("state", { length: 100 }),
  country: varchar("country", { length: 100 }),
  sourceId: int("sourceId").references(() => leadSources.id),
  statusId: int("statusId").references(() => leadStatuses.id),
  value: int("value"),
  assignedTo: int("assignedTo").references(() => staff.id),
  isCustomer: boolean("isCustomer").default(false),
  customerId: int("customerId").references(() => customers.id, { onDelete: "set null" }),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export const subscriptionPlans = mysqlTable("subscriptionPlans", {
  id: int("id").autoincrement().primaryKey(),
  name: varchar("name", { length: 255 }).notNull(),
  description: text("description"),
  price: int("price").notNull(),
  billingCycle: mysqlEnum("billingCycle", ["Monthly", "Quarterly", "Yearly"]).default("Monthly"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export const subscriptions = mysqlTable("subscriptions", {
  id: int("id").autoincrement().primaryKey(),
  customerId: int("customerId").references(() => customers.id, { onDelete: "cascade" }).notNull(),
  planId: int("planId").references(() => subscriptionPlans.id).notNull(),
  status: mysqlEnum("status", ["Active", "Cancelled", "Expired"]).default("Active"),
  startDate: date("startDate").notNull(),
  nextBillingDate: date("nextBillingDate"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

// =====================================================
// 9. KNOWLEDGE BASE
// =====================================================

export const kbCategories = mysqlTable("kbCategories", {
  id: int("id").autoincrement().primaryKey(),
  name: varchar("name", { length: 255 }).notNull().unique(),
  description: text("description"),
  parentCategoryId: int("parentCategoryId"),
  orderPosition: int("orderPosition"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export const kbArticles = mysqlTable("kbArticles", {
  id: int("id").autoincrement().primaryKey(),
  title: varchar("title", { length: 255 }).notNull(),
  slug: varchar("slug", { length: 255 }).notNull().unique(),
  content: text("content").notNull(),
  categoryId: int("categoryId").references(() => kbCategories.id, { onDelete: "set null" }),
  isPublic: boolean("isPublic").default(true),
  views: int("views").default(0),
  createdBy: int("createdBy").references(() => staff.id),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

// =====================================================
// 10. SYSTEM CONFIGURATION
// =====================================================

export const settings = mysqlTable("settings", {
  id: int("id").autoincrement().primaryKey(),
  key: varchar("key", { length: 100 }).notNull().unique(),
  value: text("value"),
  category: varchar("category", { length: 100 }),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export const emailTemplates = mysqlTable("emailTemplates", {
  id: int("id").autoincrement().primaryKey(),
  name: varchar("name", { length: 255 }).notNull().unique(),
  subject: varchar("subject", { length: 255 }).notNull(),
  content: text("content").notNull(),
  type: varchar("type", { length: 100 }),
  active: boolean("active").default(true),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export const customFields = mysqlTable("customFields", {
  id: int("id").autoincrement().primaryKey(),
  fieldName: varchar("fieldName", { length: 100 }).notNull(),
  fieldType: mysqlEnum("fieldType", ["text", "number", "date", "dropdown", "checkbox"]).notNull(),
  entityType: varchar("entityType", { length: 100 }).notNull(),
  options: text("options"), // JSON string
  required: boolean("required").default(false),
  orderPosition: int("orderPosition"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export const tags = mysqlTable("tags", {
  id: int("id").autoincrement().primaryKey(),
  name: varchar("name", { length: 100 }).notNull().unique(),
  color: varchar("color", { length: 20 }),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export const taggables = mysqlTable("taggables", {
  id: int("id").autoincrement().primaryKey(),
  tagId: int("tagId").references(() => tags.id, { onDelete: "cascade" }).notNull(),
  taggableType: varchar("taggableType", { length: 100 }).notNull(),
  taggableId: int("taggableId").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export const notifications = mysqlTable("notifications", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  staffId: int("staffId").references(() => staff.id, { onDelete: "cascade" }),
  title: varchar("title", { length: 255 }).notNull(),
  message: text("message").notNull(),
  type: mysqlEnum("type", ["info", "success", "warning", "error"]).default("info").notNull(),
  module: varchar("module", { length: 50 }),
  relatedId: int("relatedId"),
  link: varchar("link", { length: 500 }),
  isRead: int("isRead").default(0).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export const activityLog = mysqlTable("activityLog", {
  id: int("id").autoincrement().primaryKey(),
  staffId: int("staffId").references(() => staff.id, { onDelete: "set null" }),
  action: varchar("action", { length: 100 }).notNull(),
  entityType: varchar("entityType", { length: 100 }).notNull(),
  entityId: int("entityId").notNull(),
  description: text("description"),
  ipAddress: varchar("ipAddress", { length: 50 }),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export const dashboardPresets = mysqlTable("dashboardPresets", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").references(() => users.id, { onDelete: "cascade" }).notNull(),
  name: varchar("name", { length: 100 }).notNull(),
  visibleWidgets: text("visibleWidgets").notNull(), // JSON array of widget IDs
  widgetOrder: text("widgetOrder").notNull(), // JSON array defining order
  isDefault: boolean("isDefault").default(false).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export const userPreferences = mysqlTable("userPreferences", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").references(() => users.id, { onDelete: "cascade" }).notNull().unique(),
  tourCompleted: boolean("tourCompleted").default(false).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export const expenses = mysqlTable("expenses", {
  id: int("id").autoincrement().primaryKey(),
  expenseDate: timestamp("expenseDate").notNull(),
  category: varchar("category", { length: 100 }).notNull(),
  amount: decimal("amount", { precision: 10, scale: 2 }).notNull(),
  note: text("note"),
  paymentMode: varchar("paymentMode", { length: 50 }).notNull(),
  staffId: int("staffId").references(() => staff.id, { onDelete: "set null" }),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

// Type exports
export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;
export type Staff = typeof staff.$inferSelect;
export type InsertStaff = typeof staff.$inferInsert;
export type Customer = typeof customers.$inferSelect;
export type InsertCustomer = typeof customers.$inferInsert;
export type Project = typeof projects.$inferSelect;
export type InsertProject = typeof projects.$inferInsert;
export type Task = typeof tasks.$inferSelect;
export type InsertTask = typeof tasks.$inferInsert;
export type Invoice = typeof invoices.$inferSelect;
export type InsertInvoice = typeof invoices.$inferInsert;
export type Ticket = typeof tickets.$inferSelect;
export type InsertTicket = typeof tickets.$inferInsert;
