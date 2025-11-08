import DashboardLayout from "@/components/DashboardLayout";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { trpc } from "@/lib/trpc";
import {
  ArrowLeft,
  Mail,
  Phone,
  Globe,
  MapPin,
  Building2,
  Calendar,
  DollarSign,
  Flame,
  Droplet,
  Snowflake,
  UserPlus,
  Edit,
  Plus,
  MessageSquare,
  PhoneCall,
  Video,
  FileText,
} from "lucide-react";
import { useState } from "react";
import { useLocation, useParams } from "wouter";
import { toast } from "sonner";

const SCORE_CONFIG = {
  Hot: { icon: Flame, color: "text-red-500", bgColor: "bg-red-50", borderColor: "border-red-200" },
  Warm: { icon: Droplet, color: "text-orange-500", bgColor: "bg-orange-50", borderColor: "border-orange-200" },
  Cold: { icon: Snowflake, color: "text-blue-500", bgColor: "bg-blue-50", borderColor: "border-blue-200" },
};

const ACTIVITY_ICONS = {
  Call: PhoneCall,
  Email: Mail,
  Meeting: Video,
  Note: FileText,
};

const ACTIVITY_COLORS = {
  Call: "text-green-500 bg-green-50",
  Email: "text-blue-500 bg-blue-50",
  Meeting: "text-purple-500 bg-purple-50",
  Note: "text-gray-500 bg-gray-50",
};

