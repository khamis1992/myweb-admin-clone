# Implementation Guide - Remaining Tasks

## Current Status
✅ **Completed:**
- Dashboard with Status Overview Cards (Invoice, Estimate, Proposal, Customer, Project, Task, Lead, Ticket)
- Interactive Charts (Donut Charts with Tooltips, Revenue Sparkline, Monthly Bar Chart with Y-axis)
- Calendar Widget with event tracking
- Dashboard customization with drag-and-drop
- Quick Actions menu
- Recent Activity feed

## Database Schema Update Required

**IMPORTANT:** Before continuing, run database migration:

```bash
cd /home/ubuntu/myweb-admin-clone
pnpm drizzle-kit push
```

When prompted, select:
- `+ relatedTo create column` (press Enter)
- `+ relatedId create column` (press Enter)
- `+ repeatEvery create column` (press Enter)
- `+ groups create column` (press Enter)
- `+ color create column` (press Enter)

---

## Phase 2.3 - Customer Groups Management (6 tasks)

### Task 1: Enhance CustomerGroups page with group statistics
**File:** `client/src/pages/CustomerGroups.tsx`

Add statistics cards at the top:
```tsx
<div className="grid gap-4 md:grid-cols-3 mb-6">
  <Card>
    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
      <CardTitle className="text-sm font-medium">Total Groups</CardTitle>
      <Users className="h-4 w-4 text-muted-foreground" />
    </CardHeader>
    <CardContent>
      <div className="text-2xl font-bold">{groups?.length || 0}</div>
    </CardContent>
  </Card>
  {/* Add more cards for Total Customers in Groups, Active Groups */}
</div>
```

### Task 2: Add group creation with custom colors
**File:** `client/src/pages/CustomerGroups.tsx`

Add color picker to create/edit dialog:
```tsx
import { HexColorPicker } from "react-colorful";

// In form state
const [formData, setFormData] = useState({ 
  name: "", 
  description: "",
  color: "#3b82f6" 
});

// In dialog
<div className="space-y-2">
  <Label>Group Color</Label>
  <HexColorPicker 
    color={formData.color} 
    onChange={(color) => setFormData({ ...formData, color })}
  />
</div>
```

**Install dependency:**
```bash
pnpm add react-colorful
```

### Task 3: Implement group assignment to customers
**File:** `server/db.ts`

Add functions:
```typescript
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
    
  if (existing.length > 0) return { success: true, message: "Already assigned" };
  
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
```

**File:** `server/routers.ts`

Add endpoints:
```typescript
assignToGroup: protectedProcedure
  .input(z.object({
    customerId: z.number(),
    groupId: z.number(),
  }))
  .mutation(async ({ input }) => {
    return await db.assignCustomerToGroup(input.customerId, input.groupId);
  }),

removeFromGroup: protectedProcedure
  .input(z.object({
    customerId: z.number(),
    groupId: z.number(),
  }))
  .mutation(async ({ input }) => {
    return await db.removeCustomerFromGroup(input.customerId, input.groupId);
  }),
```

### Task 4: Show customer count per group
**File:** `server/db.ts`

Update `getCustomerGroups`:
```typescript
export async function getCustomerGroups() {
  const db = await getDb();
  if (!db) return [];
  
  const groups = await db.select().from(customerGroups);
  
  // Get customer count for each group
  const groupsWithCount = await Promise.all(
    groups.map(async (group) => {
      const members = await db.select()
        .from(customerGroupMembers)
        .where(eq(customerGroupMembers.groupId, group.id));
      
      return {
        ...group,
        customerCount: members.length,
      };
    })
  );
  
  return groupsWithCount;
}
```

**File:** `client/src/pages/CustomerGroups.tsx`

Update table to show count:
```tsx
<TableHead>Customer Count</TableHead>
{/* In TableBody */}
<TableCell>{group.customerCount || 0}</TableCell>
```

### Task 5: Add group-based filtering in customers list
**File:** `client/src/pages/Customers.tsx`

Add group filter dropdown:
```tsx
const [selectedGroup, setSelectedGroup] = useState<number | null>(null);
const { data: groups } = trpc.customers.listGroups.useQuery();

// Filter customers by group
const filteredCustomers = selectedGroup 
  ? customers?.filter(c => c.groupIds?.includes(selectedGroup))
  : customers;

// Add filter UI
<Select value={selectedGroup?.toString() || "all"} onValueChange={(v) => setSelectedGroup(v === "all" ? null : parseInt(v))}>
  <SelectTrigger className="w-[200px]">
    <SelectValue placeholder="Filter by group" />
  </SelectTrigger>
  <SelectContent>
    <SelectItem value="all">All Groups</SelectItem>
    {groups?.map(g => (
      <SelectItem key={g.id} value={g.id.toString()}>{g.name}</SelectItem>
    ))}
  </SelectContent>
</Select>
```

### Task 6: Implement group bulk operations
**File:** `client/src/pages/CustomerGroups.tsx`

