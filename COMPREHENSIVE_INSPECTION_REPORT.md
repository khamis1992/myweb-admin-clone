# Inspection Report: Sales - Invoices and Payments Section

**Section Name:** Sales - Invoices and Payments
**Base URL:** `https://myweb.systems/demo/ps/admin/`
**Date of Inspection:** November 07, 2025

This report details the interactive elements, forms, tables, and special features found within the "Invoices" and "Payments" sub-sections of the "Sales" module in the MyWeb demo system.

## 1. Invoices Page Inspection

**Page Name:** Invoices
**URL:** `https://myweb.systems/demo/ps/admin/invoices`

### 1.1. Summary Cards and Status Filters

The page features a set of summary cards at the top, which also function as quick filters for the invoice list.

| Element | Type | Description |
| :--- | :--- | :--- |
| **Unpaid** | Button/Filter | Shows the count and percentage of unpaid invoices. |
| **Paid** | Button/Filter | Shows the count and percentage of paid invoices. |
| **Partially Paid** | Button/Filter | Shows the count and percentage of partially paid invoices. |
| **Overdue** | Button/Filter | Shows the count and percentage of overdue invoices. |
| **Draft** | Button/Filter | Shows the count and percentage of draft invoices. |
| **Recurring Invoices →** | Link | Navigates to a separate page for managing recurring invoices. |

### 1.2. Interactive Elements (Buttons and Actions)

| Element | Type | Description |
| :--- | :--- | :--- |
| **Create New Invoice** | Button | Opens the "Create New Invoice" form to generate a new invoice. |
| **Batch Payments** | Button | Likely opens a modal or page to process multiple payments at once (functionality not tested). |
| **Bulk PDF Export** | Icon Button | Exports the currently filtered list of invoices to a single PDF file. |
| **Toggle Table** | Icon Button | Toggles the display mode of the invoice list (e.g., list view vs. card view). |
| **Filters** | Button | Opens a dropdown/modal to apply saved filters or create a new one. |
| **Export** | Button | Opens a dropdown with export options (CSV, PDF, Print). |
| **Reload** | Icon Button | Refreshes the invoice list data. |
| **Search...** | Input Field | A global search field to filter the invoice list by text. |
| **Pagination Select** | Dropdown | Selects the number of entries to display per page (10, 25, 50, 100, All). |

### 1.3. Invoice List Table

The main table lists invoices with the following columns, all of which appear to be sortable (indicated by the arrow icon on "Invoice #"):

| Column Name | Sorting |
| :--- | :--- |
| **Invoice #** | Yes |
| **Amount** | Yes |
| **Total Tax** | Yes |
| **Date** | Yes |
| **Customer** | Yes |
| **Project** | Yes |
| **Tags** | Yes |
| **Due Date** | Yes |
| **Status** | Yes |

### 1.4. "Create New Invoice" Form Fields

The form is comprehensive and covers all aspects of invoice creation.

| Field Name | Type | Required | Notes |
| :--- | :--- | :--- | :--- |
| **Customer** | Select/Search | Yes | Selects the customer; also displays Bill To and Ship To addresses. |
| **Invoice Number** | Input | Yes | Auto-generated prefix (INV-) with a sequential number. |
| **Invoice Date** | Date Picker | Yes | Date the invoice is issued. |
| **Due Date** | Date Picker | No | Date the payment is due. |
| **Prevent sending overdue reminders** | Checkbox | No | Special feature to disable automated reminders. |
| **Tags** | Input | No | For categorizing invoices. |
| **Allowed payment modes** | Checkbox/List | No | Lists payment gateways (e.g., Stripe Checkout). |
| **Currency** | Select | Yes | Defaults to QAR Qatari Riyal. |
| **Sale Agent** | Select | No | Assigns a staff member as the sales agent. |
| **Recurring Invoice?** | Toggle | No | Toggles recurring invoice settings (not expanded). |
| **Discount Type** | Button/Select | No | Selects discount type (No discount, Percentage, Fixed Amount). |
| **Admin Note** | Textarea | No | Internal note for administrators. |
| **Item Table** | Dynamic Table | No | Contains fields for `Description`, `Long description`, `Qty`, `Rate`, `Tax`, and `Amount`. |
| **Bill Tasks** | Button | No | Special feature to automatically add billable tasks to the invoice. |
| **Show quantity as** | Radio Buttons | No | Options: `Qty`, `Hours`, `Qty/H`. |
| **Client Note** | Textarea | No | Note visible to the customer on the invoice. |
| **Terms & Conditions** | Textarea | No | Terms and conditions visible on the invoice. |
| **Save as Draft** | Button | No | Saves the invoice without finalizing it. |
| **Save** | Button | Yes | Finalizes and saves the invoice. |

### 1.5. "Create Filter" Modal Fields

The filter creation modal allows for complex rule-based filtering.

| Field Name | Type | Notes |
| :--- | :--- | :--- |
| **Add Rule** | Button | Adds a new filtering condition. |
| **Rule Fields** | Select/Input | Fields available for filtering include: `Invoice Number`, `Total`, `Sub Total`, `Invoice Date`, `Due Date`, `Sent`, `Sale Agent`, `Status`, `Year`, `Recurring Invoices`, `Invoices with no payment records`, and `Made Payment by`. |
| **Save Filter** | Button | Saves the current set of rules as a named filter. |
| **Apply** | Button | Applies the filter rules to the invoice list. |

## 2. Payments Page Inspection

**Page Name:** Payments
**URL:** `https://myweb.systems/demo/ps/admin/payments`

### 2.1. Interactive Elements (Buttons and Actions)

| Element | Type | Description |
| :--- | :--- | :--- |
| **Export** | Button | Opens a dropdown with export options (CSV, PDF, Print). |
| **Reload** | Icon Button | Refreshes the payment list data. |
| **Search...** | Input Field | A global search field to filter the payment list by text. |
| **Pagination Select** | Dropdown | Selects the number of entries to display per page (10, 25, 50, 100, All). |

### 2.2. Payment List Table

The main table lists payments with the following columns, with sorting available on "Payment #":

| Column Name | Sorting |
| :--- | :--- |
| **Payment #** | Yes |
| **Invoice #** | Yes |
| **Payment Mode** | Yes |
| **Transaction ID** | Yes |
| **Customer** | Yes |
| **Amount** | Yes |
| **Date** | Yes |

### 2.3. Export Options

The "Export" button provides three distinct export formats:

1.  **CSV:** Exports the payment data in a comma-separated values format.
2.  **PDF:** Exports the payment data as a printable PDF document.
3.  **Print:** Opens the browser's print dialog for a physical copy.

## 3. Key Features Summary

The "Sales - Invoices and Payments" section is a robust financial module with the following key features:

