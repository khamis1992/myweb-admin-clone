import DashboardLayout from "@/components/DashboardLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { trpc } from "@/lib/trpc";
import { Users, Briefcase, CheckSquare, FileText, Headphones, Settings2, GripVertical, Plus, Trash2, Edit2, Check } from "lucide-react";
import { useState, useEffect } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragEndEvent,
} from '@dnd-kit/core';
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';

interface WidgetConfig {
  id: string;
  title: string;
  icon: any;
  color: string;
  bgColor: string;
  getValue: (stats: any) => number;
}

const AVAILABLE_WIDGETS: WidgetConfig[] = [
  {
    id: "totalCustomers",
    title: "Total Customers",
    icon: Users,
    color: "text-blue-600",
    bgColor: "bg-blue-100",
    getValue: (stats) => stats?.totalCustomers || 0,
  },
  {
    id: "totalProjects",
    title: "Total Projects",
    icon: Briefcase,
    color: "text-green-600",
    bgColor: "bg-green-100",
    getValue: (stats) => stats?.totalProjects || 0,
  },
  {
    id: "totalTasks",
    title: "Total Tasks",
    icon: CheckSquare,
    color: "text-purple-600",
    bgColor: "bg-purple-100",
    getValue: (stats) => stats?.totalTasks || 0,
  },
  {
    id: "totalInvoices",
    title: "Total Invoices",
    icon: FileText,
    color: "text-orange-600",
    bgColor: "bg-orange-100",
    getValue: (stats) => stats?.totalInvoices || 0,
  },
  {
    id: "openTickets",
    title: "Open Tickets",
    icon: Headphones,
    color: "text-red-600",
    bgColor: "bg-red-100",
    getValue: (stats) => stats?.openTickets || 0,
  },
];

