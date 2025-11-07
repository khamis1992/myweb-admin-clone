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
import { Plus, Edit, Trash2, Send } from "lucide-react";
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

export default function Estimates() {
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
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

  const { data: estimates, isLoading } = trpc.estimates.list.useQuery();
  const { data: customers } = trpc.customers.list.useQuery();
  const utils = trpc.useUtils();

  const createEstimate = trpc.estimates.create.useMutation({
    onSuccess: () => {
      toast.success("Estimate created successfully");
      setIsCreateDialogOpen(false);
      resetForm();
      utils.estimates.list.invalidate();
    },
    onError: (error: any) => {
      toast.error("Failed to create estimate: " + error.message);
    },
  });

  const deleteEstimate = trpc.estimates.delete.useMutation({
    onSuccess: () => {
      toast.success("Estimate deleted successfully");
      utils.estimates.list.invalidate();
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
      status: sendToCustomer ? "sent" : "draft",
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

  const formatCurrency = (cents: number) => {
    return `$${(cents / 100).toFixed(2)}`;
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

        <Card>
          <CardHeader>
            <CardTitle>All Estimates</CardTitle>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="text-center py-8">Loading estimates...</div>
            ) : !estimates || estimates.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                No estimates found. Create your first estimate to get started.
              </div>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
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
                  {estimates.map((estimate) => (
                    <TableRow key={estimate.id}>
                      <TableCell className="font-medium">{estimate.number}</TableCell>
                      <TableCell>{estimate.customerId}</TableCell>
                      <TableCell>{estimate.date ? new Date(estimate.date).toLocaleDateString() : 'N/A'}</TableCell>
                      <TableCell>{estimate.expiryDate ? new Date(estimate.expiryDate).toLocaleDateString() : 'N/A'}</TableCell>
                      <TableCell>{formatCurrency(estimate.total || 0)}</TableCell>
                      <TableCell>
                        <Badge variant={estimate.status === "Accepted" ? "default" : "secondary"}>
                          {estimate.status}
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
                            onClick={() => handleDelete(estimate.id)}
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
              <DialogTitle>Create Estimate</DialogTitle>
              <DialogDescription>
                Create a new estimate with line items and automatic calculations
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
                  <Label htmlFor="estimateNumber">Estimate Number</Label>
                  <Input
                    id="estimateNumber"
                    value={formData.estimateNumber}
                    onChange={(e) => setFormData({ ...formData, estimateNumber: e.target.value })}
                  />
                </div>

                <div>
                  <Label htmlFor="estimateDate">Estimate Date</Label>
                  <Input
                    id="estimateDate"
                    type="date"
                    value={formData.estimateDate}
                    onChange={(e) => setFormData({ ...formData, estimateDate: e.target.value })}
                    required
                  />
                </div>

                <div>
                  <Label htmlFor="expiryDate">Expiry Date</Label>
                  <Input
                    id="expiryDate"
                    type="date"
                    value={formData.expiryDate}
                    onChange={(e) => setFormData({ ...formData, expiryDate: e.target.value })}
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
                <Button type="submit" variant="outline" disabled={createEstimate.isPending}>
                  Save as Draft
                </Button>
                <Button
                  type="button"
                  onClick={(e) => handleSubmit(e, true)}
                  disabled={createEstimate.isPending}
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
