import { useParams, useLocation } from "wouter";
import { useState } from "react";
import { trpc } from "@/lib/trpc";
import DashboardLayout from "@/components/DashboardLayout";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { ArrowLeft, Edit, Send, Download, FileCheck, Trash2, Printer } from "lucide-react";
import { toast } from "sonner";
import { SendInvoiceDialog } from "@/components/SendInvoiceDialog";

export default function EstimateDetail() {
  const { id } = useParams();
  const [, setLocation] = useLocation();
  const estimateId = parseInt(id || "0");

  const { data: estimate, isLoading } = trpc.estimates.getById.useQuery({ id: estimateId });
  const [sendEmailOpen, setSendEmailOpen] = useState(false);
  const utils = trpc.useUtils();
  
  const deleteEstimate = trpc.estimates.delete.useMutation({
    onSuccess: () => {
      toast.success("Estimate deleted successfully");
      setLocation("/estimates");
    },
  });

  const convertToInvoice = trpc.estimates.convertToInvoice.useMutation({
    onSuccess: (invoice) => {
      toast.success(`Estimate converted to Invoice #${invoice.number}`);
      utils.estimates.list.invalidate();
      utils.invoices.list.invalidate();
      setLocation(`/invoices/${invoice.id}`);
    },
    onError: (error) => {
      toast.error("Failed to convert estimate: " + error.message);
    },
  });

  const formatCurrency = (cents: number) => {
    return `$${(cents / 100).toFixed(2)}`;
  };

  const formatDate = (date: string | Date | null) => {
    if (!date) return "N/A";
    return new Date(date).toLocaleDateString();
  };

  const handleDelete = () => {
    if (confirm("Are you sure you want to delete this estimate? This action cannot be undone.")) {
      deleteEstimate.mutate({ id: estimateId });
    }
  };

  const handleSendEmail = () => {
    setSendEmailOpen(true);
  };

  const generatePDF = trpc.estimates.generatePDF.useMutation({
    onSuccess: (data) => {
      // Convert base64 to blob and download
      const byteCharacters = atob(data.pdf);
      const byteNumbers = new Array(byteCharacters.length);
      for (let i = 0; i < byteCharacters.length; i++) {
        byteNumbers[i] = byteCharacters.charCodeAt(i);
      }
      const byteArray = new Uint8Array(byteNumbers);
      const blob = new Blob([byteArray], { type: 'application/pdf' });
      
      // Create download link
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = data.filename;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
      
      toast.success("PDF downloaded successfully");
    },
    onError: (error) => {
      toast.error("Failed to generate PDF: " + error.message);
    },
  });

  const handleDownloadPDF = () => {
    generatePDF.mutate({ id: estimateId });
  };

  const handleConvertToInvoice = () => {
    if (confirm("Convert this estimate to an invoice?")) {
      convertToInvoice.mutate({ id: estimateId });
    }
  };

  const handlePrint = () => {
    window.print();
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

  if (isLoading) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center min-h-screen">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto"></div>
            <p className="mt-4 text-muted-foreground">Loading estimate...</p>
          </div>
        </div>
      </DashboardLayout>
    );
  }

  if (!estimate) {
    return (
      <DashboardLayout>
        <div className="flex flex-col items-center justify-center min-h-screen">
          <h2 className="text-2xl font-bold mb-4">Estimate Not Found</h2>
          <p className="text-muted-foreground mb-6">The estimate you're looking for doesn't exist.</p>
          <Button onClick={() => setLocation("/estimates")}>
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Estimates
          </Button>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="space-y-6 max-w-5xl mx-auto">
        {/* Header with Actions */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Button variant="ghost" size="icon" onClick={() => setLocation("/estimates")}>
              <ArrowLeft className="h-5 w-5" />
            </Button>
            <div>
              <h1 className="text-3xl font-bold tracking-tight">Estimate {estimate.number}</h1>
              <p className="text-muted-foreground mt-1">
                Created on {formatDate(estimate.createdAt)}
              </p>
            </div>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" size="sm" onClick={handlePrint}>
              <Printer className="h-4 w-4 mr-2" />
              Print
            </Button>
            <Button variant="outline" size="sm" onClick={handleDownloadPDF}>
              <Download className="h-4 w-4 mr-2" />
              PDF
            </Button>
            <Button variant="outline" size="sm" onClick={handleSendEmail}>
              <Send className="h-4 w-4 mr-2" />
              Send
            </Button>
            <Button variant="outline" size="sm" onClick={handleConvertToInvoice}>
              <FileCheck className="h-4 w-4 mr-2" />
              Convert to Invoice
            </Button>
            <Button variant="outline" size="sm">
              <Edit className="h-4 w-4 mr-2" />
              Edit
            </Button>
            <Button variant="destructive" size="sm" onClick={handleDelete}>
              <Trash2 className="h-4 w-4 mr-2" />
              Delete
            </Button>
          </div>
        </div>

        {/* Status Badge */}
        <div>
          <Badge variant={getStatusBadgeVariant(estimate.status || "Draft")} className="text-sm px-3 py-1">
            {estimate.status || "Draft"}
          </Badge>
        </div>

        {/* Estimate Details */}
        <div className="grid gap-6 md:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle>Estimate Information</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Estimate Number:</span>
                <span className="font-medium">{estimate.number}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Estimate Date:</span>
                <span className="font-medium">{formatDate(estimate.date)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Expiry Date:</span>
                <span className="font-medium">{formatDate(estimate.expiryDate)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Currency:</span>
                <span className="font-medium">{estimate.currency || "USD"}</span>
              </div>
              {estimate.saleAgent && (
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Sale Agent:</span>
                  <span className="font-medium">{estimate.saleAgent}</span>
                </div>
              )}
              {estimate.tags && (
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Tags:</span>
                  <span className="font-medium">{estimate.tags}</span>
                </div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Customer Information</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Customer ID:</span>
                <span className="font-medium">{estimate.customerId}</span>
              </div>
              {estimate.projectId && (
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Project ID:</span>
                  <span className="font-medium">{estimate.projectId}</span>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Line Items */}
        <Card>
          <CardHeader>
            <CardTitle>Line Items</CardTitle>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Item</TableHead>
                  <TableHead>Description</TableHead>
                  <TableHead className="text-right">Quantity</TableHead>
                  <TableHead className="text-right">Rate</TableHead>
                  <TableHead className="text-right">Amount</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {/* Placeholder - in real implementation, fetch line items */}
                <TableRow>
                  <TableCell colSpan={5} className="text-center text-muted-foreground">
                    No line items available
                  </TableCell>
                </TableRow>
              </TableBody>
            </Table>
          </CardContent>
        </Card>

        {/* Financial Summary */}
        <Card>
          <CardHeader>
            <CardTitle>Financial Summary</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Subtotal:</span>
                <span className="font-medium">{formatCurrency(estimate.subtotal || 0)}</span>
              </div>
              {estimate.totalTax && estimate.totalTax > 0 && (
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Tax:</span>
                  <span className="font-medium">{formatCurrency(estimate.totalTax)}</span>
                </div>
              )}
              {estimate.discountTotal && estimate.discountTotal > 0 && (
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Discount:</span>
                  <span className="font-medium text-red-600">-{formatCurrency(estimate.discountTotal)}</span>
                </div>
              )}
              {estimate.adjustment && estimate.adjustment !== 0 && (
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Adjustment:</span>
                  <span className="font-medium">{formatCurrency(estimate.adjustment)}</span>
                </div>
              )}
              <div className="flex justify-between text-lg font-bold border-t pt-3">
                <span>Total:</span>
                <span>{formatCurrency(estimate.total || 0)}</span>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Notes and Terms */}
        {(estimate.clientNote || estimate.adminNote || estimate.terms) && (
          <div className="grid gap-6 md:grid-cols-2">
            {estimate.clientNote && (
              <Card>
                <CardHeader>
                  <CardTitle>Client Note</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm whitespace-pre-wrap">{estimate.clientNote}</p>
                </CardContent>
              </Card>
            )}
            {estimate.adminNote && (
              <Card>
                <CardHeader>
                  <CardTitle>Admin Note</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm whitespace-pre-wrap">{estimate.adminNote}</p>
                </CardContent>
              </Card>
            )}
            {estimate.terms && (
              <Card className="md:col-span-2">
                <CardHeader>
                  <CardTitle>Terms & Conditions</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm whitespace-pre-wrap">{estimate.terms}</p>
                </CardContent>
              </Card>
            )}
          </div>
        )}

        {/* Send Email Dialog */}
        <SendInvoiceDialog
          open={sendEmailOpen}
          onOpenChange={setSendEmailOpen}
          invoiceId={estimateId}
          invoiceNumber={estimate.number || ""}
        />
      </div>
    </DashboardLayout>
  );
}
