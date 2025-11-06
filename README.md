# MyWeb Admin Clone

A comprehensive business management system clone built with React, TypeScript, tRPC, and Supabase. This full-stack application provides essential tools for managing customers, projects, tasks, invoices, support tickets, and leads.

## Features

### Core Modules
- **Dashboard** - Customizable widgets with multiple presets and guided tour
- **Tasks Management** - Create, assign, and track tasks with status updates
- **Projects Management** - Full project lifecycle tracking
- **Customers Management** - Customer database with contacts and groups
- **Customer Groups** - Organize customers into groups

### Sales & Finance
- **Invoices** - Create, manage, and track invoices with:
  - PDF and CSV export functionality
  - Date range filtering
  - Interactive data visualization (Line, Bar, Area charts)
  - Status tracking (Draft, Sent, Paid, Overdue, Cancelled)
  - Automatic total calculations

### Support & CRM
- **Support Tickets** - Customer support ticket system with priority and status tracking
- **Leads Management** - Track potential customers and sales pipeline

### Dashboard Features
- **Customizable Widgets** - Select which statistics to display
- **Multiple Presets** - Save different dashboard layouts for various use cases
- **Drag & Drop** - Reorder widgets with intuitive drag-and-drop
- **Guided Tour** - Interactive walkthrough for new users
- **Real-time Statistics** - Live data from all modules

## Tech Stack

### Frontend
- **React 19** - UI framework
- **TypeScript** - Type safety
- **Tailwind CSS 4** - Styling
- **shadcn/ui** - UI components
- **tRPC** - End-to-end typesafe APIs
- **Recharts** - Data visualization
- **React Joyride** - Guided tours
- **jsPDF & PapaParse** - Export functionality
- **@dnd-kit** - Drag and drop

### Backend
- **Node.js** - Runtime environment
- **Express 4** - Web framework
- **tRPC 11** - API layer
- **Drizzle ORM** - Database ORM
- **Supabase** - PostgreSQL database
- **Manus OAuth** - Authentication

## Database Schema

The application includes 47 comprehensive tables covering:
- User management and authentication
- Customer and lead tracking
- Project and task management
- Financial records (invoices, estimates, proposals, payments)
- Support tickets and replies
- HR records and timesheets
- Documents and contracts
- Settings and configuration

## Getting Started

### Prerequisites
- Node.js 18+ installed
- Supabase account
- Manus account (for OAuth)

### Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/yourusername/myweb-admin-clone.git
   cd myweb-admin-clone
   ```

2. **Install dependencies**
   ```bash
   pnpm install
   ```

3. **Set up environment variables**
   
   The following environment variables are automatically injected by the Manus platform:
   - `DATABASE_URL` - Supabase database connection string
   - `JWT_SECRET` - Session cookie signing secret
   - `VITE_APP_ID` - Manus OAuth application ID
   - `OAUTH_SERVER_URL` - Manus OAuth backend URL
   - `VITE_OAUTH_PORTAL_URL` - Manus login portal URL
   - `OWNER_OPEN_ID`, `OWNER_NAME` - Owner information
   - `VITE_APP_TITLE` - Application title
   - `VITE_APP_LOGO` - Logo image URL
   - `BUILT_IN_FORGE_API_URL` - Manus built-in APIs
   - `BUILT_IN_FORGE_API_KEY` - Bearer token for Manus APIs
   - `VITE_FRONTEND_FORGE_API_KEY` - Frontend API key
   - `VITE_FRONTEND_FORGE_API_URL` - Frontend API URL

4. **Push database schema**
   ```bash
   pnpm db:push
   ```

5. **Start development server**
   ```bash
   pnpm dev
   ```

6. **Access the application**
   
   Open your browser and navigate to `http://localhost:3000`

## Project Structure

