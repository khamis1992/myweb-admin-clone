# MyWeb Admin Clone - Complete Business Management System

## Project Overview

A comprehensive business management application built with React 19, TypeScript, tRPC, and MySQL. This system provides complete functionality for managing sales, CRM, support, HR, finances, time tracking, documents, and system configuration with enterprise-grade role-based access control.

## Technology Stack

### Frontend
- **React 19** - Modern UI framework
- **TypeScript** - Type-safe development
- **Tailwind CSS 4** - Utility-first styling
- **shadcn/ui** - High-quality component library
- **tRPC React** - End-to-end type-safe API client
- **Wouter** - Lightweight routing
- **Sonner** - Toast notifications
- **Lucide React** - Icon library

### Backend
- **Node.js 22** - Runtime environment
- **Express 4** - Web server framework
- **tRPC 11** - Type-safe API layer
- **Drizzle ORM** - Type-safe database ORM
- **MySQL/TiDB** - Relational database
- **SuperJSON** - Enhanced JSON serialization

### Development Tools
- **Vite** - Fast build tool
- **pnpm** - Package manager
- **ESLint** - Code linting
- **TypeScript Compiler** - Type checking

## Features & Modules (23 Core Modules)

### 1. Dashboard
- Business overview with key metrics
- Quick actions for common tasks
- Recent activity feed
- Statistics cards (Customers, Projects, Tasks, Invoices, Tickets)

### 2. Tasks Management
- Create and assign tasks
- Priority levels (Low, Medium, High, Urgent)
- Status tracking (Not Started, In Progress, Testing, Awaiting Feedback, Complete)
- Due date management
- Task statistics dashboard

### 3. Projects Management
- Project creation with customer assignment
- Billing type support (Fixed Rate, Project Hours, Task Hours)
- Status tracking (Not Started, In Progress, On Hold, Cancelled, Finished)
- Start and deadline dates
- Project statistics and filtering

### 4. Customer Relationship Management (CRM)
- Customer profiles with contact information
- Customer groups categorization
- Company and individual customer support
- Address and billing information
- Customer statistics dashboard

### 5. Sales Module
- **Invoices**: Create, manage, and track invoices with line items
- **Estimates**: Generate estimates for potential projects
- **Proposals**: Create business proposals
- **Payments**: Record and track payments
- **Credit Notes**: Issue credit notes for refunds
- **Items**: Manage product/service catalog with pricing

### 6. Support System
- Ticket creation and management
- Priority levels (Low, Medium, High, Urgent)
- Status tracking (Open, In Progress, Answered, On Hold, Closed)
- Department assignment
- Ticket replies and conversation history
- Support statistics dashboard

### 7. Lead Management
- Lead capture and tracking
- Source tracking (Advertisement, Cold Call, Employee, External Referral, etc.)
- Status management (Customer, Lost, Junk)
- Lead assignment to staff
- Conversion tracking

### 8. HR & Staff Management
- **Staff Records**: Employee information management
- **Leave Requests**: Time-off request and approval system
- Leave types (Sick, Vacation, Personal, etc.)
- Automatic days calculation
- Approval workflow

### 9. Financial Management
- **Expenses**: Track business expenses with categories
- **Subscriptions**: Recurring billing management
- Subscription plans with pricing
- MRR (Monthly Recurring Revenue) tracking
- Status management (Active, Cancelled, Expired, Pending)

### 10. Time Management
- **Timesheets**: Time entry with built-in timer
- Project and task association
- Billable/non-billable hours tracking
- Hours stored in hundredths for precision
- Time statistics dashboard

### 11. Document Management
- Document upload and organization
- Related entity linking (Customer, Project, Invoice, etc.)
- File metadata tracking (name, size, type)
- S3-ready storage integration
- Document statistics

### 12. Contract Management
- Contract creation and tracking
- Customer assignment
- Contract value tracking (stored as cents)
- Start and end date management
- Automatic status calculation (Upcoming, Active, Expired)
- Contract duration tracking
- **PDF Export**: Professional contract PDF generation

