# Form Specifications - 100% Parity with Original Application

## Purpose
This document specifies the exact fields, options, validations, and layout for all forms in the application to ensure 100% parity with the original myweb.systems demo.

---

## 1. Tasks Module

### Add New Task Form

**Fields:**
1. **Task Name** (text, required)
   - Placeholder: "Enter task name"
   - Max length: 255 characters

2. **Related To** (dropdown, optional)
   - Options: Project, Invoice, Customer, Estimate, Contract, Ticket, Expense, Lead, Proposal
   - Enables secondary dropdown based on selection

3. **Related Item** (dropdown, conditional)
   - Populated based on "Related To" selection
   - Example: If "Project" selected, shows list of projects

4. **Hourly Rate** (number, optional)
   - Placeholder: "0.00"
   - Min: 0
   - Step: 0.01

5. **Start Date** (date picker, required)
   - Format: YYYY-MM-DD
   - Default: Today

6. **Due Date** (date picker, optional)
   - Format: YYYY-MM-DD
   - Must be >= Start Date

7. **Priority** (dropdown, required)
   - Options: Low, Medium, High, Urgent
   - Default: Medium

8. **Repeat Every** (dropdown, optional)
   - Options: None, 1 Week, 2 Weeks, 1 Month, 2 Months, 3 Months, 6 Months, 1 Year
   - Default: None

9. **Assigned To** (multi-select dropdown, optional)
   - List of staff members
   - Can select multiple assignees

10. **Followers** (multi-select dropdown, optional)
    - List of staff members
    - Can select multiple followers

11. **Tags** (tag input, optional)
    - Free-form tags
    - Comma-separated

12. **Task Description** (rich text editor, optional)
    - Supports HTML formatting
    - File attachments

13. **Billable** (checkbox, optional)
    - Default: Unchecked

14. **Public** (checkbox, optional)
    - Default: Unchecked
    - If checked, task visible to customers

15. **Status** (dropdown, required)
    - Options: Not Started, In Progress, Testing, Awaiting Feedback, Complete
    - Default: Not Started

**Buttons:**
- Save
- Save and Create New
- Cancel

---

## 2. Projects Module

### Add Project Form

**Fields:**
1. **Project Name** (text, required)
   - Placeholder: "Enter project name"
   - Max length: 255 characters

2. **Customer** (dropdown, required)
   - List of active customers
   - Searchable

3. **Billing Type** (dropdown, required)
   - Options: Fixed Rate, Project Hours, Task Hours
   - Default: Fixed Rate

4. **Status** (dropdown, required)
   - Options: Not Started, In Progress, On Hold, Cancelled, Finished
   - Default: Not Started

5. **Total Rate** (number, conditional)
   - Required if Billing Type = Fixed Rate
   - Min: 0
   - Step: 0.01

6. **Rate Per Hour** (number, conditional)
   - Required if Billing Type = Project Hours or Task Hours
   - Min: 0
   - Step: 0.01

7. **Estimated Hours** (number, optional)
   - Min: 0
   - Step: 0.01

8. **Start Date** (date picker, required)
   - Format: YYYY-MM-DD

9. **Deadline** (date picker, optional)
   - Format: YYYY-MM-DD
   - Must be >= Start Date

10. **Tags** (tag input, optional)
    - Free-form tags

11. **Description** (rich text editor, optional)
    - Supports HTML formatting

12. **Send Project Created Email** (checkbox, optional)
    - Default: Checked

13. **Members** (multi-select, optional)
    - List of staff members
    - Can assign multiple members

**Buttons:**
- Save
- Save and Create New
- Cancel

---

## 3. Customers Module

### Add Customer Form

**Tabs:**
1. Profile
2. Billing & Shipping
3. Contacts

#### Tab 1: Profile

**Fields:**
1. **Company** (text, required)
   - Placeholder: "Company name"
   - Max length: 255

2. **VAT Number** (text, optional)
   - Placeholder: "VAT number"

3. **Phone** (text, optional)
   - Placeholder: "Phone number"

4. **Website** (URL, optional)
   - Placeholder: "https://"

5. **Groups** (multi-select dropdown, optional)
   - List of customer groups

6. **Currency** (dropdown, required)
   - List of active currencies
   - Default: System default currency

7. **Default Language** (dropdown, optional)
   - List of available languages

8. **Address** (text, optional)
   - Placeholder: "Street address"

9. **City** (text, optional)
   - Placeholder: "City"

10. **State** (text, optional)
    - Placeholder: "State/Province"

11. **Zip Code** (text, optional)
    - Placeholder: "Postal code"

12. **Country** (dropdown, optional)
    - List of countries

#### Tab 2: Billing & Shipping

**Billing Address:**
1. **Street** (text, optional)
2. **City** (text, optional)
3. **State** (text, optional)
4. **Zip Code** (text, optional)
5. **Country** (dropdown, optional)

