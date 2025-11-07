import { getDb } from "./db";
import { invoices, invoiceItems, recurringInvoiceHistory } from "../drizzle/schema";
import { eq, and, lte } from "drizzle-orm";

/**
 * Calculate the next invoice date based on recurring settings
 */
export function calculateNextDate(
  currentDate: Date,
  recurringType: string,
  repeatEvery: number
): Date {
  const nextDate = new Date(currentDate);
  
  switch (recurringType) {
    case "daily":
      nextDate.setDate(nextDate.getDate() + repeatEvery);
      break;
    case "weekly":
      nextDate.setDate(nextDate.getDate() + (7 * repeatEvery));
      break;
    case "monthly":
      nextDate.setMonth(nextDate.getMonth() + repeatEvery);
      break;
    case "yearly":
      nextDate.setFullYear(nextDate.getFullYear() + repeatEvery);
      break;
  }
  
  return nextDate;
}

/**
 * Generate the next invoice for a recurring invoice
 */
export async function generateNextRecurringInvoice(parentInvoiceId: number) {
  const db = await getDb();
  if (!db) {
    throw new Error("Database not available");
  }

  // Get parent invoice
  const [parentInvoice] = await db
    .select()
    .from(invoices)
    .where(eq(invoices.id, parentInvoiceId))
    .limit(1);

  if (!parentInvoice || !parentInvoice.recurring) {
    throw new Error("Invoice is not recurring");
  }

  // Get history count
  const history = await db
    .select()
    .from(recurringInvoiceHistory)
    .where(eq(recurringInvoiceHistory.parentInvoiceId, parentInvoiceId));

  const cycleNumber = history.length + 1;

  // Check if we've reached the cycle limit
  if (parentInvoice.recurringCycles && parentInvoice.recurringCycles > 0) {
    if (cycleNumber > parentInvoice.recurringCycles) {
      console.log(`Recurring invoice ${parentInvoiceId} has reached its cycle limit`);
      return null;
    }
  }

  // Calculate next date
  const nextDate = calculateNextDate(
    new Date(parentInvoice.date),
    parentInvoice.recurringType || "monthly",
    parentInvoice.recurringRepeatEvery || 1
  );

  const nextDueDate = calculateNextDate(
    new Date(parentInvoice.dueDate),
    parentInvoice.recurringType || "monthly",
    parentInvoice.recurringRepeatEvery || 1
  );

  // Generate new invoice number
  const newInvoiceNumber = `${parentInvoice.number}-${cycleNumber}`;

  try {
    // Create new invoice
    const [newInvoice] = await db.insert(invoices).values({
      number: newInvoiceNumber,
      customerId: parentInvoice.customerId,
      projectId: parentInvoice.projectId,
      status: "Draft",
      date: nextDate.toISOString().split('T')[0],
      dueDate: nextDueDate.toISOString().split('T')[0],
      subtotal: parentInvoice.subtotal,
      total: parentInvoice.total,
      totalTax: parentInvoice.totalTax,
      discountType: parentInvoice.discountType,
      discountPercent: parentInvoice.discountPercent,
      discountTotal: parentInvoice.discountTotal,
      adjustment: parentInvoice.adjustment,
      currency: parentInvoice.currency,
      saleAgent: parentInvoice.saleAgent,
      tags: parentInvoice.tags,
      allowedPaymentModes: parentInvoice.allowedPaymentModes,
      preventOverdueReminders: parentInvoice.preventOverdueReminders,
      recurring: false, // Generated invoices are not recurring themselves
      terms: parentInvoice.terms,
      clientNote: parentInvoice.clientNote,
      adminNote: `Auto-generated from recurring invoice #${parentInvoice.number}`,
      createdBy: parentInvoice.createdBy,
    }).$returningId();

    // Copy invoice items
    const parentItems = await db
      .select()
      .from(invoiceItems)
      .where(eq(invoiceItems.invoiceId, parentInvoiceId));

    if (parentItems.length > 0) {
      await db.insert(invoiceItems).values(
        parentItems.map(item => ({
          invoiceId: newInvoice.id,
          description: item.description,
          longDescription: item.longDescription,
          quantity: item.quantity,
          rate: item.rate,
          taxRateId: item.taxRateId,
          amount: item.amount,
          orderPosition: item.orderPosition,
        }))
      );
    }

    // Record in history
    await db.insert(recurringInvoiceHistory).values({
      parentInvoiceId,
      generatedInvoiceId: newInvoice.id,
      cycleNumber,
      status: "Success",
    });

    console.log(`Generated recurring invoice #${newInvoiceNumber} (ID: ${newInvoice.id})`);
    return newInvoice.id;
  } catch (error) {
    // Record failure in history
    await db.insert(recurringInvoiceHistory).values({
      parentInvoiceId,
      generatedInvoiceId: 0, // Placeholder for failed generation
      cycleNumber,
      status: "Failed",
      errorMessage: error instanceof Error ? error.message : "Unknown error",
    });

    throw error;
  }
}

/**
 * Process all recurring invoices that are due
 */
export async function processRecurringInvoices() {
  const db = await getDb();
  if (!db) {
    throw new Error("Database not available");
  }

  const today = new Date().toISOString().split('T')[0];

  // Get all recurring invoices
  const recurringInvoices = await db
    .select()
    .from(invoices)
    .where(and(
      eq(invoices.recurring, true),
      lte(invoices.date, today)
    ));

  const results = {
    total: recurringInvoices.length,
    generated: 0,
    failed: 0,
    skipped: 0,
  };

  for (const invoice of recurringInvoices) {
    try {
      const generated = await generateNextRecurringInvoice(invoice.id);
      if (generated) {
        results.generated++;
      } else {
        results.skipped++;
      }
    } catch (error) {
      console.error(`Failed to generate recurring invoice ${invoice.id}:`, error);
      results.failed++;
    }
  }

  return results;
}
