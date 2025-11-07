import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";
import { CustomerSelect } from "@/components/CustomerSelect";
import { ProjectSelect } from "@/components/ProjectSelect";
import { InvoiceItemsTable, InvoiceItem } from "@/components/InvoiceItemsTable";
import { Checkbox } from "@/components/ui/checkbox";

type FormType = 
  | "invoice" 
  | "estimate" 
  | "proposal" 
  | "creditNote" 
  | "customer" 
  | "subscription" 
  | "project" 
  | "task" 
  | "lead" 
  | "expense" 
  | "contract" 
  | "goal" 
  | "article" 
  | "ticket" 
  | "survey" 
  | "staffMember" 
  | "event"
  | null;

interface QuickCreateFormsProps {
  formType: FormType;
  onClose: () => void;
}

export function QuickCreateForms({ formType, onClose }: QuickCreateFormsProps) {
  const utils = trpc.useUtils();
  
  // Invoice Form
  const createInvoice = trpc.invoices.create.useMutation({
    onSuccess: () => {
      toast.success("Invoice created successfully!");
      utils.invoices.list.invalidate();
      utils.dashboard.stats.invalidate();
      onClose();
    },
    onError: (error) => {
      toast.error(`Failed to create invoice: ${error.message}`);
    },
  });

  // Estimate Form
  const createEstimate = trpc.estimates.create.useMutation({
    onSuccess: () => {
      toast.success("Estimate created successfully!");
      utils.estimates.list.invalidate();
      utils.dashboard.stats.invalidate();
      onClose();
    },
    onError: (error) => {
      toast.error(`Failed to create estimate: ${error.message}`);
    },
  });

  // Proposal Form
  const createProposal = trpc.proposals.create.useMutation({
    onSuccess: () => {
      toast.success("Proposal created successfully!");
      utils.proposals.list.invalidate();
      utils.dashboard.stats.invalidate();
      onClose();
    },
    onError: (error) => {
      toast.error(`Failed to create proposal: ${error.message}`);
    },
  });

  // Customer Form
  const createCustomer = trpc.customers.create.useMutation({
    onSuccess: () => {
      toast.success("Customer created successfully!");
      utils.customers.list.invalidate();
      utils.dashboard.stats.invalidate();
      onClose();
    },
    onError: (error) => {
      toast.error(`Failed to create customer: ${error.message}`);
    },
  });

  // Project Form
  const createProject = trpc.projects.create.useMutation({
    onSuccess: () => {
      toast.success("Project created successfully!");
      utils.projects.list.invalidate();
      utils.dashboard.stats.invalidate();
      onClose();
    },
    onError: (error) => {
      toast.error(`Failed to create project: ${error.message}`);
    },
  });

  // Task Form
  const createTask = trpc.tasks.create.useMutation({
    onSuccess: () => {
      toast.success("Task created successfully!");
      utils.tasks.list.invalidate();
      utils.dashboard.stats.invalidate();
      onClose();
    },
    onError: (error) => {
      toast.error(`Failed to create task: ${error.message}`);
    },
  });

  // Lead Form
  const createLead = trpc.leads.create.useMutation({
    onSuccess: () => {
      toast.success("Lead created successfully!");
      utils.leads.list.invalidate();
      utils.dashboard.stats.invalidate();
      onClose();
    },
    onError: (error) => {
      toast.error(`Failed to create lead: ${error.message}`);
    },
  });

  // Ticket Form
  const createTicket = trpc.tickets.create.useMutation({
    onSuccess: () => {
      toast.success("Ticket created successfully!");
      utils.tickets.list.invalidate();
      utils.dashboard.stats.invalidate();
      onClose();
    },
    onError: (error) => {
      toast.error(`Failed to create ticket: ${error.message}`);
    },
  });

  const [formData, setFormData] = useState<any>({});
  const [invoiceItems, setInvoiceItems] = useState<InvoiceItem[]>([]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    switch (formType) {
      case "invoice":
        createInvoice.mutate(formData);
        break;
      case "estimate":
        createEstimate.mutate(formData);
        break;
      case "proposal":
        createProposal.mutate(formData);
        break;
      case "customer":
        createCustomer.mutate(formData);
        break;
      case "project":
        createProject.mutate(formData);
        break;
      case "task":
        createTask.mutate(formData);
        break;
      case "lead":
        createLead.mutate(formData);
        break;
      case "ticket":
        createTicket.mutate(formData);
        break;
      default:
        toast.info(`${formType} creation form coming soon!`);
        onClose();
    }
  };

  const getFormTitle = () => {
    switch (formType) {
      case "invoice": return "Create New Invoice";
      case "estimate": return "Create New Estimate";
      case "proposal": return "Create New Proposal";
      case "creditNote": return "Create New Credit Note";
      case "customer": return "Add New Customer";
      case "subscription": return "Create New Subscription";
      case "project": return "Create New Project";
      case "task": return "Add New Task";
      case "lead": return "Add New Lead";
      case "expense": return "Record New Expense";
      case "contract": return "Create New Contract";
      case "goal": return "Set New Goal";
      case "article": return "Write New Article";
      case "ticket": return "Create Support Ticket";
      case "survey": return "Create New Survey";
      case "staffMember": return "Add Staff Member";
      case "event": return "Create New Event";
      default: return "Create New";
    }
  };

  const renderForm = () => {
    switch (formType) {
      case "invoice":
        return (
          <>
            <div className="space-y-4">
              <div>
                <Label htmlFor="invoiceNumber">Invoice Number</Label>
                <Input
                  id="invoiceNumber"
                  placeholder="INV-001"
                  value={formData.invoiceNumber || ""}
                  onChange={(e) => setFormData({ ...formData, invoiceNumber: e.target.value })}
                  required
                />
              </div>
              <CustomerSelect
                value={formData.customerId}
                onChange={(value) => setFormData({ ...formData, customerId: value })}
                required
              />
              <InvoiceItemsTable
                items={invoiceItems}
                onChange={setInvoiceItems}
                onTotalChange={(total) => setFormData({ ...formData, total })}
              />
              <div>
                <Label htmlFor="status">Status</Label>
                <Select value={formData.status || "Draft"} onValueChange={(value) => setFormData({ ...formData, status: value })}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Draft">Draft</SelectItem>
                    <SelectItem value="Not Sent">Not Sent</SelectItem>
                    <SelectItem value="Unpaid">Unpaid</SelectItem>
                    <SelectItem value="Paid">Paid</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="flex items-center space-x-2 pt-4 border-t">
                <Checkbox
                  id="recurring"
                  checked={formData.recurring || false}
                  onCheckedChange={(checked) => setFormData({ ...formData, recurring: checked as boolean })}
                />
                <Label htmlFor="recurring" className="cursor-pointer">
                  Make this invoice recurring
                </Label>
              </div>

              {formData.recurring && (
                <div className="space-y-4 p-4 bg-muted/50 rounded-lg">
                  <div>
                    <Label htmlFor="recurringType">Recurring Type</Label>
                    <Select value={formData.recurringType || "monthly"} onValueChange={(value) => setFormData({ ...formData, recurringType: value })}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="daily">Daily</SelectItem>
                        <SelectItem value="weekly">Weekly</SelectItem>
                        <SelectItem value="monthly">Monthly</SelectItem>
                        <SelectItem value="yearly">Yearly</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label htmlFor="recurringRepeatEvery">Repeat Every</Label>
                    <Input
                      id="recurringRepeatEvery"
                      type="number"
                      min="1"
                      placeholder="1"
                      value={formData.recurringRepeatEvery || 1}
                      onChange={(e) => setFormData({ ...formData, recurringRepeatEvery: parseInt(e.target.value) || 1 })}
                    />
                    <p className="text-xs text-muted-foreground mt-1">
                      e.g., "2" for every 2 {formData.recurringType || "months"}
                    </p>
                  </div>
                  <div>
                    <Label htmlFor="recurringCycles">Total Cycles (0 = Infinite)</Label>
                    <Input
                      id="recurringCycles"
                      type="number"
                      min="0"
                      placeholder="0"
                      value={formData.recurringCycles || 0}
                      onChange={(e) => setFormData({ ...formData, recurringCycles: parseInt(e.target.value) || 0 })}
                    />
                    <p className="text-xs text-muted-foreground mt-1">
                      How many invoices to generate (0 for unlimited)
                    </p>
                  </div>
                </div>
              )}
            </div>
          </>
        );

      case "estimate":
        return (
          <>
            <div className="space-y-4">
              <div>
                <Label htmlFor="estimateNumber">Estimate Number</Label>
                <Input
                  id="estimateNumber"
                  placeholder="EST-001"
                  value={formData.estimateNumber || ""}
                  onChange={(e) => setFormData({ ...formData, estimateNumber: e.target.value })}
                  required
                />
              </div>
              <CustomerSelect
                value={formData.customerId}
                onChange={(value) => setFormData({ ...formData, customerId: value })}
                required
              />
              <InvoiceItemsTable
                items={invoiceItems}
                onChange={setInvoiceItems}
                onTotalChange={(total) => setFormData({ ...formData, total })}
              />
              <div>
                <Label htmlFor="status">Status</Label>
                <Select value={formData.status || "Draft"} onValueChange={(value) => setFormData({ ...formData, status: value })}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Draft">Draft</SelectItem>
                    <SelectItem value="Sent">Sent</SelectItem>
                    <SelectItem value="Accepted">Accepted</SelectItem>
                    <SelectItem value="Declined">Declined</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </>
        );

      case "proposal":
        return (
          <>
            <div className="space-y-4">
              <div>
                <Label htmlFor="subject">Subject</Label>
                <Input
                  id="subject"
                  placeholder="Proposal subject"
                  value={formData.subject || ""}
                  onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                  required
                />
              </div>
              <CustomerSelect
                value={formData.customerId}
                onChange={(value) => setFormData({ ...formData, customerId: value })}
                required
              />
              <InvoiceItemsTable
                items={invoiceItems}
                onChange={setInvoiceItems}
                onTotalChange={(total) => setFormData({ ...formData, total })}
              />
              <div>
                <Label htmlFor="status">Status</Label>
                <Select value={formData.status || "Draft"} onValueChange={(value) => setFormData({ ...formData, status: value })}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Draft">Draft</SelectItem>
                    <SelectItem value="Sent">Sent</SelectItem>
                    <SelectItem value="Open">Open</SelectItem>
                    <SelectItem value="Accepted">Accepted</SelectItem>
                    <SelectItem value="Declined">Declined</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </>
        );

      case "customer":
        return (
          <>
            <div className="space-y-4">
              <div>
                <Label htmlFor="name">Company Name</Label>
                <Input
                  id="name"
                  placeholder="Company name"
                  value={formData.name || ""}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  required
                />
              </div>
              <div>
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="email@example.com"
                  value={formData.email || ""}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  required
                />
              </div>
              <div>
                <Label htmlFor="phone">Phone</Label>
                <Input
                  id="phone"
                  placeholder="+1 234 567 8900"
                  value={formData.phone || ""}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                />
              </div>
              <div>
                <Label htmlFor="address">Address</Label>
                <Textarea
                  id="address"
                  placeholder="Company address"
                  value={formData.address || ""}
                  onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                />
              </div>
            </div>
          </>
        );

      case "project":
        return (
          <>
            <div className="space-y-4">
              <div>
                <Label htmlFor="name">Project Name</Label>
                <Input
                  id="name"
                  placeholder="Project name"
                  value={formData.name || ""}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  required
                />
              </div>
              <CustomerSelect
                value={formData.customerId}
                onChange={(value) => setFormData({ ...formData, customerId: value })}
                required
              />
              <div>
                <Label htmlFor="status">Status</Label>
                <Select value={formData.status || "Not Started"} onValueChange={(value) => setFormData({ ...formData, status: value })}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Not Started">Not Started</SelectItem>
                    <SelectItem value="In Progress">In Progress</SelectItem>
                    <SelectItem value="On Hold">On Hold</SelectItem>
                    <SelectItem value="Completed">Completed</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label htmlFor="description">Description</Label>
                <Textarea
                  id="description"
                  placeholder="Project description"
                  value={formData.description || ""}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                />
              </div>
            </div>
          </>
        );

      case "task":
        return (
          <>
            <div className="space-y-4">
              <div>
                <Label htmlFor="name">Task Name</Label>
                <Input
                  id="name"
                  placeholder="Task name"
                  value={formData.name || ""}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  required
                />
              </div>
              <ProjectSelect
                value={formData.projectId}
                onChange={(value) => setFormData({ ...formData, projectId: value })}
              />
              <div>
                <Label htmlFor="status">Status</Label>
                <Select value={formData.status || "Not Started"} onValueChange={(value) => setFormData({ ...formData, status: value })}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Not Started">Not Started</SelectItem>
                    <SelectItem value="In Progress">In Progress</SelectItem>
                    <SelectItem value="Completed">Completed</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label htmlFor="priority">Priority</Label>
                <Select value={formData.priority || "Medium"} onValueChange={(value) => setFormData({ ...formData, priority: value })}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Low">Low</SelectItem>
                    <SelectItem value="Medium">Medium</SelectItem>
                    <SelectItem value="High">High</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label htmlFor="description">Description</Label>
                <Textarea
                  id="description"
                  placeholder="Task description"
                  value={formData.description || ""}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                />
              </div>
            </div>
          </>
        );

      case "lead":
        return (
          <>
            <div className="space-y-4">
              <div>
                <Label htmlFor="name">Lead Name</Label>
                <Input
                  id="name"
                  placeholder="Lead name"
                  value={formData.name || ""}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  required
                />
              </div>
              <div>
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="email@example.com"
                  value={formData.email || ""}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  required
                />
              </div>
              <div>
                <Label htmlFor="phone">Phone</Label>
                <Input
                  id="phone"
                  placeholder="+1 234 567 8900"
                  value={formData.phone || ""}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                />
              </div>
              <div>
                <Label htmlFor="status">Status</Label>
                <Select value={formData.status || "New"} onValueChange={(value) => setFormData({ ...formData, status: value })}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="New">New</SelectItem>
                    <SelectItem value="Contacted">Contacted</SelectItem>
                    <SelectItem value="Qualified">Qualified</SelectItem>
                    <SelectItem value="Customer">Customer</SelectItem>
                    <SelectItem value="Lost">Lost</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </>
        );

      case "ticket":
        return (
          <>
            <div className="space-y-4">
              <div>
                <Label htmlFor="subject">Subject</Label>
                <Input
                  id="subject"
                  placeholder="Ticket subject"
                  value={formData.subject || ""}
                  onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                  required
                />
              </div>
              <CustomerSelect
                value={formData.customerId}
                onChange={(value) => setFormData({ ...formData, customerId: value })}
                required
              />
              <div>
                <Label htmlFor="priority">Priority</Label>
                <Select value={formData.priority || "Medium"} onValueChange={(value) => setFormData({ ...formData, priority: value })}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Low">Low</SelectItem>
                    <SelectItem value="Medium">Medium</SelectItem>
                    <SelectItem value="High">High</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label htmlFor="status">Status</Label>
                <Select value={formData.status || "Open"} onValueChange={(value) => setFormData({ ...formData, status: value })}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Open">Open</SelectItem>
                    <SelectItem value="In Progress">In Progress</SelectItem>
                    <SelectItem value="Closed">Closed</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label htmlFor="description">Description</Label>
                <Textarea
                  id="description"
                  placeholder="Ticket description"
                  value={formData.description || ""}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  required
                />
              </div>
            </div>
          </>
        );

      default:
        return (
          <div className="py-8 text-center text-muted-foreground">
            Form for {formType} coming soon!
          </div>
        );
    }
  };

  return (
    <Dialog open={formType !== null} onOpenChange={onClose}>
      <DialogContent className="max-w-md max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{getFormTitle()}</DialogTitle>
          <DialogDescription>
            Fill in the details below to create a new {formType}.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit}>
          {renderForm()}
          <DialogFooter className="mt-6">
            <Button type="button" variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit">
              Create
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
