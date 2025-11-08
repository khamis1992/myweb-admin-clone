import DashboardLayout from "@/components/DashboardLayout";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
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
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { trpc } from "@/lib/trpc";
import { useState } from "react";
import { toast } from "sonner";
import { Plus, Pencil, Trash2, UserPlus, TrendingUp, LayoutGrid, List, Flame, Droplet, Snowflake, Building2, Mail, Phone } from "lucide-react";
import { useLocation } from "wouter";
import {
  DndContext,
  DragOverlay,
  closestCorners,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragStartEvent,
  DragEndEvent,
} from "@dnd-kit/core";
import { useDraggable, useDroppable } from "@dnd-kit/core";

const STATUS_COLORS = {
  new: "bg-blue-500",
  contacted: "bg-yellow-500",
  qualified: "bg-green-500",
  proposal: "bg-purple-500",
  negotiation: "bg-orange-500",
  won: "bg-emerald-600",
  lost: "bg-red-500",
};

const SCORE_CONFIG = {
  Hot: { icon: Flame, color: "text-red-500", bgColor: "bg-red-50", label: "Hot" },
  Warm: { icon: Droplet, color: "text-orange-500", bgColor: "bg-orange-50", label: "Warm" },
  Cold: { icon: Snowflake, color: "text-blue-500", bgColor: "bg-blue-50", label: "Cold" },
};

