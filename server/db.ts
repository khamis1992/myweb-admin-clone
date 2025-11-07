import { eq, and, desc, asc, like, or, sql } from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";
import { 
  InsertUser, users, staff, customers, customerContacts, projects, tasks, taskAssignees, taskFollowers,
  invoices, invoiceItems, estimates, estimateItems, proposals, payments,
  tickets, ticketReplies, timesheets, documents, contracts, leads,
  subscriptions, subscriptionPlans, kbArticles, roles, staffRoles, taxRates, items, ticketDepartments,
  ticketServices, leaveTypes, leaveRequests, departments, customerGroups,
  tags, settings, emailTemplates, notifications, activityLog, dashboardPresets, userPreferences,
  InsertStaff, InsertCustomer, InsertProject, InsertTask, InsertInvoice, InsertTicket
} from "../drizzle/schema";
import { ENV } from './_core/env';

let _db: ReturnType<typeof drizzle> | null = null;

// Lazily create the drizzle instance so local tooling can run without a DB.
export async function getDb() {
  if (!_db && process.env.DATABASE_URL) {
    try {
      _db = drizzle(process.env.DATABASE_URL);
    } catch (error) {
      console.warn("[Database] Failed to connect:", error);
      _db = null;
    }
  }
  return _db;
}

// =====================================================
// USER MANAGEMENT
// =====================================================

export async function upsertUser(user: InsertUser): Promise<void> {
  if (!user.openId) {
    throw new Error("User openId is required for upsert");
  }

  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot upsert user: database not available");
    return;
  }

  try {
    const values: InsertUser = {
      openId: user.openId,
    };
    const updateSet: Record<string, unknown> = {};

    const textFields = ["name", "email", "loginMethod"] as const;
    type TextField = (typeof textFields)[number];

    const assignNullable = (field: TextField) => {
      const value = user[field];
      if (value === undefined) return;
      const normalized = value ?? null;
      values[field] = normalized;
      updateSet[field] = normalized;
    };

    textFields.forEach(assignNullable);

    if (user.lastSignedIn !== undefined) {
      values.lastSignedIn = user.lastSignedIn;
      updateSet.lastSignedIn = user.lastSignedIn;
    }
    if (user.role !== undefined) {
      values.role = user.role;
      updateSet.role = user.role;
    } else if (user.openId === ENV.ownerOpenId) {
      values.role = 'admin';
      updateSet.role = 'admin';
    }

    if (!values.lastSignedIn) {
      values.lastSignedIn = new Date();
    }

    if (Object.keys(updateSet).length === 0) {
      updateSet.lastSignedIn = new Date();
    }

    await db.insert(users).values(values).onDuplicateKeyUpdate({
      set: updateSet,
    });
  } catch (error) {
    console.error("[Database] Failed to upsert user:", error);
    throw error;
  }
}

export async function getUserByOpenId(openId: string) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get user: database not available");
    return undefined;
  }

  const result = await db.select().from(users).where(eq(users.openId, openId)).limit(1);

  return result.length > 0 ? result[0] : undefined;
}

// =====================================================
// STAFF MANAGEMENT
// =====================================================

export async function getAllStaff() {
  const db = await getDb();
  if (!db) return [];
  return await db.select().from(staff).orderBy(desc(staff.createdAt));
}

export async function getStaffById(id: number) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(staff).where(eq(staff.id, id)).limit(1);
  return result[0];
}

export async function createStaff(data: InsertStaff) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const result = await db.insert(staff).values(data);
  return result;
}

export async function updateStaff(id: number, data: Partial<InsertStaff>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.update(staff).set(data).where(eq(staff.id, id));
}

export async function deleteStaff(id: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.delete(staff).where(eq(staff.id, id));
}

// =====================================================
// CUSTOMER MANAGEMENT
// =====================================================

export async function getAllCustomers() {
  const db = await getDb();
  if (!db) return [];
  return await db.select().from(customers).orderBy(desc(customers.createdAt));
}

export async function getCustomerById(id: number) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(customers).where(eq(customers.id, id)).limit(1);
  return result[0];
}

export async function createCustomer(data: InsertCustomer) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const result = await db.insert(customers).values(data);
  return result;
}

export async function updateCustomer(id: number, data: Partial<InsertCustomer>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.update(customers).set(data).where(eq(customers.id, id));
}

export async function deleteCustomer(id: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.delete(customers).where(eq(customers.id, id));
}

export async function getCustomerContacts(customerId: number) {
  const db = await getDb();
  if (!db) return [];
  return await db.select().from(customerContacts).where(eq(customerContacts.customerId, customerId));
}

export async function getCustomerGroups() {
  const db = await getDb();
  if (!db) return [];
  return await db.select().from(customerGroups);
}

