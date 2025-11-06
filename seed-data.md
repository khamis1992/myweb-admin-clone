# Seed Data Guide for MyWeb Admin Clone

This document provides sample data for testing all modules in the MyWeb Admin Clone system.

## How to Add Seed Data

You can add seed data through the UI or directly via the database management panel. Below are sample records for each module.

## Customers

```
1. Company: Acme Corporation
   Email: contact@acme.com
   Phone: +1-555-0101
   Address: 123 Main St, New York, NY 10001
   
2. Company: TechStart Inc
   Email: hello@techstart.com
   Phone: +1-555-0102
   Address: 456 Tech Ave, San Francisco, CA 94102
   
3. Company: Global Solutions Ltd
   Email: info@globalsolutions.com
   Phone: +1-555-0103
   Address: 789 Business Blvd, Chicago, IL 60601
```

## Customer Groups

```
1. Name: Enterprise Clients
   Description: Large enterprise customers with premium support
   
2. Name: SMB Customers
   Description: Small and medium business clients
   
3. Name: Startups
   Description: Early-stage startup companies
```

## Projects

```
1. Name: Website Redesign
   Customer: Acme Corporation
   Start Date: 2024-01-15
   Deadline: 2024-03-15
   Status: In Progress
   Billing Type: Fixed Rate
   Total Rate: $15,000
   
2. Name: Mobile App Development
   Customer: TechStart Inc
   Start Date: 2024-02-01
   Deadline: 2024-06-01
   Status: In Progress
   Billing Type: Project Hours
   Total Rate: $50,000
   
3. Name: Cloud Migration
   Customer: Global Solutions Ltd
   Start Date: 2024-01-01
   Deadline: 2024-04-30
   Status: In Progress
   Billing Type: Fixed Rate
   Total Rate: $25,000
```

## Tasks

```
1. Name: Design Homepage Mockup
   Project: Website Redesign
   Priority: High
   Status: In Progress
   Start Date: 2024-01-15
   Due Date: 2024-01-22
   
2. Name: Develop User Authentication
   Project: Mobile App Development
   Priority: High
   Status: In Progress
   Start Date: 2024-02-01
   Due Date: 2024-02-15
   
3. Name: Server Setup
   Project: Cloud Migration
   Priority: Medium
   Status: Completed
   Start Date: 2024-01-01
   Due Date: 2024-01-10
```

## Staff Members

```
1. First Name: John
   Last Name: Smith
   Email: john.smith@company.com
   Phone: +1-555-0201
   Role: Project Manager
   Date Hired: 2023-01-15
   Active: Yes
   Admin: Yes
   
2. First Name: Sarah
   Last Name: Johnson
   Email: sarah.johnson@company.com
   Phone: +1-555-0202
   Role: Developer
   Date Hired: 2023-03-01
   Active: Yes
   Admin: No
   
3. First Name: Michael
   Last Name: Brown
   Email: michael.brown@company.com
   Phone: +1-555-0203
   Role: Designer
   Date Hired: 2023-06-15
   Active: Yes
   Admin: No
```

## Invoices

```
1. Number: INV-2024-001
   Customer: Acme Corporation
   Date: 2024-01-31
   Due Date: 2024-02-15
   Total: $5,000
   Status: Sent
   
2. Number: INV-2024-002
   Customer: TechStart Inc
   Date: 2024-02-15
   Due Date: 2024-03-01
   Total: $12,500
   Status: Paid
   
3. Number: INV-2024-003
   Customer: Global Solutions Ltd
   Date: 2024-02-28
   Due Date: 2024-03-15
   Total: $8,750
   Status: Unpaid
```

## Estimates

```
1. Number: EST-2024-001
   Customer: Acme Corporation
   Date: 2024-01-10
   Valid Until: 2024-01-31
   Total: $15,000
   Subject: Website Redesign Project
   Status: Accepted
   
2. Number: EST-2024-002
   Customer: TechStart Inc
   Date: 2024-01-25
   Valid Until: 2024-02-15
   Total: $50,000
   Subject: Mobile App Development
   Status: Sent
   
3. Number: EST-2024-003
   Customer: Global Solutions Ltd
   Date: 2024-02-01
   Valid Until: 2024-02-20
   Total: $25,000
   Subject: Cloud Migration Services
   Status: Draft
```

## Proposals

```
1. Number: PROP-2024-001
   Customer: Acme Corporation
   Date: 2024-01-05
   Open Till: 2024-01-25
   Total: $15,000
   Subject: Website Redesign Proposal
   Status: Accepted
   
2. Number: PROP-2024-002
   Customer: TechStart Inc
   Date: 2024-01-20
   Open Till: 2024-02-10
   Total: $50,000
   Subject: Mobile App Development Proposal
   Status: Open
   
3. Number: PROP-2024-003
   Customer: Global Solutions Ltd
   Date: 2024-01-28
   Open Till: 2024-02-18
   Total: $25,000
   Subject: Cloud Migration Proposal
   Status: Sent
```

## Support Tickets

```
1. Subject: Login Issues
   Customer: Acme Corporation
   Priority: High
   Status: Open
   Department: Technical Support
   Created: 2024-02-20
   
2. Subject: Feature Request - Dashboard Export
   Customer: TechStart Inc
   Priority: Medium
   Status: In Progress
   Department: Product
   Created: 2024-02-18
   
3. Subject: Billing Question
   Customer: Global Solutions Ltd
   Priority: Low
   Status: Answered
   Department: Billing
   Created: 2024-02-15
```

## Leads

```
1. Name: Jane Doe
   Company: Startup XYZ
   Email: jane@startupxyz.com
   Phone: +1-555-0301
   Source: Website
   Status: New
   Value: $10,000
   Created: 2024-02-25
   
2. Name: Robert Wilson
   Company: Enterprise Corp
   Email: robert@enterprisecorp.com
   Phone: +1-555-0302
   Source: Referral
   Status: Contacted
   Value: $75,000
   Created: 2024-02-20
   
3. Name: Emily Davis
   Company: Medium Business Inc
   Email: emily@mediumbiz.com
   Phone: +1-555-0303
   Source: Cold Call
   Status: Qualified
   Value: $30,000
   Created: 2024-02-15
```

## Testing Workflow

### 1. Customer Management
- Add the 3 sample customers
- Create customer groups and assign customers
- Test customer search and filtering

### 2. Project & Task Management
- Create the 3 sample projects
- Add tasks to each project
- Test task status updates and filtering

### 3. Sales Workflow
- Create proposals for new opportunities
- Convert proposals to estimates
- Convert accepted estimates to invoices
- Test invoice export (PDF/CSV)
- Test date range filtering on invoices
- View invoice visualization charts

### 4. Support
- Create support tickets
- Test ticket assignment and status updates
- Filter tickets by department and priority

### 5. HR Management
- Add staff members
- Test active/inactive filtering
- View staff statistics

### 6. Lead Management
- Add leads from different sources
- Track lead status progression
- Test lead conversion workflow

## Notes

- All dates should be adjusted to current dates for realistic testing
- Currency amounts can be modified based on your needs
- Status values must match the predefined options in each module
- Use the database management panel for bulk data insertion if needed