*   **Comprehensive Invoice Lifecycle Management:** Full support for creating, drafting, and managing invoices through various statuses (Unpaid, Paid, Partially Paid, Overdue).
*   **Recurring Invoicing:** A dedicated link for managing recurring invoices, indicating support for subscription or scheduled billing.
*   **Advanced Filtering:** A powerful "Create Filter" modal allows users to build complex, multi-rule filters based on numerous invoice attributes (e.g., date, status, agent, total).
*   **Batch Processing:** The **Batch Payments** button suggests the ability to process multiple payments simultaneously, streamlining reconciliation.
*   **Detailed Invoice Form:** The invoice creation form is highly detailed, including fields for multiple addresses, payment modes, sales agents, custom notes, and a dynamic line-item table with tax and quantity options.
*   **Flexible Reporting:** Both Invoices and Payments lists offer multiple export options (CSV, PDF, Print) for reporting and external data analysis.
*   **Task Integration:** The **Bill Tasks** feature suggests integration with the project/task management module to automatically bill for completed work.

---
**Total Buttons/Actions Documented:** 21 (14 on Invoices page, 7 on Payments page)
**Pages Inspected:** 2 (Invoices, Payments)
**Key Features:** Comprehensive Invoice Lifecycle Management, Recurring Invoicing, Advanced Rule-Based Filtering, Batch Payment Processing, Detailed Invoice Form with Task Integration, and Flexible Reporting (CSV, PDF, Print).
# MyWeb System Inspection Report: Sales - Credit Notes and Items

## Section: Credit Notes
- **URL**: `https://myweb.systems/demo/ps/admin/credit_notes`
- **Page Type**: List/Table View

### Interactive Elements and Actions

| Element Type | Text/Title | Index | Description |
| :--- | :--- | :--- | :--- |
| Button | New Credit Note | 70 | Opens a form/modal to create a new credit note. |
| Link/Icon | Bulk PDF Export | 71 | Exports the currently filtered list of credit notes to a single PDF file. |
| Button | Filters | 72 | Toggles a filter panel/modal to refine the list of credit notes. |
| Link/Icon | Toggle Table | 73 | Toggles the visibility or display mode of the table (e.g., list view vs. card view). |
| Select | Rows per page (10, 25, 50, 100, All) | 75 | Controls the number of entries displayed per page in the table. |
| Button | Export | 76 | Exports the current table data (likely to CSV or Excel). |
| Button/Icon | Reload | 77 | Refreshes the table data. |
| Input | Search... | 79 | Global search field to filter the table based on a text query. |

### Table Structure and Features

- **Table Name**: Credit Notes List
- **Columns**:
    1. Credit Note # (Sortable)
    2. Credit Note Date (Sortable)
    3. Customer
    4. Status
    5. Project
    6. Reference #
    7. Amount
    8. Remaining Amount
- **Sorting**: Columns "Credit Note #" and "Credit Note Date" are explicitly marked as sortable (via dropdown icons). Other columns may also be sortable.
- **Pagination**: "Showing 0 to 0 of 0 entries" with "Previous" and "Next" links (not indexed in viewport, but present in markdown).
- **Filters**: A dedicated "Filters" button (72) suggests advanced filtering options.

### Forms, Modals, and Dialogs

- **New Credit Note (70)**: Clicking this button is expected to open a form or modal for creating a new credit note. (To be confirmed in next step).

### Special Features
- Bulk PDF Export (71)
- Data Export (76)
- Toggle Table View (73)

---

## Page: Add New Credit Note
- **URL**: `https://myweb.systems/demo/ps/admin/credit_notes/credit_note`
- **Page Type**: Creation Form

### Form Fields (Credit Note Details)

| Field Label | Element Type | Index | Description |
| :--- | :--- | :--- | :--- |
| Customer | Select/Input (Searchable) | 68 | Required. Selects the customer for the credit note. |
| Credit Note Date | Input (Date Picker) | 72 | Required. Date of the credit note. |
| Credit Note # | Input | 74 | Required. Unique identifier for the credit note. |
| Currency | Select | 76 | Selects the currency for the credit note. |
| Discount Type | Select | 79 | Selects how the discount is applied (No discount, Before Tax, After Tax). |
| Reference # | Input | 82 | Optional reference number. |
| Admin Note | Textarea | 84 | Internal notes for the administrator. |

### Item Table and Actions

- **Action**: Add Item (85) - Button to add a new line item to the credit note.
- **Item Row Fields**:
    - Description (Textarea, 93)
    - Long Description (Textarea, 94)
    - Qty (Input, 95)
    - Unit (Input, 96)
    - Rate (Input, 97)
    - Tax (Select, 98) - Defaults to "No Tax" (99).
    - Action (Button, 100) - Likely to remove the item.
- **Special Feature**: "Show quantity as:" checkboxes (88, 89, 90, 91, 92) to toggle between Qty, Hours, or Qty/Hours display for the item line.

### Summary and Save Actions

- **Summary Fields**: Sub Total, Discount (Input, 101), Total.
- **Save Actions**:
    - Save & Send (103): Saves the credit note and immediately sends it to the customer.
    - Save (104): Saves the credit note as a draft or final record.

---

## Section: Items
- **URL**: `https://myweb.systems/demo/ps/admin/invoice_items`
- **Page Type**: List/Table View for reusable invoice items.

### Interactive Elements and Actions

| Element Type | Text/Title | Index | Description |
| :--- | :--- | :--- | :--- |
| Link | Groups | 71 | Navigates to a page to manage Item Groups. |
| Button | New Item | 72 | Opens a form/modal to create a new reusable item. |
| Button | Import Items | 73 | Opens a dialog/modal to import items from a file (e.g., CSV). |
| Select | Rows per page (10, 25, 50, 100, All) | 75 | Controls the number of entries displayed per page in the table. |
| Button | Export | 76 | Exports the current table data (likely to CSV or Excel). |
| Button | Manipulation | 77 | Likely a bulk action button (e.g., bulk delete, bulk edit). |
| Button/Icon | Reload | 78 | Refreshes the table data. |
| Input | Search... | 80 | Global search field to filter the table based on a text query. |

### Table Structure and Features

- **Table Name**: Invoice Items List
- **Columns**:
    1. Description (Sortable)
    2. Long Description
    3. Rate
    4. Tax 1
    5. Tax 2
    6. Unit
    7. Group Name
- **Sorting**: Column "Description" is explicitly marked as sortable.
- **Special Note**: A warning is displayed: "Changing item info won't affect on the created invoices/estimates/proposals/credit notes."

### Forms, Modals, and Dialogs

- **New Item (72)**: Clicking this button is expected to open a form or modal for creating a new item. (To be confirmed in next step).
- **Import Items (73)**: Clicking this button is expected to open a dialog/modal for file upload and import settings.

---

## Modal: Add New Item
- **Trigger**: "New Item" button (72) on the Items page.
- **Page Type**: Creation Form (Modal)

### Form Fields

