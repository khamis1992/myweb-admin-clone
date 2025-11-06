import { useState } from "react";
import { trpc } from "@/lib/trpc";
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
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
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
import { Plus, FileText, DollarSign, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";

export default function CreditNotes() {
  const [open, setOpen] = useState(false);
  const [formData, setFormData] = useState({
    number: "",
    customerId: "",
    invoiceId: "",
    total: "",
    clientNote: "",
    status: "Open" as "Open" | "Closed" | "Void",
  });

  const { data: creditNotes, isLoading, refetch } = trpc.creditNotes.list.useQuery();
  const { data: invoices } = trpc.invoices.list.useQuery();
  const createCreditNote = trpc.creditNotes.create.useMutation({
    onSuccess: () => {
      toast.success("Credit note created successfully");
      setOpen(false);
      refetch();
      setFormData({
        number: "",
        customerId: "",
        invoiceId: "",
        total: "",
        clientNote: "",
        status: "Open",
      });
    },
    onError: (error: any) => {
      toast.error(`Failed to create credit note: ${error.message}`);
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.customerId) {
      toast.error("Please select a customer");
      return;
    }
    createCreditNote.mutate({
      number: formData.number,
      customerId: parseInt(formData.customerId),
      invoiceId: formData.invoiceId ? parseInt(formData.invoiceId) : undefined,
      total: parseFloat(formData.total),
      date: new Date(),
      clientNote: formData.clientNote || undefined,
      status: formData.status,
    });
  };

  const totalAmount = creditNotes?.reduce((sum: number, cn: any) => sum + parseFloat(cn.total || 0), 0) || 0;

  const getStatusBadge = (status: string) => {
    const variants: Record<string, "default" | "secondary" | "destructive" | "outline"> = {
      Open: "default",
      Closed: "outline",
      Void: "destructive",
    };
    return <Badge variant={variants[status] || "default"}>{status}</Badge>;
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-96">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  return (
    <div className="container mx-auto py-6">
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Credit Notes</h1>
            <p className="text-muted-foreground mt-2">
              Manage credit notes and refunds
            </p>
          </div>
          <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
              <Button>
                <Plus className="mr-2 h-4 w-4" />
                Create Credit Note
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl">
              <DialogHeader>
                <DialogTitle>Create New Credit Note</DialogTitle>
              </DialogHeader>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="customerId">Customer *</Label>
                    <Select
                      value={formData.customerId}
                      onValueChange={(value) => setFormData({ ...formData, customerId: value })}
                      required
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select customer" />
                      </SelectTrigger>
                      <SelectContent>
                        {invoices?.map((invoice: any) => invoice.customer).filter((c: any, i: number, arr: any[]) => arr.findIndex((t: any) => t?.id === c?.id) === i).map((customer: any) => (
                          <SelectItem key={customer.id} value={customer.id.toString()}>
                            {customer.company || customer.name || 'N/A'}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="number">Credit Note Number *</Label>
                    <Input
                      id="number"
                      value={formData.number}
                      onChange={(e) => setFormData({ ...formData, number: e.target.value })}
                      placeholder="CN-001"
                      required
                    />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="invoiceId">Related Invoice (Optional)</Label>
                    <Select
                      value={formData.invoiceId}
                      onValueChange={(value) => setFormData({ ...formData, invoiceId: value })}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select invoice" />
                      </SelectTrigger>
                      <SelectContent>
                        {invoices?.map((invoice: any) => (
                          <SelectItem key={invoice.id} value={invoice.id.toString()}>
                            {invoice.invoiceNumber} - ${invoice.total}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="total">Total Amount *</Label>
                    <Input
                      id="total"
                      type="number"
                      step="0.01"
                      value={formData.total}
                      onChange={(e) => setFormData({ ...formData, total: e.target.value })}
                      required
                    />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="status">Status *</Label>
                    <Select
                      value={formData.status}
                      onValueChange={(value: "Open" | "Closed" | "Void") => setFormData({ ...formData, status: value })}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Open">Open</SelectItem>
                        <SelectItem value="Closed">Closed</SelectItem>
                        <SelectItem value="Void">Void</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="clientNote">Client Note</Label>
                    <Input
                      id="clientNote"
                      value={formData.clientNote}
                      onChange={(e) => setFormData({ ...formData, clientNote: e.target.value })}
                      placeholder="Note for client"
                    />
                  </div>
                </div>
                <div className="flex justify-end gap-2">
                  <Button type="button" variant="outline" onClick={() => setOpen(false)}>
                    Cancel
                  </Button>
                  <Button type="submit" disabled={createCreditNote.isPending}>
                    {createCreditNote.isPending ? "Creating..." : "Create Credit Note"}
                  </Button>
                </div>
              </form>
            </DialogContent>
          </Dialog>
        </div>

        {/* Statistics Cards */}
        <div className="grid gap-4 md:grid-cols-3">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Credit Amount</CardTitle>
              <DollarSign className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">${totalAmount.toFixed(2)}</div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Credit Notes Count</CardTitle>
              <FileText className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{creditNotes?.length || 0}</div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Applied Credits</CardTitle>
              <FileText className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {creditNotes?.filter((cn: any) => cn.status === 'Closed').length || 0}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Credit Notes Table */}
        <Card>
          <CardHeader>
            <CardTitle>Credit Notes List</CardTitle>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>#</TableHead>
                  <TableHead>Credit Note Number</TableHead>
                  <TableHead>Customer</TableHead>
                  <TableHead>Invoice</TableHead>
                  <TableHead>Total</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Date</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {creditNotes && creditNotes.length > 0 ? (
                  creditNotes.map((creditNote: any, index: number) => (
                    <TableRow key={creditNote.id}>
                      <TableCell>{index + 1}</TableCell>
                      <TableCell className="font-medium">{creditNote.number}</TableCell>
                      <TableCell>{creditNote.customer?.company || creditNote.customer?.name || 'N/A'}</TableCell>
                      <TableCell>{creditNote.invoice?.invoiceNumber || '-'}</TableCell>
                      <TableCell className="font-medium">${parseFloat(creditNote.total).toFixed(2)}</TableCell>
                      <TableCell>{getStatusBadge(creditNote.status)}</TableCell>
                      <TableCell>{new Date(creditNote.date).toLocaleDateString()}</TableCell>
                    </TableRow>
                  ))
                ) : (
                  <TableRow>
                    <TableCell colSpan={6} className="text-center text-muted-foreground">
                      No credit notes created yet
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
