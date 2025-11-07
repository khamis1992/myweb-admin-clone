import DashboardLayout from "@/components/DashboardLayout";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { trpc } from "@/lib/trpc";
import { Plus } from "lucide-react";
import { toast } from "sonner";

const STATUS_COLORS: Record<string, string> = {
  draft: "bg-gray-500",
  sent: "bg-blue-500",
  open: "bg-green-500",
  revised: "bg-yellow-500",
  declined: "bg-red-500",
  accepted: "bg-emerald-500",
};

export default function Proposals() {
  const { data: proposals, isLoading } = trpc.proposals.list.useQuery();
  const { data: customers } = trpc.customers.list.useQuery();

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
    }).format(amount);
  };

  const formatDate = (date: Date | null) => {
    if (!date) return "-";
    return new Date(date).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  const getCustomerName = (customerId: number) => {
    const customer = customers?.find((c: any) => c.id === customerId);
    return customer?.company || "-";
  };

  const createNotification = trpc.notifications.create.useMutation();

  const handleStatusChange = (id: number, status: string) => {
    // Create notification for status change
    createNotification.mutate({
      title: "Proposal Status Updated",
      message: `Proposal #${id} status changed to ${status}`,
      type: "info",
      module: "proposals",
      relatedId: id,
    });
    toast.success("Proposal status updated");
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Proposals</h1>
            <p className="text-muted-foreground mt-2">
              Create and manage sales proposals
            </p>
          </div>
          <Button onClick={() => toast.info("Create proposal feature coming soon")}>
            <Plus className="mr-2 h-4 w-4" />
            New Proposal
          </Button>
        </div>

        {/* Statistics Cards */}
        <div className="grid gap-4 md:grid-cols-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Proposals</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{proposals?.length || 0}</div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Open</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {proposals?.filter((p: any) => p.status === 'Open').length || 0}
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Accepted</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {proposals?.filter((p: any) => p.status === 'Accepted').length || 0}
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Declined</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {proposals?.filter((p: any) => p.status === 'Declined').length || 0}
              </div>
            </CardContent>
          </Card>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>All Proposals</CardTitle>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="text-center py-8">Loading proposals...</div>
            ) : !proposals || proposals.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                No proposals found. Create your first proposal to get started.
              </div>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Number</TableHead>
                    <TableHead>Customer</TableHead>
                    <TableHead>Subject</TableHead>
                    <TableHead>Total</TableHead>
                    <TableHead>Date</TableHead>
                    <TableHead>Open Till</TableHead>
                    <TableHead>Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {proposals.map((proposal: any) => (
                    <TableRow key={proposal.id}>
                      <TableCell className="font-medium">{proposal.number}</TableCell>
                      <TableCell>{getCustomerName(proposal.customerId)}</TableCell>
                      <TableCell>{proposal.subject || "-"}</TableCell>
                      <TableCell>{formatCurrency(proposal.total)}</TableCell>
                      <TableCell>{formatDate(proposal.date)}</TableCell>
                      <TableCell>{formatDate(proposal.openTill)}</TableCell>
                      <TableCell>
                        <Select
                          value={proposal.status || "draft"}
                          onValueChange={(value) => handleStatusChange(proposal.id, value)}
                        >
                          <SelectTrigger className="w-32">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="draft">Draft</SelectItem>
                            <SelectItem value="sent">Sent</SelectItem>
                            <SelectItem value="open">Open</SelectItem>
                            <SelectItem value="revised">Revised</SelectItem>
                            <SelectItem value="declined">Declined</SelectItem>
                            <SelectItem value="accepted">Accepted</SelectItem>
                          </SelectContent>
                        </Select>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}
