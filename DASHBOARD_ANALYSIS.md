# Original MyWeb System Dashboard Analysis

## Dashboard Cards/Widgets

### Currently in Our System
1. Total Customers
2. Total Projects
3. Total Tasks
4. Total Invoices
5. Open Tickets
6. Total Estimates
7. Total Proposals
8. Total Leads
9. Total Staff
10. Total Revenue

### Missing from Our System (Need to Add)
1. **Quota** - Storage limit display (e.g., "Storage Limit 340 B/10 MB")
2. **Invoices Awaiting Payment** - Count of unpaid invoices (0 / 0 format)
3. **Converted Leads** - Count of leads converted to customers (0 / 0 format)
4. **Projects In Progress** - Count of active projects (0 / 0 format)
5. **Tasks Not Finished** - Count of incomplete tasks (0 / 0 format)
6. **Invoice Overview** - Detailed breakdown with status badges:
   - Draft (0)
   - Not Sent (0)
   - Unpaid (0)
   - Partially Paid (0)
   - Overdue (0)
   - Paid (0)
7. **Estimate Overview** - Detailed breakdown with status badges:
   - Draft (0)
   - Not Sent (0)
   - Sent (0)
   - Expired (0)
   - Declined (0)
   - Accepted (0)
8. **Proposal Overview** - Detailed breakdown with status badges:
   - Draft (0)
   - Sent (0)
   - Open (0)
   - Revised (0)
   - Declined (0)
   - Accepted (0)
9. **My To Do Items** - Personal todo list widget
10. **Latest to do's** - Recent todo items
11. **Latest finished to do's** - Recently completed todos
12. **Leads Overview** - Visual chart showing Customer vs Lost Leads
13. **Outstanding Invoices** - Total amount (QAR0.00)
14. **Past Due Invoices** - Total amount (QAR0.00)
15. **Paid Invoices** - Total amount (QAR0.00)

### Bottom Tab Navigation
- My Tasks
- My Projects
- My Reminders
- Tickets
- Announcements

## Quick Create Menu (+ Button)

### All Services Available
1. **Invoice** - Create new invoice
2. **Estimate** - Create new estimate
3. **Proposal** - Create new proposal
4. **Credit Note** - Create new credit note
5. **Customer** - Add new customer
6. **Subscription** - Create new subscription
7. **Project** - Create new project
8. **Task** - Add new task
9. **Lead** - Add new lead
10. **Expense of** - Record new expense
11. **Contract** - Create new contract
12. **Goal** - Set new goal
13. **Article** - Write new article (Knowledge Base)
14. **Ticket** - Create support ticket
15. **Survey** - Create new survey
16. **Staff Member** - Add new staff member
17. **Event** - Create new event

## Drag and Drop Functionality

The original system allows users to:
- Drag and drop dashboard widgets to reorder them
- Customize which widgets are visible
- Save different dashboard layouts

## Implementation Plan

### Phase 1: Add Missing Dashboard Cards
- Implement all 15 missing widget types
- Add backend procedures to fetch data for each widget
- Create UI components for each widget type

### Phase 2: Implement Drag and Drop
- Use @dnd-kit/core library (already installed)
- Make dashboard widgets draggable
- Save widget positions to database
- Restore saved positions on load

### Phase 3: Implement Quick Create Menu
- Create QuickCreateMenu component
- Add all 17 service creation dialogs
- Integrate with existing creation forms
- Add keyboard shortcuts (if applicable)

### Phase 4: Bottom Tab Navigation
- Add tab navigation component
- Implement My Tasks, My Projects, My Reminders, Tickets, Announcements tabs
- Fetch and display relevant data for each tab
