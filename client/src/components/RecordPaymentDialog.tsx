import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";

interface RecordPaymentDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  invoiceId: number;
  invoiceNumber: string;
  invoiceTotal: number;
  amountPaid: number;
  onSuccess?: () => void;
}

export function RecordPaymentDialog({
  open,
  onOpenChange,
  invoiceId,
  invoiceNumber,
  invoiceTotal,
  amountPaid,
  onSuccess,
}: RecordPaymentDialogProps) {
  const [paymentDate, setPaymentDate] = useState(new Date().toISOString().split("T")[0]);
  const [amount, setAmount] = useState("");
  const [paymentMode, setPaymentMode] = useState("");
  const [transactionId, setTransactionId] = useState("");
  const [note, setNote] = useState("");

  const utils = trpc.useUtils();
  const recordPayment = trpc.payments.create.useMutation({
    onSuccess: () => {
      toast.success("Payment recorded successfully");
      utils.invoices.getById.invalidate({ id: invoiceId });
      utils.invoices.list.invalidate();
      utils.payments.list.invalidate();
      onSuccess?.();
      handleClose();
    },
    onError: (error) => {
      toast.error(`Failed to record payment: ${error.message}`);
    },
  });

  const handleClose = () => {
    setPaymentDate(new Date().toISOString().split("T")[0]);
    setAmount("");
    setPaymentMode("");
    setTransactionId("");
    setNote("");
    onOpenChange(false);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    const amountCents = Math.round(parseFloat(amount) * 100);
    if (isNaN(amountCents) || amountCents <= 0) {
      toast.error("Please enter a valid payment amount");
      return;
    }

    const remainingAmount = invoiceTotal - amountPaid;
    if (amountCents > remainingAmount) {
      toast.error(`Payment amount cannot exceed remaining balance: $${(remainingAmount / 100).toFixed(2)}`);
      return;
    }

    if (!paymentMode) {
      toast.error("Please select a payment method");
      return;
    }

    recordPayment.mutate({
      invoiceId,
      amount: amountCents,
      paymentMode,
      paymentDate,
      transactionId: transactionId || undefined,
      note: note || undefined,
    });
  };

  const remainingAmount = invoiceTotal - amountPaid;
  const formatCurrency = (cents: number) => `$${(cents / 100).toFixed(2)}`;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>Record Payment - Invoice {invoiceNumber}</DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <span className="text-muted-foreground">Invoice Total:</span>
              <p className="font-semibold">{formatCurrency(invoiceTotal)}</p>
            </div>
            <div>
              <span className="text-muted-foreground">Amount Paid:</span>
              <p className="font-semibold">{formatCurrency(amountPaid)}</p>
            </div>
            <div className="col-span-2">
              <span className="text-muted-foreground">Remaining Balance:</span>
              <p className="font-semibold text-lg">{formatCurrency(remainingAmount)}</p>
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="paymentDate">Payment Date *</Label>
            <Input
              id="paymentDate"
              type="date"
              value={paymentDate}
              onChange={(e) => setPaymentDate(e.target.value)}
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="amount">Amount *</Label>
            <Input
              id="amount"
              type="number"
              step="0.01"
              placeholder="0.00"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              required
            />
            <p className="text-xs text-muted-foreground">
              Maximum: {formatCurrency(remainingAmount)}
            </p>
          </div>

          <div className="space-y-2">
            <Label htmlFor="paymentMode">Payment Method *</Label>
            <Select value={paymentMode} onValueChange={setPaymentMode} required>
              <SelectTrigger id="paymentMode">
                <SelectValue placeholder="Select payment method" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="Cash">Cash</SelectItem>
                <SelectItem value="Check">Check</SelectItem>
                <SelectItem value="Credit Card">Credit Card</SelectItem>
                <SelectItem value="Debit Card">Debit Card</SelectItem>
                <SelectItem value="Bank Transfer">Bank Transfer</SelectItem>
                <SelectItem value="PayPal">PayPal</SelectItem>
                <SelectItem value="Stripe">Stripe</SelectItem>
                <SelectItem value="Other">Other</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="transactionId">Transaction/Reference ID</Label>
            <Input
              id="transactionId"
              type="text"
              placeholder="Optional"
              value={transactionId}
              onChange={(e) => setTransactionId(e.target.value)}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="note">Notes</Label>
            <Textarea
              id="note"
              placeholder="Optional notes about this payment"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              rows={3}
            />
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={handleClose}>
              Cancel
            </Button>
            <Button type="submit" disabled={recordPayment.isPending}>
              {recordPayment.isPending ? "Recording..." : "Record Payment"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