export default function Leads() {
  const [, navigate] = useLocation();
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [viewMode, setViewMode] = useState<'table' | 'pipeline'>('pipeline');
  const [activeLead, setActiveLead] = useState<any>(null);
  
  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8,
      },
    }),
    useSensor(KeyboardSensor)
  );
  const [formData, setFormData] = useState({
    name: "",
    company: "",
    email: "",
    phone: "",
    position: "",
    website: "",
    leadValue: "",
    description: "",
    status: "new",
    source: "",
  });

  const { data: leads, isLoading } = trpc.leads.list.useQuery();
  const utils = trpc.useUtils();
  
  // Mock data for demo
  const leadSources = [{ id: 1, name: "Website" }, { id: 2, name: "Referral" }, { id: 3, name: "Social Media" }];
  const leadStatuses = [
    { id: 1, name: "New" },
    { id: 2, name: "Contacted" },
    { id: 3, name: "Qualified" },
    { id: 4, name: "Proposal" },
    { id: 5, name: "Won" },
  ];



  const resetForm = () => {
    setFormData({
      name: "",
      company: "",
      email: "",
      phone: "",
      position: "",
      website: "",
      leadValue: "",
      description: "",
      status: "new",
      source: "",
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    toast.info("Lead creation feature coming soon");
  };

  const handleConvert = (id: number) => {
    toast.info("Lead conversion feature coming soon");
  };

  const updateMutation = trpc.leads.update.useMutation({
    onSuccess: () => {
      utils.leads.list.invalidate();
      toast.success("Lead status updated successfully");
    },
    onError: (error) => {
      toast.error(`Failed to update lead: ${error.message}`);
    },
  });

  const handleStatusChange = (id: number, statusId: number) => {
    updateMutation.mutate({ id, statusId });
  };

  const handleDragStart = (event: DragStartEvent) => {
    const { active } = event;
    const lead = leads?.find((l: any) => l.id === active.id);
    setActiveLead(lead);
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    setActiveLead(null);

    if (!over) return;

    const leadId = active.id as number;
    const newStatusId = over.id as number;

    const lead = leads?.find((l: any) => l.id === leadId);
    if (lead && lead.statusId !== newStatusId) {
      handleStatusChange(leadId, newStatusId);
    }
  };

  const handleDragCancel = () => {
    setActiveLead(null);
  };

  const formatCurrency = (amount: number | null) => {
    if (!amount) return "-";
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

  const getSourceName = (sourceId: number | null) => {
    if (!sourceId) return "-";
    const source = leadSources?.find((s: any) => s.id === sourceId);
    return source?.name || "-";
  };

  const getStatusName = (statusId: number | null) => {
    if (!statusId) return "new";
    const status = leadStatuses?.find((s: any) => s.id === statusId);
    return status?.name?.toLowerCase() || "new";
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Leads</h1>
            <p className="text-muted-foreground mt-2">
              Track and manage potential customers through the sales pipeline
            </p>
          </div>
          <div className="flex items-center gap-2">
            <div className="flex items-center border rounded-md">
              <Button
                variant={viewMode === 'pipeline' ? 'default' : 'ghost'}
                size="sm"
                onClick={() => setViewMode('pipeline')}
                className="rounded-r-none"
              >
                <LayoutGrid className="h-4 w-4 mr-1" />
                Pipeline
              </Button>
              <Button
                variant={viewMode === 'table' ? 'default' : 'ghost'}
                size="sm"
                onClick={() => setViewMode('table')}
                className="rounded-l-none"
              >
                <List className="h-4 w-4 mr-1" />
                Table
              </Button>
            </div>
            <Button onClick={() => setIsCreateOpen(true)}>
              <Plus className="mr-2 h-4 w-4" />
              New Lead
            </Button>
          </div>
        </div>

        {/* Summary Cards */}
        <div className="grid gap-4 md:grid-cols-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Leads</CardTitle>
              <UserPlus className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{leads?.length || 0}</div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Qualified</CardTitle>
              <TrendingUp className="h-4 w-4 text-green-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {leads?.filter((l: any) => l.statusId === 3).length || 0}
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Won</CardTitle>
              <div className="h-3 w-3 rounded-full bg-emerald-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {leads?.filter((l: any) => l.statusId === 5).length || 0}
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Conversion Rate</CardTitle>
              <TrendingUp className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {leads && leads.length > 0
                  ? `${Math.round((leads.filter((l: any) => l.statusId === 5).length / leads.length) * 100)}%`
                  : '0%'}
              </div>
            </CardContent>
          </Card>
        </div>

        {viewMode === 'pipeline' && (
          <DndContext
            sensors={sensors}
            collisionDetection={closestCorners}
            onDragStart={handleDragStart}
            onDragEnd={handleDragEnd}
            onDragCancel={handleDragCancel}
          >
            <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-4">
            {leadStatuses?.map((status: any) => {
              const statusLeads = leads?.filter((l: any) => l.statusId === status.id) || [];
              return (
                <DroppableColumn key={status.id} id={status.id} status={status} count={statusLeads.length}>
                  <CardHeader className="pb-3">
                    <div className="flex items-center justify-between">
                      <CardTitle className="text-sm font-medium">{status.name}</CardTitle>
                      <Badge variant="secondary" className="text-xs">
                        {statusLeads.length}
                      </Badge>
                    </div>
                    <div className={`h-1 w-full rounded-full ${STATUS_COLORS[status.name.toLowerCase() as keyof typeof STATUS_COLORS] || 'bg-gray-500'}`} />
                  </CardHeader>
                  <CardContent className="flex-1 space-y-2 pt-0">
                    {statusLeads.length === 0 ? (
                      <div className="text-center py-8 text-sm text-muted-foreground">
                        No leads
                      </div>
                    ) : (
                      statusLeads.map((lead: any) => (
                        <DraggableLeadCard
                          key={lead.id}
                          lead={lead}
                          onNavigate={() => navigate(`/leads/${lead.id}`)}
                          formatCurrency={formatCurrency}
                        />
                      ))
                    )}
                  </CardContent>
                </DroppableColumn>
              );
            })}
          </div>
          <DragOverlay>
            {activeLead ? (
              <Card className="p-3 shadow-lg opacity-90 cursor-grabbing">
                <div className="space-y-2">
                  <div className="font-medium text-sm truncate">{activeLead.name}</div>
                  {activeLead.company && (
                    <div className="flex items-center gap-1 text-xs text-muted-foreground">
                      <Building2 className="h-3 w-3" />
                      <span className="truncate">{activeLead.company}</span>
                    </div>
                  )}
                  {activeLead.leadValue && (
                    <div className="text-xs font-medium text-green-600">
                      {formatCurrency(activeLead.leadValue)}
                    </div>
                  )}
                </div>
              </Card>
            ) : null}
          </DragOverlay>
          </DndContext>
        )}

        {viewMode === 'table' && (
          <Card>
            <CardHeader>
              <CardTitle>All Leads</CardTitle>
            </CardHeader>
            <CardContent>
              {isLoading ? (              <div className="text-center py-8">Loading leads...</div>
            ) : !leads || leads.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                No leads found. Create your first lead to get started.
              </div>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Name</TableHead>
                    <TableHead>Company</TableHead>
                    <TableHead>Email</TableHead>
                    <TableHead>Phone</TableHead>
                    <TableHead>Source</TableHead>
                    <TableHead>Value</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Created</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {leads.map((lead) => (
                    <TableRow key={lead.id}>
                      <TableCell className="font-medium">{lead.name}</TableCell>
                      <TableCell>{lead.company || "-"}</TableCell>
                      <TableCell>{lead.email}</TableCell>
                      <TableCell>{lead.phone || "-"}</TableCell>
                      <TableCell>{getSourceName(lead.sourceId)}</TableCell>
                      <TableCell>{formatCurrency((lead as any).leadValue)}</TableCell>
                      <TableCell>
                        <Select
                          value={lead.statusId?.toString() || "1"}
                          onValueChange={(value) => handleStatusChange(lead.id, parseInt(value))}
                        >
                          <SelectTrigger className="w-32">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            {leadStatuses?.map((status: any) => (
                              <SelectItem key={status.id} value={status.id.toString()}>
                                {status.name}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </TableCell>
                      <TableCell>{formatDate(lead.createdAt)}</TableCell>
                      <TableCell className="text-right">
                        <div className="flex justify-end gap-2">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleConvert(lead.id)}
                            title="Convert to Customer"
                          >
                            <UserPlus className="h-4 w-4" />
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
        )}

        {/* Create Lead Dialog */}
        <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>Create New Lead</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="name">Name *</Label>
                  <Input
                    id="name"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    placeholder="Contact person name"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="company">Company</Label>
                  <Input
                    id="company"
                    value={formData.company}
                    onChange={(e) => setFormData({ ...formData, company: e.target.value })}
                    placeholder="Company name"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="email">Email *</Label>
                  <Input
                    id="email"
                    type="email"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    placeholder="email@example.com"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="phone">Phone</Label>
                  <Input
                    id="phone"
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    placeholder="+1 (555) 000-0000"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="position">Position</Label>
                  <Input
                    id="position"
                    value={formData.position}
                    onChange={(e) => setFormData({ ...formData, position: e.target.value })}
                    placeholder="Job title"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="website">Website</Label>
                  <Input
                    id="website"
                    value={formData.website}
                    onChange={(e) => setFormData({ ...formData, website: e.target.value })}
                    placeholder="https://example.com"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="leadValue">Lead Value</Label>
                  <Input
                    id="leadValue"
                    type="number"
                    step="0.01"
                    value={formData.leadValue}
                    onChange={(e) => setFormData({ ...formData, leadValue: e.target.value })}
                    placeholder="0.00"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="source">Source</Label>
                  <Select
                    value={formData.source}
                    onValueChange={(value) => setFormData({ ...formData, source: value })}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select source" />
                    </SelectTrigger>
                    <SelectContent>
                      {leadSources?.map((source: any) => (
                        <SelectItem key={source.id} value={source.id.toString()}>
                          {source.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="description">Description</Label>
                <Textarea
                  id="description"
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="Additional notes about this lead"
                  rows={3}
                />
              </div>

              <div className="flex justify-end gap-2">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setIsCreateOpen(false)}
                >
                  Cancel
                </Button>
                <Button type="submit">
                  Create Lead
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>
    </DashboardLayout>
  );
}

// Helper component for droppable columns
function DroppableColumn({ id, status, count, children }: { id: number; status: any; count: number; children: React.ReactNode }) {
  const { setNodeRef, isOver } = useDroppable({
    id: id,
  });

  return (
    <Card
      ref={setNodeRef}
      className={`flex flex-col transition-colors ${
        isOver ? 'ring-2 ring-primary ring-offset-2' : ''
      }`}
    >
      {children}
    </Card>
  );
}

// Helper component for draggable lead cards
function DraggableLeadCard({
  lead,
  onNavigate,
  formatCurrency,
}: {
  lead: any;
  onNavigate: () => void;
  formatCurrency: (amount: number | null) => string;
}) {
  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({
    id: lead.id,
  });

  const style = transform
    ? {
        transform: `translate3d(${transform.x}px, ${transform.y}px, 0)`,
        opacity: isDragging ? 0.5 : 1,
        cursor: isDragging ? 'grabbing' : 'grab',
      }
    : undefined;

  return (
    <Card
      ref={setNodeRef}
      style={style}
      {...attributes}
      {...listeners}
      className="p-3 hover:shadow-md transition-shadow"
      onClick={(e) => {
        // Prevent navigation during drag
        if (!isDragging) {
          onNavigate();
        }
      }}
    >
      <div className="space-y-2">
        <div className="font-medium text-sm truncate">{lead.name}</div>
        {lead.company && (
          <div className="flex items-center gap-1 text-xs text-muted-foreground">
            <Building2 className="h-3 w-3" />
            <span className="truncate">{lead.company}</span>
          </div>
        )}
        {lead.email && (
          <div className="flex items-center gap-1 text-xs text-muted-foreground">
            <Mail className="h-3 w-3" />
            <span className="truncate">{lead.email}</span>
          </div>
        )}
        {lead.phone && (
          <div className="flex items-center gap-1 text-xs text-muted-foreground">
            <Phone className="h-3 w-3" />
            <span className="truncate">{lead.phone}</span>
          </div>
        )}
        {lead.leadValue && (
          <div className="text-xs font-medium text-green-600">
            {formatCurrency(lead.leadValue)}
          </div>
        )}
      </div>
    </Card>
  );
}
