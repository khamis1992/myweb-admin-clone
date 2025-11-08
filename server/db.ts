import { eq, and, desc, asc, like, or, sql } from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";
import { 
  InsertUser, users, staff, customers, customerContacts, projects, tasks, taskAssignees, taskFollowers,
  invoices, invoiceItems, estimates, estimateItems, proposals, payments,
  tickets, ticketReplies, timesheets, documents, contracts, leads, expenses,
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
// USER PREFERENCES
// =====================================================

export async function getUserPreferences(userId: number) {
  const db = await getDb();
  if (!db) return { tourCompleted: false };
  
  const result = await db.select().from(userPreferences).where(eq(userPreferences.userId, userId)).limit(1);
  
  if (result.length === 0) {
    // Create default preferences
    await db.insert(userPreferences).values({
      userId,
      tourCompleted: 0,
    });
    return { tourCompleted: false };
  }
  
  return {
    tourCompleted: result[0].tourCompleted === 1,
  };
}

export async function setTourCompleted(userId: number, completed: boolean) {
  const db = await getDb();
  if (!db) return;
  
  await db.insert(userPreferences).values({
    userId,
    tourCompleted: completed ? 1 : 0,
  }).onDuplicateKeyUpdate({
    set: { tourCompleted: completed ? 1 : 0 },
  });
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

// =====================================================
// CUSTOMER GROUPS
// =====================================================

export async function getAllCustomerGroups() {
  const db = await getDb();
  if (!db) return [];
  
  try {
    const groups = await db.select().from(customerGroups).orderBy(asc(customerGroups.name));
    
    // Get customer count for each group
    const groupsWithCount = await Promise.all(
      groups.map(async (group) => {
        try {
          const members = await db.select()
            .from(customerGroupMembers)
            .where(eq(customerGroupMembers.groupId, group.id));
          
          return {
            ...group,
            customerCount: members.length,
          };
        } catch (error) {
          // If customerGroupMembers table doesn't exist, return 0
          return {
            ...group,
            customerCount: 0,
          };
        }
      })
    );
    
    return groupsWithCount;
  } catch (error) {
    console.error('[getAllCustomerGroups] Error:', error);
    return [];
  }
}

export async function createCustomerGroup(data: { name: string; description?: string; color?: string }) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.insert(customerGroups).values(data);
}

export async function updateCustomerGroup(id: number, data: { name: string; description?: string; color?: string }) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.update(customerGroups).set(data).where(eq(customerGroups.id, id));
}

export async function deleteCustomerGroup(id: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.delete(customerGroups).where(eq(customerGroups.id, id));
}

export async function bulkDeleteCustomerGroups(ids: number[]) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.delete(customerGroups).where(inArray(customerGroups.id, ids));
}

export async function assignCustomerToGroup(customerId: number, groupId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  // Check if already assigned
  const existing = await db.select()
    .from(customerGroupMembers)
    .where(and(
      eq(customerGroupMembers.customerId, customerId),
      eq(customerGroupMembers.groupId, groupId)
    ))
    .limit(1);
    
  if (existing.length > 0) {
    return { success: true, message: "Already assigned" };
  }
  
  await db.insert(customerGroupMembers).values({ customerId, groupId });
  return { success: true };
}

export async function removeCustomerFromGroup(customerId: number, groupId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  await db.delete(customerGroupMembers)
    .where(and(
      eq(customerGroupMembers.customerId, customerId),
      eq(customerGroupMembers.groupId, groupId)
    ));
    
  return { success: true };
}

