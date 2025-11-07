import { getDb } from "./db";
import { sql } from "drizzle-orm";

export interface SearchResult {
  id: number;
  module: string;
  title: string;
  subtitle?: string;
  description?: string;
  url: string;
  icon?: string;
}

/**
 * Global search across all modules
 * Searches through: customers, projects, tasks, invoices, estimates, proposals,
 * staff, tickets, leads, documents, contracts, subscriptions, expenses, etc.
 */
export async function globalSearch(query: string, limit: number = 50): Promise<SearchResult[]> {
  const database = await getDb();
  if (!database || !query || query.trim().length < 2) return [];

  const searchTerm = `%${query.trim()}%`;
  const results: SearchResult[] = [];

  try {
    // Import all schema tables
    const {
      customers,
      projects,
      tasks,
      invoices,
      estimates,
      proposals,
      staff,
      tickets,
      leads,
      documents,
      contracts,
      subscriptions,
      expenses,
      payments,
      creditNotes,
      items,
      kbArticles,
    } = await import("../drizzle/schema");

    // Search Customers
    const customerResults = await database
      .select()
      .from(customers)
      .where(sql`${customers.company} LIKE ${searchTerm} OR ${customers.phone} LIKE ${searchTerm}`)
      .limit(10);
    
    customerResults.forEach(c => {
      results.push({
        id: c.id,
        module: "customers",
        title: c.company || "Unnamed Customer",
        subtitle: c.phone || undefined,
        description: c.phone || undefined,
        url: `/customers`,
        icon: "Users",
      });
    });

    // Search Projects
    const projectResults = await database
      .select()
      .from(projects)
      .where(sql`${projects.name} LIKE ${searchTerm} OR ${projects.description} LIKE ${searchTerm}`)
      .limit(10);
    
    projectResults.forEach(p => {
      results.push({
        id: p.id,
        module: "projects",
        title: p.name,
        subtitle: p.status || undefined,
        description: p.description || undefined,
        url: `/projects`,
        icon: "Briefcase",
      });
    });

    // Search Tasks
    const taskResults = await database
      .select()
      .from(tasks)
      .where(sql`${tasks.name} LIKE ${searchTerm} OR ${tasks.description} LIKE ${searchTerm}`)
      .limit(10);
    
    taskResults.forEach(t => {
      results.push({
        id: t.id,
        module: "tasks",
        title: t.name,
        subtitle: t.status || undefined,
        description: t.description || undefined,
        url: `/tasks`,
        icon: "CheckSquare",
      });
    });

    // Search Invoices
    const invoiceResults = await database
      .select()
      .from(invoices)
      .where(sql`${invoices.number} LIKE ${searchTerm}`)
      .limit(10);
    
    invoiceResults.forEach(i => {
      results.push({
        id: i.id,
        module: "invoices",
        title: `Invoice #${i.number}`,
        subtitle: i.status || undefined,
        description: i.total ? `Total: $${(i.total / 100).toFixed(2)}` : undefined,
        url: `/invoices`,
        icon: "FileText",
      });
    });

    // Search Estimates
    const estimateResults = await database
      .select()
      .from(estimates)
      .where(sql`${estimates.number} LIKE ${searchTerm}`)
      .limit(10);
    
    estimateResults.forEach(e => {
      results.push({
        id: e.id,
        module: "estimates",
        title: `Estimate #${e.number}`,
        subtitle: e.status || undefined,
        description: e.total ? `Total: $${(e.total / 100).toFixed(2)}` : undefined,
        url: `/estimates`,
        icon: "Calculator",
      });
    });

    // Search Proposals
    const proposalResults = await database
      .select()
      .from(proposals)
      .where(sql`${proposals.subject} LIKE ${searchTerm}`)
      .limit(10);
    
    proposalResults.forEach(p => {
      results.push({
        id: p.id,
        module: "proposals",
        title: p.subject,
        subtitle: p.status || undefined,
        description: p.total ? `Total: $${(p.total / 100).toFixed(2)}` : undefined,
        url: `/proposals`,
        icon: "FileText",
      });
    });

    // Search Staff
    const staffResults = await database
      .select()
      .from(staff)
      .where(sql`${staff.firstName} LIKE ${searchTerm} OR ${staff.lastName} LIKE ${searchTerm} OR ${staff.email} LIKE ${searchTerm}`)
      .limit(10);
    
    staffResults.forEach(s => {
      results.push({
        id: s.id,
        module: "staff",
        title: `${s.firstName} ${s.lastName}`,
        subtitle: s.position || undefined,
        description: s.email || undefined,
        url: `/staff`,
        icon: "User",
      });
    });

    // Search Tickets
    const ticketResults = await database
      .select()
      .from(tickets)
      .where(sql`${tickets.subject} LIKE ${searchTerm} OR ${tickets.ticketNumber} LIKE ${searchTerm}`)
      .limit(10);
    
    ticketResults.forEach(t => {
      results.push({
        id: t.id,
        module: "tickets",
        title: t.subject,
        subtitle: `#${t.ticketNumber}`,
        description: t.priority || undefined,
        url: `/support`,
        icon: "Headphones",
      });
    });

    // Search Leads
    const leadResults = await database
      .select()
      .from(leads)
      .where(sql`${leads.name} LIKE ${searchTerm} OR ${leads.email} LIKE ${searchTerm} OR ${leads.company} LIKE ${searchTerm}`)
      .limit(10);
    
    leadResults.forEach(l => {
      results.push({
        id: l.id,
        module: "leads",
        title: l.name,
        subtitle: l.company || undefined,
        description: l.email || undefined,
        url: `/leads`,
        icon: "Target",
      });
    });

    // Search Documents
    const documentResults = await database
      .select()
      .from(documents)
      .where(sql`${documents.name} LIKE ${searchTerm}`)
      .limit(10);
    
    documentResults.forEach(d => {
      results.push({
        id: d.id,
        module: "documents",
        title: d.name,
        subtitle: d.fileType || undefined,
        description: `Size: ${d.fileSize || 0} bytes`,
        url: `/documents`,
        icon: "File",
      });
    });

    // Search Contracts
    const contractResults = await database
      .select()
      .from(contracts)
      .where(sql`${contracts.subject} LIKE ${searchTerm}`)
      .limit(10);
    
    contractResults.forEach(c => {
      results.push({
        id: c.id,
        module: "contracts",
        title: c.subject,
        subtitle: c.contractType || undefined,
        description: c.contractValue ? `Value: $${(c.contractValue / 100).toFixed(2)}` : undefined,
        url: `/contracts`,
        icon: "FileSignature",
      });
    });

    // Search Knowledge Base Articles
    const kbResults = await database
      .select()
      .from(kbArticles)
      .where(sql`${kbArticles.title} LIKE ${searchTerm} OR ${kbArticles.content} LIKE ${searchTerm}`)
      .limit(10);
    
    kbResults.forEach(kb => {
      results.push({
        id: kb.id,
        module: "knowledge-base",
        title: kb.title,
        subtitle: undefined,
        description: kb.content?.substring(0, 100) || undefined,
        url: `/knowledge-base`,
        icon: "Book",
      });
    });

    // Search Expenses
    const expenseResults = await database
      .select()
      .from(expenses)
      .where(sql`${expenses.category} LIKE ${searchTerm} OR ${expenses.note} LIKE ${searchTerm}`)
      .limit(10);
    
    expenseResults.forEach(e => {
      results.push({
        id: e.id,
        module: "expenses",
        title: e.category,
        subtitle: e.paymentMode || undefined,
        description: `Amount: $${e.amount}`,
        url: `/expenses`,
        icon: "DollarSign",
      });
    });

    // Limit total results
    return results.slice(0, limit);
  } catch (error) {
    console.error("[GlobalSearch] Error:", error);
    return [];
  }
}