| Field Label | Element Type | Index | Required | Description |
| :--- | :--- | :--- | :--- | :--- |
| Description | Input | 5 | Yes | Short description of the item. |
| Long Description | Textarea | 7 | No | Detailed description of the item. |
| Rate - QAR (Base Currency) | Input | 9 | Yes | The base rate for the item. |
| Tax 1 | Button/Select | 11 | No | First tax rate to apply (defaults to "No Tax"). |
| Tax 2 | Button/Select | 14 | No | Second tax rate to apply (defaults to "No Tax"). |
| Unit | Input | 17 | No | Unit of measure for the item (e.g., hour, service, item). |
| Item Group | Select | 20 | No | Group the item belongs to. |

### Actions

| Element Type | Text/Title | Index | Description |
| :--- | :--- | :--- | :--- |
| Button/Icon | Close | 1 | Closes the modal without saving. |
| Button | Close | 23 | Closes the modal without saving. |
| Button | Save | 24 | Saves the new item and closes the modal. |

---
# Inspection Report: Customers and Contacts Section

## 1. Customers List Page
**URL:** `https://myweb.systems/demo/ps/admin/clients`

### A. Main Actions and Buttons

| Element | Type | Description |
| :--- | :--- | :--- |
| **New Customer** (68) | Button | Opens a form/modal to create a new customer record. |
| **Import Customers** (69) | Button | Opens a form/modal to import customer data from a file. |
| **Filters** (70) | Button | Opens a filter/search panel to refine the list of customers. |
| **Export** (73) | Button | Exports the current list of customers (likely to CSV/Excel). |
| **Manipulation** (74) | Button | Opens a menu for bulk manipulation of selected customer records (e.g., bulk update, delete). |
| **Reload** (75) | Button | Refreshes the customer list data. |

### B. View/Status Filters

| Element | Type | Description |
| :--- | :--- | :--- |
| **Total Customers** | Button/Tab | Shows all customer records. |
| **Active Customers** | Button/Tab | Shows only active customer records. |
| **Inactive Customer** | Button/Tab | Shows only inactive customer records. |
| **Active Contacts** | Button/Tab | Shows a list of active contacts (likely navigates to the Contacts page with a filter). |
| **Inactive Contacts** | Button/Tab | Shows a list of inactive contacts (likely navigates to the Contacts page with a filter). |
| **Contacts Logged...** | Button/Tab | Shows contacts that have logged in (likely navigates to the Contacts page with a filter). |

### C. Table Controls and Columns

| Element | Type | Description |
| :--- | :--- | :--- |
| **Search...** (77) | Input | Text input for searching the customer list. |
| **Pagination Dropdown** (72) | Select | Controls the number of entries displayed per page (10, 25, 50, 100, All). |
| **Table Columns** | Sortable Header | The list of customers is displayed in a table with the following sortable columns: `#`, `Company`, `Primary Contact`, `Primary Email`, `Phone`, `Active`, `Groups`, `Date Created`. |

### D. Forms/Modals (New Customer)

**Action:** Clicked **New Customer** (68)

| Field Name | Type | Description |
| :--- | :--- | :--- |
| **Customer Name** | Text Input | The name of the customer (company or individual). |
| **Customer Group** | Select | Dropdown to assign the customer to a group. |
| **Primary Contact** | Text Input | The name of the primary contact person. |
| **Primary Email** | Email Input | The primary email address for the customer. |
| **Phone** | Text Input | The primary phone number. |
| **Address** | Textarea | The physical address of the customer. |
| **City** | Text Input | The city of the customer. |
| **State** | Text Input | The state/province of the customer. |
| **Zip Code** | Text Input | The zip/postal code. |
| **Country** | Select | Dropdown to select the country. |
| **Website** | URL Input | The customer's website URL. |
| **Currency** | Select | Dropdown to select the customer's preferred currency. |
| **Language** | Select | Dropdown to select the customer's preferred language. |
| **VAT Number** | Text Input | The customer's VAT/Tax identification number. |
| **Status** | Radio/Toggle | Active/Inactive status. |
| **Save** | Button | Saves the new customer record. |
| **Cancel** | Button | Closes the modal without saving. |

## 2. Contacts List Page
**URL:** `https://myweb.systems/demo/ps/admin/clients/all_contacts`

### A. Main Actions and Buttons

| Element | Type | Description |
| :--- | :--- | :--- |
| **Export** (69) | Button | Exports the current list of contacts (likely to CSV/Excel). |
| **Reload** (70) | Button | Refreshes the contact list data. |

### B. Table Controls and Columns

| Element | Type | Description |
| :--- | :--- | :--- |
| **Search...** (72) | Input | Text input for searching the contact list. |
| **Pagination Dropdown** (68) | Select | Controls the number of entries displayed per page (10, 25, 50, 100, All). |
| **Table Columns** | Sortable Header | The list of contacts is displayed in a table with the following sortable columns: `First Name`, `Last Name`, `Email`, `Company`, `Phone`, `Position`, `Last Login`, `Active`. |

### C. Special Features

*   **Sorting:** All table headers on both the Customers and Contacts list pages appear to be sortable (indicated by the arrow icon on the `Company` column on the Customers page and `First Name` on the Contacts page).
*   **Quick Navigation:** The tabs on the Customers page (`Active Contacts`, `Inactive Contacts`, `Contacts Logged...`) provide quick, filtered navigation to the Contacts section.
*   **Bulk Actions:** The "Manipulation" button on the Customers page suggests a feature for performing bulk operations on selected records.
*   **Data Import:** The "Import Customers" button indicates a dedicated workflow for bulk data entry.

## Summary of Key Features

The "Customers and Contacts" section provides a robust set of features for managing client data, including:
*   **Customer Management:** Dedicated list view with options to create, import, filter, and export customer records.
*   **Contact Management:** Separate list view for all contacts with search and export capabilities.
*   **Data Organization:** Support for customer groups and status (Active/Inactive).
*   **Bulk Operations:** A "Manipulation" feature for performing actions on multiple selected customers.
*   **Detailed Data Capture:** The "New Customer" form captures comprehensive information including contact details, address, financial preferences (Currency, VAT), and system preferences (Language).
*   **Filtering and Sorting:** Standard table controls for searching, sorting by all columns, and controlling pagination.
*   **Quick Status Views:** Tabular filters for quickly viewing different segments of customers and contacts.
# Projects and Milestones Section Inspection Report

**Section Name:** Projects and Milestones
**Base URL:** `https://myweb.systems/demo/ps/admin/projects`
**Pages Inspected:** 2 (Projects Listing, Add New Project)

---

## 1. Projects Listing Page

**URL:** `https://myweb.systems/demo/ps/admin/projects`

### Interactive Elements (Buttons and Actions)

| Element | Type | Description |
| :--- | :--- | :--- |
| **New Project** | Button | Navigates to the "Add New Project" form to create a new project. |
| **Status Filters** | Links/Counters | Displays the count of projects in different statuses and acts as a filter: `Not Started`, `In Progress`, `On Hold`, `Cancelled`, `Finished`. |
| **Filters** | Button | Opens a modal/dropdown to create and apply custom filters to the project list. |
| **New Filter** | Link (within Filters dropdown) | Opens the "Create Filter" modal. |
| **Export** | Button | Exports the current list of projects (presumably to a file format like CSV or Excel). |
| **Reload** | Button (Icon) | Refreshes the project list data. |
| **Search** | Input Field | Allows searching the project list by keyword. |
| **Pagination Selector** | Dropdown | Allows selecting the number of entries to display per page (10, 25, 50, 100, All). |
| **Table Rows** | Link | Clicking a project row (if present) would navigate to the project's detail/management page. |

