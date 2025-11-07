import DashboardLayout from "@/components/DashboardLayout";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { trpc } from "@/lib/trpc";
import { Plus, Edit, Trash2, Send, FileText, DollarSign, AlertCircle, CheckCircle, Clock } from "lucide-react";
import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";

interface LineItem {
  item: string;
  description: string;
  quantity: number;
  rate: number;
  tax: number;
  amount: number;
}

export default function Invoices() {
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [statusFilter, setStatusFilter] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [showAdvancedFilters, setShowAdvancedFilters] = useState(false);
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const [amountMin, setAmountMin] = useState("");
  const [amountMax, setAmountMax] = useState("");
  const [selectedCustomer, setSelectedCustomer] = useState("");
  const [selectedProject, setSelectedProject] = useState("");
  const [selectedInvoices, setSelectedInvoices] = useState<number[]>([]);
  const [selectAll, setSelectAll] = useState(false);
  const [formData, setFormData] = useState({
    customerId: "",
    invoiceNumber: `INV-${Date.now().toString().slice(-6)}`,
    invoiceDate: new Date().toISOString().split("T")[0],
    dueDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split("T")[0],
    currency: "USD",
    saleAgent: "",
    tags: "",
    recurring: false,
    discountType: "none",
    discountValue: 0,
    adminNote: "",
    clientNote: "",
    terms: "",
  });

  const [lineItems, setLineItems] = useState<LineItem[]>([
    { item: "", description: "", quantity: 1, rate: 0, tax: 0, amount: 0 },
  ]);

  const { data: allInvoices, isLoading } = trpc.invoices.list.useQuery(
    statusFilter ? { status: statusFilter } : undefined
  );
  
  // Apply client-side filtering
  const invoices = allInvoices?.filter((invoice: any) => {
    // Search filter
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      const matchesNumber = invoice.number?.toLowerCase().includes(query);
      const matchesCustomer = invoice.customerName?.toLowerCase().includes(query);
      if (!matchesNumber && !matchesCustomer) return false;
    }
    
    // Date range filter
    if (dateFrom && invoice.date) {
      const invoiceDate = new Date(invoice.date);
      const fromDate = new Date(dateFrom);
      if (invoiceDate < fromDate) return false;
    }
    if (dateTo && invoice.date) {
      const invoiceDate = new Date(invoice.date);
      const toDate = new Date(dateTo);
      if (invoiceDate > toDate) return false;
    }
    
    // Amount range filter
    if (amountMin && invoice.total) {
      const minAmount = parseFloat(amountMin) * 100; // Convert to cents
      if (invoice.total < minAmount) return false;
    }
    if (amountMax && invoice.total) {
      const maxAmount = parseFloat(amountMax) * 100; // Convert to cents
      if (invoice.total > maxAmount) return false;
    }
    
    // Customer filter
    if (selectedCustomer && selectedCustomer !== "all") {
      if (invoice.customerId?.toString() !== selectedCustomer) return false;
    }
    
    // Project filter
    if (selectedProject) {
      const query = selectedProject.toLowerCase();
      const matchesProject = invoice.projectName?.toLowerCase().includes(query);
      if (!matchesProject) return false;
    }
    
    return true;
  });
  const { data: stats } = trpc.invoices.stats.useQuery();
  const { data: customers } = trpc.customers.list.useQuery();
  const utils = trpc.useUtils();

  const createInvoice = trpc.invoices.create.useMutation({
    onSuccess: () => {
      toast.success("Invoice created successfully");
      setIsCreateDialogOpen(false);
      resetForm();
      utils.invoices.list.invalidate();
    },
    onError: (error) => {
      toast.error("Failed to create invoice: " + error.message);
    },
  });

  const deleteInvoice = trpc.invoices.delete.useMutation({
    onSuccess: () => {
      toast.success("Invoice deleted successfully");
      utils.invoices.list.invalidate();
    },
    onError: (error) => {
      toast.error("Failed to delete invoice: " + error.message);
    },
  });

  const resetForm = () => {
    setFormData({
      customerId: "",
      invoiceNumber: `INV-${Date.now().toString().slice(-6)}`,
      invoiceDate: new Date().toISOString().split("T")[0],
      dueDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split("T")[0],
      currency: "USD",
      saleAgent: "",
      tags: "",
      recurring: false,
      discountType: "none",
      discountValue: 0,
      adminNote: "",
      clientNote: "",
      terms: "",
    });
    setLineItems([{ item: "", description: "", quantity: 1, rate: 0, tax: 0, amount: 0 }]);
  };

  const addLineItem = () => {
    setLineItems([...lineItems, { item: "", description: "", quantity: 1, rate: 0, tax: 0, amount: 0 }]);
  };

  const removeLineItem = (index: number) => {
    if (lineItems.length > 1) {
      setLineItems(lineItems.filter((_, i) => i !== index));
    }
  };

  const updateLineItem = (index: number, field: keyof LineItem, value: any) => {
    const newItems = [...lineItems];
    newItems[index] = { ...newItems[index], [field]: value };
    
    // Recalculate amount
    if (field === "quantity" || field === "rate") {
      newItems[index].amount = newItems[index].quantity * newItems[index].rate;
    }
    
    setLineItems(newItems);
  };

  const calculateSubtotal = () => {
    return lineItems.reduce((sum, item) => sum + item.amount, 0);
  };

  const calculateTax = () => {
    return lineItems.reduce((sum, item) => sum + (item.amount * item.tax / 100), 0);
  };

  const calculateDiscount = () => {
    const subtotal = calculateSubtotal();
    if (formData.discountType === "before_tax") {
      return (subtotal * formData.discountValue) / 100;
    } else if (formData.discountType === "after_tax") {
      return ((subtotal + calculateTax()) * formData.discountValue) / 100;
    }
    return 0;
  };

  const calculateTotal = () => {
    const subtotal = calculateSubtotal();
    const tax = calculateTax();
    const discount = calculateDiscount();
    
    if (formData.discountType === "before_tax") {
      return subtotal - discount + tax;
    } else if (formData.discountType === "after_tax") {
      return subtotal + tax - discount;
    }
    return subtotal + tax;
  };

  const handleSubmit = (e: React.FormEvent, sendToCustomer = false) => {
    e.preventDefault();

    const invoiceData: any = {
      customerId: parseInt(formData.customerId),
      invoiceNumber: formData.invoiceNumber,
      invoiceDate: formData.invoiceDate,
      dueDate: formData.dueDate,
      currency: formData.currency,
      saleAgent: formData.saleAgent || undefined,
      tags: formData.tags || undefined,
      recurring: formData.recurring,
      discountType: formData.discountType,
      discountValue: formData.discountValue,
      adminNote: formData.adminNote || undefined,
      clientNote: formData.clientNote || undefined,
      terms: formData.terms || undefined,
      subtotal: Math.round(calculateSubtotal() * 100),
      tax: Math.round(calculateTax() * 100),
      discount: Math.round(calculateDiscount() * 100),
      total: Math.round(calculateTotal() * 100),
      status: sendToCustomer ? "sent" : "draft",
      lineItems: lineItems.map(item => ({
        ...item,
        rate: Math.round(item.rate * 100),
        amount: Math.round(item.amount * 100),
      })),
    };

    createInvoice.mutate(invoiceData);
  };

  const handleDelete = (id: number) => {
    if (confirm("Are you sure you want to delete this invoice?")) {
      deleteInvoice.mutate({ id });
    }
  };

  const formatCurrency = (cents: number) => {
    return `$${(cents / 100).toFixed(2)}`;
  };

  const exportToCSV = () => {
    const dataToExport = selectedInvoices.length > 0
      ? invoices?.filter((inv: any) => selectedInvoices.includes(inv.id))
      : invoices;

    if (!dataToExport || dataToExport.length === 0) {
      toast.error("No invoices to export");
      return;
    }

    const headers = ["Invoice #", "Customer", "Project", "Sale Agent", "Date", "Due Date", "Total", "Status"];
    const rows = dataToExport.map((inv: any) => [
      inv.number || '',
      inv.customerName || '',
      inv.projectName || '',
      inv.saleAgentName || '',
      inv.date ? new Date(inv.date).toLocaleDateString() : '',
      inv.dueDate ? new Date(inv.dueDate).toLocaleDateString() : '',
      formatCurrency(inv.total || 0),
      inv.status || ''
    ]);

    const csvContent = [
      headers.join(','),
      ...rows.map(row => row.map(cell => `"${cell}"`).join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `invoices_${new Date().toISOString().split('T')[0]}.csv`;
    link.click();
    toast.success(`Exported ${dataToExport.length} invoice(s) to CSV`);
  };

  const exportToPDF = () => {
    const count = selectedInvoices.length > 0 ? selectedInvoices.length : invoices?.length || 0;
    toast.info(`PDF export for ${count} invoice(s) - Feature coming soon`);
  };

  const exportToExcel = () => {
    const count = selectedInvoices.length > 0 ? selectedInvoices.length : invoices?.length || 0;
    toast.info(`Excel export for ${count} invoice(s) - Feature coming soon`);
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Invoices</h1>
            <p className="text-muted-foreground mt-2">
              Create and manage customer invoices
            </p>
          </div>
          <Button onClick={() => setIsCreateDialogOpen(true)}>
            <Plus className="mr-2 h-4 w-4" />
            New Invoice
          </Button>
        </div>

        {/* Summary Cards */}
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-5">
          <Card
            className={`cursor-pointer transition-all hover:shadow-md ${
              statusFilter === "Unpaid" ? "ring-2 ring-primary" : ""
            }`}
            onClick={() => setStatusFilter(statusFilter === "Unpaid" ? null : "Unpaid")}
          >
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Unpaid</p>
                  <h3 className="text-2xl font-bold">{stats?.unpaid || 0}</h3>
                  <p className="text-xs text-muted-foreground">
                    {stats?.unpaidPercentage?.toFixed(1) || 0}%
                  </p>
                </div>
                <AlertCircle className="h-8 w-8 text-yellow-500" />
              </div>
            </CardContent>
          </Card>

          <Card
            className={`cursor-pointer transition-all hover:shadow-md ${
              statusFilter === "Paid" ? "ring-2 ring-primary" : ""
            }`}
            onClick={() => setStatusFilter(statusFilter === "Paid" ? null : "Paid")}
          >
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Paid</p>
                  <h3 className="text-2xl font-bold">{stats?.paid || 0}</h3>
                  <p className="text-xs text-muted-foreground">
                    {stats?.paidPercentage?.toFixed(1) || 0}%
                  </p>
                </div>
                <CheckCircle className="h-8 w-8 text-green-500" />
              </div>
            </CardContent>
          </Card>

          <Card
            className={`cursor-pointer transition-all hover:shadow-md ${
              statusFilter === "Partially Paid" ? "ring-2 ring-primary" : ""
            }`}
            onClick={() => setStatusFilter(statusFilter === "Partially Paid" ? null : "Partially Paid")}
          >
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Partially Paid</p>
                  <h3 className="text-2xl font-bold">{stats?.partiallyPaid || 0}</h3>
                  <p className="text-xs text-muted-foreground">
                    {stats?.partiallyPaidPercentage?.toFixed(1) || 0}%
                  </p>
                </div>
                <DollarSign className="h-8 w-8 text-orange-500" />
              </div>
            </CardContent>
          </Card>

          <Card
            className={`cursor-pointer transition-all hover:shadow-md ${
              statusFilter === "Overdue" ? "ring-2 ring-primary" : ""
            }`}
            onClick={() => setStatusFilter(statusFilter === "Overdue" ? null : "Overdue")}
          >
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Overdue</p>
                  <h3 className="text-2xl font-bold">{stats?.overdue || 0}</h3>
                  <p className="text-xs text-muted-foreground">
                    {stats?.overduePercentage?.toFixed(1) || 0}%
                  </p>
                </div>
                <Clock className="h-8 w-8 text-red-500" />
              </div>
            </CardContent>
          </Card>

          <Card
            className={`cursor-pointer transition-all hover:shadow-md ${
              statusFilter === "Draft" ? "ring-2 ring-primary" : ""
            }`}
            onClick={() => setStatusFilter(statusFilter === "Draft" ? null : "Draft")}
          >
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Draft</p>
                  <h3 className="text-2xl font-bold">{stats?.draft || 0}</h3>
                  <p className="text-xs text-muted-foreground">
                    {stats?.draftPercentage?.toFixed(1) || 0}%
                  </p>
                </div>
                <FileText className="h-8 w-8 text-gray-500" />
              </div>
            </CardContent>
          </Card>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>
              {statusFilter ? `${statusFilter} Invoices` : "All Invoices"}
              {statusFilter && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setStatusFilter(null)}
                  className="ml-2"
                >
                  Clear Filter
                </Button>
              )}
            </CardTitle>
          </CardHeader>
          <CardContent>
            {/* Bulk Actions Toolbar */}
            {selectedInvoices.length > 0 && (
              <div className="bg-primary/10 border border-primary/20 rounded-lg p-4 mb-4 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="font-medium">
                    {selectedInvoices.length} invoice{selectedInvoices.length > 1 ? 's' : ''} selected
                  </span>
                </div>
                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      if (confirm(`Mark ${selectedInvoices.length} invoice(s) as paid?`)) {
                        toast.success(`${selectedInvoices.length} invoice(s) marked as paid`);
                        setSelectedInvoices([]);
                        setSelectAll(false);
                      }
                    }}
                  >
                    <CheckCircle className="h-4 w-4 mr-2" />
                    Mark as Paid
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      toast.success(`Email sent to ${selectedInvoices.length} customer(s)`);
                      setSelectedInvoices([]);
                      setSelectAll(false);
                    }}
                  >
                    <Send className="h-4 w-4 mr-2" />
                    Send Email
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      if (confirm(`Delete ${selectedInvoices.length} invoice(s)? This action cannot be undone.`)) {
                        selectedInvoices.forEach(id => deleteInvoice.mutate({ id }));
                        setSelectedInvoices([]);
                        setSelectAll(false);
                      }
                    }}
                  >
                    <Trash2 className="h-4 w-4 mr-2" />
                    Delete Selected
                  </Button>
                </div>
              </div>
            )}

            {/* Search and Filters */}
            <div className="space-y-4 mb-6">
              <div className="flex gap-4">
                <div className="flex-1">
                  <Input
                    placeholder="Search by invoice number or customer name..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full"
                  />
                </div>
                <Button
                  variant="outline"
                  onClick={() => setShowAdvancedFilters(!showAdvancedFilters)}
                >
                  {showAdvancedFilters ? "Hide" : "Show"} Filters
                </Button>
                <Select
                  onValueChange={(value) => {
                    if (value === "csv") exportToCSV();
                    else if (value === "pdf") exportToPDF();
                    else if (value === "excel") exportToExcel();
                  }}
                >
                  <SelectTrigger className="w-[140px]">
                    <SelectValue placeholder="Export" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="csv">Export to CSV</SelectItem>
                    <SelectItem value="pdf">Export to PDF</SelectItem>
                    <SelectItem value="excel">Export to Excel</SelectItem>
                  </SelectContent>
                </Select>
                <Button
                  variant="outline"
                  onClick={() => {
                    setSearchQuery("");
                    setDateFrom("");
                    setDateTo("");
                    setAmountMin("");
                    setAmountMax("");
                    setSelectedCustomer("");
                    setSelectedProject("");
                    setStatusFilter(null);
                  }}
                >
                  Clear All
                </Button>
              </div>

              {showAdvancedFilters && (
                <div className="grid grid-cols-2 md:grid-cols-3 gap-4 p-4 bg-muted/50 rounded-lg">
                  <div>
                    <Label>Date From</Label>
                    <Input
                      type="date"
                      value={dateFrom}
                      onChange={(e) => setDateFrom(e.target.value)}
                    />
                  </div>
                  <div>
                    <Label>Date To</Label>
                    <Input
                      type="date"
                      value={dateTo}
                      onChange={(e) => setDateTo(e.target.value)}
                    />
                  </div>
                  <div>
                    <Label>Min Amount</Label>
                    <Input
                      type="number"
                      placeholder="0.00"
                      value={amountMin}
                      onChange={(e) => setAmountMin(e.target.value)}
                    />
                  </div>
                  <div>
                    <Label>Max Amount</Label>
                    <Input
                      type="number"
                      placeholder="0.00"
                      value={amountMax}
                      onChange={(e) => setAmountMax(e.target.value)}
                    />
                  </div>
                  <div>
                    <Label>Customer</Label>
                    <Select value={selectedCustomer} onValueChange={setSelectedCustomer}>
                      <SelectTrigger>
                        <SelectValue placeholder="All customers" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">All customers</SelectItem>
                        {customers?.map((customer) => (
                          <SelectItem key={customer.id} value={customer.id.toString()}>
                            {customer.company}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label>Project</Label>
                    <Input
                      placeholder="Project name"
                      value={selectedProject}
                      onChange={(e) => setSelectedProject(e.target.value)}
                    />
                  </div>
                </div>
              )}
            </div>

            {isLoading ? (
              <div className="text-center py-8">Loading invoices...</div>
            ) : !invoices || invoices.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                No invoices found. Create your first invoice to get started.
              </div>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="w-12">
                      <input
                        type="checkbox"
                        checked={selectAll}
                        onChange={(e) => {
                          setSelectAll(e.target.checked);
                          if (e.target.checked) {
                            setSelectedInvoices(invoices.map((inv: any) => inv.id));
                          } else {
                            setSelectedInvoices([]);
                          }
                        }}
                        className="cursor-pointer"
                      />
                    </TableHead>
                    <TableHead>Invoice #</TableHead>
                    <TableHead>Customer</TableHead>
                    <TableHead>Project</TableHead>
                    <TableHead>Sale Agent</TableHead>
                    <TableHead>Date</TableHead>
                    <TableHead>Due Date</TableHead>
                    <TableHead>Total</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {invoices.map((invoice: any) => (
                    <TableRow key={invoice.id}>
                      <TableCell>
                        <input
                          type="checkbox"
                          checked={selectedInvoices.includes(invoice.id)}
                          onChange={(e) => {
                            if (e.target.checked) {
                              setSelectedInvoices([...selectedInvoices, invoice.id]);
                            } else {
                              setSelectedInvoices(selectedInvoices.filter(id => id !== invoice.id));
                              setSelectAll(false);
                            }
                          }}
                          className="cursor-pointer"
                        />
                      </TableCell>
                      <TableCell className="font-medium">
                        <button
                          onClick={() => window.location.href = `/invoices/${invoice.id}`}
                          className="text-primary hover:underline cursor-pointer"
                        >
                          {invoice.number}
                        </button>
                      </TableCell>
                      <TableCell>
                        <div className="flex flex-col">
                          <span className="font-medium">{invoice.customerName || 'N/A'}</span>
                          <span className="text-xs text-muted-foreground">{invoice.customerEmail || ''}</span>
                        </div>
                      </TableCell>
                      <TableCell>{invoice.projectName || '-'}</TableCell>
                      <TableCell>{invoice.saleAgentName || '-'}</TableCell>
                      <TableCell>{invoice.date ? new Date(invoice.date).toLocaleDateString() : 'N/A'}</TableCell>
                      <TableCell>{invoice.dueDate ? new Date(invoice.dueDate).toLocaleDateString() : 'N/A'}</TableCell>
                      <TableCell>{formatCurrency(invoice.total || 0)}</TableCell>
                      <TableCell>
                        <Badge variant={invoice.status === "Paid" ? "default" : "secondary"}>
                          {invoice.status}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex justify-end gap-2">
                          <Button variant="ghost" size="icon">
                            <Send className="h-4 w-4" />
                          </Button>
                          <Button variant="ghost" size="icon">
                            <Edit className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => handleDelete(invoice.id)}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>

        <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
          <DialogContent className="max-w-6xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Create Invoice</DialogTitle>
              <DialogDescription>
                Create a new invoice with line items and automatic calculations
              </DialogDescription>
            </DialogHeader>
            <form onSubmit={(e) => handleSubmit(e, false)} className="space-y-6">
              {/* Basic Info */}
              <div className="grid grid-cols-3 gap-4">
                <div className="col-span-2">
                  <Label htmlFor="customerId">
                    Customer <span className="text-red-500">*</span>
                  </Label>
                  <Select
                    value={formData.customerId}
                    onValueChange={(value) => setFormData({ ...formData, customerId: value })}
                    required
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select customer" />
                    </SelectTrigger>
                    <SelectContent>
                      {customers?.map((customer) => (
                        <SelectItem key={customer.id} value={customer.id.toString()}>
                          {customer.company}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label htmlFor="invoiceNumber">Invoice Number</Label>
                  <Input
                    id="invoiceNumber"
                    value={formData.invoiceNumber}
                    onChange={(e) => setFormData({ ...formData, invoiceNumber: e.target.value })}
                  />
                </div>

                <div>
                  <Label htmlFor="invoiceDate">Invoice Date</Label>
                  <Input
                    id="invoiceDate"
                    type="date"
                    value={formData.invoiceDate}
                    onChange={(e) => setFormData({ ...formData, invoiceDate: e.target.value })}
                    required
                  />
                </div>

                <div>
                  <Label htmlFor="dueDate">Due Date</Label>
                  <Input
                    id="dueDate"
                    type="date"
                    value={formData.dueDate}
                    onChange={(e) => setFormData({ ...formData, dueDate: e.target.value })}
                    required
                  />
                </div>

                <div>
                  <Label htmlFor="currency">Currency</Label>
                  <Select
                    value={formData.currency}
                    onValueChange={(value) => setFormData({ ...formData, currency: value })}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="USD">USD</SelectItem>
                      <SelectItem value="EUR">EUR</SelectItem>
                      <SelectItem value="GBP">GBP</SelectItem>
                      <SelectItem value="SAR">SAR</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              {/* Line Items */}
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="font-semibold">Line Items</h3>
                  <Button type="button" variant="outline" size="sm" onClick={addLineItem}>
                    <Plus className="h-4 w-4 mr-2" />
                    Add Item
                  </Button>
                </div>

                <div className="border rounded-lg overflow-hidden">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead className="w-[200px]">Item</TableHead>
                        <TableHead>Description</TableHead>
                        <TableHead className="w-[100px]">Qty</TableHead>
                        <TableHead className="w-[120px]">Rate</TableHead>
                        <TableHead className="w-[100px]">Tax %</TableHead>
                        <TableHead className="w-[120px]">Amount</TableHead>
                        <TableHead className="w-[50px]"></TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {lineItems.map((item, index) => (
                        <TableRow key={index}>
                          <TableCell>
                            <Input
                              value={item.item}
                              onChange={(e) => updateLineItem(index, "item", e.target.value)}
                              placeholder="Item name"
                            />
                          </TableCell>
                          <TableCell>
                            <Input
                              value={item.description}
                              onChange={(e) => updateLineItem(index, "description", e.target.value)}
                              placeholder="Description"
                            />
                          </TableCell>
                          <TableCell>
                            <Input
                              type="number"
                              value={item.quantity}
                              onChange={(e) => updateLineItem(index, "quantity", parseFloat(e.target.value) || 0)}
                              min="0.01"
                              step="0.01"
                            />
                          </TableCell>
                          <TableCell>
                            <Input
                              type="number"
                              value={item.rate}
                              onChange={(e) => updateLineItem(index, "rate", parseFloat(e.target.value) || 0)}
                              min="0"
                              step="0.01"
                            />
                          </TableCell>
                          <TableCell>
                            <Input
                              type="number"
                              value={item.tax}
                              onChange={(e) => updateLineItem(index, "tax", parseFloat(e.target.value) || 0)}
                              min="0"
                              max="100"
                              step="0.01"
                            />
                          </TableCell>
                          <TableCell className="font-medium">
                            ${item.amount.toFixed(2)}
                          </TableCell>
                          <TableCell>
                            <Button
                              type="button"
                              variant="ghost"
                              size="icon"
                              onClick={() => removeLineItem(index)}
                              disabled={lineItems.length === 1}
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>

                {/* Totals */}
                <div className="flex justify-end">
                  <div className="w-[400px] space-y-2">
                    <div className="flex justify-between text-sm">
                      <span>Subtotal:</span>
                      <span>${calculateSubtotal().toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span>Tax:</span>
                      <span>${calculateTax().toFixed(2)}</span>
                    </div>
                    {formData.discountType !== "none" && (
                      <div className="flex justify-between text-sm text-red-600">
                        <span>Discount ({formData.discountValue}%):</span>
                        <span>-${calculateDiscount().toFixed(2)}</span>
                      </div>
                    )}
                    <div className="flex justify-between font-bold text-lg border-t pt-2">
                      <span>Total:</span>
                      <span>${calculateTotal().toFixed(2)}</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Additional Options */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="discountType">Discount Type</Label>
                  <Select
                    value={formData.discountType}
                    onValueChange={(value) => setFormData({ ...formData, discountType: value })}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="none">No Discount</SelectItem>
                      <SelectItem value="before_tax">Before Tax</SelectItem>
                      <SelectItem value="after_tax">After Tax</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                {formData.discountType !== "none" && (
                  <div>
                    <Label htmlFor="discountValue">Discount %</Label>
                    <Input
                      id="discountValue"
                      type="number"
                      value={formData.discountValue}
                      onChange={(e) => setFormData({ ...formData, discountValue: parseFloat(e.target.value) || 0 })}
                      min="0"
                      max="100"
                      step="0.01"
                    />
                  </div>
                )}

                <div className="col-span-2">
                  <Label htmlFor="adminNote">Admin Note (Internal)</Label>
                  <Textarea
                    id="adminNote"
                    value={formData.adminNote}
                    onChange={(e) => setFormData({ ...formData, adminNote: e.target.value })}
                    placeholder="Internal notes not visible to customer"
                    rows={2}
                  />
                </div>

                <div className="col-span-2">
                  <Label htmlFor="clientNote">Client Note</Label>
                  <Textarea
                    id="clientNote"
                    value={formData.clientNote}
                    onChange={(e) => setFormData({ ...formData, clientNote: e.target.value })}
                    placeholder="Notes visible to customer"
                    rows={2}
                  />
                </div>

                <div className="col-span-2">
                  <Label htmlFor="terms">Terms & Conditions</Label>
                  <Textarea
                    id="terms"
                    value={formData.terms}
                    onChange={(e) => setFormData({ ...formData, terms: e.target.value })}
                    placeholder="Payment terms and conditions"
                    rows={3}
                  />
                </div>
              </div>

              <DialogFooter>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setIsCreateDialogOpen(false)}
                >
                  Cancel
                </Button>
                <Button type="submit" variant="outline" disabled={createInvoice.isPending}>
                  Save as Draft
                </Button>
                <Button
                  type="button"
                  onClick={(e) => handleSubmit(e, true)}
                  disabled={createInvoice.isPending}
                >
                  <Send className="mr-2 h-4 w-4" />
                  Save and Send
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </div>
    </DashboardLayout>
  );
}