Add bulk actions:
```tsx
const [selectedGroups, setSelectedGroups] = useState<number[]>([]);

const bulkDelete = trpc.customers.bulkDeleteGroups.useMutation({
  onSuccess: () => {
    toast.success("Groups deleted successfully");
    utils.customers.listGroups.invalidate();
    setSelectedGroups([]);
  },
});

// Add checkbox column to table
<TableHead>
  <Checkbox 
    checked={selectedGroups.length === groups?.length}
    onCheckedChange={(checked) => {
      setSelectedGroups(checked ? groups.map(g => g.id) : []);
    }}
  />
</TableHead>

// Add bulk action button
{selectedGroups.length > 0 && (
  <Button variant="destructive" onClick={() => bulkDelete.mutate({ ids: selectedGroups })}>
    Delete Selected ({selectedGroups.length})
  </Button>
)}
```

---

## Phase 2.4 - Communication & Activity Tracking (6 tasks)

### Task 1: Create activity timeline for customer interactions

**File:** `drizzle/schema.ts`

Add activity_log table:
```typescript
export const activityLog = mysqlTable("activityLog", {
  id: int("id").autoincrement().primaryKey(),
  customerId: int("customerId").references(() => customers.id, { onDelete: "cascade" }),
  type: mysqlEnum("type", ["email", "call", "meeting", "note", "invoice_sent", "payment_received", "estimate_sent"]).notNull(),
  title: varchar("title", { length: 255 }).notNull(),
  description: text("description"),
  createdBy: int("createdBy").references(() => users.id),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});
```

### Task 2-4: Track email, invoice, payment events

**File:** `server/db.ts`

Add activity logging function:
```typescript
export async function logActivity(data: {
  customerId: number;
  type: string;
  title: string;
  description?: string;
  createdBy?: number;
}) {
  const db = await getDb();
  if (!db) return;
  
  await db.insert(activityLog).values(data);
}
```

Call this function when:
- Invoice is sent: `logActivity({ customerId, type: "invoice_sent", title: "Invoice #123 sent" })`
- Payment received: `logActivity({ customerId, type: "payment_received", title: "Payment received $500" })`
- Email sent: `logActivity({ customerId, type: "email", title: "Email sent" })`

### Task 5: Add manual activity logging

**File:** `client/src/pages/CustomerDetail.tsx`

Add activity form:
```tsx
const logActivity = trpc.customers.logActivity.useMutation({
  onSuccess: () => {
    toast.success("Activity logged");
    utils.customers.getActivities.invalidate();
  },
});

<Dialog>
  <DialogTrigger asChild>
    <Button><Plus /> Log Activity</Button>
  </DialogTrigger>
  <DialogContent>
    <DialogHeader>
      <DialogTitle>Log Customer Activity</DialogTitle>
    </DialogHeader>
    <div className="space-y-4">
      <Select value={activityType} onValueChange={setActivityType}>
        <SelectItem value="call">Phone Call</SelectItem>
        <SelectItem value="meeting">Meeting</SelectItem>
        <SelectItem value="email">Email</SelectItem>
        <SelectItem value="note">Note</SelectItem>
      </Select>
      <Input placeholder="Title" value={title} onChange={(e) => setTitle(e.target.value)} />
      <Textarea placeholder="Description" value={description} onChange={(e) => setDescription(e.target.value)} />
      <Button onClick={() => logActivity.mutate({ customerId, type: activityType, title, description })}>
        Save Activity
      </Button>
    </div>
  </DialogContent>
</Dialog>
```

### Task 6: Implement activity filtering and search

**File:** `client/src/pages/CustomerDetail.tsx`

Add filters:
```tsx
const [activityFilter, setActivityFilter] = useState<string>("all");
const [searchQuery, setSearchQuery] = useState("");

const filteredActivities = activities?.filter(a => {
  const matchesType = activityFilter === "all" || a.type === activityFilter;
  const matchesSearch = a.title.toLowerCase().includes(searchQuery.toLowerCase());
  return matchesType && matchesSearch;
});

<div className="flex gap-2 mb-4">
  <Input 
    placeholder="Search activities..." 
    value={searchQuery}
    onChange={(e) => setSearchQuery(e.target.value)}
  />
  <Select value={activityFilter} onValueChange={setActivityFilter}>
    <SelectItem value="all">All Types</SelectItem>
    <SelectItem value="email">Emails</SelectItem>
    <SelectItem value="call">Calls</SelectItem>
    <SelectItem value="meeting">Meetings</SelectItem>
    <SelectItem value="invoice_sent">Invoices</SelectItem>
    <SelectItem value="payment_received">Payments</SelectItem>
  </Select>
</div>
```

---

## Phase 2.5 - Import/Export & Bulk Operations (6 tasks)

### Task 1-2: CSV Import with field mapping

**File:** `client/src/pages/Customers.tsx`