export async function createCustomerGroup(name: string, description?: string) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.insert(customerGroups).values({ name, description: description || null });
}

export async function updateCustomerGroup(id: number, name: string, description?: string) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.update(customerGroups)
    .set({ name, description: description || null })
    .where(eq(customerGroups.id, id));
}

export async function deleteCustomerGroup(id: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.delete(customerGroups).where(eq(customerGroups.id, id));
}

// =====================================================
// PROJECT MANAGEMENT
// =====================================================

export async function getAllProjects() {
  const db = await getDb();
  if (!db) return [];
  return await db.select().from(projects).orderBy(desc(projects.createdAt));
}

export async function getProjectById(id: number) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(projects).where(eq(projects.id, id)).limit(1);
  return result[0];
}

export async function createProject(data: InsertProject) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const result = await db.insert(projects).values(data);
  return result;
}

export async function updateProject(id: number, data: Partial<InsertProject>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.update(projects).set(data).where(eq(projects.id, id));
}

export async function deleteProject(id: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.delete(projects).where(eq(projects.id, id));
}

// =====================================================
// TASK MANAGEMENT
// =====================================================

export async function getAllTasks() {
  const db = await getDb();
  if (!db) return [];
  return await db.select().from(tasks).orderBy(desc(tasks.createdAt));
}

export async function getTaskById(id: number) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(tasks).where(eq(tasks.id, id)).limit(1);
  return result[0];
}

export async function getTasksByProject(projectId: number) {
  const db = await getDb();
  if (!db) return [];
  return await db.select().from(tasks).where(eq(tasks.projectId, projectId));
}

export async function createTask(data: InsertTask) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const result = await db.insert(tasks).values(data);
  return result;
}

export async function updateTask(id: number, data: Partial<InsertTask>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.update(tasks).set(data).where(eq(tasks.id, id));
}

export async function deleteTask(id: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.delete(tasks).where(eq(tasks.id, id));
}

// =====================================================
// INVOICE MANAGEMENT
// =====================================================

export async function getAllInvoices() {
  const db = await getDb();
  if (!db) return [];
  return await db.select().from(invoices).orderBy(desc(invoices.createdAt));
}

export async function getInvoiceById(id: number) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(invoices).where(eq(invoices.id, id)).limit(1);
  return result[0];
}

export async function getInvoiceItems(invoiceId: number) {
  const db = await getDb();
  if (!db) return [];
  return await db.select().from(invoiceItems).where(eq(invoiceItems.invoiceId, invoiceId));
}

export async function createInvoice(data: InsertInvoice) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const result = await db.insert(invoices).values(data);
  return result;
}

export async function updateInvoice(id: number, data: Partial<InsertInvoice>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.update(invoices).set(data).where(eq(invoices.id, id));
}

export async function deleteInvoice(id: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.delete(invoices).where(eq(invoices.id, id));
}

// =====================================================
// ESTIMATE MANAGEMENT
// =====================================================

export async function getAllEstimates() {
  const db = await getDb();
  if (!db) return [];
  return await db.select().from(estimates).orderBy(desc(estimates.createdAt));
}

export async function createEstimate(data: any) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const result = await db.insert(estimates).values({
    number: data.estimateNumber,
    customerId: data.customerId,
    date: new Date(data.estimateDate),
    expiryDate: new Date(data.expiryDate),
    currency: data.currency,
    subtotal: data.subtotal,
    total: data.total,
    discountPercent: data.discountValue || 0,
    discountTotal: data.discount || 0,
    status: data.status,
    clientNote: data.clientNote,
    adminNote: data.adminNote,
    terms: data.terms,
  });
  return result;
}

export async function deleteEstimate(id: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.delete(estimates).where(eq(estimates.id, id));
}

export async function getEstimateById(id: number) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(estimates).where(eq(estimates.id, id)).limit(1);
  return result[0];
}

// =====================================================
// PROPOSAL MANAGEMENT
// =====================================================

export async function getAllProposals() {
  const db = await getDb();
  if (!db) return [];
  return await db.select().from(proposals).orderBy(desc(proposals.createdAt));
}

export async function getProposalById(id: number) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(proposals).where(eq(proposals.id, id)).limit(1);
  return result[0];
}

// =====================================================
// TICKET MANAGEMENT
// =====================================================

export async function getAllTickets() {
  const db = await getDb();
  if (!db) return [];
  return await db.select().from(tickets).orderBy(desc(tickets.createdAt));
}

export async function getTicketById(id: number) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(tickets).where(eq(tickets.id, id)).limit(1);
  return result[0];
}

export async function getTicketReplies(ticketId: number) {
  const db = await getDb();
  if (!db) return [];
  return await db.select().from(ticketReplies).where(eq(ticketReplies.ticketId, ticketId)).orderBy(asc(ticketReplies.createdAt));
}

