# Phase 1 - Core Sales Module - Detailed Tasks

## 1.1 Invoices Management

### Invoice List Page
- [ ] Create Invoices page component (`/client/src/pages/Invoices.tsx`)
- [ ] Add route to App.tsx
- [ ] Add "Invoices" to sidebar navigation
- [ ] Implement summary cards with status filters
  - [ ] Unpaid card/filter
  - [ ] Paid card/filter
  - [ ] Partially Paid card/filter
  - [ ] Overdue card/filter
  - [ ] Draft card/filter
  - [ ] Recurring Invoices link
- [ ] Implement action buttons
  - [ ] Create New Invoice button
  - [ ] Batch Payments button
  - [ ] Bulk PDF Export button
  - [ ] Toggle Table view button
  - [ ] Filters button with dropdown
  - [ ] Export button (CSV, PDF, Print)
  - [ ] Reload button
- [ ] Implement invoice list table
  - [ ] Sortable columns (Invoice #, Amount, Total Tax, Date, Customer, Project, Tags, Due Date, Status)
  - [ ] Status badges with colors
  - [ ] Customer name with link
  - [ ] Project name with link
  - [ ] Tags display
  - [ ] Actions column (View, Edit, Delete, Send, Download PDF)
- [ ] Implement search functionality
- [ ] Implement pagination (10, 25, 50, 100, All)
- [ ] Implement advanced filter system
  - [ ] Create FilterBuilder component
  - [ ] Add rule-based filtering (AND/OR logic)
  - [ ] Filter by: Invoice Number, Total, Sub Total, Invoice Date, Due Date
  - [ ] Filter by: Sent status, Sale Agent, Status, Year
  - [ ] Filter by: Recurring Invoices, No payment records, Payment method
  - [ ] Save custom filters functionality
  - [ ] Load saved filters dropdown

### Create/Edit Invoice Form
- [ ] ✅ Customer selection (already implemented)
- [ ] Invoice number field with auto-generation (INV- prefix)
- [ ] Invoice Date picker
- [ ] Due Date picker
- [ ] "Prevent sending overdue reminders" checkbox
- [ ] Tags input
- [ ] Allowed payment modes checkboxes
- [ ] Currency selection dropdown
- [ ] Sale Agent dropdown
- [ ] Recurring Invoice toggle with settings panel
  - [ ] Frequency dropdown (Daily, Weekly, Monthly, Yearly)
  - [ ] Repeat every X field
  - [ ] Total cycles field
  - [ ] Start date picker
  - [ ] End date picker
- [ ] Discount Type selector (No discount, Percentage, Fixed Amount)
  - [ ] Discount value input
  - [ ] Apply discount to subtotal calculation
- [ ] Admin Note textarea
- [ ] ✅ Item Table (already implemented)
  - [ ] Add "Bill Tasks" button
  - [ ] Implement billable tasks selection modal
  - [ ] Auto-add selected tasks to items
  - [ ] "Show quantity as" radio buttons (Qty, Hours, Qty/H)
- [ ] Client Note textarea
- [ ] Terms & Conditions textarea
- [ ] "Save as Draft" button
- [ ] "Save" button
- [ ] Form validation
- [ ] Success/error notifications

### Recurring Invoices
- [ ] Create Recurring Invoices page
- [ ] List of recurring invoices
- [ ] Create recurring invoice form
- [ ] Edit recurring invoice
- [ ] Delete recurring invoice
- [ ] Pause/Resume recurring invoice
- [ ] View generated invoices from recurring

### Backend - Invoices
- [x] Update invoices table schema in drizzle/schema.ts
  - [ ] Add fields: invoiceNumber, invoiceDate, dueDate, preventReminders
  - [ ] Add fields: tags, allowedPaymentModes, currency, saleAgent
  - [ ] Add fields: discountType, discountValue, adminNote, clientNote, terms
  - [ ] Add fields: status, total, subtotal, totalTax
  - [ ] Add fields: customerId, projectId, recurring settings
- [ ] Create invoice_items table
  - [ ] Fields: id, invoiceId, name, description, quantity, rate, tax, amount
- [ ] Run `pnpm db:push` to apply schema changes
- [ ] Add invoice CRUD functions in server/db.ts
  - [ ] createInvoice()
  - [ ] getInvoices() with filtering
  - [ ] getInvoiceById()
  - [ ] updateInvoice()
  - [ ] deleteInvoice()
  - [ ] getInvoiceStats() (for summary cards)
- [ ] Update invoices router in server/routers.ts
  - [ ] create mutation
  - [ ] list query with filters
  - [ ] getById query
  - [ ] update mutation
  - [ ] delete mutation
  - [ ] stats query
  - [ ] bulkExport mutation

---

## 1.2 Estimates Management

### Estimate List Page
- [ ] Create Estimates page component
- [ ] Add route to App.tsx
- [ ] Add "Estimates" to sidebar navigation
- [ ] Implement status filters (Draft, Sent, Accepted, Declined, Expired)
- [ ] Implement action buttons
  - [ ] Create New Estimate
  - [ ] Bulk actions (Delete, Send, Export)
  - [ ] Export (CSV, PDF)
  - [ ] Filters
- [ ] Implement estimate list table
  - [ ] Sortable columns
  - [ ] Status badges
  - [ ] Convert to Invoice action
  - [ ] Actions (View, Edit, Delete, Send, Download PDF)
- [ ] Search and pagination

### Create/Edit Estimate Form
- [ ] Similar to Invoice form structure
- [ ] Estimate number (EST- prefix)
- [ ] Expiry date picker
- [ ] Estimate status dropdown
- [ ] ✅ Item table (already implemented)
- [ ] Convert to Invoice button (on edit page)
- [ ] Send to Customer button
- [ ] PDF preview functionality

### Backend - Estimates
- [ ] Create estimates table schema
- [ ] Create estimate_items table
- [ ] Run `pnpm db:push`
- [ ] Add estimate CRUD functions
- [ ] Update estimates router
- [ ] Add convertToInvoice mutation

---

## 1.3 Proposals Management

### Proposal List Page
- [ ] Create Proposals page component
- [ ] Add route to App.tsx
- [ ] Add "Proposals" to sidebar navigation
- [ ] Status filters (Draft, Sent, Open, Accepted, Declined)
- [ ] Action buttons
- [ ] Proposal list table
- [ ] Search and pagination

### Create/Edit Proposal Form
- [ ] Subject field
- [ ] ✅ Customer selection (already implemented)
- [ ] Proposal date picker
- [ ] Open till date picker
- [ ] Related field dropdown (Lead, Estimate, etc.)
- [ ] Assigned staff dropdown
- [ ] Tags input
- [ ] Status selection
- [ ] ✅ Item table (already implemented)
- [ ] Rich text editor for proposal content
- [ ] Attachments upload
- [ ] Send to Customer button
- [ ] PDF preview

### Backend - Proposals
- [ ] Create proposals table schema
- [ ] Create proposal_items table
- [ ] Run `pnpm db:push`
- [ ] Add proposal CRUD functions
- [ ] Update proposals router

---

## 1.4 Credit Notes Management

### Credit Notes List Page
- [ ] Create Credit Notes page component
- [ ] Add route to App.tsx
- [ ] Add "Credit Notes" to sidebar navigation
- [ ] Status filters (Open, Closed, Void)
- [ ] Bulk PDF export
- [ ] Data export (CSV, Excel)
- [ ] Credit notes list table
- [ ] Search and pagination

### Create/Edit Credit Note Form
- [ ] Credit Note number (CN- prefix)
- [ ] ✅ Customer selection (already implemented)
- [ ] Related invoice selection
- [ ] Credit Note date picker
- [ ] ✅ Item table (already implemented)
- [ ] Discount application
- [ ] Tax calculation
- [ ] "Save & Send" button
- [ ] "Save" button
- [ ] Admin note
- [ ] Client note

### Backend - Credit Notes
- [ ] Create creditNotes table schema
- [ ] Create creditNote_items table
- [ ] Run `pnpm db:push`
- [ ] Add credit note CRUD functions
- [ ] Update credit notes router

---

## 1.5 Payments Management

### Payments List Page
- [ ] Create Payments page component
- [ ] Add route to App.tsx
- [ ] Add "Payments" to sidebar navigation
- [ ] Payment mode filters
- [ ] Date range filter
- [ ] Customer filter
- [ ] Invoice filter
- [ ] Payments list table
- [ ] Total amount summary
- [ ] Export options

### Record Payment Form
- [ ] Invoice selection dropdown
- [ ] Payment date picker
- [ ] Payment amount input
- [ ] Payment mode selection
- [ ] Transaction ID input
- [ ] Note field
- [ ] Send payment receipt email checkbox

### Backend - Payments
- [ ] Create payments table schema
- [ ] Run `pnpm db:push`
- [ ] Add payment CRUD functions
- [ ] Update payments router
- [ ] Add payment receipt email functionality

---

## 1.6 Items Management

### Items List Page
- [ ] Create Items page component
- [ ] Add route to App.tsx
- [ ] Add "Items" to sidebar navigation
- [ ] Group filter
- [ ] Items list table
  - [ ] Columns: Description, Rate, Tax, Tax2, Unit, Group
  - [ ] Sortable columns
  - [ ] Edit/Delete actions
- [ ] Search functionality
- [ ] Export options

### Create/Edit Item Form
- [ ] Description (short)
- [ ] Long description
- [ ] Rate field
- [ ] Tax 1 selection
- [ ] Tax 2 selection
- [ ] Unit field
- [ ] Item Group selection
- [ ] Warning message: "Changes do not affect existing documents"

### Backend - Items
- [ ] Create items table schema
- [ ] Create itemGroups table schema
- [ ] Run `pnpm db:push`
- [ ] Add item CRUD functions
- [ ] Add item group CRUD functions
- [ ] Update items router

---

## Progress Tracking

**Total Tasks:** 150+  
**Completed:** 0  
**In Progress:** 0  
**Pending:** 150+

---

## Notes

- ✅ marks already completed features
- Each checkbox represents a discrete task
- Mark with ✅ after completion
- Update progress tracking after each session