export async function getCustomerGroups(customerId: number) {
  const db = await getDb();
  if (!db) return [];
  
  const result = await db.select({
    id: customerGroups.id,
    name: customerGroups.name,
    description: customerGroups.description,
    color: customerGroups.color,
  })
  .from(customerGroupMembers)
  .innerJoin(customerGroups, eq(customerGroupMembers.groupId, customerGroups.id))
  .where(eq(customerGroupMembers.customerId, customerId));
  
  return result;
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

export async function getAllInvoices(status?: string) {
  const db = await getDb();
  if (!db) return [];
  
  const query = db
    .select({
      id: invoices.id,
      number: invoices.number,
      customerId: invoices.customerId,
      customerName: customers.company,
      customerEmail: customers.email,
      projectId: invoices.projectId,
      projectName: projects.name,
      saleAgent: invoices.saleAgent,
      saleAgentName: staff.name,
      status: invoices.status,
      date: invoices.date,
      dueDate: invoices.dueDate,
      subtotal: invoices.subtotal,
      total: invoices.total,
      totalTax: invoices.totalTax,
      currency: invoices.currency,
      createdAt: invoices.createdAt,
    })
    .from(invoices)
    .leftJoin(customers, eq(invoices.customerId, customers.id))
    .leftJoin(projects, eq(invoices.projectId, projects.id))
    .leftJoin(staff, eq(invoices.saleAgent, staff.id));
  
  if (status) {
    return await query
      .where(eq(invoices.status, status as any))
      .orderBy(desc(invoices.createdAt));
  }
  
  return await query.orderBy(desc(invoices.createdAt));
}

export async function getInvoiceStats() {
  const db = await getDb();
  if (!db) return {
    unpaid: 0,
    paid: 0,
    partiallyPaid: 0,
    overdue: 0,
    draft: 0,
    unpaidPercentage: 0,
    paidPercentage: 0,
    partiallyPaidPercentage: 0,
    overduePercentage: 0,
    draftPercentage: 0,
  };
  
  const allInvoices = await db.select().from(invoices);
  const total = allInvoices.length;
  
  if (total === 0) {
    return {
      unpaid: 0,
      paid: 0,
      partiallyPaid: 0,
      overdue: 0,
      draft: 0,
      unpaidPercentage: 0,
      paidPercentage: 0,
      partiallyPaidPercentage: 0,
      overduePercentage: 0,
      draftPercentage: 0,
    };
  }
  
  const unpaid = allInvoices.filter(inv => inv.status === "Unpaid").length;
  const paid = allInvoices.filter(inv => inv.status === "Paid").length;
  const partiallyPaid = allInvoices.filter(inv => inv.status === "Partially Paid").length;
  const overdue = allInvoices.filter(inv => inv.status === "Overdue").length;
  const draft = allInvoices.filter(inv => inv.status === "Draft").length;
  
  return {
    unpaid,
    paid,
    partiallyPaid,
    overdue,
    draft,
    unpaidPercentage: (unpaid / total) * 100,
    paidPercentage: (paid / total) * 100,
    partiallyPaidPercentage: (partiallyPaid / total) * 100,
    overduePercentage: (overdue / total) * 100,
    draftPercentage: (draft / total) * 100,
  };
}

export async function getInvoiceById(id: number) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(invoices).where(eq(invoices.id, id)).limit(1);
  return result[0];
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

export async function getEstimateById(id: number) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(estimates).where(eq(estimates.id, id)).limit(1);
  return result[0];
}

export async function createEstimate(data: any) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const result = await db.insert(estimates).values(data);
  return result;
}

export async function updateEstimate(id: number, data: any) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.update(estimates).set(data).where(eq(estimates.id, id));
}

export async function deleteEstimate(id: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.delete(estimates).where(eq(estimates.id, id));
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

export async function createProposal(data: any) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const result = await db.insert(proposals).values(data);
  return result;
}

export async function updateProposal(id: number, data: any) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.update(proposals).set(data).where(eq(proposals.id, id));
}

export async function deleteProposal(id: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.delete(proposals).where(eq(proposals.id, id));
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

export async function deleteTicket(id: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.delete(tickets).where(eq(tickets.id, id));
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

export async function createLead(data: any) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const result = await db.insert(leads).values(data);
  return result;
}

export async function updateLead(id: number, data: any) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.update(leads).set(data).where(eq(leads.id, id));
}

