import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";

interface SendInvoiceDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  invoiceId: number;
  invoiceNumber: string;
  customerEmail?: string;
  onSuccess?: () => void;
}

export function SendInvoiceDialog({
  open,
  onOpenChange,
  invoiceId,
  invoiceNumber,
  customerEmail,
  onSuccess,
}: SendInvoiceDialogProps) {
  const [toEmail, setToEmail] = useState(customerEmail || "");
  const [ccEmails, setCcEmails] = useState("");
  const [subject, setSubject] = useState(`Invoice ${invoiceNumber} from MyWeb Admin`);
  const [message, setMessage] = useState(
    `Dear Customer,\n\nPlease find attached invoice ${invoiceNumber}.\n\nThank you for your business!\n\nBest regards,\nMyWeb Admin Team`
  );
  const [attachPDF, setAttachPDF] = useState(true);

  const sendEmail = trpc.invoices.sendEmail.useMutation({
    onSuccess: () => {
      toast.success("Invoice sent successfully");
      onSuccess?.();
      handleClose();
    },
    onError: (error) => {
      toast.error(`Failed to send invoice: ${error.message}`);
    },
  });

  const handleClose = () => {
    setToEmail(customerEmail || "");
    setCcEmails("");
    setSubject(`Invoice ${invoiceNumber} from MyWeb Admin`);
    setMessage(
      `Dear Customer,\n\nPlease find attached invoice ${invoiceNumber}.\n\nThank you for your business!\n\nBest regards,\nMyWeb Admin Team`
    );
    setAttachPDF(true);
    onOpenChange(false);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!toEmail) {
      toast.error("Please enter recipient email address");
      return;
    }

    // Basic email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(toEmail)) {
      toast.error("Please enter a valid email address");
      return;
    }

    // Validate CC emails if provided
    if (ccEmails) {
      const ccList = ccEmails.split(",").map(e => e.trim());
      for (const email of ccList) {
        if (!emailRegex.test(email)) {
          toast.error(`Invalid CC email address: ${email}`);
          return;
        }
      }
    }

    sendEmail.mutate({
      invoiceId,
      to: toEmail,
      cc: ccEmails ? ccEmails.split(",").map(e => e.trim()) : undefined,
      subject,
      message,
      attachPDF,
    });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[600px]">
        <DialogHeader>
          <DialogTitle>Send Invoice {invoiceNumber}</DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="toEmail">To (Email Address) *</Label>
            <Input
              id="toEmail"
              type="email"
              placeholder="customer@example.com"
              value={toEmail}
              onChange={(e) => setToEmail(e.target.value)}
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="ccEmails">CC (Optional)</Label>
            <Input
              id="ccEmails"
              type="text"
              placeholder="email1@example.com, email2@example.com"
              value={ccEmails}
              onChange={(e) => setCcEmails(e.target.value)}
            />
            <p className="text-xs text-muted-foreground">
              Separate multiple emails with commas
            </p>
          </div>

          <div className="space-y-2">
            <Label htmlFor="subject">Subject *</Label>
            <Input
              id="subject"
              type="text"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="message">Message *</Label>
            <Textarea
              id="message"
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              rows={8}
              required
            />
          </div>

          <div className="flex items-center space-x-2">
            <Checkbox
              id="attachPDF"
              checked={attachPDF}
              onCheckedChange={(checked) => setAttachPDF(checked as boolean)}
            />
            <Label htmlFor="attachPDF" className="cursor-pointer">
              Attach invoice as PDF
            </Label>
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={handleClose}>
              Cancel
            </Button>
            <Button type="submit" disabled={sendEmail.isPending}>
              {sendEmail.isPending ? "Sending..." : "Send Invoice"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