### 13. Knowledge Base
- Article creation and management
- Category organization
- Public/private visibility control
- Full-text search capability
- Article statistics

### 14. System Utilities
- 9 system tools and maintenance functions
- Backup and restore
- Database optimization
- System health monitoring
- Cache management
- Log viewer
- Email queue
- Cron jobs
- API documentation

### 15. Business Reports
- 8 comprehensive business intelligence reports
- Sales reports
- Financial summaries
- Customer analytics
- Project performance
- Staff productivity
- Support metrics
- Time tracking reports
- Export capabilities

### 16. Setup & Configuration
- 15+ configuration categories
- General settings
- Company information
- Email configuration
- Payment gateways
- Tax settings
- Notification preferences
- Custom fields
- Localization
- Security settings
- Integration settings

### 17. Role-Based Access Control (RBAC)
- **Roles Management**: Create and manage user roles
- **50+ Granular Permissions** across all modules
- **Permission Categories**:
  - Dashboard (view)
  - Tasks (view, create, edit, delete)
  - Projects (view, create, edit, delete)
  - Customers (view, create, edit, delete)
  - Invoices (view, create, edit, delete)
  - Estimates (view, create)
  - Proposals (view, create)
  - Payments (view, create)
  - Tickets (view, create, edit)
  - Leads (view, create)
  - Staff (view, create, edit)
  - Expenses (view, create)
  - Subscriptions (view, create)
  - Timesheets (view, create)
  - Leave Requests (view, create, approve)
  - Documents (view, upload)
  - Contracts (view, create)
  - Knowledge Base (view, create)
  - Reports (view, export)
  - Setup (view, edit)
  - Administration (roles.manage)

### 18. User Role Assignments
- Assign roles to staff members
- Many-to-many staff-role relationships
- Role assignment tracking
- Permission count display
- Assignment date tracking

## Advanced Features

### PDF Generation
- Professional PDF export for contracts
- Document metadata PDF export
- Automatic text wrapping
- Custom formatting
- Instant download with descriptive filenames
- Uses jsPDF library

### Permission System
- Type-safe permission checking
- Module-level access control
- Permission utilities (`hasPermission`, `hasAnyPermission`, `hasAllPermissions`)
- `canAccessModule` function for UI filtering
- Admin role bypasses all checks
- Extensible permission architecture

### UI Permission Integration
- Dynamic sidebar navigation filtering
- Permission-based route protection
- `ProtectedRoute` component
- Automatic redirect for unauthorized access
- `usePermissions` React hook

### Authentication
- Manus OAuth integration
- Session-based authentication
- JWT token management
- Protected procedures (tRPC)
- Public procedures for unauthenticated access
- Admin-only procedures

### Database Architecture
- 40+ tables with proper relationships
- Foreign key constraints
- Indexed columns for performance
- Timestamp tracking (createdAt, updatedAt)
- Enum types for status fields
- JSON fields for flexible data
- Junction tables for many-to-many relationships

### API Architecture
- tRPC routers for all modules
- Type-safe end-to-end
- Input validation with Zod
- Error handling
- SuperJSON for complex types
- Query and mutation procedures
- Optimistic updates support

## Project Structure

```
myweb-admin-clone/
├── client/                      # Frontend application
│   ├── public/                  # Static assets
│   ├── src/
│   │   ├── components/          # Reusable UI components
│   │   │   ├── ui/             # shadcn/ui components
│   │   │   ├── DashboardLayout.tsx
│   │   │   ├── ProtectedRoute.tsx
│   │   │   └── ...
│   │   ├── contexts/           # React contexts
│   │   ├── hooks/              # Custom React hooks
│   │   │   ├── usePermissions.ts
│   │   │   └── ...
│   │   ├── lib/                # Utility libraries
│   │   │   ├── trpc.ts         # tRPC client
│   │   │   ├── permissions.ts  # Permission utilities
│   │   │   ├── pdfGenerator.ts # PDF generation
│   │   │   └── ...
│   │   ├── pages/              # Page components (23 modules)
│   │   ├── App.tsx             # Main app component
│   │   ├── main.tsx            # App entry point
│   │   └── index.css           # Global styles
│   └── index.html              # HTML template
├── server/                      # Backend application
│   ├── _core/                  # Framework core
│   │   ├── context.ts          # tRPC context
│   │   ├── trpc.ts             # tRPC setup
│   │   ├── env.ts              # Environment config
│   │   └── ...
│   ├── db.ts                   # Database functions
│   ├── routers.ts              # tRPC routers
│   └── index.ts                # Server entry point
├── drizzle/                    # Database schema & migrations
│   └── schema.ts               # Database schema
├── shared/                     # Shared types & constants
└── package.json                # Dependencies
```