export async function deleteLead(id: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.delete(leads).where(eq(leads.id, id));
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
    openTickets,
    totalEstimates,
    totalProposals,
    totalLeads,
    totalStaff,
    totalRevenue,
    totalExpenses,
    invoicesAwaitingPayment,
    convertedLeads,
    projectsInProgress,
    tasksNotFinished,
    invoicesByStatus,
    estimatesByStatus,
    proposalsByStatus,
    outstandingInvoices,
    pastDueInvoices,
    paidInvoices,
    monthlyRevenue,
    customersByStatus,
    projectsByStatus,
    tasksByStatus,
    leadsByStatus,
    ticketsByStatus
  ] = await Promise.all([
    db.select({ count: sql<number>`count(*)` }).from(customers),
    db.select({ count: sql<number>`count(*)` }).from(projects),
    db.select({ count: sql<number>`count(*)` }).from(tasks),
    db.select({ count: sql<number>`count(*)` }).from(invoices),
    db.select({ count: sql<number>`count(*)` }).from(tickets).where(eq(tickets.status, "Open")),
    db.select({ count: sql<number>`count(*)` }).from(estimates),
    db.select({ count: sql<number>`count(*)` }).from(proposals),
    db.select({ count: sql<number>`count(*)` }).from(leads),
    db.select({ count: sql<number>`count(*)` }).from(staff),
    db.select({ total: sql<number>`COALESCE(sum(total), 0)` }).from(invoices).where(eq(invoices.status, "Paid")),
    db.select({ total: sql<number>`COALESCE(sum(amount), 0)` }).from(expenses),
    // New statistics
    db.select({ count: sql<number>`count(*)` }).from(invoices).where(or(eq(invoices.status, "Unpaid"), eq(invoices.status, "Partially Paid"), eq(invoices.status, "Overdue"))),
    db.select({ count: sql<number>`count(*)` }).from(leads).where(eq(leads.isCustomer, true)),
    db.select({ count: sql<number>`count(*)` }).from(projects).where(eq(projects.status, "In Progress")),
    db.select({ count: sql<number>`count(*)` }).from(tasks).where(eq(tasks.status, "Not Started")),
    // Invoice status breakdown
    db.select({ 
      status: invoices.status,
      count: sql<number>`count(*)`
    }).from(invoices).groupBy(invoices.status),
    // Estimate status breakdown
    db.select({ 
      status: estimates.status,
      count: sql<number>`count(*)`
    }).from(estimates).groupBy(estimates.status),
    // Proposal status breakdown
    db.select({ 
      status: proposals.status,
      count: sql<number>`count(*)`
    }).from(proposals).groupBy(proposals.status),
    // Invoice amounts
    db.select({ total: sql<number>`COALESCE(sum(total), 0)` }).from(invoices).where(or(eq(invoices.status, "Unpaid"), eq(invoices.status, "Partially Paid"))),
    db.select({ total: sql<number>`COALESCE(sum(total), 0)` }).from(invoices).where(eq(invoices.status, "Overdue")),
    db.select({ total: sql<number>`COALESCE(sum(total), 0)` }).from(invoices).where(eq(invoices.status, "Paid")),
    // Monthly revenue trend (last 6 months)
    db.select({ 
      month: sql<string>`DATE_FORMAT(date, '%Y-%m')`,
      total: sql<number>`COALESCE(sum(total), 0)`
    }).from(invoices)
      .where(and(
        eq(invoices.status, "Paid"),
        sql`date >= DATE_SUB(CURDATE(), INTERVAL 6 MONTH)`
      ))
      .groupBy(sql`DATE_FORMAT(date, '%Y-%m')`)
      .orderBy(sql`DATE_FORMAT(date, '%Y-%m')`),
    // Customer status breakdown (active/inactive based on active field)
    db.select({ 
      active: customers.active,
      count: sql<number>`count(*)`
    }).from(customers).groupBy(customers.active),
    // Project status breakdown
    db.select({ 
      status: projects.status,
      count: sql<number>`count(*)`
    }).from(projects).groupBy(projects.status),
    // Task status breakdown
    db.select({ 
      status: tasks.status,
      count: sql<number>`count(*)`
    }).from(tasks).groupBy(tasks.status),
    // Lead status breakdown
    db.select({ 
      status: leads.status,
      count: sql<number>`count(*)`
    }).from(leads).groupBy(leads.status),
    // Ticket status breakdown
    db.select({ 
      status: tickets.status,
      count: sql<number>`count(*)`
    }).from(tickets).groupBy(tickets.status)
  ]);

  // Process status breakdowns
  const invoiceStatusMap: Record<string, number> = {};
  invoicesByStatus.forEach((item: any) => {
    invoiceStatusMap[item.status] = item.count;
  });

  const estimateStatusMap: Record<string, number> = {};
  estimatesByStatus.forEach((item: any) => {
    estimateStatusMap[item.status] = item.count;
  });

  const proposalStatusMap: Record<string, number> = {};
  proposalsByStatus.forEach((item: any) => {
    proposalStatusMap[item.status] = item.count;
  });

  // Process monthly revenue trend
  const revenueByMonth = monthlyRevenue.map((item: any) => item.total);

  // Process customer status breakdown
  const customerStatusMap: Record<string, number> = {};
  customersByStatus.forEach((item: any) => {
    const status = item.active === 1 || item.active === true ? 'Active' : 'Inactive';
    customerStatusMap[status] = item.count;
  });

  // Process project status breakdown
  const projectStatusMap: Record<string, number> = {};
  projectsByStatus.forEach((item: any) => {
    projectStatusMap[item.status] = item.count;
  });

  // Process task status breakdown
  const taskStatusMap: Record<string, number> = {};
  tasksByStatus.forEach((item: any) => {
    taskStatusMap[item.status] = item.count;
  });

  // Process lead status breakdown
  const leadStatusMap: Record<string, number> = {};
  leadsByStatus.forEach((item: any) => {
    leadStatusMap[item.status] = item.count;
  });

  // Process ticket status breakdown
  const ticketStatusMap: Record<string, number> = {};
  ticketsByStatus.forEach((item: any) => {
    ticketStatusMap[item.status] = item.count;
  });

  // Calculate total tickets from status map
  const totalTicketsCount = Object.values(ticketStatusMap).reduce((sum: number, count: number) => sum + count, 0);

  return {
    totalCustomers: totalCustomers[0]?.count || 0,
    totalProjects: totalProjects[0]?.count || 0,
    totalTasks: totalTasks[0]?.count || 0,
    totalInvoices: totalInvoices[0]?.count || 0,
    openTickets: openTickets[0]?.count || 0,
    totalTickets: totalTicketsCount,
    totalEstimates: totalEstimates[0]?.count || 0,
    totalProposals: totalProposals[0]?.count || 0,
    totalLeads: totalLeads[0]?.count || 0,
    totalStaff: totalStaff[0]?.count || 0,
    totalRevenue: totalRevenue[0]?.total || 0,
    totalExpenses: totalExpenses[0]?.total || 0,
    // New statistics
    invoicesAwaitingPayment: invoicesAwaitingPayment[0]?.count || 0,
    convertedLeads: convertedLeads[0]?.count || 0,
    projectsInProgress: projectsInProgress[0]?.count || 0,
    tasksNotFinished: tasksNotFinished[0]?.count || 0,
    // Invoice status breakdown
    invoicesDraft: invoiceStatusMap['Draft'] || 0,
    invoicesNotSent: invoiceStatusMap['Not Sent'] || 0,
    invoicesUnpaid: invoiceStatusMap['Unpaid'] || 0,
    invoicesPartiallyPaid: invoiceStatusMap['Partially Paid'] || 0,
    invoicesOverdue: invoiceStatusMap['Overdue'] || 0,
    invoicesPaid: invoiceStatusMap['Paid'] || 0,
    // Estimate status breakdown
    estimatesDraft: estimateStatusMap['Draft'] || 0,
    estimatesNotSent: estimateStatusMap['Not Sent'] || 0,
    estimatesSent: estimateStatusMap['Sent'] || 0,
    estimatesExpired: estimateStatusMap['Expired'] || 0,
    estimatesDeclined: estimateStatusMap['Declined'] || 0,
    estimatesAccepted: estimateStatusMap['Accepted'] || 0,
    // Proposal status breakdown
    proposalsDraft: proposalStatusMap['Draft'] || 0,
    proposalsSent: proposalStatusMap['Sent'] || 0,
    proposalsOpen: proposalStatusMap['Open'] || 0,
    proposalsRevised: proposalStatusMap['Revised'] || 0,
    proposalsDeclined: proposalStatusMap['Declined'] || 0,
    proposalsAccepted: proposalStatusMap['Accepted'] || 0,
    // Invoice amounts
    outstandingInvoicesAmount: outstandingInvoices[0]?.total || 0,
    pastDueInvoicesAmount: pastDueInvoices[0]?.total || 0,
    paidInvoicesAmount: paidInvoices[0]?.total || 0,
    // Revenue trend
    revenueByMonth,
    invoiceStatusMap,
    estimateStatusMap,
    proposalStatusMap,
    customerStatusMap,
    projectStatusMap,
    taskStatusMap,
    leadStatusMap,
    ticketStatusMap
  };
}

