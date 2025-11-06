# ORIGINAL System Complete Documentation
## myweb.systems/demo/ps/admin/

**Crawl Date:** 2025-11-07  
**System Version:** Demo Instance  
**Authentication:** demo@myweb.systems

---

## Navigation Structure

### Main Menu (21 Items)

1. **Dashboard** - Overview widgets, activity feeds, quick stats
2. **Tasks** - Task management with kanban status tracking
3. **Projects** - Project lifecycle management
4. **Accounting** (14 sub-items) - Complete accounting module
5. **Sales** (6 sub-items) - Sales pipeline and invoicing
6. **Expenses** - Expense tracking
7. **Estimate Request** - Customer estimate requests
8. **Subscriptions** - Recurring subscription management
9. **HR records** - Employee/staff management
10. **Timesheets & Leave** - Time tracking and leave requests
11. **Documents** - Document management
12. **Contracts** - Contract lifecycle management
13. **Customers** - Customer database and CRM
14. **Leads** - Lead tracking and conversion
15. **Support** - Customer support ticketing
16. **Flex Form** - Custom form builder
17. **ImportSync** - Data import/export synchronization
18. **Knowledge Base** - Help articles and documentation
19. **Utilities** - System utilities and tools
20. **Reports** - Business intelligence and reporting
21. **Setup** - System configuration and settings

---

## Detailed Page Documentation

### 1. Dashboard (`/`)

**Purpose:** Central overview of business metrics and activities

**Widgets:**
- Storage Limit quota (340 B/10 MB)
- Invoices Awaiting (0 / 0)
- Converted Leads (0 / 0)
- Projects In Progress (0 / 0)
- Tasks Not Finished (0 / 0)

**Tabs:**
- My Tasks (67)
- My Projects (68)
- My Reminders (69)
- Tickets (70)
- Announcements (71)
- Latest Activity (72)

**Table Features:**
- Columns: #, Name, Status, Start Date, Tags, Priority
- Pagination: 10/25/50/100/All
- Search functionality
- Export button
- Empty state: "No entries found"

**Actions:**
- Start Timer
- View all timesheets
- Mark all as read
- Dashboard Options

---

### 2. Tasks (`/tasks`)

**Purpose:** Task management and tracking

**Status Cards (Kanban):**
- Not Started (0) - My Tasks: 0
- In Progress (0) - My Tasks: 0
- Testing (0) - My Tasks: 0
- Awaiting Feedback (0) - My Tasks: 0
- Complete (0) - My Tasks: 0

**Actions:**
- Tasks Overview → (link)
- New Task (button)
- New Filter
- Filters (dropdown)
- Export
- Manipulation (bulk actions)

**Table Columns:**
- # (checkbox for selection)
- Name
- Status
- Start Date
- Due Date
- Assigned to
- Tags
- Priority

**Bulk Actions (Manipulation):**
- Mass Delete
- Change Status
- Change Priority
- Change Assigned to
- Toggle Billable
- Manage Tags

---

### 3. Projects (`/projects`)

**Purpose:** Project lifecycle management

**Status Cards:**
- Not Started (0)
- In Progress (0)
- On Hold (0)
- Cancelled (0)
- Finished (0)

**Actions:**
- New Project
- Filters
- Export

**Table Columns:**
- #
- Project Name
- Customer
- Tags
- Start Date
- Deadline
- Members
- Status

---

### 4. Accounting Module

**Submenu Items (14):**

1. **Dashboard** - Accounting overview
2. **Banking** - Bank account management
3. **Transactions** - Financial transactions
4. **Registers** - Account registers
5. **Bills** - Bill management
6. **Checks** - Check processing
7. **Journal Entry** - Manual journal entries
8. **Transfer** - Fund transfers
9. **Chart of Accounts** - Account structure
10. **Reconcile** - Bank reconciliation
11. **Budget** - Budget planning and tracking
12. **Vendors** - Vendor management
13. **Reports** - Financial reports
14. **Setting** - Accounting configuration

---

### 5. Sales Module

**Submenu Items (6):**

#### 5.1 Proposals (`/sales/proposals`)
- Proposal creation and tracking
- Status management

#### 5.2 Estimates (`/sales/estimates`)
- Quote/estimate generation
- Conversion tracking

#### 5.3 Invoices (`/sales/invoices`)

**Summary Stats:**
- Paid Invoices: QAR0.00
- Past Due Invoices: QAR0.00
- Outstanding Invoices: QAR0.00

