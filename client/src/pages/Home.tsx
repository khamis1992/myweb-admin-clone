import DashboardLayout from "@/components/DashboardLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { trpc } from "@/lib/trpc";
import { Users, Briefcase, CheckSquare, FileText, Headphones, Settings2, GripVertical, Plus, Trash2, Check, HelpCircle, FileCheck, FileSignature, UserPlus, UsersRound, DollarSign, HardDrive, Clock, TrendingUp, ListTodo, Receipt, Calendar, ArrowRight, Activity } from "lucide-react";
import { useLocation } from "wouter";
import { useState, useEffect } from "react";
import { SortableWidget } from "@/components/SortableWidget";
import { StatusOverviewCard } from "@/components/StatusOverviewCard";
import { CalendarWidget } from "@/components/CalendarWidget";
import { BarChart } from "@/components/BarChart";
import { FileText as InvoiceIcon, FileCheck as EstimateIcon, FileSignature as ProposalIcon, FilePlus, Send, CheckCircle2, XCircle, Clock as ClockIcon, AlertCircle } from "lucide-react";
import Joyride, { Step, CallBackProps, STATUS } from 'react-joyride';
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
  // Keep essential single metrics
  {
    id: "totalStaff",
    title: "Total Staff",
    icon: UsersRound,
    color: "text-teal-600",
    bgColor: "bg-teal-100",
    getValue: (stats) => stats?.totalStaff || 0,
  },
  {
    id: "totalRevenue",
    title: "Total Revenue",
    icon: DollarSign,
    color: "text-emerald-600",
    bgColor: "bg-emerald-100",
    getValue: (stats) => stats?.totalRevenue || 0,
  },
  {
    id: "monthlyRevenueChart",
    title: "Monthly Revenue Comparison",
    icon: TrendingUp,
    color: "text-blue-600",
    bgColor: "bg-blue-100",
    isSpecial: true,
  },

  // Status Overview Cards
  {
    id: "customerStatusOverview",
    title: "Customer Status Overview",
    icon: Users,
    color: "text-blue-600",
    bgColor: "bg-blue-100",
    isSpecial: true,
  },
  {
    id: "projectStatusOverview",
    title: "Project Status Overview",
    icon: Briefcase,
    color: "text-green-600",
    bgColor: "bg-green-100",
    isSpecial: true,
  },
  {
    id: "taskStatusOverview",
    title: "Task Status Overview",
    icon: CheckSquare,
    color: "text-purple-600",
    bgColor: "bg-purple-100",
    isSpecial: true,
  },
  {
    id: "leadStatusOverview",
    title: "Lead Status Overview",
    icon: UserPlus,
    color: "text-pink-600",
    bgColor: "bg-pink-100",
    isSpecial: true,
  },
  {
    id: "ticketStatusOverview",
    title: "Ticket Status Overview",
    icon: Headphones,
    color: "text-red-600",
    bgColor: "bg-red-100",
    isSpecial: true,
  },
  {
    id: "invoiceStatusOverview",
    title: "Invoice Status Overview",
    icon: FileText,
    color: "text-orange-600",
    bgColor: "bg-orange-100",
    isSpecial: true,
  },
  {
    id: "estimateStatusOverview",
    title: "Estimate Status Overview",
    icon: FileCheck,
    color: "text-cyan-600",
    bgColor: "bg-cyan-100",
    isSpecial: true,
  },
  {
    id: "proposalStatusOverview",
    title: "Proposal Status Overview",
    icon: FileSignature,
    color: "text-indigo-600",
    bgColor: "bg-indigo-100",
    isSpecial: true,
  },
];

