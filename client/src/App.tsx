import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/NotFound";
import { Route, Switch } from "wouter";
import ErrorBoundary from "./components/ErrorBoundary";
import { ThemeProvider } from "./contexts/ThemeContext";
import Home from "./pages/Home";
import Tasks from "./pages/Tasks";
import Projects from "./pages/Projects";
import Customers from "./pages/Customers";
import CustomerGroups from "./pages/CustomerGroups";
import Invoices from "./pages/Invoices";
import Tickets from "./pages/Tickets";
import Leads from "./pages/Leads";
import Estimates from "./pages/Estimates";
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

function Router() {
  // make sure to consider if you need authentication for certain routes
  return (
    <Switch>
      <Route path={"/"} component={Home} />
      <Route path={"/tasks"} component={Tasks} />
      <Route path={"/projects"} component={Projects} />
      <Route path={"/customers"} component={Customers} />
      <Route path={"/customer-groups"} component={CustomerGroups} />
      <Route path={"/invoices"} component={Invoices} />
      <Route path={"/tickets"} component={Tickets} />
      <Route path={"/leads"} component={Leads} />
      <Route path={"/estimates"} component={Estimates} />
      <Route path={"/proposals"} component={Proposals} />
      <Route path={"/payments"} component={Payments} />
      <Route path="/credit-notes" component={CreditNotes} />
      <Route path="/items" component={Items} />
      <Route path="/expenses" component={Expenses} />
      <Route path="/subscriptions" component={Subscriptions} />
      <Route path="/timesheets" component={Timesheets} />
      <Route path="/leave-requests" component={LeaveRequests} />
      <Route path="/documents" component={Documents} />
      <Route path="/contracts" component={Contracts} />
      <Route path="/knowledge-base" component={KnowledgeBase} />
      <Route path="/utilities" component={Utilities} />
      <Route path="/reports" component={Reports} />
      <Route path="/setup" component={Setup} />
      <Route path="/roles" component={Roles} />
      <Route path="/user-roles" component={UserRoles} />
      <Route path={"/staff"} component={Staff} />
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