## Database Schema Highlights

### Core Tables
- `users` - Authentication and user profiles
- `staff` - Employee records
- `customers` - Customer information
- `projects` - Project management
- `tasks` - Task tracking
- `invoices` / `invoiceItems` - Billing
- `tickets` / `ticketReplies` - Support system
- `timesheets` - Time tracking
- `expenses` - Expense management
- `subscriptions` / `subscriptionPlans` - Recurring billing
- `documents` - Document management
- `contracts` - Contract tracking
- `leaveRequests` / `leaveTypes` - Leave management
- `kbArticles` - Knowledge base
- `roles` - RBAC roles
- `staffRoles` - User-role assignments

### Key Relationships
- Customers → Projects (one-to-many)
- Projects → Tasks (one-to-many)
- Invoices → InvoiceItems (one-to-many)
- Tickets → TicketReplies (one-to-many)
- Staff → Timesheets (one-to-many)
- Customers → Subscriptions (one-to-many)
- Staff → Roles (many-to-many via staffRoles)

## Permission System Architecture

### Permission Storage
- Permissions stored as JSON arrays in `roles.permissions` column
- Type-safe permission constants in `lib/permissions.ts`
- Module-to-permission mapping in `MODULE_PERMISSIONS`

### Permission Checking Flow
1. User authenticates via Manus OAuth
2. User role retrieved from database
3. Role permissions loaded from `roles` table
4. `usePermissions` hook provides permission checking functions
5. UI components check permissions before rendering
6. Routes protected with `ProtectedRoute` component
7. Backend procedures validate permissions in context

### Admin Role
- Admin role automatically has all permissions
- Bypasses all permission checks
- Cannot be restricted
- Set via `user.role === 'admin'`

## Development Workflow

### Adding a New Module
1. Create database table in `drizzle/schema.ts`
2. Run `pnpm db:push` to apply schema changes
3. Add database functions in `server/db.ts`
4. Create tRPC router in `server/routers.ts`
5. Create page component in `client/src/pages/`
6. Add route in `client/src/App.tsx`
7. Add navigation item in `DashboardLayout.tsx`
8. Add permissions to `lib/permissions.ts`
9. Wrap route with `ProtectedRoute` if needed

### Adding Permissions
1. Define permission constant in `lib/permissions.ts`
2. Add to `MODULE_PERMISSIONS` mapping
3. Update `Roles.tsx` permission list
4. Use `hasPermission()` or `canAccessModule()` in components
5. Test with different roles

### Database Migrations
```bash
# Push schema changes to database
pnpm db:push

# Generate migration files
pnpm db:generate

# Apply migrations
pnpm db:migrate
```

## Environment Variables

### System Variables (Auto-injected)
- `DATABASE_URL` - MySQL connection string
- `JWT_SECRET` - Session signing secret
- `VITE_APP_ID` - Manus OAuth app ID
- `OAUTH_SERVER_URL` - OAuth backend URL
- `VITE_OAUTH_PORTAL_URL` - OAuth frontend URL
- `OWNER_OPEN_ID` / `OWNER_NAME` - Owner info
- `VITE_APP_TITLE` - Application title
- `VITE_APP_LOGO` - Logo URL
- `BUILT_IN_FORGE_API_URL` - Manus APIs URL
- `BUILT_IN_FORGE_API_KEY` - Manus APIs key

## API Endpoints

### tRPC Routers
All API endpoints are under `/api/trpc` with type-safe client access via `trpc.*`:

