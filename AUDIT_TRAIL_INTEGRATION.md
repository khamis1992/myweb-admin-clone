# Audit Trail Integration Guide

This document explains how to integrate audit logging into your tRPC procedures and operations.

## Overview

The audit trail system automatically tracks all important activities in the application, including:
- CREATE operations (new records)
- UPDATE operations (modifications)
- DELETE operations (removals)
- VIEW operations (sensitive data access)
- LOGIN/LOGOUT events
- EXPORT/IMPORT operations

## Database Schema

The `auditLogs` table stores all audit events with the following fields:

```typescript
{
  id: number;                    // Auto-increment primary key
  userId: number;                // User who performed the action
  userName: string;              // Cached user name
  action: "CREATE" | "UPDATE" | "DELETE" | "VIEW" | "LOGIN" | "LOGOUT" | "EXPORT" | "IMPORT";
  module: string;                // e.g., "accounting", "invoices"
  entityType: string;            // e.g., "invoice", "payment"
  entityId: number;              // ID of affected entity
  entityName: string;            // Name/title for quick reference
  oldValues: string;             // JSON of old values (UPDATE/DELETE)
  newValues: string;             // JSON of new values (CREATE/UPDATE)
  ipAddress: string;             // IPv4 or IPv6
  userAgent: string;             // Browser/client info
  description: string;           // Human-readable description
  createdAt: Date;               // Timestamp
}
```

## Helper Functions

### logAudit()

Main function to log audit events:

```typescript
import { logAudit } from "../server/auditLog";

await logAudit({
  userId: ctx.user.id,
  userName: ctx.user.name,
  action: "CREATE",
  module: "accounting",
  entityType: "invoice",
  entityId: invoiceId,
  entityName: `INV-${invoiceNumber}`,
  newValues: { amount: 10000, customer: "Acme Corp" },
  description: "Created new invoice INV-2024-001",
  req: ctx.req, // Express request object (for IP and user agent)
});
```

### createAuditDescription()

Helper to generate consistent descriptions:

```typescript
import { createAuditDescription } from "../server/auditLog";

const description = createAuditDescription({
  action: "Updated",
  entityType: "payment",
  entityName: "Payment #123",
  details: "Changed status from Pending to Completed",
});
// Result: "Updated payment \"Payment #123\": Changed status from Pending to Completed"
```

### getChangedFields()

Extract only changed fields for UPDATE operations:

```typescript
import { getChangedFields } from "../server/auditLog";

const oldValues = { status: "Pending", amount: 10000 };
const newValues = { status: "Completed", amount: 10000 };

const changes = getChangedFields(oldValues, newValues);
// Result: { status: { old: "Pending", new: "Completed" } }
```

## Integration Examples

### Example 1: CREATE Operation

```typescript
// In server/routers.ts
accounting: router({
  createInvoice: protectedProcedure
    .input(z.object({
      customerId: z.number(),
      amount: z.number(),
      description: z.string(),
    }))
    .mutation(async ({ input, ctx }) => {
      const database = await getDb();
      if (!database) throw new Error("Database not available");
      
      const { invoices } = await import("../drizzle/schema");
      
      // Create invoice
      const result = await database.insert(invoices).values({
        customerId: input.customerId,
        amount: input.amount,
        description: input.description,
        createdBy: ctx.user.id,
      });
      
      const invoiceId = result[0].insertId;
      
      // Log audit event
      await logAudit({
        userId: ctx.user.id,
        userName: ctx.user.name,
        action: "CREATE",
        module: "accounting",
        entityType: "invoice",
        entityId: invoiceId,
        entityName: `Invoice #${invoiceId}`,
        newValues: input,
        description: createAuditDescription({
          action: "Created",
          entityType: "invoice",
          entityName: `Invoice #${invoiceId}`,
          details: `Amount: $${(input.amount / 100).toFixed(2)}`,
        }),
        req: ctx.req,
      });
      
      return { success: true, id: invoiceId };
    }),
}),
```

### Example 2: UPDATE Operation

```typescript
updateInvoice: protectedProcedure
  .input(z.object({
    id: z.number(),
    amount: z.number().optional(),
    status: z.string().optional(),
  }))
  .mutation(async ({ input, ctx }) => {
    const database = await getDb();
    if (!database) throw new Error("Database not available");
    
    const { invoices } = await import("../drizzle/schema");
    
    // Get old values
    const oldInvoice = await database.select().from(invoices).where(eq(invoices.id, input.id)).limit(1);
    if (oldInvoice.length === 0) throw new Error("Invoice not found");
    
    const oldValues = oldInvoice[0];
    
    // Update invoice
    await database.update(invoices).set({
      amount: input.amount,
      status: input.status,
    }).where(eq(invoices.id, input.id));
    
    // Get changed fields
    const changes = getChangedFields(
      { amount: oldValues.amount, status: oldValues.status },
      { amount: input.amount || oldValues.amount, status: input.status || oldValues.status }
    );
    
    // Log audit event
    await logAudit({
      userId: ctx.user.id,
      userName: ctx.user.name,
      action: "UPDATE",
      module: "accounting",
      entityType: "invoice",
      entityId: input.id,
      entityName: `Invoice #${input.id}`,
      oldValues: { amount: oldValues.amount, status: oldValues.status },
      newValues: { amount: input.amount, status: input.status },
      description: createAuditDescription({
        action: "Updated",
        entityType: "invoice",
        entityName: `Invoice #${input.id}`,
        details: Object.keys(changes).map(key => 
          `${key}: ${changes[key].old} → ${changes[key].new}`
        ).join(", "),
      }),
      req: ctx.req,
    });
    
    return { success: true };
  }),
