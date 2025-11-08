import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/NotFound";
import ProjectDetail from "@/pages/ProjectDetail";
import SalesDashboard from "@/pages/SalesDashboard";
import { Route, Switch } from "wouter";
import ErrorBoundary from "./components/ErrorBoundary";
import { ThemeProvider } from "./contexts/ThemeContext";
import { ProtectedRoute } from "./components/ProtectedRoute";
import Home from "./pages/Home";
import Tasks from "./pages/Tasks";
import Projects from "./pages/Projects";
import Customers from "./pages/Customers";
import CustomerDetail from "./pages/CustomerDetail";
import CustomerGroups from "./pages/CustomerGroups";
import Invoices from "./pages/Invoices";
import InvoiceDetail from "./pages/InvoiceDetail";
import RecurringInvoices from "./pages/RecurringInvoices";
import Tickets from "./pages/Tickets";
import Leads from "./pages/Leads";
import Estimates from "./pages/Estimates";
import EstimateDetail from "./pages/EstimateDetail";
import Proposals from "@/pages/Proposals";
import Payments from "@/pages/Payments";
import CreditNotes from "./pages/CreditNotes";
import Items from "./pages/Items";
import Expenses from "./pages/Expenses";
import Subscriptions from "./pages/Subscriptions";
import Timesheets from "./pages/Timesheets";
import LeaveRequests from "./pages/LeaveRequests";
import Documents from "./pages/Documents";
import Contracts from "./pages/Contracts";
import KnowledgeBase from "./pages/KnowledgeBase";
import Utilities from "./pages/Utilities";
import Reports from "./pages/Reports";
import Setup from "./pages/Setup";
import Roles from "./pages/Roles";
import UserRoles from "./pages/UserRoles";
import Staff from "./pages/Staff";
import AccountingDashboard from "./pages/accounting/AccountingDashboard";
import ChartOfAccounts from "./pages/accounting/ChartOfAccounts";
import Banking from "./pages/accounting/Banking";
import Transactions from "./pages/accounting/Transactions";
import Bills from "./pages/accounting/Bills";
import Vendors from "./pages/accounting/Vendors";
import Checks from "./pages/accounting/Checks";
import JournalEntry from "./pages/accounting/JournalEntry";
import Transfer from "./pages/accounting/Transfer";
import Reconcile from "./pages/accounting/Reconcile";
import Budget from "./pages/accounting/Budget";
import Registers from "./pages/accounting/Registers";
import AccountingReports from "./pages/accounting/AccountingReports";
import AccountingSettings from "./pages/accounting/AccountingSettings";
import AuditTrail from "./pages/AuditTrail";

function Router() {
  // make sure to consider if you need authentication for certain routes
  return (
    <Switch>
      <Route path={"/"} component={Home} />
      <Route path={"/tasks"}>
        <ProtectedRoute module="tasks"><Tasks /></ProtectedRoute>
      </Route>
      <Route path={"/projects"}>
        <ProtectedRoute module="projects"><Projects /></ProtectedRoute>
      </Route>
      <Route path={"/customers"}>
        <ProtectedRoute module="customers"><Customers /></ProtectedRoute>
      </Route>
      <Route path={"/customers/:id"}>
        <ProtectedRoute module="customers"><CustomerDetail /></ProtectedRoute>
      </Route>
      <Route path={"/customer-groups"} component={CustomerGroups} />
      <Route path={"/invoices"} component={Invoices} />      <Route path={"/invoices/:id"} component={InvoiceDetail} />
      <Route path={"/recurring-invoices"} component={RecurringInvoices} />      <Route path="/tickets">
        <ProtectedRoute module="tickets"><Tickets /></ProtectedRoute>
      </Route>      <Route path="/leads">
        <ProtectedRoute module="leads"><Leads /></ProtectedRoute>
      </Route>      <Route path={"/estimates"} component={Estimates} />
      <Route path={"/estimates/:id"} component={EstimateDetail} />
      <Route path={"/proposals"} component={Proposals} />
      <Route path={"/payments"} component={Payments} />
      <Route path="/credit-notes" component={CreditNotes} />
      <Route path="/items" component={Items} />
      <Route path="/expenses" component={Expenses} />
      <Route path="/subscriptions">
        <ProtectedRoute module="subscriptions"><Subscriptions /></ProtectedRoute>
      </Route>
      <Route path="/timesheets">
        <ProtectedRoute module="timesheets"><Timesheets /></ProtectedRoute>
      </Route>
      <Route path="/leave-requests" component={LeaveRequests} />
      <Route path="/documents">
        <ProtectedRoute module="documents"><Documents /></ProtectedRoute>
      </Route>
      <Route path="/contracts">
        <ProtectedRoute module="contracts"><Contracts /></ProtectedRoute>
      </Route>
      <Route path="/knowledge-base">
        <ProtectedRoute module="knowledgeBase"><KnowledgeBase /></ProtectedRoute>
      </Route>
      <Route path="/utilities" component={Utilities} />
      <Route path="/reports" component={Reports} />
      <Route path="/setup">
        <ProtectedRoute module="setup"><Setup /></ProtectedRoute>
      </Route>
      <Route path="/roles">
        <ProtectedRoute module="roles"><Roles /></ProtectedRoute>
      </Route>
      <Route path="/user-roles" component={UserRoles} />      <Route path="/staff">
        <ProtectedRoute module="staff"><Staff /></ProtectedRoute>
      </Route>
      {/* Accounting Module Routes */}
      <Route path="/accounting" component={AccountingDashboard} />
      <Route path="/accounting/chart-of-accounts" component={ChartOfAccounts} />
      <Route path="/accounting/banking" component={Banking} />
      <Route path="/accounting/transactions" component={Transactions} />
      <Route path="/accounting/bills" component={Bills} />
      <Route path="/accounting/vendors" component={Vendors} />
      <Route path="/accounting/checks" component={Checks} />
      <Route path="/accounting/journal-entry" component={JournalEntry} />
      <Route path="/accounting/transfer" component={Transfer} />
      <Route path="/accounting/reconcile" component={Reconcile} />
      <Route path="/accounting/budget" component={Budget} />
      <Route path="/accounting/registers" component={Registers} />
      <Route path="/accounting/reports" component={AccountingReports} />
      <Route path="/accounting/settings" component={AccountingSettings} />
      <Route path="/audit-trail" component={AuditTrail} />
      <Route path={"/projects/:id"} component={ProjectDetail} />
      <Route path={"/sales/dashboard"} component={SalesDashboard} />
      <Route path={"/404"} component={NotFound} />
      {/* Final fallback route */}
      <Route component={NotFound} />
    </Switch>
  );
}

// NOTE: About Theme
// - First choose a default theme according to your design style (dark or light bg), than change color palette in index.css
//   to keep consistent foreground/background color across components
// - If you want to make theme switchable, pass `switchable` ThemeProvider and use `useTheme` hook

function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider
        defaultTheme="light"
        // switchable
      >
        <TooltipProvider>
          <Toaster />
          <Router />
        </TooltipProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}

export default App;