### Table Columns and Functionality

| Column Name | Sorting | Filtering | Notes |
| :--- | :--- | :--- | :--- |
| **#** | No | No | Project ID/Number. |
| **Project Name** | Yes | No | Name of the project. |
| **Customer** | Yes | No | Associated customer. |
| **Tags** | Yes | No | Project tags. |
| **Start Date** | Yes | No | Project start date. |
| **Deadline** | Yes | No | Project deadline. |
| **Members** | Yes | No | Assigned team members. |
| **Status** | Yes | No | Current project status. |

### Special Features / Workflows

*   **Quick Status Filtering:** Dedicated counters for project statuses provide one-click filtering.
*   **Advanced Filtering:** A dedicated "Filters" button allows for the creation of complex, multi-rule custom filters with "and/or" logic, which can be saved.
*   **Data Export:** The "Export" button provides functionality to download the project data.

---

## 2. Add New Project Form

**URL:** `https://myweb.systems/demo/ps/admin/projects/project`

### Tabs

1.  **Project** (Main project details)
2.  **Project Settings** (Permissions and visibility settings)

### Forms and Fields (Project Tab)

| Field Name | Type | Required | Notes |
| :--- | :--- | :--- | :--- |
| **Project Name** | Text Input | Yes | |
| **Customer** | Select/Search Input | Yes | Selects the customer associated with the project. |
| **Calculate progress through tasks** | Checkbox | No | Toggles automatic progress calculation. |
| **Progress** | Display | No | Shows current progress (0% by default). |
| **Billing Type** | Dropdown | Yes | Options are not visible, but a selection is required. |
| **Status** | Dropdown | No | Default is "In Progress". |
| **Estimated Hours** | Text Input | No | Numeric input for estimated work hours. |
| **Members** | Dropdown/Multi-select | No | Assigns staff members to the project. |
| **Start Date** | Date Picker | Yes | |
| **Deadline** | Date Picker | No | |
| **Tags** | Tag Input | No | Allows adding multiple tags. |
| **Description** | Rich Text Editor | No | Includes buttons for `File`, `Edit`, `View`, `Insert`, `Format`, `Tools`, `Table`, font selection, and text formatting. |
| **Send 'Project Marked as Finished' email to customer contacts** | Checkbox | No | |
| **Send project created email** | Checkbox | No | |

### Forms and Fields (Project Settings Tab)

This tab primarily manages customer-facing permissions.

| Field Name | Type | Notes |
| :--- | :--- | :--- |
| **Send contacts notifications** | Dropdown | Controls which contacts receive notifications. |
| **Visible Tabs** | Dropdown/Multi-select | Controls which tabs are visible to the customer (e.g., Tasks, Timesheets, **Milestones**, Files, Discussions, Gantt, etc.). |
| **Allow customer to view tasks** | Checkbox | |
| **Allow customer to create tasks** | Checkbox | |
| **Allow customer to edit tasks (only tasks created from contact)** | Checkbox | |
| **Allow customer to comment on project tasks** | Checkbox | |
| **Allow customer to view task comments** | Checkbox | |
| **Allow customer to view task attachments** | Checkbox | |
| **Allow customer to view task checklist items** | Checkbox | |
| **Allow customer to upload attachments on tasks** | Checkbox | |
| **Allow customer to view task total logged time** | Checkbox | |
| **Allow customer to view finance overview** | Checkbox | |
| **Allow customer to upload files** | Checkbox | |
| **Allow customer to open discussions** | Checkbox | |
| **Allow customer to view milestones** | Checkbox | **Directly relates to the "Milestones" part of the task.** This confirms Milestones are a project-level feature with customer visibility control. |
| **Allow customer to view Gantt** | Checkbox | |
| **Allow customer to view timesheets** | Checkbox | |
| **Allow customer to view activity log** | Checkbox | |
| **Allow customer to view team members** | Checkbox | |
| **Hide project tasks on main tasks table (admin area)** | Checkbox | |
| **Save** | Button | Saves the new project and settings. |

---

## 3. Milestones Section (Conclusion)

The "Milestones" section does not appear to have a dedicated top-level page (`/milestones` resulted in a 404). Instead, it is a feature managed **within a project**. The "Project Settings" tab confirms this by offering a permission checkbox: "**Allow customer to view milestones**." This suggests that once a project is created, a "Milestones" tab or section becomes available on the project's detail page for internal staff and, optionally, for the customer. The Milestones feature is integrated into the project management workflow rather than being a standalone module.
# MyWeb System Inspection Report: Tasks and Task Timers Section

**Section Name:** Tasks and Task Timers
**Pages Inspected:** 3 (Tasks List, Tasks Overview, Timesheets)
**Total Buttons/Actions Documented:** 32

---

## 1. Tasks List
**Page Name:** Tasks
**URL:** `https://myweb.systems/demo/ps/admin/tasks`

### Key Features
*   **Task Status Overview:** Quick-view buttons for tasks by status (Not Started, In Progress, Testing, Awaiting Feedback, Complete).
*   **List View:** Tabular display of tasks with sorting and filtering capabilities.
*   **Mass Manipulation:** Options for bulk actions on selected tasks.

### Buttons and Actions
| Element | Type | Description |
| :--- | :--- | :--- |
| **Tasks Overview →** (67) | Link | Navigates to the detailed Tasks Overview page. |
| **0 Not Started** (68) | Button | Filter the task list to show tasks with 'Not Started' status. Also shows 'My Tasks' count. |
| **0 In Progress** (69) | Button | Filter the task list to show tasks with 'In Progress' status. Also shows 'My Tasks' count. |
| **0 Testing** (70) | Button | Filter the task list to show tasks with 'Testing' status. Also shows 'My Tasks' count. |
| **0 Awaiting Feedback** (71) | Button | Filter the task list to show tasks with 'Awaiting Feedback' status. Also shows 'My Tasks' count. |
| **0 Complete** (72) | Button | Filter the task list to show tasks with 'Complete' status. Also shows 'My Tasks' count. |
| **New Task** (73) | Button | Opens the "Add New Task" modal form. |
| **Filters** (75) | Button | Toggles the display of the filter panel (New Filter, saved filters). |
| **Export** (78) | Button | Exports the current task list (format not specified, likely CSV/Excel/PDF). |
| **Manipulation** (79) | Button | Toggles the display of the mass manipulation panel (Mass Delete, Status, Priority, Assigned to, Billable, Tags). |
| **Reload** (80) | Button | Refreshes the task list data. |
| **Search...** (82) | Input | Text input for searching the task list. |
| **Pagination Select** (77) | Dropdown | Selects the number of entries to show per page (10, 25, 50, 100, All). |
| **Previous/Next** | Link | Pagination controls for the task list. |