// =====================================================
// RECENT ACTIVITY
// =====================================================

export async function getRecentActivity(limit: number = 10) {
  const db = await getDb();
  if (!db) return [];
  
  return await db.select().from(activityLog).orderBy(desc(activityLog.createdAt)).limit(limit);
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

export async function createDashboardPreset(data: any) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  // If this is the default preset, unset all other defaults for this user
  if (data.isDefault) {
    await db.update(dashboardPresets)
      .set({ isDefault: false })
      .where(eq(dashboardPresets.userId, data.userId));
  }
  
  const result = await db.insert(dashboardPresets).values(data);
  return result;
}

export async function updateDashboardPreset(id: number, data: any) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  // If setting this as default, unset all other defaults for this user
  if (data.isDefault) {
    const preset = await db.select().from(dashboardPresets).where(eq(dashboardPresets.id, id)).limit(1);
    if (preset[0]) {
      await db.update(dashboardPresets)
        .set({ isDefault: false })
        .where(eq(dashboardPresets.userId, preset[0].userId));
    }
  }
  
  await db.update(dashboardPresets).set(data).where(eq(dashboardPresets.id, id));
}

export async function deleteDashboardPreset(id: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.delete(dashboardPresets).where(eq(dashboardPresets.id, id));
}

// =====================================================
// ROLES & PERMISSIONS
// =====================================================

export async function getRoles() {
  const db = await getDb();
  if (!db) return [];
  return await db.select().from(roles).orderBy(roles.createdAt);
}

export async function getUserRoles() {
  const db = await getDb();
  if (!db) return [];
  return await db.select().from(staffRoles).orderBy(staffRoles.assignedAt);
}