**Shipping Address:**
1. **Street** (text, optional)
2. **City** (text, optional)
3. **State** (text, optional)
4. **Zip Code** (text, optional)
5. **Country** (dropdown, optional)

**Copy Billing Address to Shipping** (button)

#### Tab 3: Contacts

**Primary Contact:**
1. **First Name** (text, required)
2. **Last Name** (text, required)
3. **Email** (email, required)
4. **Phone** (text, optional)
5. **Position** (text, optional)
6. **Password** (password, optional)
   - For customer portal access

**Additional Contacts** (repeatable section)
- Can add multiple contacts
- Same fields as primary contact

**Buttons:**
- Save
- Save and Create New
- Cancel

---

## 4. Invoices Module

### Create Invoice Form

**Fields:**
1. **Customer** (dropdown, required)
   - List of active customers
   - Searchable

2. **Invoice Number** (text, auto-generated)
   - Format: INV-XXXXXX
   - Can be manually edited

3. **Invoice Date** (date picker, required)
   - Default: Today

4. **Due Date** (date picker, required)
   - Default: Today + Payment Terms

5. **Currency** (dropdown, required)
   - List of active currencies
   - Default: Customer's default currency

6. **Sale Agent** (dropdown, optional)
   - List of staff members

7. **Tags** (tag input, optional)

8. **Recurring** (checkbox, optional)
   - If checked, shows recurring options

9. **Discount Type** (dropdown, optional)
   - Options: No Discount, Before Tax, After Tax
   - Default: No Discount

10. **Admin Note** (textarea, optional)
    - Internal notes, not visible to customer

11. **Client Note** (textarea, optional)
    - Visible to customer

12. **Terms & Conditions** (textarea, optional)
    - Default: System default terms

**Line Items Section:**
- **Item** (dropdown or text)
  - Can select from items catalog or enter custom
- **Description** (textarea)
- **Quantity** (number, required)
  - Min: 0.01
- **Rate** (number, required)
  - Min: 0
- **Tax** (multi-select dropdown)
  - Can apply multiple taxes
- **Amount** (calculated)
  - Quantity × Rate

**Add Item** (button)
**Remove Item** (button per row)

**Totals:**
- Subtotal (calculated)
- Discount (if applicable)
- Tax (calculated)
- **Total** (calculated, bold)

**Buttons:**
- Save as Draft
- Save and Send
- Cancel

---

## 5. Estimates Module

### Create Estimate Form

**Fields:** (Similar to Invoice with these differences)

1. **Estimate Number** (text, auto-generated)
   - Format: EST-XXXXXX

2. **Estimate Date** (date picker, required)

3. **Expiry Date** (date picker, required)

4. **Status** (dropdown, required)
   - Options: Draft, Sent, Declined, Accepted, Expired
   - Default: Draft

5. **Reference** (text, optional)
   - For customer reference number

**Same line items and totals as Invoice**

**Buttons:**
- Save as Draft
- Save and Send
- Convert to Invoice (if status = Accepted)
- Cancel

---

## 6. Proposals Module

### Create Proposal Form

**Fields:**
1. **Subject** (text, required)
   - Placeholder: "Proposal subject"

2. **Related To** (dropdown, optional)
   - Options: Customer, Lead

3. **Related Item** (dropdown, conditional)
   - List of customers or leads based on selection

4. **Proposal To** (text, required)
   - Recipient name

5. **Email** (email, required)
   - Recipient email

6. **Phone** (text, optional)

7. **Address** (text, optional)

8. **City** (text, optional)

9. **State** (text, optional)

10. **Country** (dropdown, optional)

11. **Zip Code** (text, optional)

12. **Open Till** (date picker, required)
    - Expiry date

13. **Currency** (dropdown, required)

14. **Status** (dropdown, required)
    - Options: Draft, Sent, Open, Revised, Declined, Accepted
    - Default: Draft

15. **Assigned** (dropdown, optional)
    - Staff member responsible

16. **Tags** (tag input, optional)

17. **Content** (rich text editor, required)
    - Main proposal content
    - Supports file attachments

**Line Items Section** (same as Invoice)

**Buttons:**
- Save as Draft
- Save and Send
- Cancel

---

## 7. Support Tickets Module

### Create Ticket Form

**Fields:**
1. **Subject** (text, required)
   - Placeholder: "Ticket subject"
   - Max length: 255

2. **Contact** (dropdown, required)
   - List of customer contacts
   - Searchable

3. **Department** (dropdown, required)
   - List of support departments

4. **Service** (dropdown, optional)
   - List of services
   - Filtered by department

5. **Priority** (dropdown, required)
   - Options: Low, Medium, High, Urgent
   - Default: Medium