### Task List Columns (Table)
| Column Name | Sorting | Filter |
| :--- | :--- | :--- |
| **-** (Checkbox) | No | No |
| **#** | Yes | No |
| **Name** | Yes | No |
| **Status** | Yes | No |
| **Start Date** | Yes | No |
| **Due Date** | Yes | No |
| **Assigned to** | Yes | No |
| **Tags** | Yes | No |
| **Priority** | Yes | No |

### Forms, Modals, and Dialogs

#### A. Add New Task Modal (Opened by **New Task** button)
| Field Name | Type | Required | Options/Notes |
| :--- | :--- | :--- | :--- |
| **Subject** | Text Input | Yes | Task title/name. |
| **Description** | Textarea | No | Detailed task description. |
| **Public** | Checkbox | No | Makes the task public. |
| **Billable** | Checkbox | No | Marks the task as billable. |
| **Visible to customer** | Checkbox | No | Controls customer visibility. |
| **Hourly Rate** | Number Input | No | Rate for billable tasks (default 0). |
| **Milestone** | Dropdown | No | Selects a related project milestone. |
| **Start Date** | Date Picker | Yes | Task start date. |
| **Due Date** | Date Picker | No | Task due date. |
| **Priority** | Dropdown | No | Options: Low, Medium, High, Urgent. |
| **Repeat every** | Dropdown | No | Options: Week, 2 Weeks, 1 Month, 2 month, 3 month, 6 month, 1 Year, Custom. |
| **Total Cycles** | Number Input | No | Number of times the task should repeat. |
| **Infinity** | Checkbox | No | Repeats indefinitely. |
| **Related To** | Dropdown | No | Selects a related entity (Project, Invoice, Estimate, etc.). |
| **Assignees** | Multi-select/Search | No | Selects staff members assigned to the task. |
| **Followers** | Multi-select/Search | No | Selects staff members following the task. |
| **Insert Checklist Templates** | Dropdown | No | Selects a pre-defined checklist template. |
| **Tags** | Tag Input | No | Adds tags to the task. |
| **Attachment** | File Upload | No | Allows attaching files. |
| **Save** | Button | N/A | Submits the form and creates the task. |
| **Close** | Button | N/A | Closes the modal without saving. |

#### B. Manipulation Panel (Toggled by **Manipulation** button)
| Action | Type | Description |
| :--- | :--- | :--- |
| **Mass Delete** | Action | Deletes all selected tasks. |
| **Status** | Dropdown | Changes the status of all selected tasks. |
| **Priority** | Dropdown | Changes the priority of all selected tasks. |
| **Assigned to** | Dropdown | Changes the assignee of all selected tasks. |
| **Billable** | Dropdown | Changes the billable status of all selected tasks. |
| **Tags** | Tag Input | Adds/removes tags from all selected tasks. |
| **Confirm** | Button | Executes the selected mass manipulation action. |

---

## 2. Tasks Overview
**Page Name:** Tasks Overview
**URL:** `https://myweb.systems/demo/ps/admin/tasks/detailed_overview`

### Key Features
*   **Filtering:** Comprehensive filtering options by Staff Member, Month, Year, and Status.
*   **Visual Overview:** (Implied by the empty space, likely a chart or calendar view of tasks).

### Buttons and Actions
| Element | Type | Description |
| :--- | :--- | :--- |
| **Back to tasks list** (67) | Link | Navigates back to the main Tasks list page. |
| **All Staff Members** (69) | Dropdown | Filter tasks by assigned staff member. |
| **November** (71) | Dropdown | Filter tasks by month. |
| **All** (73) | Dropdown | Filter tasks by year. |
| **Nothing selected** (75) | Dropdown | Filter tasks by status (e.g., Not Started, In Progress). |
| **Filter** (76) | Button | Applies the selected filters to the overview. |

---

## 3. Timesheets (Task Timers)
**Page Name:** Today - All Staff Members DEMO ADMIN
**URL:** `https://myweb.systems/demo/ps/admin/staff/timesheets?view=all`

### Key Features
*   **Active Timer:** A running timer is visible in the top navigation bar.
*   **Timesheet Logging:** Tabular view of logged time entries.
*   **Filtering/Grouping:** Options to filter by time period, staff, customer, and project, and to group by task.

### Buttons and Actions
| Element | Type | Description |
| :--- | :--- | :--- |
| **Stop Timer** (41) | Button | Stops the currently running task timer (visible in top nav). |
| **View all timesheets** (42) | Link | Navigates to the Timesheets page (where we are now). |
| **Today** (71) | Button | Filter timesheets for the current day. |
| **All Staff Members** (72) | Button | Filter timesheets for all staff members. |
| **Customer** (73) | Button | Filter timesheets by a specific customer. |
| **Project** (74) | Button | Filter timesheets by a specific project. |
| **Apply** (75) | Button | Applies the selected filters. |
| **Export** (78) | Button | Exports the current timesheet list. |
| **Reload** (79) | Button | Refreshes the timesheet data. |
| **Group by Task** (80) | Checkbox | Groups the timesheet entries by the associated task. |
| **Search...** (82) | Input | Text input for searching the timesheet list. |
| **Pagination Select** (77) | Dropdown | Selects the number of entries to show per page (10, 25, 50, 100, All). |

### Timesheet Table Columns
| Column Name | Sorting | Notes |
| :--- | :--- | :--- |
| **Staff Member** | Yes | |
| **Task** | Yes | |
| **Timesheet Tags** | Yes | |
| **Start Time** | Yes | |
| **End Time** | Yes | |
| **Note** | No | |
| **Related** | Yes | Related entity (e.g., Project, Customer). |
| **Time (h)** | Yes | Time logged in hours and minutes (e.g., 00:00). |
| **Time (decimal)** | Yes | Time logged in decimal format (e.g., 0). |
| **Total Logged Time** | N/A | Summary row at the bottom. |

---

## Summary of Key Features

The **Tasks and Task Timers** section provides a robust set of features for task management and time tracking:

1.  **Comprehensive Task Creation:** The "Add New Task" modal is highly detailed, supporting subject, description, hourly rate, milestones, dates, priority, recurrence, related entities, assignees, followers, checklists, and tags. It also includes flags for **Public**, **Billable**, and **Visible to customer**.
2.  **Task Status Workflow:** The main task list offers a clear visual breakdown of tasks by status (Not Started, In Progress, Testing, Awaiting Feedback, Complete) with quick-filter buttons.
3.  **Mass Manipulation:** The task list supports bulk actions for **Mass Delete** and mass updating of **Status**, **Priority**, **Assigned to**, **Billable**, and **Tags**.
4.  **Detailed Time Tracking (Timesheets):** The Timesheets page acts as the **Task Timers** log, providing a granular view of time entries with filtering by **Staff Member**, **Customer**, and **Project**. The system supports an **Active Timer** accessible from the top navigation bar, which can be started and stopped.
5.  **Reporting/Overview:** The **Tasks Overview** page provides a dedicated area for high-level filtering and likely visual reporting on task distribution and progress.
# Leads and Lead Management Section Inspection Report