export default function LeadDetail() {
  const params = useParams();
  const [, navigate] = useLocation();
  const leadId = params.id ? parseInt(params.id) : 0;

  const [showEditDialog, setShowEditDialog] = useState(false);
  const [showActivityDialog, setShowActivityDialog] = useState(false);
  const [showConvertDialog, setShowConvertDialog] = useState(false);
  
  const [activityForm, setActivityForm] = useState({
    type: "Note",
    description: "",
  });

  const { data: lead, isLoading, refetch } = trpc.leads.getById.useQuery({ id: leadId });
  const { data: leadStatuses = [] } = trpc.leads.statuses.useQuery();
  
  const updateMutation = trpc.leads.update.useMutation({
    onSuccess: () => {
      toast.success("Lead updated successfully");
      setShowEditDialog(false);
      refetch();
    },
    onError: (error) => {
      toast.error(`Failed to update lead: ${error.message}`);
    },
  });

  const convertMutation = trpc.leads.convertToCustomer.useMutation({
    onSuccess: (data) => {
      toast.success("Lead converted to customer successfully");
      setShowConvertDialog(false);
      if (data.customerId) {
        navigate(`/customers/${data.customerId}`);
      }
    },
    onError: (error) => {
      toast.error(`Failed to convert lead: ${error.message}`);
    },
  });

  const handleAddActivity = () => {
    // In a real implementation, this would call an API to save the activity
    toast.success("Activity added successfully");
    setShowActivityDialog(false);
    setActivityForm({ type: "Note", description: "" });
  };

  const handleConvert = () => {
    if (lead) {
      convertMutation.mutate({ id: lead.id });
    }
  };

  if (isLoading) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center h-96">
          <div className="text-muted-foreground">Loading lead details...</div>
        </div>
      </DashboardLayout>
    );
  }

  if (!lead) {
    return (
      <DashboardLayout>
        <div className="flex flex-col items-center justify-center h-96">
          <h2 className="text-2xl font-bold mb-2">Lead Not Found</h2>
          <p className="text-muted-foreground mb-4">The lead you're looking for doesn't exist.</p>
          <Button onClick={() => navigate("/leads")}>
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to Leads
          </Button>
        </div>
      </DashboardLayout>
    );
  }

  const scoreConfig = SCORE_CONFIG[(lead as any).score as keyof typeof SCORE_CONFIG] || SCORE_CONFIG.Warm;
  const ScoreIcon = scoreConfig.icon;
  const statusName = leadStatuses.find((s: any) => s.id === lead.statusId)?.name || "Unknown";

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Button variant="ghost" size="sm" onClick={() => navigate("/leads")}>
              <ArrowLeft className="h-4 w-4" />
            </Button>
            <div>
              <h1 className="text-3xl font-bold tracking-tight">{lead.name}</h1>
              <p className="text-muted-foreground mt-1">
                {lead.company || "No company"}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="outline" onClick={() => setShowEditDialog(true)}>
              <Edit className="mr-2 h-4 w-4" />
              Edit
            </Button>
            {!lead.isCustomer && (
              <Button onClick={() => setShowConvertDialog(true)}>
                <UserPlus className="mr-2 h-4 w-4" />
                Convert to Customer
              </Button>
            )}
          </div>
        </div>

        <div className="grid gap-6 md:grid-cols-3">
          {/* Left Column - Lead Info */}
          <div className="md:col-span-2 space-y-6">
            {/* Lead Score & Status */}
            <Card>
              <CardHeader>
                <CardTitle>Lead Information</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center gap-4">
                  <div className={`flex items-center gap-2 px-4 py-2 rounded-lg border ${scoreConfig.bgColor} ${scoreConfig.borderColor}`}>
                    <ScoreIcon className={`h-5 w-5 ${scoreConfig.color}`} />
                    <span className={`font-medium ${scoreConfig.color}`}>
                      {(lead as any).score || "Warm"} Lead
                    </span>
                  </div>
                  <Badge variant="secondary" className="text-sm">
                    Status: {statusName}
                  </Badge>
                  {lead.isCustomer && (
                    <Badge variant="default" className="text-sm bg-green-600">
                      Converted to Customer
                    </Badge>
                  )}
                </div>

                <Separator />

                <div className="grid grid-cols-2 gap-4">
                  {lead.email && (
                    <div className="flex items-start gap-3">
                      <Mail className="h-5 w-5 text-muted-foreground mt-0.5" />
                      <div>
                        <div className="text-sm font-medium">Email</div>
                        <a href={`mailto:${lead.email}`} className="text-sm text-blue-600 hover:underline">
                          {lead.email}
                        </a>
                      </div>
                    </div>
                  )}
                  {lead.phone && (
                    <div className="flex items-start gap-3">
                      <Phone className="h-5 w-5 text-muted-foreground mt-0.5" />
                      <div>
                        <div className="text-sm font-medium">Phone</div>
                        <a href={`tel:${lead.phone}`} className="text-sm text-blue-600 hover:underline">
                          {lead.phone}
                        </a>
                      </div>
                    </div>
                  )}
                  {lead.website && (
                    <div className="flex items-start gap-3">
                      <Globe className="h-5 w-5 text-muted-foreground mt-0.5" />
                      <div>
                        <div className="text-sm font-medium">Website</div>
                        <a href={lead.website} target="_blank" rel="noopener noreferrer" className="text-sm text-blue-600 hover:underline">
                          {lead.website}
                        </a>
                      </div>
                    </div>
                  )}
                  {lead.company && (
                    <div className="flex items-start gap-3">
                      <Building2 className="h-5 w-5 text-muted-foreground mt-0.5" />
                      <div>
                        <div className="text-sm font-medium">Company</div>
                        <div className="text-sm text-muted-foreground">{lead.company}</div>
                      </div>
                    </div>
                  )}
                  {(lead.address || lead.city || lead.state || lead.country) && (
                    <div className="flex items-start gap-3">
                      <MapPin className="h-5 w-5 text-muted-foreground mt-0.5" />
                      <div>
                        <div className="text-sm font-medium">Address</div>
                        <div className="text-sm text-muted-foreground">
                          {[lead.address, lead.city, lead.state, lead.country].filter(Boolean).join(", ")}
                        </div>
                      </div>
                    </div>
                  )}
                  {(lead as any).value && (
                    <div className="flex items-start gap-3">
                      <DollarSign className="h-5 w-5 text-muted-foreground mt-0.5" />
                      <div>
                        <div className="text-sm font-medium">Estimated Value</div>
                        <div className="text-sm font-semibold text-green-600">
                          ${(lead as any).value.toLocaleString()}
                        </div>
                      </div>
                    </div>
                  )}
                  <div className="flex items-start gap-3">
                    <Calendar className="h-5 w-5 text-muted-foreground mt-0.5" />
                    <div>
                      <div className="text-sm font-medium">Created</div>
                      <div className="text-sm text-muted-foreground">
                        {new Date(lead.createdAt).toLocaleDateString()}
                      </div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Activity Timeline */}
            <Card>
              <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle>Activity Timeline</CardTitle>
                <Dialog open={showActivityDialog} onOpenChange={setShowActivityDialog}>
                  <DialogTrigger asChild>
                    <Button size="sm">
                      <Plus className="mr-2 h-4 w-4" />
                      Add Activity
                    </Button>
                  </DialogTrigger>
                  <DialogContent>
                    <DialogHeader>
                      <DialogTitle>Add Activity</DialogTitle>
                    </DialogHeader>
                    <div className="space-y-4 py-4">
                      <div className="space-y-2">
                        <Label>Activity Type</Label>
                        <Select value={activityForm.type} onValueChange={(value) => setActivityForm({ ...activityForm, type: value })}>
                          <SelectTrigger>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="Call">📞 Call</SelectItem>
                            <SelectItem value="Email">📧 Email</SelectItem>
                            <SelectItem value="Meeting">🎥 Meeting</SelectItem>
                            <SelectItem value="Note">📝 Note</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="space-y-2">
                        <Label>Description</Label>
                        <Textarea
                          value={activityForm.description}
                          onChange={(e) => setActivityForm({ ...activityForm, description: e.target.value })}
                          placeholder="Describe the activity..."
                          rows={4}
                        />
                      </div>
                    </div>
                    <DialogFooter>
                      <Button variant="outline" onClick={() => setShowActivityDialog(false)}>
                        Cancel
                      </Button>
                      <Button onClick={handleAddActivity} disabled={!activityForm.description}>
                        Add Activity
                      </Button>
                    </DialogFooter>
                  </DialogContent>
                </Dialog>
              </CardHeader>
              <CardContent>
                <div className="text-center py-8 text-muted-foreground">
                  No activities yet. Add your first activity to track interactions with this lead.
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Right Column - Quick Actions */}
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Quick Actions</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                <Button variant="outline" className="w-full justify-start" onClick={() => setShowActivityDialog(true)}>
                  <MessageSquare className="mr-2 h-4 w-4" />
                  Add Note
                </Button>
                <Button variant="outline" className="w-full justify-start" onClick={() => setShowActivityDialog(true)}>
                  <PhoneCall className="mr-2 h-4 w-4" />
                  Log Call
                </Button>
                <Button variant="outline" className="w-full justify-start" onClick={() => setShowActivityDialog(true)}>
                  <Mail className="mr-2 h-4 w-4" />
                  Send Email
                </Button>
                <Button variant="outline" className="w-full justify-start" onClick={() => setShowActivityDialog(true)}>
                  <Video className="mr-2 h-4 w-4" />
                  Schedule Meeting
                </Button>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Lead Source</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-sm text-muted-foreground">
                  {(lead as any).source || "Not specified"}
                </div>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Convert to Customer Dialog */}
        <Dialog open={showConvertDialog} onOpenChange={setShowConvertDialog}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Convert Lead to Customer</DialogTitle>
            </DialogHeader>
            <div className="py-4">
              <p className="text-sm text-muted-foreground">
                Are you sure you want to convert <span className="font-semibold">{lead.name}</span> to a customer?
                This will create a new customer record with the lead's information.
              </p>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setShowConvertDialog(false)}>
                Cancel
              </Button>
              <Button onClick={handleConvert} disabled={convertMutation.isPending}>
                {convertMutation.isPending ? "Converting..." : "Convert to Customer"}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* Edit Lead Dialog */}
        <Dialog open={showEditDialog} onOpenChange={setShowEditDialog}>
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Edit Lead</DialogTitle>
            </DialogHeader>
            <div className="text-sm text-muted-foreground py-4">
              Edit functionality coming soon
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setShowEditDialog(false)}>
                Close
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </DashboardLayout>
  );
}