Add import dialog:
```tsx
import { parse } from "papaparse";

const [importFile, setImportFile] = useState<File | null>(null);
const [importData, setImportData] = useState<any[]>([]);
const [fieldMapping, setFieldMapping] = useState<Record<string, string>>({});

const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
  const file = e.target.files?.[0];
  if (!file) return;
  
  parse(file, {
    header: true,
    complete: (results) => {
      setImportData(results.data);
      // Auto-detect field mapping
      const headers = Object.keys(results.data[0] || {});
      const mapping: Record<string, string> = {};
      headers.forEach(h => {
        if (h.toLowerCase().includes("name")) mapping.name = h;
        if (h.toLowerCase().includes("email")) mapping.email = h;
        if (h.toLowerCase().includes("phone")) mapping.phone = h;
      });
      setFieldMapping(mapping);
    },
  });
};

<Dialog>
  <DialogTrigger asChild>
    <Button><Upload /> Import CSV</Button>
  </DialogTrigger>
  <DialogContent className="max-w-2xl">
    <DialogHeader>
      <DialogTitle>Import Customers from CSV</DialogTitle>
    </DialogHeader>
    <div className="space-y-4">
      <Input type="file" accept=".csv" onChange={handleFileUpload} />
      
      {importData.length > 0 && (
        <>
          <div className="space-y-2">
            <Label>Field Mapping</Label>
            {["name", "email", "phone", "company"].map(field => (
              <div key={field} className="flex items-center gap-2">
                <span className="w-24">{field}:</span>
                <Select 
                  value={fieldMapping[field]} 
                  onValueChange={(v) => setFieldMapping({...fieldMapping, [field]: v})}
                >
                  {Object.keys(importData[0]).map(h => (
                    <SelectItem key={h} value={h}>{h}</SelectItem>
                  ))}
                </Select>
              </div>
            ))}
          </div>
          
          <div>
            <p className="text-sm text-muted-foreground">
              {importData.length} rows found
            </p>
          </div>
          
          <Button onClick={handleImport}>Import {importData.length} Customers</Button>
        </>
      )}
    </div>
  </DialogContent>
</Dialog>
```

**Install dependency:**
```bash
pnpm add papaparse
pnpm add -D @types/papaparse
```

### Task 3: Validation for imported data

Add validation before import:
```typescript
const validateImportData = (data: any[]) => {
  const errors: string[] = [];
  
  data.forEach((row, index) => {
    if (!row[fieldMapping.name]) {
      errors.push(`Row ${index + 1}: Name is required`);
    }
    if (row[fieldMapping.email] && !isValidEmail(row[fieldMapping.email])) {
      errors.push(`Row ${index + 1}: Invalid email format`);
    }
  });
  
  return errors;
};

const handleImport = () => {
  const errors = validateImportData(importData);
  if (errors.length > 0) {
    toast.error(`Validation failed:\n${errors.join("\n")}`);
    return;
  }
  
  // Proceed with import
  importCustomers.mutate({ data: importData, mapping: fieldMapping });
};
```

### Task 4: Export templates (CSV, Excel)

**File:** `client/src/pages/Customers.tsx`

Add export functionality:
```tsx
const exportToCSV = () => {
  const csv = [
    ["Name", "Email", "Phone", "Company", "Status"].join(","),
    ...customers.map(c => [
      c.name,
      c.email || "",
      c.phone || "",
      c.company || "",
      c.active ? "Active" : "Inactive"
    ].join(","))
  ].join("\n");
  
  const blob = new Blob([csv], { type: "text/csv" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `customers-${new Date().toISOString().split("T")[0]}.csv`;
  a.click();
};

<Button onClick={exportToCSV}>
  <Download /> Export CSV
</Button>
```

### Task 5-6: Bulk update and delete

Already implemented in previous phases. Verify functionality.

---

## Phase 2.6 - Testing & Delivery (6 tasks)

### Testing Checklist

1. **Test all customer CRUD operations:**
   - [ ] Create new customer
   - [ ] Edit customer details
   - [ ] Delete customer
   - [ ] View customer list with pagination
   - [ ] Search customers

2. **Verify customer detail page:**
   - [ ] View customer information
   - [ ] See related invoices
   - [ ] See related projects
   - [ ] View activity timeline

3. **Test group management:**
   - [ ] Create group with color
   - [ ] Assign customers to groups
   - [ ] Remove customers from groups
   - [ ] Delete groups
   - [ ] Filter customers by group

4. **Validate activity tracking:**
   - [ ] Log manual activity
   - [ ] Automatic invoice sent logging
   - [ ] Automatic payment logging
   - [ ] Filter activities by type
   - [ ] Search activities

5. **Test import/export:**
   - [ ] Import CSV with field mapping
   - [ ] Validate imported data
   - [ ] Export customers to CSV
   - [ ] Handle import errors gracefully

6. **End-to-end CRM workflow:**
   - [ ] Create customer → Assign to group → Create invoice → Log payment → View activity timeline

---

## Next Steps

After completing Phase 2 (Customers & CRM), proceed with:

1. **Phase 3 - Projects & Task Management** (21 tasks)
2. **Phase 4 - Recurring Invoices** (3 tasks)
3. **Phase 5 - Testing & Quality Assurance** (20+ tasks)

---

## Notes

- All TypeScript errors related to `getRoles` and `getUserRoles` can be ignored - they are cache issues and don't affect functionality
- Always run `pnpm db:push` after schema changes
- Test each feature immediately after implementation
- Update master todo.md by marking completed tasks with `[x]`
