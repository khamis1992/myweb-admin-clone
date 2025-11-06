import DashboardLayout from "@/components/DashboardLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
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
import { useState } from "react";
import { toast } from "sonner";
import { Plus, Pencil, Trash2, FileText, Eye, Send, Download, FileDown, Calendar, X, TrendingUp, BarChart3 } from "lucide-react";
import { LineChart, Line, BarChart, Bar, AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { exportInvoiceToPDF, exportInvoicesToCSV } from "@/lib/invoiceExport";

const STATUS_COLORS = {
  draft: "bg-gray-500",
  sent: "bg-blue-500",
  paid: "bg-green-500",
  overdue: "bg-red-500",
  cancelled: "bg-gray-400",
};

export default function Invoices() {
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [selectedInvoices, setSelectedInvoices] = useState<number[]>([]);
  const [startDate, setStartDate] = useState<string>("");
  const [endDate, setEndDate] = useState<string>("");
  const [chartType, setChartType] = useState<'line' | 'bar' | 'area'>('line');
  const [formData, setFormData] = useState({
    customerId: "",
    invoiceNumber: "",
    invoiceDate: new Date().toISOString().split('T')[0],
    dueDate: "",
    status: "draft",
    subtotal: "0",
    tax: "0",
    discount: "0",
    total: "0",
    notes: "",
  });

  const { data: allInvoices, isLoading } = trpc.invoices.list.useQuery();
  
  // Filter invoices by date range
  const invoices = allInvoices?.filter(invoice => {
    if (!startDate && !endDate) return true;
    const invoiceDate = new Date(invoice.date);
    const start = startDate ? new Date(startDate) : null;
    const end = endDate ? new Date(endDate) : null;
    
    if (start && end) {
      return invoiceDate >= start && invoiceDate <= end;
    } else if (start) {
      return invoiceDate >= start;
    } else if (end) {
      return invoiceDate <= end;
    }
    return true;
  });
  const { data: customers } = trpc.customers.list.useQuery();
  const utils = trpc.useUtils();

  const createInvoice = trpc.invoices.create.useMutation({
    onSuccess: () => {
      toast.success("Invoice created successfully");
      utils.invoices.list.invalidate();
      utils.dashboard.stats.invalidate();
      setIsCreateOpen(false);
      resetForm();
    },
    onError: (error: any) => {
      toast.error("Failed to create invoice: " + error.message);
    },
  });

  const deleteInvoice = trpc.invoices.delete.useMutation({
    onSuccess: () => {
      toast.success("Invoice deleted successfully");
      utils.invoices.list.invalidate();
      utils.dashboard.stats.invalidate();
    },
    onError: (error: any) => {
      toast.error("Failed to delete invoice: " + error.message);
    },
  });

  const resetForm = () => {
    setFormData({
      customerId: "",
      invoiceNumber: "",
      invoiceDate: new Date().toISOString().split('T')[0],
      dueDate: "",
      status: "draft",
      subtotal: "0",
      tax: "0",
      discount: "0",
      total: "0",
      notes: "",
    });
  };

  const handleCreate = () => {
    if (!formData.customerId || !formData.invoiceNumber) {
      toast.error("Please fill in all required fields");
      return;
    }
    
    createInvoice.mutate({
      customerId: parseInt(formData.customerId),
      number: formData.invoiceNumber,
      date: formData.invoiceDate,
      dueDate: formData.dueDate,
      status: formData.status as any,
      subtotal: parseFloat(formData.subtotal),
      total: parseFloat(formData.total),
      clientNote: formData.notes || undefined,
    });
  };

  const handleDelete = (id: number) => {
    if (confirm("Are you sure you want to delete this invoice?")) {
      deleteInvoice.mutate({ id });
    }
  };

  const getCustomerName = (customerId: number) => {
    const customer = customers?.find(c => c.id === customerId);
    return customer?.company || "Unknown";
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
    }).format(amount);
  };

  const formatDate = (date: Date) => {
    return new Date(date).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  const handleExportPDF = (invoice: any) => {
    const invoiceWithCustomer = {
      ...invoice,
      customerName: getCustomerName(invoice.customerId),
    };
    exportInvoiceToPDF(invoiceWithCustomer);
    toast.success("Invoice exported as PDF");
  };

  const handleExportCSV = (invoiceList: any[]) => {
    const invoicesWithCustomer = invoiceList.map(inv => ({
      ...inv,
      customerName: getCustomerName(inv.customerId),
    }));
    exportInvoicesToCSV(invoicesWithCustomer);
    toast.success(`${invoiceList.length} invoice(s) exported as CSV`);
  };

  const handleBulkExportPDF = () => {
    const selected = invoices?.filter(inv => selectedInvoices.includes(inv.id)) || [];
    selected.forEach(invoice => handleExportPDF(invoice));
    toast.success(`${selected.length} invoice(s) exported as PDF`);
  };

  const handleBulkExportCSV = () => {
    const selected = invoices?.filter(inv => selectedInvoices.includes(inv.id)) || [];
    handleExportCSV(selected);
  };

  const handleExportAllFiltered = (format: 'pdf' | 'csv') => {
    if (!invoices || invoices.length === 0) {
      toast.error("No invoices to export");
      return;
    }
    
    if (format === 'pdf') {
      invoices.forEach(invoice => handleExportPDF(invoice));
      toast.success(`${invoices.length} filtered invoice(s) exported as PDF`);
    } else {
      handleExportCSV(invoices);
    }
  };

  const getChartData = () => {
    if (!invoices) return [];
    
    // Group invoices by date and sum amounts
    const dateMap = new Map<string, number>();
    
    invoices.forEach(invoice => {
      const date = new Date(invoice.date).toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
      });
      const amount = invoice.total || 0;
      dateMap.set(date, (dateMap.get(date) || 0) + amount);
    });
    
    // Convert to array and sort by date
    return Array.from(dateMap.entries())
      .map(([date, amount]) => ({ date, amount }))
      .sort((a, b) => {
        const dateA = new Date(a.date);
        const dateB = new Date(b.date);
        return dateA.getTime() - dateB.getTime();
      });
  };

  const getTotalAmount = () => {
    if (!invoices) return 0;
    return invoices.reduce((sum, inv) => sum + (inv.total || 0), 0);
  };

  const getAverageAmount = () => {
    if (!invoices || invoices.length === 0) return 0;
    return getTotalAmount() / invoices.length;
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Invoices</h1>
            <p className="text-muted-foreground mt-2">
              Manage and track all your invoices
            </p>
          </div>
          <div className="flex gap-2">
              {selectedInvoices.length > 0 ? (
              <>
                <Button
                  variant="outline"
                  onClick={() => handleBulkExportPDF()}
                >
                  <FileDown className="mr-2 h-4 w-4" />
                  Export {selectedInvoices.length} as PDF
                </Button>
                <Button
                  variant="outline"
                  onClick={() => handleBulkExportCSV()}
                >
                  <Download className="mr-2 h-4 w-4" />
                  Export {selectedInvoices.length} as CSV
                </Button>
              </>
            ) : (startDate || endDate) && invoices && invoices.length > 0 ? (
              <>
                <Button
                  variant="outline"
                  onClick={() => handleExportAllFiltered('pdf')}
                >
                  <FileDown className="mr-2 h-4 w-4" />
                  Export Filtered ({invoices.length}) as PDF
                </Button>
                <Button
                  variant="outline"
                  onClick={() => handleExportAllFiltered('csv')}
                >
                  <Download className="mr-2 h-4 w-4" />
                  Export Filtered ({invoices.length}) as CSV
                </Button>
              </>
            ) : null}
            <Button onClick={() => setIsCreateOpen(true)}>
              <Plus className="mr-2 h-4 w-4" />
              New Invoice
            </Button>
          </div>
        </div>

        {/* Date Range Filter */}
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2">
                <Calendar className="h-4 w-4 text-muted-foreground" />
                <Label htmlFor="startDate" className="text-sm font-medium">From:</Label>
                <Input
                  id="startDate"
                  type="date"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                  className="w-40"
                />
              </div>
              <div className="flex items-center gap-2">
                <Label htmlFor="endDate" className="text-sm font-medium">To:</Label>
                <Input
                  id="endDate"
                  type="date"
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                  className="w-40"
                />
              </div>
              {(startDate || endDate) && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => {
                    setStartDate("");
                    setEndDate("");
                  }}
                >
                  <X className="h-4 w-4 mr-1" />
                  Clear Filter
                </Button>
              )}
              {invoices && allInvoices && (
                <span className="text-sm text-muted-foreground ml-auto">
                  Showing {invoices.length} of {allInvoices.length} invoices
                </span>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Invoice Chart */}
        {invoices && invoices.length > 0 && (
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="flex items-center gap-2">
                    <TrendingUp className="h-5 w-5" />
                    Invoice Trends
                  </CardTitle>
                  <p className="text-sm text-muted-foreground mt-1">
                    {startDate || endDate ? 'Filtered period' : 'All time'}
                  </p>
                </div>
                <div className="flex gap-2">
                  <Button
                    variant={chartType === 'line' ? 'default' : 'outline'}
                    size="sm"
                    onClick={() => setChartType('line')}
                  >
                    Line
                  </Button>
                  <Button
                    variant={chartType === 'bar' ? 'default' : 'outline'}
                    size="sm"
                    onClick={() => setChartType('bar')}
                  >
                    Bar
                  </Button>
                  <Button
                    variant={chartType === 'area' ? 'default' : 'outline'}
                    size="sm"
                    onClick={() => setChartType('area')}
                  >
                    Area
                  </Button>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                {chartType === 'line' ? (
                  <LineChart data={getChartData()}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="date" />
                    <YAxis />
                    <Tooltip />
                    <Legend />
                    <Line type="monotone" dataKey="amount" stroke="#3b82f6" strokeWidth={2} />
                  </LineChart>
                ) : chartType === 'bar' ? (
                  <BarChart data={getChartData()}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="date" />
                    <YAxis />
                    <Tooltip />
                    <Legend />
                    <Bar dataKey="amount" fill="#3b82f6" />
                  </BarChart>
                ) : (
                  <AreaChart data={getChartData()}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="date" />
                    <YAxis />
                    <Tooltip />
                    <Legend />
                    <Area type="monotone" dataKey="amount" stroke="#3b82f6" fill="#3b82f6" fillOpacity={0.6} />
                  </AreaChart>
                )}
              </ResponsiveContainer>
              <div className="mt-4 grid grid-cols-3 gap-4">
                <div className="text-center">
                  <p className="text-sm text-muted-foreground">Total Amount</p>
                  <p className="text-2xl font-bold">{formatCurrency(getTotalAmount())}</p>
                </div>
                <div className="text-center">
                  <p className="text-sm text-muted-foreground">Average Amount</p>
                  <p className="text-2xl font-bold">{formatCurrency(getAverageAmount())}</p>
                </div>
                <div className="text-center">
                  <p className="text-sm text-muted-foreground">Invoice Count</p>
                  <p className="text-2xl font-bold">{invoices.length}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <FileText className="h-5 w-5" />
              All Invoices
            </CardTitle>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="text-center py-8 text-muted-foreground">Loading...</div>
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
                        checked={selectedInvoices.length === invoices.length}
                        onChange={(e) => {
                          if (e.target.checked) {
                            setSelectedInvoices(invoices.map(inv => inv.id));
                          } else {
                            setSelectedInvoices([]);
                          }
                        }}
                        className="cursor-pointer"
                      />
                    </TableHead>
                    <TableHead>Invoice #</TableHead>
                    <TableHead>Customer</TableHead>
                    <TableHead>Date</TableHead>
                    <TableHead>Due Date</TableHead>
                    <TableHead>Amount</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {invoices.map((invoice) => (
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
                            }
                          }}
                          className="cursor-pointer"
                        />
                      </TableCell>
                      <TableCell className="font-medium">{invoice.number}</TableCell>
                      <TableCell>{getCustomerName(invoice.customerId)}</TableCell>
                      <TableCell>{formatDate(invoice.date)}</TableCell>
                      <TableCell>{invoice.dueDate ? formatDate(invoice.dueDate) : '-'}</TableCell>
                      <TableCell className="font-semibold">{formatCurrency(invoice.total || 0)}</TableCell>
                      <TableCell>
                        <Badge className={STATUS_COLORS[invoice.status as keyof typeof STATUS_COLORS]}>
                          {invoice.status}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex justify-end gap-2">
                          <Button variant="ghost" size="sm" title="View">
                            <Eye className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleExportPDF(invoice)}
                            title="Export as PDF"
                          >
                            <FileDown className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleExportCSV([invoice])}
                            title="Export as CSV"
                          >
                            <Download className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleDelete(invoice.id)}
                            title="Delete"
                          >
                            <Trash2 className="h-4 w-4 text-destructive" />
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
      </div>

      {/* Create Dialog */}
      <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Create New Invoice</DialogTitle>
            <DialogDescription>
              Fill in the invoice details below
            </DialogDescription>
          </DialogHeader>
          <div className="grid grid-cols-2 gap-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="customer">Customer *</Label>
              <Select value={formData.customerId} onValueChange={(value) => setFormData({ ...formData, customerId: value })}>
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
            <div className="space-y-2">
              <Label htmlFor="invoiceNumber">Invoice Number *</Label>
              <Input
                id="invoiceNumber"
                placeholder="INV-001"
                value={formData.invoiceNumber}
                onChange={(e) => setFormData({ ...formData, invoiceNumber: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="invoiceDate">Invoice Date *</Label>
              <Input
                id="invoiceDate"
                type="date"
                value={formData.invoiceDate}
                onChange={(e) => setFormData({ ...formData, invoiceDate: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="dueDate">Due Date *</Label>
              <Input
                id="dueDate"
                type="date"
                value={formData.dueDate}
                onChange={(e) => setFormData({ ...formData, dueDate: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="status">Status</Label>
              <Select value={formData.status} onValueChange={(value) => setFormData({ ...formData, status: value })}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="draft">Draft</SelectItem>
                  <SelectItem value="sent">Sent</SelectItem>
                  <SelectItem value="paid">Paid</SelectItem>
                  <SelectItem value="overdue">Overdue</SelectItem>
                  <SelectItem value="cancelled">Cancelled</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="subtotal">Subtotal</Label>
              <Input
                id="subtotal"
                type="number"
                step="0.01"
                value={formData.subtotal}
                onChange={(e) => {
                  const subtotal = parseFloat(e.target.value) || 0;
                  const tax = parseFloat(formData.tax) || 0;
                  const discount = parseFloat(formData.discount) || 0;
                  const total = subtotal + tax - discount;
                  setFormData({ ...formData, subtotal: e.target.value, total: total.toFixed(2) });
                }}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="tax">Tax</Label>
              <Input
                id="tax"
                type="number"
                step="0.01"
                value={formData.tax}
                onChange={(e) => {
                  const subtotal = parseFloat(formData.subtotal) || 0;
                  const tax = parseFloat(e.target.value) || 0;
                  const discount = parseFloat(formData.discount) || 0;
                  const total = subtotal + tax - discount;
                  setFormData({ ...formData, tax: e.target.value, total: total.toFixed(2) });
                }}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="discount">Discount</Label>
              <Input
                id="discount"
                type="number"
                step="0.01"
                value={formData.discount}
                onChange={(e) => {
                  const subtotal = parseFloat(formData.subtotal) || 0;
                  const tax = parseFloat(formData.tax) || 0;
                  const discount = parseFloat(e.target.value) || 0;
                  const total = subtotal + tax - discount;
                  setFormData({ ...formData, discount: e.target.value, total: total.toFixed(2) });
                }}
              />
            </div>
            <div className="col-span-2 space-y-2">
              <Label htmlFor="total">Total</Label>
              <Input
                id="total"
                type="number"
                step="0.01"
                value={formData.total}
                readOnly
                className="font-bold text-lg"
              />
            </div>
            <div className="col-span-2 space-y-2">
              <Label htmlFor="notes">Notes</Label>
              <Input
                id="notes"
                placeholder="Optional notes"
                value={formData.notes}
                onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
              />
            </div>
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => {
                setIsCreateOpen(false);
                resetForm();
              }}
            >
              Cancel
            </Button>
            <Button onClick={handleCreate} disabled={createInvoice.isPending}>
              {createInvoice.isPending ? "Creating..." : "Create Invoice"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </DashboardLayout>
  );
}