export async function createTicket(data: InsertTicket) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const result = await db.insert(tickets).values(data);
  return result;
}

export async function updateTicket(id: number, data: Partial<InsertTicket>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.update(tickets).set(data).where(eq(tickets.id, id));
}

// =====================================================
// TIMESHEET MANAGEMENT
// =====================================================

export async function getAllTimesheets() {
  const db = await getDb();
  if (!db) return [];
  return await db.select().from(timesheets).orderBy(desc(timesheets.createdAt));
}

export async function getTimesheetsByStaff(staffId: number) {
  const db = await getDb();
  if (!db) return [];
  return await db.select().from(timesheets).where(eq(timesheets.staffId, staffId));
}

// =====================================================
// LEAD MANAGEMENT
// =====================================================

export async function getAllLeads() {
  const db = await getDb();
  if (!db) return [];
  return await db.select().from(leads).orderBy(desc(leads.createdAt));
}

export async function getLeadById(id: number) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(leads).where(eq(leads.id, id)).limit(1);
  return result[0];
}

// =====================================================
// KNOWLEDGE BASE
// =====================================================

export async function getAllArticles() {
  const db = await getDb();
  if (!db) return [];
  return await db.select().from(kbArticles).orderBy(desc(kbArticles.createdAt));
}

export async function getArticleBySlug(slug: string) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(kbArticles).where(eq(kbArticles.slug, slug)).limit(1);
  return result[0];
}

// =====================================================
// SETTINGS & CONFIGURATION
// =====================================================

export async function getAllSettings() {
  const db = await getDb();
  if (!db) return [];
  return await db.select().from(settings);
}

export async function getSettingByKey(key: string) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(settings).where(eq(settings.key, key)).limit(1);
  return result[0];
}

export async function getAllRoles() {
  const db = await getDb();
  if (!db) return [];
  return await db.select().from(roles);
}

export async function getAllTaxRates() {
  const db = await getDb();
  if (!db) return [];
  return await db.select().from(taxRates);
}

export async function getAllItems() {
  const db = await getDb();
  if (!db) return [];
  return await db.select().from(items).orderBy(desc(items.createdAt));
}

export async function getTicketDepartments() {
  const db = await getDb();
  if (!db) return [];
  return await db.select().from(ticketDepartments);
}

export async function getTicketServices() {
  const db = await getDb();
  if (!db) return [];
  return await db.select().from(ticketServices);
}

// =====================================================
// DASHBOARD STATISTICS
// =====================================================

export async function getDashboardStats() {
  const db = await getDb();
  if (!db) return null;

  const [
    totalCustomers,
    totalProjects,
    totalTasks,
    totalInvoices,
    openTickets
  ] = await Promise.all([
    db.select({ count: sql<number>`count(*)` }).from(customers),
    db.select({ count: sql<number>`count(*)` }).from(projects),
    db.select({ count: sql<number>`count(*)` }).from(tasks),
    db.select({ count: sql<number>`count(*)` }).from(invoices),
    db.select({ count: sql<number>`count(*)` }).from(tickets).where(eq(tickets.status, "Open"))
  ]);

  return {
    totalCustomers: totalCustomers[0]?.count || 0,
    totalProjects: totalProjects[0]?.count || 0,
    totalTasks: totalTasks[0]?.count || 0,
    totalInvoices: totalInvoices[0]?.count || 0,
    openTickets: openTickets[0]?.count || 0
  };
}

// =====================================================
// DASHBOARD PRESETS
// =====================================================

export async function getDashboardPresets(userId: number) {
  const db = await getDb();
  if (!db) return [];
  return await db.select().from(dashboardPresets).where(eq(dashboardPresets.userId, userId));
}

export async function getDefaultPreset(userId: number) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(dashboardPresets)
    .where(and(eq(dashboardPresets.userId, userId), eq(dashboardPresets.isDefault, true)))
    .limit(1);
  return result[0];
}

export async function getPresetById(id: number) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(dashboardPresets).where(eq(dashboardPresets.id, id)).limit(1);
  return result[0];
}

export async function createDashboardPreset(userId: number, name: string, visibleWidgets: string[], widgetOrder: string[], isDefault: boolean = false) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  // If setting as default, unset other defaults first
  if (isDefault) {
    await db.update(dashboardPresets)
      .set({ isDefault: false })
      .where(eq(dashboardPresets.userId, userId));
  }
  
  const result = await db.insert(dashboardPresets).values({
    userId,
    name,
    visibleWidgets: JSON.stringify(visibleWidgets),
    widgetOrder: JSON.stringify(widgetOrder),
    isDefault,
  });
  
  return result;
}