**Section Name:** Leads and Lead Management
**URL:** `https://myweb.systems/demo/ps/admin/leads`

## Pages Inspected

### 1. Leads List
**URL:** `https://myweb.systems/demo/ps/admin/leads`

This is the main view for managing leads, featuring a data table, filtering, and bulk action options.

#### Interactive Elements and Actions

| Element | Type | Description |
| :--- | :--- | :--- |
| **Custom** (Button) | Button | Toggles between "Customer" and "Lost Leads" views. Currently shows "0 Customer" and "0 Lost Leads - 0%". |
| **+ New Lead** | Button | Opens the "Add New Lead" modal form. |
| **Import Leads** | Button | Navigates to the dedicated "Import Leads" page. |
| **Filters** | Button | Opens a dropdown/modal to manage and create custom filters for the lead list. |
| **Export** | Button | Exports the current list of leads (likely to a CSV or similar format). |
| **Manipulation** | Button | Opens the "Manipulation" modal for performing bulk actions on selected leads. |
| **Reload** (Title: Reload) | Button | Refreshes the leads data table. |
| **Search...** (Input) | Input Field | Global search for the leads table. |
| **Pagination Select** | Dropdown | Allows selection of the number of entries to display per page (10, 25, 50, 100, All). |

#### Leads Data Table
The table displays the list of leads with the following columns (all appear to be sortable/filterable):

*   **#**
*   **Name**
*   **Company**
*   **Email**
*   **Phone**
*   **Value**
*   **Tags**
*   **Assigned**
*   **Status**
*   **Source**
*   **Last Contact**

### 2. Import Leads
**URL:** `https://myweb.systems/demo/ps/admin/leads/import`

This page is dedicated to importing leads from a CSV file.

#### Key Features and Actions
*   **Download Sample** (Button): Downloads a sample CSV file to show the required format.
*   **Import** (Button): Executes the lead import process.
*   **Simulate Import** (Button): Runs a simulation of the import to check for errors without modifying the database.

#### Import Form Fields

| Field Name | Type | Required | Description |
| :--- | :--- | :--- | :--- |
| **Choose CSV File** | File Input | Yes | Select the CSV file to upload. |
| **Status (fallback)** | Select/Dropdown | Yes | Default status to assign to leads if the status column is missing or invalid in the CSV. |
| **Source (fallback)** | Select/Dropdown | Yes | Default source to assign to leads if the source column is missing or invalid in the CSV. |
| **Responsible (Assignee)** | Select/Dropdown | No | Assigns a responsible staff member to all imported leads. |

---

## Modals and Dialogs

### 1. Add New Lead (Modal)

This modal is used for manually creating a single new lead.

#### Form Fields

| Field Name | Type | Required |
| :--- | :--- | :--- |
| **Status** | Select/Dropdown | Yes |
| **Source** | Select/Dropdown | Yes |
| **Assigned** | Select/Dropdown | No |
| **Tags** | Input (Tagging) | No |
| **Name** | Input | Yes |
| **Position** | Input | No |
| **Email Address** | Input | No |
| **Website** | Input | No |
| **Phone** | Input | No |
| **Lead value** | Input (with currency QAR) | No |
| **Company** | Input | No |
| **Address** | Textarea | No |
| **City** | Input | No |
| **State** | Input | No |
| **Country** | Select/Dropdown | No |
| **Zip Code** | Input | No |
| **Default Language** | Select/Dropdown | No |
| **Description** | Textarea | No |
| **Date Contacted** | Date Input | No |

### 2. Create Filter (Modal)

This modal allows users to build and save custom filter rules for the leads table.

#### Form Fields and Actions

| Element | Type | Description |
| :--- | :--- | :--- |
| **Add Rule** | Button | Adds a new rule to the filter group. |
| **Rule Input** | Input/Select | Allows selecting a field, an operator (e.g., equals, greater than), and a value. |
| **AND/OR** | Radio/Checkbox | Logic operators to combine multiple rules. |
| **Save Filter** | Checkbox/Input | Option to name and save the filter for future use. |
| **Apply** | Button | Applies the filter to the current leads list. |

### 3. Manipulation (Bulk Actions Modal)

This modal is used to apply changes to multiple selected leads at once.

#### Bulk Actions

| Action | Type | Description |
| :--- | :--- | :--- |
| **Mass Delete** | Checkbox | Option to delete all selected leads. |
| **Mark as lost** | Checkbox | Option to mark all selected leads as lost. |
| **Change Status** | Select/Dropdown | Bulk change the status of selected leads. |
| **Lead Source** | Select/Dropdown | Bulk change the source of selected leads. |
| **Last Contact** | Date Input | Bulk update the "Last Contact" date for selected leads. |
| **Assigned** | Select/Dropdown | Bulk reassign selected leads to a different staff member. |
| **Tags** | Input (Tagging) | Bulk add or modify tags for selected leads. |
| **Public/Private** | Checkbox | Bulk change the visibility setting for selected leads. |
| **Confirm** | Button | Executes the selected bulk actions. |
| **Close** | Button | Closes the modal without applying changes. |

## Special Features and Functionality

*   **Custom/Lost Leads Toggle:** The main page provides a quick toggle to view "Customer" leads (presumably converted) and "Lost Leads," with a percentage display for lost leads.
*   **Bulk Manipulation:** A comprehensive set of bulk actions is available via the "Manipulation" modal, allowing for efficient management of large lead lists.
*   **Advanced Filtering:** The "Create Filter" modal supports complex, multi-rule filtering using AND/OR logic, which can be saved for later use.
*   **Import Simulation:** The "Import Leads" page includes a "Simulate Import" feature, which is a critical quality-of-life feature for data integrity, allowing users to check for errors before committing the import.
*   **Lead Value Currency:** The "Add New Lead" form explicitly shows the currency as QAR (Qatari Riyal) next to the "Lead value" field.
# Detailed Inspection Report: Support - Tickets and Knowledge Base

This report details the inspection of the "Support - Tickets and Knowledge Base" section of the MyWeb demo system, documenting all interactive elements, features, and forms found across the inspected pages.

## 1. Support Tickets Section

**Page Name:** Support Tickets
**URL:** `https://myweb.systems/demo/ps/admin/tickets`

### Overview
The Support Tickets page serves as the main dashboard for managing customer support tickets. It features status counters for quick filtering, a data table for ticket listing, and various action buttons for management tasks.

### Interactive Elements and Actions