function SortableWidgetItem({ id, children }: { id: string; children: React.ReactNode }) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
  } = useSortable({ id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  return (
    <div ref={setNodeRef} style={style} className="flex items-center gap-2">
      <div {...attributes} {...listeners} className="cursor-grab active:cursor-grabbing">
        <GripVertical className="h-4 w-4 text-muted-foreground" />
      </div>
      {children}
    </div>
  );
}

export default function Home() {
  const { data: stats, isLoading: statsLoading } = trpc.dashboard.stats.useQuery();
  const { data: presets, isLoading: presetsLoading } = trpc.dashboard.getPresets.useQuery();
  const { data: defaultPreset } = trpc.dashboard.getDefaultPreset.useQuery();
  const utils = trpc.useUtils();

  const [isCustomizeOpen, setIsCustomizeOpen] = useState(false);
  const [isCreatePresetOpen, setIsCreatePresetOpen] = useState(false);
  const [currentPresetId, setCurrentPresetId] = useState<number | null>(null);
  const [presetName, setPresetName] = useState("");
  const [visibleWidgets, setVisibleWidgets] = useState<string[]>(
    AVAILABLE_WIDGETS.map(w => w.id)
  );
  const [widgetOrder, setWidgetOrder] = useState<string[]>(
    AVAILABLE_WIDGETS.map(w => w.id)
  );

  const createPreset = trpc.dashboard.createPreset.useMutation({
    onSuccess: () => {
      toast.success("Preset created successfully");
      utils.dashboard.getPresets.invalidate();
      utils.dashboard.getDefaultPreset.invalidate();
      setIsCreatePresetOpen(false);
      setPresetName("");
    },
    onError: (error: any) => {
      toast.error("Failed to create preset: " + error.message);
    },
  });

  const updatePreset = trpc.dashboard.updatePreset.useMutation({
    onSuccess: () => {
      toast.success("Preset updated successfully");
      utils.dashboard.getPresets.invalidate();
      utils.dashboard.getDefaultPreset.invalidate();
      setIsCustomizeOpen(false);
    },
    onError: (error: any) => {
      toast.error("Failed to update preset: " + error.message);
    },
  });

  const deletePreset = trpc.dashboard.deletePreset.useMutation({
    onSuccess: () => {
      toast.success("Preset deleted successfully");
      utils.dashboard.getPresets.invalidate();
      utils.dashboard.getDefaultPreset.invalidate();
    },
    onError: (error: any) => {
      toast.error("Failed to delete preset: " + error.message);
    },
  });

  // Load default preset or first preset on mount
  useEffect(() => {
    if (defaultPreset) {
      setCurrentPresetId(defaultPreset.id);
      setVisibleWidgets(defaultPreset.visibleWidgets);
      setWidgetOrder(defaultPreset.widgetOrder);
    } else if (presets && presets.length > 0) {
      const first = presets[0];
      setCurrentPresetId(first.id);
      setVisibleWidgets(first.visibleWidgets);
      setWidgetOrder(first.widgetOrder);
    }
  }, [defaultPreset, presets]);

  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;

    if (over && active.id !== over.id) {
      setWidgetOrder((items) => {
        const oldIndex = items.indexOf(active.id as string);
        const newIndex = items.indexOf(over.id as string);
        return arrayMove(items, oldIndex, newIndex);
      });
    }
  };

  const handleToggleWidget = (widgetId: string) => {
    setVisibleWidgets((prev) =>
      prev.includes(widgetId)
        ? prev.filter((id) => id !== widgetId)
        : [...prev, widgetId]
    );
  };

  const handleSaveChanges = () => {
    if (currentPresetId) {
      updatePreset.mutate({
        id: currentPresetId,
        visibleWidgets,
        widgetOrder,
      });
    }
  };

  const handleCreatePreset = () => {
    if (!presetName.trim()) {
      toast.error("Please enter a preset name");
      return;
    }
    createPreset.mutate({
      name: presetName,
      visibleWidgets,
      widgetOrder,
      isDefault: !presets || presets.length === 0,
    });
  };

  const handleSwitchPreset = (presetId: string) => {
    const preset = presets?.find(p => p.id === parseInt(presetId));
    if (preset) {
      setCurrentPresetId(preset.id);
      setVisibleWidgets(preset.visibleWidgets);
      setWidgetOrder(preset.widgetOrder);
    }
  };

  const handleDeletePreset = (id: number) => {
    if (confirm("Are you sure you want to delete this preset?")) {
      deletePreset.mutate({ id });
      if (currentPresetId === id) {
        setCurrentPresetId(null);
        const defaultIds = AVAILABLE_WIDGETS.map(w => w.id);
        setVisibleWidgets(defaultIds);
        setWidgetOrder(defaultIds);
      }
    }
  };

  const handleSetDefault = (id: number) => {
    updatePreset.mutate({ id, isDefault: true });
  };

  const orderedWidgets = widgetOrder
    .map(id => AVAILABLE_WIDGETS.find(w => w.id === id))
    .filter((w): w is WidgetConfig => w !== undefined && visibleWidgets.includes(w.id));

  const currentPreset = presets?.find(p => p.id === currentPresetId);

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Dashboard</h1>
            <p className="text-muted-foreground mt-2">
              Welcome back! Here's an overview of your business.
            </p>
          </div>
          <div className="flex items-center gap-2">
            {presets && presets.length > 0 && (
              <Select value={currentPresetId?.toString() || ""} onValueChange={handleSwitchPreset}>
                <SelectTrigger className="w-48">
                  <SelectValue placeholder="Select preset" />
                </SelectTrigger>
                <SelectContent>
                  {presets.map((preset) => (
                    <SelectItem key={preset.id} value={preset.id.toString()}>
                      {preset.name} {preset.isDefault && "(Default)"}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
            <Button variant="outline" onClick={() => setIsCustomizeOpen(true)}>
              <Settings2 className="mr-2 h-4 w-4" />
              Customize
            </Button>
            <Button onClick={() => setIsCreatePresetOpen(true)}>
              <Plus className="mr-2 h-4 w-4" />
              New Preset
            </Button>
          </div>
        </div>

        {statsLoading || presetsLoading ? (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {[...Array(5)].map((_, i) => (
              <Card key={i}>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <div className="h-4 w-24 bg-muted animate-pulse rounded" />
                  <div className="h-8 w-8 bg-muted animate-pulse rounded" />
                </CardHeader>
                <CardContent>
                  <div className="h-8 w-16 bg-muted animate-pulse rounded" />
                </CardContent>
              </Card>
            ))}
          </div>
        ) : (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {orderedWidgets.map((widget) => (
              <Card key={widget.id}>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">{widget.title}</CardTitle>
                  <div className={`p-2 rounded-lg ${widget.bgColor}`}>
                    <widget.icon className={`h-4 w-4 ${widget.color}`} />
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{widget.getValue(stats)}</div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}

        <div className="grid gap-4 md:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle>Recent Activity</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground">
                No recent activity to display.
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Quick Actions</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              <button className="w-full text-left px-4 py-2 rounded-md hover:bg-accent transition-colors">
                Create New Invoice
              </button>
              <button className="w-full text-left px-4 py-2 rounded-md hover:bg-accent transition-colors">
                Add New Customer
              </button>
              <button className="w-full text-left px-4 py-2 rounded-md hover:bg-accent transition-colors">
                Create New Project
              </button>
              <button className="w-full text-left px-4 py-2 rounded-md hover:bg-accent transition-colors">
                Add New Task
              </button>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Customize Dialog */}
      <Dialog open={isCustomizeOpen} onOpenChange={setIsCustomizeOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Customize Dashboard - {currentPreset?.name || "Default"}</DialogTitle>
            <DialogDescription>
              Select which widgets to display and drag to reorder them.
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-6 py-4">
            <div>
              <h3 className="text-sm font-medium mb-3">Visible Widgets</h3>
              <div className="space-y-2">
                {AVAILABLE_WIDGETS.map((widget) => (
                  <div key={widget.id} className="flex items-center space-x-2">
                    <Checkbox
                      id={widget.id}
                      checked={visibleWidgets.includes(widget.id)}
                      onCheckedChange={() => handleToggleWidget(widget.id)}
                    />
                    <Label htmlFor={widget.id} className="flex items-center gap-2 cursor-pointer">
                      <widget.icon className={`h-4 w-4 ${widget.color}`} />
                      {widget.title}
                    </Label>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <h3 className="text-sm font-medium mb-3">Widget Order (Drag to reorder)</h3>
              <DndContext
                sensors={sensors}
                collisionDetection={closestCenter}
                onDragEnd={handleDragEnd}
              >
                <SortableContext
                  items={widgetOrder}
                  strategy={verticalListSortingStrategy}
                >
                  <div className="space-y-2">
                    {widgetOrder.map((id) => {
                      const widget = AVAILABLE_WIDGETS.find(w => w.id === id);
                      if (!widget) return null;
                      return (
                        <SortableWidgetItem key={id} id={id}>
                          <div className={`flex items-center gap-2 flex-1 p-2 rounded-md border ${
                            visibleWidgets.includes(id) ? 'bg-background' : 'bg-muted opacity-50'
                          }`}>
                            <widget.icon className={`h-4 w-4 ${widget.color}`} />
                            <span className="text-sm">{widget.title}</span>
                          </div>
                        </SortableWidgetItem>
                      );
                    })}
                  </div>
                </SortableContext>
              </DndContext>
            </div>

            {presets && presets.length > 0 && (
              <div>
                <h3 className="text-sm font-medium mb-3">Manage Presets</h3>
                <div className="space-y-2">
                  {presets.map((preset) => (
                    <div key={preset.id} className="flex items-center justify-between p-2 rounded-md border">
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-medium">{preset.name}</span>
                        {preset.isDefault && (
                          <span className="text-xs bg-primary text-primary-foreground px-2 py-0.5 rounded">
                            Default
                          </span>
                        )}
                      </div>
                      <div className="flex items-center gap-1">
                        {!preset.isDefault && (
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleSetDefault(preset.id)}
                          >
                            <Check className="h-4 w-4" />
                          </Button>
                        )}
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleDeletePreset(preset.id)}
                        >
                          <Trash2 className="h-4 w-4 text-destructive" />
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setIsCustomizeOpen(false)}
            >
              Cancel
            </Button>
            <Button onClick={handleSaveChanges} disabled={updatePreset.isPending || !currentPresetId}>
              {updatePreset.isPending ? "Saving..." : "Save Changes"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Create Preset Dialog */}
      <Dialog open={isCreatePresetOpen} onOpenChange={setIsCreatePresetOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Create New Preset</DialogTitle>
            <DialogDescription>
              Save your current dashboard layout as a new preset.
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="presetName">Preset Name</Label>
              <Input
                id="presetName"
                placeholder="e.g., Sales View, Operations Dashboard"
                value={presetName}
                onChange={(e) => setPresetName(e.target.value)}
              />
            </div>
          </div>

          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => {
                setIsCreatePresetOpen(false);
                setPresetName("");
              }}
            >
              Cancel
            </Button>
            <Button onClick={handleCreatePreset} disabled={createPreset.isPending}>
              {createPreset.isPending ? "Creating..." : "Create Preset"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </DashboardLayout>
  );
}
