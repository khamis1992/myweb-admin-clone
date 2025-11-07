import { useState } from "react";
import { trpc } from "@/lib/trpc";
import DashboardLayout from "@/components/DashboardLayout";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { RefreshCw, Play, Pause, Trash2 } from "lucide-react";
import { toast } from "sonner";

export default function RecurringInvoices() {
  const utils = trpc.useUtils();
  
  // Get all recurring invoices
  const { data: allInvoices, isLoading } = trpc.invoices.list.useQuery();
  const recurringInvoices = allInvoices?.filter(inv => inv.recurring) || [];

  const processRecurring = trpc.invoices.processRecurring.useMutation({
    onSuccess: (result) => {
      toast.success(`Processed ${result.generated} recurring invoices`);
      utils.invoices.list.invalidate();
    },
    onError: (error) => {
      toast.error(`Failed to process: ${error.message}`);
    },
  });

  const generateNext = trpc.invoices.generateNext.useMutation({
    onSuccess: () => {
      toast.success("Next invoice generated successfully!");
      utils.invoices.list.invalidate();
    },
    onError: (error) => {
      toast.error(`Failed to generate: ${error.message}`);
    },
  });

  const deleteInvoice = trpc.invoices.delete.useMutation({
    onSuccess: () => {
      toast.success("Recurring invoice deleted");
      utils.invoices.list.invalidate();
    },
    onError: (error) => {
      toast.error(`Failed to delete: ${error.message}`);
    },
  });

  const getRecurringLabel = (type: string, repeatEvery: number) => {
    const typeLabels: Record<string, string> = {
      daily: "day",
      weekly: "week",
      monthly: "month",
      yearly: "year",
    };
    const label = typeLabels[type] || type;
    return repeatEvery === 1 ? `Every ${label}` : `Every ${repeatEvery} ${label}s`;
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold">Recurring Invoices</h1>
            <p className="text-muted-foreground">
              Manage automatically generated invoices
            </p>
          </div>
          <Button
            onClick={() => processRecurring.mutate()}
            disabled={processRecurring.isPending}
          >
            <RefreshCw className={`mr-2 h-4 w-4 ${processRecurring.isPending ? "animate-spin" : ""}`} />
            Process All Now
          </Button>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Active Recurring Invoices</CardTitle>
            <CardDescription>
              {recurringInvoices.length} recurring invoice{recurringInvoices.length !== 1 ? "s" : ""} configured
            </CardDescription>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="text-center py-8 text-muted-foreground">
                Loading...
              </div>
            ) : recurringInvoices.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                No recurring invoices found. Create an invoice and enable recurring billing.
              </div>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Invoice #</TableHead>
                    <TableHead>Customer</TableHead>
                    <TableHead>Amount</TableHead>
                    <TableHead>Frequency</TableHead>
                    <TableHead>Cycles</TableHead>
                    <TableHead>Next Date</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {recurringInvoices.map((invoice) => (
                    <TableRow key={invoice.id}>
                      <TableCell className="font-medium">{invoice.number}</TableCell>
                      <TableCell>
                        {invoice.customer?.company || `Customer #${invoice.customerId}`}
                      </TableCell>
                      <TableCell>
                        {invoice.currency} {(invoice.total / 100).toFixed(2)}
                      </TableCell>
                      <TableCell>
                        {getRecurringLabel(
                          invoice.recurringType || "monthly",
                          invoice.recurringRepeatEvery || 1
                        )}
                      </TableCell>
                      <TableCell>
                        {invoice.recurringCycles === 0 ? (
                          <Badge variant="secondary">Infinite</Badge>
                        ) : (
                          <Badge variant="outline">{invoice.recurringCycles}</Badge>
                        )}
                      </TableCell>
                      <TableCell>
                        {/* Calculate next date - simplified for now */}
                        {new Date(invoice.date).toLocaleDateString()}
                      </TableCell>
                      <TableCell>
                        <Badge variant="default">Active</Badge>
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex justify-end gap-2">
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => generateNext.mutate({ invoiceId: invoice.id })}
                            disabled={generateNext.isPending}
                          >
                            <Play className="h-4 w-4" />
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => {
                              if (confirm("Delete this recurring invoice?")) {
                                deleteInvoice.mutate({ id: invoice.id });
                              }
                            }}
                            disabled={deleteInvoice.isPending}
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

        <Card>
          <CardHeader>
            <CardTitle>How Recurring Invoices Work</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2 text-sm text-muted-foreground">
            <p>
              • Recurring invoices automatically generate new invoices based on the schedule you set
            </p>
            <p>
              • Click "Process All Now" to manually trigger generation for all due invoices
            </p>
            <p>
              • Set up a cron job to call <code className="bg-muted px-1 rounded">/api/cron/recurring-invoices</code> daily for automatic processing
            </p>
            <p>
              • Generated invoices will have the same items and amounts as the parent invoice
            </p>
            <p>
              • Set cycles to 0 for unlimited recurring invoices
            </p>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}