```

### Example 3: DELETE Operation

```typescript
deleteInvoice: protectedProcedure
  .input(z.object({
    id: z.number(),
  }))
  .mutation(async ({ input, ctx }) => {
    const database = await getDb();
    if (!database) throw new Error("Database not available");
    
    const { invoices } = await import("../drizzle/schema");
    
    // Get invoice before deletion
    const invoice = await database.select().from(invoices).where(eq(invoices.id, input.id)).limit(1);
    if (invoice.length === 0) throw new Error("Invoice not found");
    
    const invoiceData = invoice[0];
    
    // Delete invoice
    await database.delete(invoices).where(eq(invoices.id, input.id));
    
    // Log audit event
    await logAudit({
      userId: ctx.user.id,
      userName: ctx.user.name,
      action: "DELETE",
      module: "accounting",
      entityType: "invoice",
      entityId: input.id,
      entityName: `Invoice #${input.id}`,
      oldValues: invoiceData,
      description: createAuditDescription({
        action: "Deleted",
        entityType: "invoice",
        entityName: `Invoice #${input.id}`,
        details: `Amount: $${(invoiceData.amount / 100).toFixed(2)}`,
      }),
      req: ctx.req,
    });
    
    return { success: true };
  }),
```

### Example 4: VIEW Operation (Sensitive Data)

```typescript
viewFinancialReport: protectedProcedure
  .input(z.object({
    reportType: z.string(),
    startDate: z.string(),
    endDate: z.string(),
  }))
  .query(async ({ input, ctx }) => {
    // Generate report...
    const report = await generateReport(input);
    
    // Log audit event for sensitive data access
    await logAudit({
      userId: ctx.user.id,
      userName: ctx.user.name,
      action: "VIEW",
      module: "accounting",
      entityType: "financial_report",
      description: createAuditDescription({
        action: "Viewed",
        entityType: "financial report",
        details: `${input.reportType} from ${input.startDate} to ${input.endDate}`,
      }),
      req: ctx.req,
    });
    
    return report;
  }),
```

### Example 5: EXPORT Operation

```typescript
exportInvoices: protectedProcedure
  .input(z.object({
    format: z.enum(["csv", "pdf", "excel"]),
    filters: z.object({}).optional(),
  }))
  .mutation(async ({ input, ctx }) => {
    // Export invoices...
    const exportData = await exportInvoicesToFormat(input.format, input.filters);
    
    // Log audit event
    await logAudit({
      userId: ctx.user.id,
      userName: ctx.user.name,
      action: "EXPORT",
      module: "accounting",
      entityType: "invoices",
      description: createAuditDescription({
        action: "Exported",
        entityType: "invoices",
        details: `Format: ${input.format.toUpperCase()}`,
      }),
      req: ctx.req,
    });
    
    return exportData;
  }),
```

## Best Practices

### 1. Always Log Sensitive Operations
- Financial transactions
- User data modifications
- Permission changes
- Data exports
- Bulk operations

### 2. Include Meaningful Descriptions
```typescript
// ❌ Bad
description: "Updated record"

// ✅ Good
description: "Updated invoice INV-2024-001: Changed status from Pending to Paid, amount $1,000.00"
```

### 3. Store Complete Context
```typescript
// Always include:
- userId and userName
- entityId and entityName
- oldValues and newValues (for UPDATE/DELETE)
- req object (for IP and user agent)
```

### 4. Handle Errors Gracefully
```typescript
// Audit logging should never break the main operation
try {
  await logAudit({ ... });
} catch (error) {
  console.error("Failed to log audit event:", error);
  // Continue with the main operation
}
```

### 5. Use Consistent Module Names
```typescript
// Standard module names:
- "accounting"
- "invoices"
- "payments"
- "customers"
- "users"
- "documents"
- "contracts"
```

## Querying Audit Logs

The audit trail UI provides filtering by:
- Search term (user name, entity name, description)
- Action type (CREATE, UPDATE, DELETE, etc.)
- Module (accounting, invoices, etc.)
- Date range (coming soon)

Example query:
```typescript
const logs = await trpc.audit.list.useQuery({
  search: "invoice",
  action: "CREATE",
  module: "accounting",
  limit: 100,
});
```

## Security Considerations

1. **Access Control**: Only admins should access the full audit trail
2. **Data Retention**: Consider implementing log rotation/archival
3. **PII Protection**: Be careful not to log sensitive personal information
4. **Immutability**: Audit logs should never be modified or deleted
5. **Performance**: Use indexes on frequently queried fields (userId, module, createdAt)

## Future Enhancements

- [ ] Automatic audit logging middleware for all mutations
- [ ] Date range filtering
- [ ] Export audit logs to CSV/PDF
- [ ] Real-time audit log streaming
- [ ] Audit log retention policies
- [ ] Anomaly detection and alerts
- [ ] Detailed change visualization (diff view)