6. **Status** (dropdown, required)
   - Options: Open, In Progress, Answered, On Hold, Closed
   - Default: Open

7. **Assigned To** (dropdown, optional)
   - List of staff members
   - Can be auto-assigned based on department

8. **Tags** (tag input, optional)

9. **CC** (email input, optional)
   - Multiple emails separated by comma

10. **Message** (rich text editor, required)
    - Initial ticket message
    - Supports file attachments

11. **Attach Files** (file upload, optional)
    - Multiple files allowed
    - Max size per file: 10MB

12. **Knowledge Base Link** (dropdown, optional)
    - Link to related KB article

**Buttons:**
- Submit Ticket
- Submit and Add Another
- Cancel

---

## 8. Staff Module

### Add Staff Form

**Tabs:**
1. Personal Information
2. Permissions
3. Email Notifications

#### Tab 1: Personal Information

**Fields:**
1. **First Name** (text, required)
2. **Last Name** (text, required)
3. **Email** (email, required, unique)
4. **Phone** (text, optional)
5. **Facebook** (URL, optional)
6. **LinkedIn** (URL, optional)
7. **Skype** (text, optional)
8. **Default Language** (dropdown, optional)
9. **Email Signature** (rich text, optional)
10. **Direction** (dropdown, optional)
    - Options: LTR, RTL
11. **Hourly Rate** (number, optional)
    - For timesheet billing
12. **Password** (password, required for new staff)
13. **Confirm Password** (password, required for new staff)
14. **Send Welcome Email** (checkbox, optional)
    - Default: Checked
15. **Administrator** (checkbox, optional)
    - If checked, grants full access
16. **Active** (checkbox, optional)
    - Default: Checked

#### Tab 2: Permissions

**Permission Groups:**
- Customers
- Projects
- Tasks
- Invoices
- Estimates
- Proposals
- Contracts
- Support
- Leads
- Staff
- Reports
- Settings

**For each group:**
- View
- Create
- Edit
- Delete

**Buttons:**
- Save
- Save and Create New
- Cancel

---

## 9. Expenses Module

### Add Expense Form

**Fields:**
1. **Expense Name** (text, required)
   - Placeholder: "Expense name"

2. **Category** (dropdown, required)
   - List of expense categories

3. **Amount** (number, required)
   - Min: 0.01

4. **Currency** (dropdown, required)
   - List of active currencies

5. **Tax** (dropdown, optional)
   - List of tax rates

6. **Tax 2** (dropdown, optional)
   - Second tax rate

7. **Date** (date picker, required)
   - Default: Today

8. **Project** (dropdown, optional)
   - List of projects

9. **Customer** (dropdown, optional)
   - List of customers

10. **Billable** (checkbox, optional)
    - Default: Unchecked

11. **Payment Mode** (dropdown, required)
    - Options: Cash, Check, Credit Card, Bank Transfer, PayPal, etc.

12. **Reference** (text, optional)
    - Reference number

13. **Note** (textarea, optional)

14. **Attach Receipt** (file upload, optional)
    - Max size: 5MB
    - Formats: PDF, JPG, PNG

**Buttons:**
- Save
- Save and Create New
- Cancel

---

## 10. Leave Requests Module

### Request Leave Form

**Fields:**
1. **Leave Type** (dropdown, required)
   - Options: Vacation, Sick Leave, Personal Leave, etc.

2. **Start Date** (date picker, required)

3. **End Date** (date picker, required)
   - Must be >= Start Date

4. **Total Days** (calculated, read-only)
   - Auto-calculated based on date range

5. **Reason** (textarea, required)
   - Min length: 10 characters

6. **Attach Document** (file upload, optional)
   - For medical certificates, etc.

**Buttons:**
- Submit Request
- Cancel

---

## Form Validation Rules

### General Rules:
1. **Required fields** must show red asterisk (*)
2. **Email fields** must validate email format
3. **URL fields** must validate URL format
4. **Number fields** must accept only numeric input
5. **Date fields** must use date picker
6. **Dropdowns** must show placeholder "Select..."
7. **Multi-select** must show selected count
8. **File uploads** must show file name after selection
9. **Rich text editors** must have formatting toolbar

### Error Messages:
- Required field: "This field is required"
- Invalid email: "Please enter a valid email address"
- Invalid URL: "Please enter a valid URL"
- Invalid date: "Please enter a valid date"
- Min/Max length: "Must be between X and Y characters"
- Min/Max value: "Must be between X and Y"

### Success Messages:
- Create: "[Item] created successfully"
- Update: "[Item] updated successfully"
- Delete: "[Item] deleted successfully"

---

## Next Steps

1. Review each module's current forms
2. Compare with specifications above
3. Update forms to match exactly
4. Test all validations
5. Verify all dropdowns have correct options
6. Ensure all buttons trigger correct actions