**Status Cards:**
- Unpaid (0%) - 0 / 0
- Paid (0%) - 0 / 0
- Partially Paid (0%) - 0 / 0
- Overdue (0%) - 0 / 0
- Draft (0%) - 0 / 0

**Actions:**
- Create New Invoice
- Batch Payments
- Bulk PDF Export
- Toggle Table
- Filters
- Export

**Table Columns:**
- Invoice #
- Amount
- Total Tax
- Date
- Customer
- Project
- Tags
- Due Date
- Status

**Additional Features:**
- Recurring Invoices → (link)

#### 5.4 Payments (`/sales/payments`)
- Payment recording
- Payment reconciliation

#### 5.5 Credit Notes (`/sales/credit-notes`)
- Credit note management
- Refund tracking

#### 5.6 Items (`/sales/items`)
- Product/service catalog
- Pricing management

---

### 6. Customers (`/customers`)

**Purpose:** Customer relationship management

**Expected Features:**
- Customer list with contact information
- Customer groups
- Import/export functionality
- Customer contacts management
- Activity history

---

### 7. Leads (`/leads`)

**Purpose:** Lead tracking and conversion

**Expected Features:**
- Lead pipeline
- Status tracking
- Conversion to customers
- Lead sources
- Lead assignment

---

### 8. Support (`/support`)

**Purpose:** Customer support ticketing

**Expected Features:**
- Ticket creation
- Status tracking (Open, In Progress, Closed)
- Priority levels
- Department assignment
- Ticket replies

---

### 9. HR Records (`/hr`)

**Purpose:** Employee/staff management

**Expected Features:**
- Staff member profiles
- Role assignment
- Department organization
- Employment status

---

### 10. Timesheets & Leave (`/timesheets`)

**Purpose:** Time tracking and leave management

**Expected Features:**
- Timesheet entry
- Timer functionality
- Leave requests
- Approval workflows

---

## Common UI Patterns

### Standard Table Features
- Pagination (10/25/50/100/All)
- Search functionality
- Export button
- Filters
- Bulk selection with checkboxes
- Reload button
- Column sorting

### Standard Actions
- Create/New button (primary action)
- Edit (row action)
- Delete (row action)
- View details (row action)
- Export (table action)
- Filters (table action)

### Status Indicators
- Color-coded status cards
- Badge counts
- Percentage indicators
- Progress tracking

---

## Quick Add Menu

Accessible from top navigation, allows quick creation of:
- Invoice
- Estimate
- Proposal
- Credit Note
- Customer
- Subscription
- Project
- Task
- Lead
- Expense
- Contract
- Goal
- Article
- Ticket
- Survey
- Staff Member
- Event

---

## User Profile Menu

- My Profile
- My Timesheets
- Edit Profile
- Share documents, ideas..
- Logout

---

## Global Features

### Header
- Search bar (global search)
- Quick add menu
- Notifications (with badge count)
- Settings link
- Timer (Start Timer button)
- User profile dropdown

### Sidebar
- Collapsible navigation
- Badge counts on menu items
- Submenu expansion
- Active state highlighting

---

## Technical Observations

### URL Structure
- Base: `https://myweb.systems/demo/ps/admin/`
- Pattern: `/module-name` or `/module-name/sub-module`
- Clean URLs without query parameters for navigation

### Authentication
- Session-based
- Demo credentials: demo@myweb.systems / 381467593
- User info displayed: DEMO ADMIN

### Data State
- Demo instance with no sample data
- All counters show 0
- "No entries found" empty states

---

## Module Priority Classification

### Tier 1 (Core Business Operations)
- Dashboard
- Tasks
- Projects
- Customers
- Invoices
- Estimates
- Proposals

### Tier 2 (Extended Operations)
- Leads
- Support (Tickets)
- HR Records
- Payments
- Timesheets

### Tier 3 (Advanced Features)
- Accounting (full module)
- Subscriptions
- Contracts
- Documents
- Knowledge Base

### Tier 4 (System/Admin)
- Setup
- Reports
- Utilities
- Flex Form
- ImportSync

---

## Next Steps for Parity Verification

1. ✅ Document ORIGINAL system structure
2. ⏳ Crawl CLONE system with same methodology
3. ⏳ Page-by-page comparison
4. ⏳ Feature-by-feature validation
5. ⏳ Generate parity gap report
6. ⏳ Create E2E test suite
7. ⏳ Compile final artifacts