```
├── client/                  # Frontend React application
│   ├── public/             # Static assets
│   └── src/
│       ├── components/     # Reusable UI components
│       │   ├── ui/        # shadcn/ui components
│       │   └── DashboardLayout.tsx
│       ├── contexts/       # React contexts
│       ├── hooks/          # Custom hooks
│       ├── lib/            # Utilities and helpers
│       │   ├── trpc.ts    # tRPC client setup
│       │   └── invoiceExport.ts
│       ├── pages/          # Page components
│       │   ├── Home.tsx
│       │   ├── Tasks.tsx
│       │   ├── Projects.tsx
│       │   ├── Customers.tsx
│       │   ├── CustomerGroups.tsx
│       │   ├── Invoices.tsx
│       │   ├── Tickets.tsx
│       │   └── Leads.tsx
│       ├── App.tsx         # Main app component with routing
│       ├── main.tsx        # Application entry point
│       └── index.css       # Global styles
├── server/                  # Backend Express + tRPC
│   ├── _core/              # Core framework files
│   ├── db.ts               # Database query helpers
│   └── routers.ts          # tRPC API routes
├── drizzle/                 # Database schema and migrations
│   └── schema.ts           # Database schema definitions
├── storage/                 # S3 storage helpers
├── shared/                  # Shared types and constants
└── README.md               # This file
```

## Available Scripts

- `pnpm dev` - Start development server
- `pnpm build` - Build for production
- `pnpm db:push` - Push database schema changes
- `pnpm lint` - Run ESLint
- `pnpm type-check` - Run TypeScript type checking

## Key Features Explained

### Dashboard Customization
Users can customize their dashboard experience by:
1. Selecting which widgets to display
2. Creating multiple named presets (e.g., "Sales View", "Operations View")
3. Dragging and dropping widgets to reorder them
4. Setting a default preset
5. All preferences are saved per user in the database

### Invoice Management
The invoice module provides:
- Full CRUD operations
- Status tracking with color-coded badges
- Date range filtering
- Export to PDF (individual or bulk)
- Export to CSV (individual or bulk)
- Interactive charts showing invoice trends
- Summary statistics (Total Amount, Average Amount, Count)
- Three chart types: Line, Bar, and Area

### Guided Tour
New users are automatically greeted with an interactive tour that:
- Highlights key UI elements
- Explains how to use dashboard presets
- Shows how to customize widgets
- Can be restarted anytime via the help icon
- Tracks completion status per user

## Authentication

The application uses Manus OAuth for authentication:
- Automatic login redirect for unauthenticated users
- Session management with secure cookies
- User profile in the dashboard
- Role-based access control (admin/user)

## Database Management

The application uses Drizzle ORM with Supabase:
- Type-safe database queries
- Automatic migrations
- Schema versioning
- Relationship management

To view your database:
1. Log into your Supabase dashboard
2. Navigate to the Table Editor
3. View and manage all 47 tables

## API Structure

All API endpoints are defined using tRPC in `server/routers.ts`:
- Type-safe API calls from frontend to backend
- Automatic TypeScript type inference
- No need for manual API documentation
- Real-time type checking during development

Example API usage:
```typescript
// Frontend
const { data: tasks } = trpc.tasks.list.useQuery();
const createTask = trpc.tasks.create.useMutation();

// Automatically typed, no manual interfaces needed
```

## Contributing

This is a demonstration project cloning the myweb.systems admin interface. Contributions are welcome!

## License

MIT License - feel free to use this project for learning and development.

## Acknowledgments

- Original design inspiration from [myweb.systems](https://myweb.systems/demo/ps/admin/)
- Built with the Manus platform
- UI components from shadcn/ui
- Icons from Lucide React

## Support

For issues or questions:
1. Check the code comments in key files
2. Review the tRPC router definitions in `server/routers.ts`
3. Examine the database schema in `drizzle/schema.ts`
4. Test the application features hands-on

## Roadmap

Future enhancements could include:
- Estimates and Proposals modules
- Payments reconciliation
- Timesheets with timer functionality
- HR records and leave management
- Documents and contracts management
- Email templates
- Custom fields
- Advanced reporting
- Mobile responsive improvements
- Real-time notifications
- Multi-language support

---

**Built with ❤️ using React, TypeScript, tRPC, and Supabase**