- `auth.me` - Get current user
- `auth.logout` - Logout user
- `tasks.*` - Task management
- `projects.*` - Project management
- `customers.*` - Customer management
- `invoices.*` - Invoice management
- `tickets.*` - Support tickets
- `leads.*` - Lead management
- `staff.*` - Staff management
- `expenses.*` - Expense tracking
- `subscriptions.*` - Subscription management
- `timesheets.*` - Time tracking
- `leaveRequests.*` - Leave management
- `documents.*` - Document management
- `contracts.*` - Contract management
- `knowledgeBase.*` - KB articles
- `roles.*` - Role management
- `userRoles.*` - Role assignments

## Security Features

### Authentication
- OAuth 2.0 via Manus
- Session cookies with HTTP-only flag
- JWT token signing
- Automatic session refresh

### Authorization
- Role-based access control (RBAC)
- Permission-based route protection
- Backend procedure validation
- Admin role separation

### Data Protection
- SQL injection prevention (Drizzle ORM)
- XSS protection (React escaping)
- CSRF protection (session cookies)
- Input validation (Zod schemas)

## Performance Optimizations

### Frontend
- Code splitting by route
- Lazy loading components
- Optimistic UI updates
- React Query caching (tRPC)
- Memoized permission checks

### Backend
- Database connection pooling
- Indexed database queries
- Efficient JOIN operations
- SuperJSON for complex types
- tRPC batching support

### Database
- Indexed foreign keys
- Composite indexes on common queries
- Proper data types (int for cents, etc.)
- Timestamp indexes for sorting

## Testing Strategy

### Manual Testing Checklist
- [ ] Create role with specific permissions
- [ ] Assign role to staff member
- [ ] Login as staff member
- [ ] Verify sidebar shows only permitted modules
- [ ] Attempt to access restricted route directly
- [ ] Verify redirect to dashboard
- [ ] Test CRUD operations in permitted modules
- [ ] Verify admin role has full access
- [ ] Test PDF generation for contracts
- [ ] Test all statistics calculations

## Deployment

### Build Commands
```bash
# Install dependencies
pnpm install

# Build frontend
pnpm build

# Start production server
pnpm start
```

### Database Setup
```bash
# Push schema to database
pnpm db:push

# Verify connection
pnpm db:studio
```

## Future Enhancements

### Potential Features
- Real-time notifications via WebSocket
- Advanced reporting with charts
- Email integration for tickets
- Calendar view for tasks/projects
- File preview for documents
- Bulk operations for all modules
- Export to Excel/CSV
- Custom dashboards per role
- Activity audit log
- Two-factor authentication
- API rate limiting
- Webhook support

### Performance Improvements
- Redis caching layer
- Database read replicas
- CDN for static assets
- Image optimization
- Lazy loading for large tables
- Virtual scrolling for lists

## Support & Maintenance

### Common Issues
1. **Permission not working**: Check role assignment in User Roles page
2. **Module not visible**: Verify permission in Roles page
3. **Database error**: Check `DATABASE_URL` environment variable
4. **Build errors**: Clear node_modules and reinstall with `pnpm install`

### Logs
- Server logs: Console output
- Client errors: Browser console
- Database queries: Drizzle ORM logging

## Credits

### Technologies
- React Team - React framework
- Vercel - tRPC framework
- shadcn - UI component library
- Drizzle Team - Drizzle ORM
- Manus Team - Platform and OAuth

### Libraries
- jsPDF - PDF generation
- Lucide - Icon library
- Tailwind CSS - Styling framework
- Wouter - Routing library
- Sonner - Toast notifications

## License

This project is built for demonstration and learning purposes.

## Version History

### v1.0.0 (Current)
- ✅ 23 core business modules
- ✅ Complete RBAC system
- ✅ PDF export functionality
- ✅ Permission-based UI
- ✅ Route protection
- ✅ Comprehensive documentation

---

**Last Updated**: January 2025
**Total Modules**: 23
**Total Permissions**: 50+
**Database Tables**: 40+
**Lines of Code**: ~15,000+