export async function updateDashboardPreset(id: number, name?: string, visibleWidgets?: string[], widgetOrder?: string[], isDefault?: boolean) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  const preset = await getPresetById(id);
  if (!preset) throw new Error("Preset not found");
  
  // If setting as default, unset other defaults first
  if (isDefault) {
    await db.update(dashboardPresets)
      .set({ isDefault: false })
      .where(eq(dashboardPresets.userId, preset.userId));
  }
  
  const updates: any = {};
  if (name !== undefined) updates.name = name;
  if (visibleWidgets !== undefined) updates.visibleWidgets = JSON.stringify(visibleWidgets);
  if (widgetOrder !== undefined) updates.widgetOrder = JSON.stringify(widgetOrder);
  if (isDefault !== undefined) updates.isDefault = isDefault;
  
  await db.update(dashboardPresets)
    .set(updates)
    .where(eq(dashboardPresets.id, id));
}

export async function deleteDashboardPreset(id: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.delete(dashboardPresets).where(eq(dashboardPresets.id, id));
}

// =====================================================
// USER PREFERENCES
// =====================================================

export async function getUserPreferences(userId: number) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(userPreferences).where(eq(userPreferences.userId, userId)).limit(1);
  return result[0];
}

export async function setTourCompleted(userId: number, completed: boolean) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  const existing = await getUserPreferences(userId);
  
  if (existing) {
    await db.update(userPreferences)
      .set({ tourCompleted: completed })
      .where(eq(userPreferences.userId, userId));
  } else {
    await db.insert(userPreferences).values({
      userId,
      tourCompleted: completed,
    });
  }
}

// =====================================================
// SUBSCRIPTIONS
// =====================================================

export async function getSubscriptions() {
  const db = await getDb();
  if (!db) return [];
  return await db.select().from(subscriptions).orderBy(desc(subscriptions.createdAt));
}

export async function getSubscriptionPlans() {
  const db = await getDb();
  if (!db) return [];
  return await db.select().from(subscriptionPlans);
}

// =====================================================
// LEAVE MANAGEMENT
// =====================================================

export async function getLeaveRequests() {
  const db = await getDb();
  if (!db) return [];
  return await db.select().from(leaveRequests).orderBy(desc(leaveRequests.createdAt));
}

export async function getLeaveTypes() {
  const db = await getDb();
  if (!db) return [];
  return await db.select().from(leaveTypes);
}

// =====================================================
// DOCUMENT MANAGEMENT
// =====================================================

export async function getDocuments() {
  const db = await getDb();
  if (!db) return [];
  return await db.select().from(documents).orderBy(desc(documents.createdAt));
}

// =====================================================
// CONTRACT MANAGEMENT
// =====================================================

export async function getContracts() {
  const db = await getDb();
  if (!db) return [];
  return await db.select().from(contracts).orderBy(desc(contracts.createdAt));
}

// =====================================================
// KNOWLEDGE BASE
// =====================================================

export async function getKnowledgeBaseArticles() {
  const db = await getDb();
  if (!db) return [];
  return await db.select().from(kbArticles).orderBy(desc(kbArticles.createdAt));
}

// =====================================================
// ROLES & PERMISSIONS
// =====================================================

export async function getRoles() {
  const db = await getDb();
  if (!db) return [];
  return await db.select().from(roles).orderBy(desc(roles.createdAt));
}

export async function getUserRoles() {
  const db = await getDb();
  if (!db) return [];
  return await db.select().from(staffRoles).orderBy(desc(staffRoles.createdAt));
}


// =====================================================
// TASK ASSIGNEES & FOLLOWERS MANAGEMENT
// =====================================================

export async function addTaskAssignees(taskId: number, staffIds: number[]) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  const values = staffIds.map(staffId => ({ taskId, staffId }));
  if (values.length > 0) {
    await db.insert(taskAssignees).values(values);
  }
}

export async function addTaskFollowers(taskId: number, staffIds: number[]) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  const values = staffIds.map(staffId => ({ taskId, staffId }));
  if (values.length > 0) {
    await db.insert(taskFollowers).values(values);
  }
}

export async function replaceTaskAssignees(taskId: number, staffIds: number[]) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  // Delete existing assignees
  await db.delete(taskAssignees).where(eq(taskAssignees.taskId, taskId));
  
  // Insert new assignees
  if (staffIds.length > 0) {
    const values = staffIds.map(staffId => ({ taskId, staffId }));
    await db.insert(taskAssignees).values(values);
  }
}

export async function replaceTaskFollowers(taskId: number, staffIds: number[]) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  // Delete existing followers
  await db.delete(taskFollowers).where(eq(taskFollowers.taskId, taskId));
  
  // Insert new followers
  if (staffIds.length > 0) {
    const values = staffIds.map(staffId => ({ taskId, staffId }));
    await db.insert(taskFollowers).values(values);
  }
}