| Element Type | Name/Label | Description |
| :--- | :--- | :--- |
| **Button** | New Ticket | Navigates to the "New Ticket" form to create a new support ticket. |
| **Filter/Counter** | Open | Filters the table to show only tickets with an "Open" status. |
| **Filter/Counter** | In Progress | Filters the table to show tickets currently being worked on. |
| **Filter/Counter** | Answered | Filters the table to show tickets that have been answered by support staff. |
| **Filter/Counter** | On Hold | Filters the table to show tickets that are temporarily paused. |
| **Filter/Counter** | Closed | Filters the table to show closed tickets. |
| **Button** | Filters | Opens a detailed filter/search panel for advanced filtering. |
| **Button** | Export | Exports the current view of the ticket data (e.g., to CSV, Excel, PDF). |
| **Button** | Manipulation | Likely opens a menu for bulk actions (e.g., bulk status change, delete). |
| **Button** | Reload | Refreshes the ticket data table. |
| **Input** | Search... | Full-text search input for filtering tickets in the table. |
| **Dropdown** | Pagination | Dropdown to select the number of entries per page (10, 25, 50, 100, All). |
| **Link** | Previous/Next | Navigation links for paginating through results. |

### Data Table
The ticket list is presented in a data table with the following sortable columns:
*   \#
*   Subject
*   Tags
*   Department
*   Service
*   Contact
*   Status
*   Priority
*   Last Reply
*   Created

### New Ticket Form
**URL:** `https://myweb.systems/demo/ps/admin/tickets/add`
**Title:** New Ticket

| Field/Control | Type | Description |
| :--- | :--- | :--- |
| **Ticket without contact** | Checkbox | Option to create a ticket without associating it with an existing customer contact. |
| **Subject** | Text Input | The title or brief summary of the ticket issue. |
| **Contact** | Select/Search | Dropdown/search to select an existing customer contact. |
| **Name** | Text Input | Contact's name (conditionally visible). |
| **Email address** | Text Input | Contact's email address. |
| **Department** | Select | Dropdown to select the relevant department for the ticket. |
| **CC** | Text Input | Email addresses to be copied on ticket correspondence. |
| **Tags** | Tag Input | Input for adding descriptive tags to the ticket. |
| **Assign ticket** | Select | Dropdown to assign the ticket to a specific staff member. |
| **Priority** | Select | Dropdown to set the ticket priority (Low, Medium, High). |
| **Service** | Select | Dropdown to select the service related to the ticket. |
| **Ticket Body** | Rich Text Editor | Main content area for the ticket description. |
| **Insert predefined reply** | Button | Inserts a template response into the ticket body. |
| **Insert knowledge base link** | Button | Inserts a link to a knowledge base article into the ticket body. |
| **Attachment** | File Upload | Button to choose and upload files to the ticket. |
| **Save** | Button | Submits the form and creates the new ticket. |
| **Cancel** | Button | Discards the form and returns to the main ticket list. |
| **Save and Add New** | Button | Submits the form and prepares a new blank form for another ticket. |

---

## 2. Knowledge Base Section

**Page Name:** Knowledge Base
**URL:** `https://myweb.systems/demo/ps/admin/knowledge_base`

### Overview
The Knowledge Base page is used for managing help articles. It provides options to switch between list and Kanban views, manage article groups, and create new articles.

### Interactive Elements and Actions

| Element Type | Name/Label | Description |
| :--- | :--- | :--- |
| **Link** | Groups → | Navigates to a page for managing knowledge base groups/categories. |
| **Link** | View Kanban | Switches the article list view to a Kanban board layout. |
| **Button** | New Article | Navigates to the "Add New Article" form to create a new knowledge base entry. |
| **Button** | Export | Exports the current view of the article data. |
| **Button** | Reload | Refreshes the article data table. |
| **Input** | Search... | Full-text search input for filtering articles in the table. |
| **Dropdown** | Pagination | Dropdown to select the number of entries per page (10, 25, 50, 100, All). |
| **Link** | Previous/Next | Navigation links for paginating through results. |

### Data Table
The article list is presented in a data table with the following sortable columns:
*   Article Name
*   Group
*   Date Published

### Add New Article Form
**URL:** `https://myweb.systems/demo/ps/admin/knowledge_base/article`
**Title:** Add New Article

| Field/Control | Type | Description |
| :--- | :--- | :--- |
| **Subject** | Text Input | The title of the knowledge base article. (Required) |
| **Group** | Select | Dropdown to select the category or group the article belongs to. (Required) |
| **Internal Article** | Checkbox | Checkbox to mark the article as internal-only. |
| **Disabled** | Checkbox | Checkbox to disable the article, preventing it from being viewed. |
| **Article description** | Rich Text Editor | Main content area for the article body with extensive formatting controls. |
| **Save** | Button | Submits the form and saves the new article. |
# HR Section Inspection Report

This report details the inspection of the "HR - Staff, Departments, Timesheets, Expenses, Reports, Settings" section of the MyWeb system demo at `https://myweb.systems/demo/ps/admin/`.

## 1. Staff

- **Page Name**: HR records (Staff)
- **URL**: `https://myweb.systems/demo/ps/admin/hr_profile/staff_infor`

### Interactive Elements and Actions

| Element | Type | Description |
| :--- | :--- | :--- |
| **New Staff Member** | Button | Opens a form to add a new staff member. |
| **Import from excel** | Button | Opens a modal to import staff data from an Excel file. |
| **Export staffs** | Button | Exports the current list of staff to an Excel file. |
| **Chart** | Button | Displays a chart visualization of staff data. |
| **Status** | Dropdown Filter | Filters the staff list by employment status (e.g., Working, Maternity leave, Inactivity). |
| **Job position** | Dropdown Filter | Filters the staff list by job position. |
| **Departments** | Dropdown Filter | Filters the staff list by department. |
| **Export** | Button | Exports the current view of the staff list. |
| **Bulk actions** | Button | Allows for bulk operations (e.g., mass delete) on selected staff members. |
| **Reload** | Button | Reloads the staff list table. |
| **Search** | Input Field | Search box for filtering the staff list. |
| **Pagination** | Dropdown/Links | Controls the number of entries displayed (10, 25, 50, 100, All) and navigates between pages. |

### Table Columns

The main table displays staff information with columns for: `ID`, `Staff Name`, `Email`, `Phone`, `Job Position`, `Department`, `Status`, and `Options` (e.g., Edit/View).

## 2. Departments

- **Page Name**: Job Position Management (Departments Tab)
- **URL**: `https://myweb.systems/demo/ps/admin/hr_profile/job_position_manage`

### Interactive Elements and Actions

| Element | Type | Description |
| :--- | :--- | :--- |
| **New position group** | Button | Opens a modal form to create a new job position group. |
| **Back** | Button | Navigates back to the previous page (Job Descriptions). |
| **Job position** | Tab/Button | Switches the view to manage job positions. |
| **Departments** | Tab/Button | Switches the view to manage departments (current view). |
| **Export** | Button | Exports the current view of the department list. |
| **Bulk actions** | Button | Allows for bulk operations on selected departments. |
| **Reload** | Button | Reloads the department list table. |
| **Search** | Input Field | Search box for filtering the department list. |

### Table Columns

The table displays department information with columns for: `ID`, `Name`, `Description`, and `Departments` (likely a hierarchy or parent department).

## 3. Timesheets

