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
import { 
  Plus, Edit, Trash2, Send, FileText, CheckCircle, XCircle, 
  Clock, AlertCircle, Search, Filter, Download, Mail, Trash, FileCheck 
} from "lucide-react";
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
import { Checkbox } from "@/components/ui/checkbox";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useLocation } from "wouter";

interface LineItem {
  item: string;
  description: string;
  quantity: number;
  rate: number;
  tax: number;
  amount: number;
}

export default function Estimates() {
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [statusFilter, setStatusFilter] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [showAdvancedFilters, setShowAdvancedFilters] = useState(false);
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const [amountMin, setAmountMin] = useState("");
  const [amountMax, setAmountMax] = useState("");
  const [selectedCustomer, setSelectedCustomer] = useState("");
  const [selectedEstimates, setSelectedEstimates] = useState<number[]>([]);
  const [selectAll, setSelectAll] = useState(false);
  const [, setLocation] = useLocation();
  
  const [formData, setFormData] = useState({
    customerId: "",
    estimateNumber: `EST-${Date.now().toString().slice(-6)}`,
    estimateDate: new Date().toISOString().split("T")[0],
    expiryDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split("T")[0],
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

  const { data: allEstimates, isLoading } = trpc.estimates.list.useQuery();
  
  // Apply client-side filtering
  const estimates = allEstimates?.filter((estimate: any) => {
    // Status filter
    if (statusFilter && estimate.status !== statusFilter) return false;
    
    // Search filter
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      const matchesNumber = estimate.number?.toLowerCase().includes(query);
      const matchesCustomer = estimate.customerId?.toString().includes(query);
      if (!matchesNumber && !matchesCustomer) return false;
    }
    
    // Date range filter
    if (dateFrom && estimate.date) {
      const estimateDate = new Date(estimate.date);
      const fromDate = new Date(dateFrom);
      if (estimateDate < fromDate) return false;
    }
    if (dateTo && estimate.date) {
      const estimateDate = new Date(estimate.date);
      const toDate = new Date(dateTo);
      if (estimateDate > toDate) return false;
    }
    
    // Amount range filter
    if (amountMin && estimate.total) {
      const minAmount = parseFloat(amountMin) * 100;
      if (estimate.total < minAmount) return false;
    }
    if (amountMax && estimate.total) {
      const maxAmount = parseFloat(amountMax) * 100;
      if (estimate.total > maxAmount) return false;
    }
    
    // Customer filter
    if (selectedCustomer && selectedCustomer !== "all") {
      if (estimate.customerId?.toString() !== selectedCustomer) return false;
    }
    
    return true;
  });

  const { data: stats } = trpc.estimates.stats.useQuery();
  const { data: customers } = trpc.customers.list.useQuery();
  const utils = trpc.useUtils();

  const createEstimate = trpc.estimates.create.useMutation({
    onSuccess: () => {
      toast.success("Estimate created successfully");
      setIsCreateDialogOpen(false);
      resetForm();
      utils.estimates.list.invalidate();
      utils.estimates.stats.invalidate();
    },
    onError: (error: any) => {
      toast.error("Failed to create estimate: " + error.message);
    },
  });

  const deleteEstimate = trpc.estimates.delete.useMutation({
    onSuccess: () => {
      toast.success("Estimate deleted successfully");
      utils.estimates.list.invalidate();
      utils.estimates.stats.invalidate();
    },
    onError: (error: any) => {
      toast.error("Failed to delete estimate: " + error.message);
    },
  });

  const resetForm = () => {
    setFormData({
      customerId: "",
      estimateNumber: `EST-${Date.now().toString().slice(-6)}`,
      estimateDate: new Date().toISOString().split("T")[0],
      expiryDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split("T")[0],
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

    const estimateData: any = {
      customerId: parseInt(formData.customerId),
      estimateNumber: formData.estimateNumber,
      estimateDate: formData.estimateDate,
      expiryDate: formData.expiryDate,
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
      status: sendToCustomer ? "Sent" : "Draft",
      lineItems: lineItems.map(item => ({
        ...item,
        rate: Math.round(item.rate * 100),
        amount: Math.round(item.amount * 100),
      })),
    };

    createEstimate.mutate(estimateData);
  };

  const handleDelete = (id: number) => {
    if (confirm("Are you sure you want to delete this estimate?")) {
      deleteEstimate.mutate({ id });
    }
  };

  const handleSelectAll = () => {
    if (selectAll) {
      setSelectedEstimates([]);
    } else {
      setSelectedEstimates(estimates?.map((e: any) => e.id) || []);
    }
    setSelectAll(!selectAll);
  };

  const handleSelectEstimate = (id: number) => {
    if (selectedEstimates.includes(id)) {
      setSelectedEstimates(selectedEstimates.filter(eid => eid !== id));
    } else {
      setSelectedEstimates([...selectedEstimates, id]);
    }
  };

  const handleBulkDelete = () => {
    if (confirm(`Are you sure you want to delete ${selectedEstimates.length} estimate(s)?`)) {
      selectedEstimates.forEach(id => {
        deleteEstimate.mutate({ id });
      });
      setSelectedEstimates([]);
      setSelectAll(false);
    }
  };

  const handleBulkSendEmail = () => {
    toast.info(`Send email to ${selectedEstimates.length} estimate(s) - Feature coming soon`);
  };

  const handleBulkConvertToInvoice = () => {
    toast.info(`Convert ${selectedEstimates.length} estimate(s) to invoice - Feature coming soon`);
  };

  const clearFilters = () => {
    setSearchQuery("");
    setDateFrom("");
    setDateTo("");
    setAmountMin("");
    setAmountMax("");
    setSelectedCustomer("");
    setStatusFilter(null);
  };

  const formatCurrency = (cents: number) => {
    return `$${(cents / 100).toFixed(2)}`;
  };

  const getStatusBadgeVariant = (status: string) => {
    switch (status) {
      case "Accepted":
        return "default";
      case "Sent":
        return "secondary";
      case "Declined":
        return "destructive";
      case "Expired":
        return "outline";
      default:
        return "secondary";
    }
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Estimates</h1>
            <p className="text-muted-foreground mt-2">
              Create and manage customer estimates
            </p>
          </div>
          <Button onClick={() => setIsCreateDialogOpen(true)}>
            <Plus className="mr-2 h-4 w-4" />
            New Estimate
          </Button>
        </div>

        {/* Summary Cards */}
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-5">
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

          <Card
            className={`cursor-pointer transition-all hover:shadow-md ${
              statusFilter === "Sent" ? "ring-2 ring-primary" : ""
            }`}
            onClick={() => setStatusFilter(statusFilter === "Sent" ? null : "Sent")}
          >
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Sent</p>
                  <h3 className="text-2xl font-bold">{stats?.sent || 0}</h3>
                  <p className="text-xs text-muted-foreground">
                    {stats?.sentPercentage?.toFixed(1) || 0}%
                  </p>
                </div>
                <Send className="h-8 w-8 text-blue-500" />
              </div>
            </CardContent>
          </Card>

          <Card
            className={`cursor-pointer transition-all hover:shadow-md ${
              statusFilter === "Accepted" ? "ring-2 ring-primary" : ""
            }`}
            onClick={() => setStatusFilter(statusFilter === "Accepted" ? null : "Accepted")}
          >
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Accepted</p>
                  <h3 className="text-2xl font-bold">{stats?.accepted || 0}</h3>
                  <p className="text-xs text-muted-foreground">
                    {stats?.acceptedPercentage?.toFixed(1) || 0}%
                  </p>
                </div>
                <CheckCircle className="h-8 w-8 text-green-500" />
              </div>
            </CardContent>
          </Card>

          <Card
            className={`cursor-pointer transition-all hover:shadow-md ${
              statusFilter === "Declined" ? "ring-2 ring-primary" : ""
            }`}
            onClick={() => setStatusFilter(statusFilter === "Declined" ? null : "Declined")}
          >
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Declined</p>
                  <h3 className="text-2xl font-bold">{stats?.declined || 0}</h3>
                  <p className="text-xs text-muted-foreground">
                    {stats?.declinedPercentage?.toFixed(1) || 0}%
                  </p>
                </div>
                <XCircle className="h-8 w-8 text-red-500" />
              </div>
            </CardContent>
          </Card>

          <Card
            className={`cursor-pointer transition-all hover:shadow-md ${
              statusFilter === "Expired" ? "ring-2 ring-primary" : ""
            }`}
            onClick={() => setStatusFilter(statusFilter === "Expired" ? null : "Expired")}
          >
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Expired</p>
                  <h3 className="text-2xl font-bold">{stats?.expired || 0}</h3>
                  <p className="text-xs text-muted-foreground">
                    {stats?.expiredPercentage?.toFixed(1) || 0}%
                  </p>
                </div>
                <Clock className="h-8 w-8 text-orange-500" />
              </div>
            </CardContent>
          </Card>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>
              {statusFilter ? `${statusFilter} Estimates` : "All Estimates"}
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
            {selectedEstimates.length > 0 && (
              <div className="mb-4 p-4 bg-muted rounded-lg flex items-center justify-between">
                <span className="text-sm font-medium">
                  {selectedEstimates.length} estimate(s) selected
                </span>
                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={handleBulkSendEmail}
                  >
                    <Mail className="mr-2 h-4 w-4" />
                    Send Email
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={handleBulkConvertToInvoice}
                  >
                    <FileCheck className="mr-2 h-4 w-4" />
                    Convert to Invoice
                  </Button>
                  <Button
                    variant="destructive"
                    size="sm"
                    onClick={handleBulkDelete}
                  >
                    <Trash className="mr-2 h-4 w-4" />
                    Delete Selected
                  </Button>
                </div>
              </div>
            )}

            {/* Search and Filters */}
            <div className="space-y-4 mb-4">
              <div className="flex gap-2">
                <div className="relative flex-1">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input
                    placeholder="Search by estimate number or customer..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-10"
                  />
                </div>
                <Button
                  variant="outline"
                  onClick={() => setShowAdvancedFilters(!showAdvancedFilters)}
                >
                  <Filter className="mr-2 h-4 w-4" />
                  {showAdvancedFilters ? "Hide Filters" : "Show Filters"}
                </Button>
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="outline">
                      <Download className="mr-2 h-4 w-4" />
                      Export
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent>
                    <DropdownMenuItem onClick={() => toast.info("CSV export coming soon")}>
                      Export to CSV
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => toast.info("PDF export coming soon")}>
                      Export to PDF
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => toast.info("Excel export coming soon")}>
                      Export to Excel
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>

              {/* Advanced Filters */}
              {showAdvancedFilters && (
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 p-4 border rounded-lg">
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
                        <SelectValue placeholder="All Customers" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">All Customers</SelectItem>
                        {customers?.map((customer: any) => (
                          <SelectItem key={customer.id} value={customer.id.toString()}>
                            {customer.company}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="flex items-end">
                    <Button variant="outline" onClick={clearFilters} className="w-full">
                      Clear All
                    </Button>
                  </div>
                </div>
              )}
            </div>

            {isLoading ? (
              <div className="text-center py-8">Loading estimates...</div>
            ) : !estimates || estimates.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                No estimates found. {statusFilter && "Try changing the filter or "}Create your first estimate to get started.
              </div>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="w-12">
                      <Checkbox
                        checked={selectAll}
                        onCheckedChange={handleSelectAll}
                      />
                    </TableHead>
                    <TableHead>Estimate #</TableHead>
                    <TableHead>Customer</TableHead>
                    <TableHead>Date</TableHead>
                    <TableHead>Expiry Date</TableHead>
                    <TableHead>Total</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {estimates.map((estimate: any) => (
                    <TableRow key={estimate.id}>
                      <TableCell>
                        <Checkbox
                          checked={selectedEstimates.includes(estimate.id)}
                          onCheckedChange={() => handleSelectEstimate(estimate.id)}
                        />
                      </TableCell>
                      <TableCell 
                        className="font-medium cursor-pointer hover:text-primary"
                        onClick={() => setLocation(`/estimates/${estimate.id}`)}
                      >
                        {estimate.number}
                      </TableCell>
                      <TableCell>{estimate.customerId}</TableCell>
                      <TableCell>{estimate.date ? new Date(estimate.date).toLocaleDateString() : 'N/A'}</TableCell>
                      <TableCell>{estimate.expiryDate ? new Date(estimate.expiryDate).toLocaleDateString() : 'N/A'}</TableCell>
                      <TableCell>{formatCurrency(estimate.total || 0)}</TableCell>
                      <TableCell>
                        <Badge variant={getStatusBadgeVariant(estimate.status || "Draft")}>
                          {estimate.status || "Draft"}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex justify-end gap-2">
                          <Button variant="ghost" size="icon" title="Send">
                            <Send className="h-4 w-4" />
                          </Button>
                          <Button variant="ghost" size="icon" title="Edit">
                            <Edit className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => handleDelete(estimate.id)}
                            title="Delete"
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

        {/* Create Dialog - keeping existing form */}
        <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
          <DialogContent className="max-w-6xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Create Estimate</DialogTitle>
              <DialogDescription>
                Create a new estimate with line items and automatic calculations
              </DialogDescription>
            </DialogHeader>
            <form onSubmit={(e) => handleSubmit(e, false)} className="space-y-6">
              {/* Basic Info */}
              <div className="grid grid-cols-3 gap-4">
                <div>
                  <Label htmlFor="customer">Customer *</Label>
                  <Select
                    value={formData.customerId}
                    onValueChange={(value) => setFormData({ ...formData, customerId: value })}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select customer" />
                    </SelectTrigger>
                    <SelectContent>
                      {customers?.map((customer: any) => (
                        <SelectItem key={customer.id} value={customer.id.toString()}>
                          {customer.company}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label htmlFor="estimateNumber">Estimate Number *</Label>
                  <Input
                    id="estimateNumber"
                    value={formData.estimateNumber}
                    onChange={(e) => setFormData({ ...formData, estimateNumber: e.target.value })}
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
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="estimateDate">Estimate Date *</Label>
                  <Input
                    id="estimateDate"
                    type="date"
                    value={formData.estimateDate}
                    onChange={(e) => setFormData({ ...formData, estimateDate: e.target.value })}
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="expiryDate">Expiry Date *</Label>
                  <Input
                    id="expiryDate"
                    type="date"
                    value={formData.expiryDate}
                    onChange={(e) => setFormData({ ...formData, expiryDate: e.target.value })}
                    required
                  />
                </div>
              </div>

              {/* Line Items */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <Label>Line Items</Label>
                  <Button type="button" variant="outline" size="sm" onClick={addLineItem}>
                    <Plus className="h-4 w-4 mr-1" /> Add Item
                  </Button>
                </div>
                <div className="border rounded-lg overflow-hidden">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Item</TableHead>
                        <TableHead>Description</TableHead>
                        <TableHead className="w-24">Qty</TableHead>
                        <TableHead className="w-28">Rate</TableHead>
                        <TableHead className="w-24">Tax %</TableHead>
                        <TableHead className="w-28">Amount</TableHead>
                        <TableHead className="w-12"></TableHead>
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
                              min="0"
                              step="1"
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
                              step="0.01"
                            />
                          </TableCell>
                          <TableCell>
                            <Input
                              value={item.amount.toFixed(2)}
                              readOnly
                              className="bg-muted"
                            />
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
              </div>

              {/* Totals */}
              <div className="flex justify-end">
                <div className="w-80 space-y-2">
                  <div className="flex justify-between text-sm">
                    <span>Subtotal:</span>
                    <span className="font-medium">${calculateSubtotal().toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span>Tax:</span>
                    <span className="font-medium">${calculateTax().toFixed(2)}</span>
                  </div>
                  {formData.discountType !== "none" && (
                    <div className="flex justify-between text-sm">
                      <span>Discount ({formData.discountValue}%):</span>
                      <span className="font-medium text-red-600">-${calculateDiscount().toFixed(2)}</span>
                    </div>
                  )}
                  <div className="flex justify-between text-lg font-bold border-t pt-2">
                    <span>Total:</span>
                    <span>${calculateTotal().toFixed(2)}</span>
                  </div>
                </div>
              </div>

              {/* Additional Fields */}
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
                    disabled={formData.discountType === "none"}
                  />
                </div>
              </div>

              <div>
                <Label htmlFor="clientNote">Client Note</Label>
                <Textarea
                  id="clientNote"
                  value={formData.clientNote}
                  onChange={(e) => setFormData({ ...formData, clientNote: e.target.value })}
                  placeholder="Note visible to customer"
                />
              </div>

              <div>
                <Label htmlFor="terms">Terms & Conditions</Label>
                <Textarea
                  id="terms"
                  value={formData.terms}
                  onChange={(e) => setFormData({ ...formData, terms: e.target.value })}
                  placeholder="Payment terms and conditions"
                />
              </div>

              <DialogFooter>
                <Button type="button" variant="outline" onClick={() => setIsCreateDialogOpen(false)}>
                  Cancel
                </Button>
                <Button type="submit">
                  Save as Draft
                </Button>
                <Button type="button" onClick={(e: any) => handleSubmit(e, true)}>
                  Save & Send
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </div>
    </DashboardLayout>
  );
}