const tourSteps: Step[] = [
  {
    target: 'body',
    content: (
      <div className="space-y-2">
        <h3 className="text-lg font-semibold">Welcome to Dashboard Presets!</h3>
        <p>Let me show you how to customize your dashboard with multiple saved layouts.</p>
      </div>
    ),
    placement: 'center',
    disableBeacon: true,
  },
  {
    target: '[data-tour="new-preset-btn"]',
    content: (
      <div className="space-y-2">
        <h3 className="text-base font-semibold">Create New Presets</h3>
        <p>Click here to save your current dashboard layout as a new preset. You can create multiple presets for different use cases like "Sales View" or "Operations Dashboard".</p>
      </div>
    ),
    disableBeacon: true,
  },
  {
    target: '[data-tour="preset-selector"]',
    content: (
      <div className="space-y-2">
        <h3 className="text-base font-semibold">Switch Between Presets</h3>
        <p>Use this dropdown to quickly switch between your saved presets. Each preset remembers which widgets are visible and their order.</p>
      </div>
    ),
    disableBeacon: true,
  },
  {
    target: '[data-tour="customize-btn"]',
    content: (
      <div className="space-y-2">
        <h3 className="text-base font-semibold">Customize Your Dashboard</h3>
        <p>Click here to customize the current preset. You can select which widgets to display, reorder them by dragging, and manage your saved presets.</p>
      </div>
    ),
    disableBeacon: true,
  },
  {
    target: 'body',
    content: (
      <div className="space-y-2">
        <h3 className="text-lg font-semibold">You're All Set!</h3>
        <p>Start creating your custom dashboard layouts. You can restart this tour anytime by clicking the help icon.</p>
      </div>
    ),
    placement: 'center',
    disableBeacon: true,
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
  const [, navigate] = useLocation();
  const { data: stats, isLoading: statsLoading } = trpc.dashboard.stats.useQuery();
  const { data: presets, isLoading: presetsLoading } = trpc.dashboard.getPresets.useQuery();
  const { data: defaultPreset } = trpc.dashboard.getDefaultPreset.useQuery();
  const { data: userPrefs } = trpc.preferences.get.useQuery();
  const { data: recentActivity, isLoading: activityLoading } = trpc.dashboard.recentActivity.useQuery();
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
  const [runTour, setRunTour] = useState(false);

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

  const setTourCompleted = trpc.preferences.setTourCompleted.useMutation({
    onSuccess: () => {
      utils.preferences.get.invalidate();
    },
  });

  // Auto-start tour for new users
  useEffect(() => {
    if (userPrefs && !userPrefs.tourCompleted) {
      // Small delay to ensure page is fully loaded
      const timer = setTimeout(() => {
        setRunTour(true);
      }, 1000);
      return () => clearTimeout(timer);
    }
  }, [userPrefs]);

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

  const handleJoyrideCallback = (data: CallBackProps) => {
    const { status } = data;
    const finishedStatuses: string[] = [STATUS.FINISHED, STATUS.SKIPPED];

    if (finishedStatuses.includes(status)) {
      setRunTour(false);
      setTourCompleted.mutate({ completed: true });
    }
  };

  const handleStartTour = () => {
    setRunTour(true);
  };

  const orderedWidgets = widgetOrder
    .map(id => AVAILABLE_WIDGETS.find(w => w.id === id))
    .filter((w): w is WidgetConfig => w !== undefined && visibleWidgets.includes(w.id));

  const currentPreset = presets?.find(p => p.id === currentPresetId);

  return (
    <DashboardLayout>
      <Joyride
        steps={tourSteps}
        run={runTour}
        continuous
        showProgress
        showSkipButton
        callback={handleJoyrideCallback}
        styles={{
          options: {
            primaryColor: '#2563eb',
            zIndex: 10000,
          },
          tooltip: {
            borderRadius: '8px',
          },
          buttonNext: {
            borderRadius: '6px',
            padding: '8px 16px',
          },
          buttonBack: {
            borderRadius: '6px',
            padding: '8px 16px',
            marginRight: '8px',
          },
          buttonSkip: {
            color: '#6b7280',
          },
        }}
      />
      
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Dashboard</h1>
            <p className="text-muted-foreground mt-2">
              Welcome back! Here's an overview of your business.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Button
              variant="ghost"
              size="icon"
              onClick={handleStartTour}
              title="Start guided tour"
            >
              <HelpCircle className="h-5 w-5" />
            </Button>
            {presets && presets.length > 0 && (
              <div data-tour="preset-selector">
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
              </div>
            )}
            <Button variant="outline" onClick={() => setIsCustomizeOpen(true)} data-tour="customize-btn">
              <Settings2 className="mr-2 h-4 w-4" />
              Customize
            </Button>
            <Button onClick={() => setIsCreatePresetOpen(true)} data-tour="new-preset-btn">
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
          <DndContext
            sensors={sensors}
            collisionDetection={closestCenter}
            onDragEnd={handleDragEnd}
          >
            <SortableContext
              items={orderedWidgets.map(w => w.id)}
              strategy={verticalListSortingStrategy}
            >
              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {orderedWidgets.map((widget) => {
                  // Handle special status overview cards
                  // Monthly Revenue Chart
                  if (widget.id === 'monthlyRevenueChart') {
                    const monthNames = ['Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov'];
                    const revenueData = stats?.revenueByMonth && stats.revenueByMonth.length > 0
                      ? stats.revenueByMonth.map((value: number, index: number) => ({
                          label: monthNames[index] || `M${index + 1}`,
                          value,
                          color: '#3b82f6',
                        }))
                      : monthNames.map((month) => ({ label: month, value: Math.floor(Math.random() * 3000) + 1000, color: '#3b82f6' }));

                    return (
                      <Card key={widget.id} className="bg-white border border-gray-200 shadow-sm col-span-full">
                        <CardHeader>
                          <CardTitle className="flex items-center gap-2">
                            <TrendingUp className="h-5 w-5 text-blue-600" />
                            Monthly Revenue Comparison
                          </CardTitle>
                        </CardHeader>
                        <CardContent>
                          <BarChart
                            data={revenueData}
                            height={250}
                            barColor="#3b82f6"
                            showValues={true}
                            valuePrefix="$"
                          />
                        </CardContent>
                      </Card>
                    );
                  }

                  if (widget.id === 'invoiceStatusOverview') {
                    return (
                      <StatusOverviewCard
                        key={widget.id}
                        title="Invoice Status Overview"
                        total={stats?.totalInvoices || 0}
                        statuses={[
                          { label: 'Draft', count: stats?.invoiceStatusMap?.Draft || 0, percentage: ((stats?.invoiceStatusMap?.Draft || 0) / (stats?.totalInvoices || 1)) * 100, icon: FilePlus, color: 'text-gray-600', bgColor: 'bg-gray-200' },
                          { label: 'Sent', count: stats?.invoiceStatusMap?.Sent || 0, percentage: ((stats?.invoiceStatusMap?.Sent || 0) / (stats?.totalInvoices || 1)) * 100, icon: Send, color: 'text-blue-600', bgColor: 'bg-blue-200' },
                          { label: 'Paid', count: stats?.invoiceStatusMap?.Paid || 0, percentage: ((stats?.invoiceStatusMap?.Paid || 0) / (stats?.totalInvoices || 1)) * 100, icon: CheckCircle2, color: 'text-green-600', bgColor: 'bg-green-200' },
                          { label: 'Overdue', count: stats?.invoiceStatusMap?.Overdue || 0, percentage: ((stats?.invoiceStatusMap?.Overdue || 0) / (stats?.totalInvoices || 1)) * 100, icon: AlertCircle, color: 'text-red-600', bgColor: 'bg-red-200' },
                          { label: 'Cancelled', count: stats?.invoiceStatusMap?.Cancelled || 0, percentage: ((stats?.invoiceStatusMap?.Cancelled || 0) / (stats?.totalInvoices || 1)) * 100, icon: XCircle, color: 'text-gray-600', bgColor: 'bg-gray-200' },
                        ]}
                      />
                    );
                  }
                  if (widget.id === 'estimateStatusOverview') {
                    return (
                      <StatusOverviewCard
                        key={widget.id}
                        title="Estimate Status Overview"
                        total={stats?.totalEstimates || 0}
                        statuses={[
                          { label: 'Draft', count: stats?.estimateStatusMap?.Draft || 0, percentage: ((stats?.estimateStatusMap?.Draft || 0) / (stats?.totalEstimates || 1)) * 100, icon: FilePlus, color: 'text-gray-600', bgColor: 'bg-gray-200' },
                          { label: 'Sent', count: stats?.estimateStatusMap?.Sent || 0, percentage: ((stats?.estimateStatusMap?.Sent || 0) / (stats?.totalEstimates || 1)) * 100, icon: Send, color: 'text-blue-600', bgColor: 'bg-blue-200' },
                          { label: 'Accepted', count: stats?.estimateStatusMap?.Accepted || 0, percentage: ((stats?.estimateStatusMap?.Accepted || 0) / (stats?.totalEstimates || 1)) * 100, icon: CheckCircle2, color: 'text-green-600', bgColor: 'bg-green-200' },
                          { label: 'Declined', count: stats?.estimateStatusMap?.Declined || 0, percentage: ((stats?.estimateStatusMap?.Declined || 0) / (stats?.totalEstimates || 1)) * 100, icon: XCircle, color: 'text-red-600', bgColor: 'bg-red-200' },
                          { label: 'Expired', count: stats?.estimateStatusMap?.Expired || 0, percentage: ((stats?.estimateStatusMap?.Expired || 0) / (stats?.totalEstimates || 1)) * 100, icon: ClockIcon, color: 'text-orange-600', bgColor: 'bg-orange-200' },
                        ]}
                      />
                    );
                  }
                  if (widget.id === 'proposalStatusOverview') {
                    return (
                      <StatusOverviewCard
                        key={widget.id}
                        title="Proposal Status Overview"
                        total={stats?.totalProposals || 0}
                        statuses={[
                          { label: 'Draft', count: stats?.proposalStatusMap?.Draft || 0, percentage: ((stats?.proposalStatusMap?.Draft || 0) / (stats?.totalProposals || 1)) * 100, icon: FilePlus, color: 'text-gray-600', bgColor: 'bg-gray-200' },
                          { label: 'Sent', count: stats?.proposalStatusMap?.Sent || 0, percentage: ((stats?.proposalStatusMap?.Sent || 0) / (stats?.totalProposals || 1)) * 100, icon: Send, color: 'text-blue-600', bgColor: 'bg-blue-200' },
                          { label: 'Open', count: stats?.proposalStatusMap?.Open || 0, percentage: ((stats?.proposalStatusMap?.Open || 0) / (stats?.totalProposals || 1)) * 100, icon: ClockIcon, color: 'text-blue-600', bgColor: 'bg-blue-200' },
                          { label: 'Accepted', count: stats?.proposalStatusMap?.Accepted || 0, percentage: ((stats?.proposalStatusMap?.Accepted || 0) / (stats?.totalProposals || 1)) * 100, icon: CheckCircle2, color: 'text-green-600', bgColor: 'bg-green-200' },
                          { label: 'Declined', count: stats?.proposalStatusMap?.Declined || 0, percentage: ((stats?.proposalStatusMap?.Declined || 0) / (stats?.totalProposals || 1)) * 100, icon: XCircle, color: 'text-red-600', bgColor: 'bg-red-200' },
                        ]}
                      />
                    );
                  }
                  if (widget.id === 'customerStatusOverview') {
                    return (
                      <StatusOverviewCard
                        key={widget.id}
                        title="Customer Status Overview"
                        total={stats?.totalCustomers || 0}
                        statuses={[
                          { label: 'Active', count: stats?.customerStatusMap?.Active || 0, percentage: ((stats?.customerStatusMap?.Active || 0) / (stats?.totalCustomers || 1)) * 100, icon: CheckCircle2, color: 'text-green-600', bgColor: 'bg-green-200' },
                          { label: 'Inactive', count: stats?.customerStatusMap?.Inactive || 0, percentage: ((stats?.customerStatusMap?.Inactive || 0) / (stats?.totalCustomers || 1)) * 100, icon: XCircle, color: 'text-gray-600', bgColor: 'bg-gray-200' },
                        ]}
                      />
                    );
                  }
                  if (widget.id === 'projectStatusOverview') {
                    return (
                      <StatusOverviewCard
                        key={widget.id}
                        title="Project Status Overview"
                        total={stats?.totalProjects || 0}
                        statuses={[
                          { label: 'Not Started', count: stats?.projectStatusMap?.['Not Started'] || 0, percentage: ((stats?.projectStatusMap?.['Not Started'] || 0) / (stats?.totalProjects || 1)) * 100, icon: ClockIcon, color: 'text-gray-600', bgColor: 'bg-gray-200' },
                          { label: 'In Progress', count: stats?.projectStatusMap?.['In Progress'] || 0, percentage: ((stats?.projectStatusMap?.['In Progress'] || 0) / (stats?.totalProjects || 1)) * 100, icon: Activity, color: 'text-blue-600', bgColor: 'bg-blue-200' },
                          { label: 'On Hold', count: stats?.projectStatusMap?.['On Hold'] || 0, percentage: ((stats?.projectStatusMap?.['On Hold'] || 0) / (stats?.totalProjects || 1)) * 100, icon: AlertCircle, color: 'text-orange-600', bgColor: 'bg-orange-200' },
                          { label: 'Finished', count: stats?.projectStatusMap?.Finished || 0, percentage: ((stats?.projectStatusMap?.Finished || 0) / (stats?.totalProjects || 1)) * 100, icon: CheckCircle2, color: 'text-green-600', bgColor: 'bg-green-200' },
                          { label: 'Cancelled', count: stats?.projectStatusMap?.Cancelled || 0, percentage: ((stats?.projectStatusMap?.Cancelled || 0) / (stats?.totalProjects || 1)) * 100, icon: XCircle, color: 'text-red-600', bgColor: 'bg-red-200' },
                        ]}
                      />
                    );
                  }
                  if (widget.id === 'taskStatusOverview') {
                    return (
                      <StatusOverviewCard
                        key={widget.id}
                        title="Task Status Overview"
                        total={stats?.totalTasks || 0}
                        statuses={[
                          { label: 'Not Started', count: stats?.taskStatusMap?.['Not Started'] || 0, percentage: ((stats?.taskStatusMap?.['Not Started'] || 0) / (stats?.totalTasks || 1)) * 100, icon: ClockIcon, color: 'text-gray-600', bgColor: 'bg-gray-200' },
                          { label: 'In Progress', count: stats?.taskStatusMap?.['In Progress'] || 0, percentage: ((stats?.taskStatusMap?.['In Progress'] || 0) / (stats?.totalTasks || 1)) * 100, icon: Activity, color: 'text-blue-600', bgColor: 'bg-blue-200' },
                          { label: 'Testing', count: stats?.taskStatusMap?.Testing || 0, percentage: ((stats?.taskStatusMap?.Testing || 0) / (stats?.totalTasks || 1)) * 100, icon: HelpCircle, color: 'text-purple-600', bgColor: 'bg-purple-200' },
                          { label: 'Awaiting Feedback', count: stats?.taskStatusMap?.['Awaiting Feedback'] || 0, percentage: ((stats?.taskStatusMap?.['Awaiting Feedback'] || 0) / (stats?.totalTasks || 1)) * 100, icon: AlertCircle, color: 'text-orange-600', bgColor: 'bg-orange-200' },
                          { label: 'Complete', count: stats?.taskStatusMap?.Complete || 0, percentage: ((stats?.taskStatusMap?.Complete || 0) / (stats?.totalTasks || 1)) * 100, icon: CheckCircle2, color: 'text-green-600', bgColor: 'bg-green-200' },
                        ]}
                      />
                    );
                  }
                  if (widget.id === 'leadStatusOverview') {
                    return (
                      <StatusOverviewCard
                        key={widget.id}
                        title="Lead Status Overview"
                        total={stats?.totalLeads || 0}
                        statuses={[
                          { label: 'New', count: stats?.leadStatusMap?.New || 0, percentage: ((stats?.leadStatusMap?.New || 0) / (stats?.totalLeads || 1)) * 100, icon: UserPlus, color: 'text-blue-600', bgColor: 'bg-blue-200' },
                          { label: 'Qualified', count: stats?.leadStatusMap?.Qualified || 0, percentage: ((stats?.leadStatusMap?.Qualified || 0) / (stats?.totalLeads || 1)) * 100, icon: CheckCircle2, color: 'text-green-600', bgColor: 'bg-green-200' },
                          { label: 'Converted', count: stats?.leadStatusMap?.Converted || 0, percentage: ((stats?.leadStatusMap?.Converted || 0) / (stats?.totalLeads || 1)) * 100, icon: TrendingUp, color: 'text-emerald-600', bgColor: 'bg-emerald-200' },
                          { label: 'Lost', count: stats?.leadStatusMap?.Lost || 0, percentage: ((stats?.leadStatusMap?.Lost || 0) / (stats?.totalLeads || 1)) * 100, icon: XCircle, color: 'text-red-600', bgColor: 'bg-red-200' },
                        ]}
                      />
                    );
                  }
                  if (widget.id === 'ticketStatusOverview') {
                    return (
                      <StatusOverviewCard
                        key={widget.id}
                        title="Ticket Status Overview"
                        total={stats?.totalTickets || stats?.openTickets || 0}
                        statuses={[
                          { label: 'Open', count: stats?.ticketStatusMap?.Open || 0, percentage: ((stats?.ticketStatusMap?.Open || 0) / ((stats?.totalTickets || stats?.openTickets) || 1)) * 100, icon: AlertCircle, color: 'text-red-600', bgColor: 'bg-red-200' },
                          { label: 'In Progress', count: stats?.ticketStatusMap?.['In Progress'] || 0, percentage: ((stats?.ticketStatusMap?.['In Progress'] || 0) / ((stats?.totalTickets || stats?.openTickets) || 1)) * 100, icon: Activity, color: 'text-blue-600', bgColor: 'bg-blue-200' },
                          { label: 'Answered', count: stats?.ticketStatusMap?.Answered || 0, percentage: ((stats?.ticketStatusMap?.Answered || 0) / ((stats?.totalTickets || stats?.openTickets) || 1)) * 100, icon: CheckCircle2, color: 'text-green-600', bgColor: 'bg-green-200' },
                          { label: 'On Hold', count: stats?.ticketStatusMap?.['On Hold'] || 0, percentage: ((stats?.ticketStatusMap?.['On Hold'] || 0) / ((stats?.totalTickets || stats?.openTickets) || 1)) * 100, icon: ClockIcon, color: 'text-orange-600', bgColor: 'bg-orange-200' },
                          { label: 'Closed', count: stats?.ticketStatusMap?.Closed || 0, percentage: ((stats?.ticketStatusMap?.Closed || 0) / ((stats?.totalTickets || stats?.openTickets) || 1)) * 100, icon: XCircle, color: 'text-gray-600', bgColor: 'bg-gray-200' },
                        ]}
                      />
                    );
                  }
                  // Regular widgets
                  return (
                    <SortableWidget
                      key={widget.id}
                      id={widget.id}
                      title={widget.title}
                      icon={widget.icon}
                      color={widget.color}
                      bgColor={widget.bgColor}
                      value={widget.getValue(stats)}
                      sparklineData={widget.id === 'totalRevenue' ? (stats?.revenueByMonth && stats.revenueByMonth.length > 0 ? stats.revenueByMonth : [1200, 1900, 1500, 2400, 2100, 2800]) : undefined}
                      sparklineColor={widget.id === 'totalRevenue' ? '#10b981' : undefined}
                    />
                  );
                })}
              </div>
            </SortableContext>
          </DndContext>
        )}

        <div className="grid gap-4 md:grid-cols-2">
          <Card className="bg-white border border-gray-200 shadow-sm">
            <CardHeader>
              <CardTitle>Recent Activity</CardTitle>
            </CardHeader>
            <CardContent>
              {activityLoading ? (
                <p className="text-sm text-muted-foreground">Loading...</p>
              ) : recentActivity && recentActivity.length > 0 ? (
                <div className="space-y-3">
                  {recentActivity.map((activity: any) => {
                    const getActivityIcon = (module: string) => {
                      switch (module.toLowerCase()) {
                        case 'invoice':
                        case 'invoices':
                          return { icon: Receipt, color: 'text-orange-600', bg: 'bg-orange-100' };
                        case 'customer':
                        case 'customers':
                          return { icon: Users, color: 'text-blue-600', bg: 'bg-blue-100' };
                        case 'project':
                        case 'projects':
                          return { icon: Briefcase, color: 'text-green-600', bg: 'bg-green-100' };
                        case 'lead':
                        case 'leads':
                          return { icon: UserPlus, color: 'text-pink-600', bg: 'bg-pink-100' };
                        case 'task':
                        case 'tasks':
                          return { icon: CheckSquare, color: 'text-purple-600', bg: 'bg-purple-100' };
                        case 'estimate':
                        case 'estimates':
                          return { icon: FileCheck, color: 'text-cyan-600', bg: 'bg-cyan-100' };
                        default:
                          return { icon: Activity, color: 'text-gray-600', bg: 'bg-gray-100' };
                      }
                    };
                    const { icon: Icon, color, bg } = getActivityIcon(activity.module);
                    return (
                      <div key={activity.id} className="flex items-start gap-3 text-sm">
                        <div className={`p-2 rounded-lg ${bg}`}>
                          <Icon className={`h-4 w-4 ${color}`} />
                        </div>
                        <div className="flex-1">
                          <p className="font-medium">{activity.action}</p>
                          <p className="text-muted-foreground text-xs">
                            {activity.module} • {new Date(activity.createdAt).toLocaleString()}
                          </p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <p className="text-sm text-muted-foreground">
                  No recent activity to display.
                </p>
              )}
            </CardContent>
          </Card>

          <Card className="bg-white border border-gray-200 shadow-sm">
            <CardHeader>
              <CardTitle>Quick Actions</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              <button
                onClick={() => navigate('/invoices')}
                className="w-full flex items-center justify-between px-4 py-3 rounded-md hover:bg-accent transition-colors group"
              >
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-lg bg-orange-100 group-hover:bg-orange-200 transition-colors">
                    <Receipt className="h-4 w-4 text-orange-600" />
                  </div>
                  <span className="font-medium">Create New Invoice</span>
                </div>
                <ArrowRight className="h-4 w-4 text-muted-foreground group-hover:translate-x-1 transition-transform" />
              </button>
              <button
                onClick={() => navigate('/customers')}
                className="w-full flex items-center justify-between px-4 py-3 rounded-md hover:bg-accent transition-colors group"
              >
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-lg bg-blue-100 group-hover:bg-blue-200 transition-colors">
                    <Users className="h-4 w-4 text-blue-600" />
                  </div>
                  <span className="font-medium">Add New Customer</span>
                </div>
                <ArrowRight className="h-4 w-4 text-muted-foreground group-hover:translate-x-1 transition-transform" />
              </button>
              <button
                onClick={() => navigate('/projects')}
                className="w-full flex items-center justify-between px-4 py-3 rounded-md hover:bg-accent transition-colors group"
              >
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-lg bg-green-100 group-hover:bg-green-200 transition-colors">
                    <Briefcase className="h-4 w-4 text-green-600" />
                  </div>
                  <span className="font-medium">Create New Project</span>
                </div>
                <ArrowRight className="h-4 w-4 text-muted-foreground group-hover:translate-x-1 transition-transform" />
              </button>
              <button
                onClick={() => navigate('/leads')}
                className="w-full flex items-center justify-between px-4 py-3 rounded-md hover:bg-accent transition-colors group"
              >
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-lg bg-pink-100 group-hover:bg-pink-200 transition-colors">
                    <UserPlus className="h-4 w-4 text-pink-600" />
                  </div>
                  <span className="font-medium">Add New Lead</span>
                </div>
                <ArrowRight className="h-4 w-4 text-muted-foreground group-hover:translate-x-1 transition-transform" />
              </button>
            </CardContent>
          </Card>
        </div>

        {/* Calendar Widget */}
        <CalendarWidget />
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
                            title="Set as default"
                          >
                            <Check className="h-4 w-4" />
                          </Button>
                        )}
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleDeletePreset(preset.id)}
                          title="Delete preset"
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