- **Page Name**: Timesheets (Attendance)
- **URL**: `https://myweb.systems/demo/ps/admin/timesheets/timekeeping`

### Interactive Elements and Actions

| Element | Type | Description |
| :--- | :--- | :--- |
| **Month** | Date Picker | Filter timesheets by month. |
| **Department** | Dropdown Filter | Filter timesheets by department. |
| **Role** | Dropdown Filter | Filter timesheets by staff role. |
| **Staff** | Dropdown Filter | Filter timesheets by individual staff member. |
| **Filter** | Button | Applies the selected filters. |
| **AL, W, U, HO, E, L, B, SI, M, ME, NS, P** | Buttons | Quick filters for different attendance/leave statuses (e.g., Annual Leave, Working, Unpaid, Holiday, etc.). |
| **Export to Excel** | Button | Exports the timesheet data to an Excel file. |
| **Check-in / Check out** | Button | Allows the user to record their check-in or check-out time. |

### Table Columns

The timesheet table is a calendar-style view with columns for: `ID`, `Staff`, and a column for each day of the month (e.g., `Sat 01`, `Sun 02`, etc.) showing the attendance status.

## 4. Leave

- **Page Name**: Leave Management
- **URL**: `https://myweb.systems/demo/ps/admin/timesheets/requisition_manage`

### Interactive Elements and Actions

| Element | Type | Description |
| :--- | :--- | :--- |
| **Leave Application** | Tab/Button | Switches to the view for managing leave applications. |
| **Additional Work Hours** | Tab/Button | Switches to the view for managing additional work hours requests. |
| **Apply For Leave** | Button | Opens a form to submit a new leave request. |
| **Calendar view** | Button | Switches the view to a calendar display of leave requests. |
| **All** | Button | Filter for all leave requests. |
| **Filter by status** | Button | Dropdown filter for leave request status (e.g., Pending, Approved, Rejected). |
| **Filter by type** | Button | Dropdown filter for leave type (e.g., Annual Leave, Sick Leave). |
| **Filter by department** | Button | Dropdown filter for department. |
| **Export** | Button | Exports the leave request list. |
| **Manipulation** | Button | Opens a section for bulk actions, specifically "Mass Delete" with a "Confirm" button. |

### Table Columns

The main table displays leave requests with columns for: `Subject`, `Name`, `Start date`, `End date`, `Approver`, `Follower`, `Reason`, `Type`, `Status`, `Date Created`, and `Options`.

## 5. Expenses

- **Page Name**: Expenses
- **URL**: `https://myweb.systems/demo/ps/admin/expenses`

### Interactive Elements and Actions

| Element | Type | Description |
| :--- | :--- | :--- |
| **Record Expense** | Button | Opens a form to record a new expense. |
| **Import Expenses** | Button | Opens a modal to import expenses from a file. |
| **Bulk PDF Export** | Icon Button | Exports selected expenses as a bulk PDF. |
| **Filters** | Button | Opens a filter panel for advanced filtering of expenses. |
| **Toggle Table** | Icon Button | Toggles the display of the expense table. |
| **Export** | Button | Exports the current view of the expense list. |
| **Manipulation** | Button | Allows for bulk actions on selected expenses. |
| **Reload** | Button | Reloads the expense list table. |
| **Search** | Input Field | Search box for filtering the expense list. |

### Table Columns

The table displays expense details with columns for: `Category`, `Amount`, `Name`, `Receipt`, `Date`, `Project`, `Customer`, `Invoice`, `Reference #`, and `Payment Mode`.

### Special Features

- **Summary Cards**: Displays summary statistics for `Total`, `Billable`, `Non Billable`, `Not Invoiced`, and `Billed` expenses.

## 6. Reports

- **Page Name**: Reports
- **URL**: `https://myweb.systems/demo/ps/admin/reports`

### Observed Report Links (from sidebar menu)

The reports section appears to be a dashboard with links to specific report types. The observed links in the sidebar menu were:

- **Sales**
- **Expenses**
- **Expenses vs Income**
- **Leads**
- **Timesheets**
- **Tickets**
- **Projects**
- **Tasks**
- **Staff**
- **Customers**

## 7. Settings

- **Page Name**: Options (General Settings)
- **URL**: `https://myweb.systems/demo/ps/admin/settings`

### Interactive Elements and Actions

The settings page is organized into a sidebar menu for different configuration groups and a main content area with forms.

| Element | Type | Description |
| :--- | :--- | :--- |
| **General** | Sidebar Link | General application settings (Company Logo, Name, Domain, RTL). |
| **Company Information** | Sidebar Link | Company details and contact information. |
| **Localization** | Sidebar Link | Language, time zone, and date format settings. |
| **Email** | Sidebar Link | Email configuration (SMTP, email templates). |
| **Invoices** | Sidebar Link | Invoice-specific settings. |
| **Proposals** | Sidebar Link | Proposal-specific settings. |
| **Estimates** | Sidebar Link | Estimate-specific settings. |
| **Credit Notes** | Sidebar Link | Credit Note-specific settings. |
| **Subscriptions** | Sidebar Link | Subscription-specific settings. |
| **Payment Gateways** | Sidebar Link | Configuration for payment processing. |
| **Customers** | Sidebar Link | Settings related to customer features. |
| **Tasks** | Sidebar Link | Settings related to task management. |
| **Support** | Sidebar Link | Settings related to the support system. |
| **Leads** | Sidebar Link | Settings related to lead management. |
| **Google** | Sidebar Link | Integration settings for Google services. |
| **Pusher.com** | Sidebar Link | Integration settings for Pusher.com (real-time features). |
| **OpenAI** | Sidebar Link | Integration settings for OpenAI (AI features). |
| **Save Settings** | Button | Submits the form to save the current settings. |

### Forms and Fields (General Tab)

The initial view (General tab) contains a form for basic company settings:

- **Company Logo Light**: File upload input.
- **Company Logo Dark**: File upload input.
- **Favicon**: File upload input.
- **Company Name**: Text input.
- **Company Main Domain**: Text input.
- **RTL Admin Area (Right to Left)**: Radio buttons (Yes/No).
- **RTL Customers Area (Right to Left)**: Radio buttons (Yes/No).

## Summary of Key Features

The HR and related sections of the MyWeb system are comprehensive, offering:

- **Staff Management**: Full CRUD operations for staff, with filtering by status, job position, and department, plus import/export capabilities.
- **Department/Job Management**: Separate sections for managing job positions and departments/groups.
- **Timesheet & Leave Management**: Detailed attendance tracking with quick status filters, leave application forms, and additional work hours requests.
- **Expense Tracking**: Categorized expense recording, with summary statistics, bulk export options, and filtering.
- **Reporting**: A dedicated section with links to various reports across different business functions (Sales, Expenses, Timesheets, etc.).
- **Extensive Settings**: A highly granular settings area covering general company info, localization, finance modules (Invoices, Proposals), integrations (Google, OpenAI), and feature configuration (Customers, Tasks, Support).
