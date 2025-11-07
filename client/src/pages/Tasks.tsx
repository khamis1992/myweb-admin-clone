import DashboardLayout from "@/components/DashboardLayout";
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
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { trpc } from "@/lib/trpc";
import { Plus, Edit, Trash2 } from "lucide-react";
import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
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
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";

const statusColors: Record<string, string> = {
  "Not Started": "bg-gray-500",
  "In Progress": "bg-blue-500",
  "Testing": "bg-yellow-500",
  "Awaiting Feedback": "bg-orange-500",
  "Complete": "bg-green-500",
};

const priorityColors: Record<string, string> = {
  "Low": "bg-gray-400",
  "Medium": "bg-blue-400",
  "High": "bg-orange-400",
  "Urgent": "bg-red-500",
};

const relatedToOptions = [
  "Project",
  "Invoice",
  "Customer",
  "Estimate",
  "Contract",
  "Ticket",
  "Expense",
  "Lead",
  "Proposal",
];

const repeatOptions = [
  "None",
  "1 Week",
  "2 Weeks",
  "1 Month",
  "2 Months",
  "3 Months",
  "6 Months",
  "1 Year",
];

export default function Tasks() {
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    description: "",
    relatedTo: "",
    relatedId: "",
    hourlyRate: "",
    startDate: new Date().toISOString().split("T")[0],
    dueDate: "",
    priority: "Medium",
    repeatEvery: "None",
    assignedTo: [] as number[],
    followers: [] as number[],
    tags: "",
    billable: false,
    isPublic: false,
    status: "Not Started",
  });

  const { data: tasks, isLoading } = trpc.tasks.list.useQuery();
  const { data: staff } = trpc.staff.list.useQuery();
  const { data: projects } = trpc.projects.list.useQuery();
  const utils = trpc.useUtils();

  const createTask = trpc.tasks.create.useMutation({
    onSuccess: () => {
      toast.success("Task created successfully");
      setIsCreateDialogOpen(false);
      setFormData({
        name: "",
        description: "",
        relatedTo: "",
        relatedId: "",
        hourlyRate: "",
        startDate: new Date().toISOString().split("T")[0],
        dueDate: "",
        priority: "Medium",
        repeatEvery: "None",
        assignedTo: [],
        followers: [],
        tags: "",
        billable: false,
        isPublic: false,
        status: "Not Started",
      });
      utils.tasks.list.invalidate();
    },
    onError: (error) => {
      toast.error("Failed to create task: " + error.message);
    },
  });

  const deleteTask = trpc.tasks.delete.useMutation({
    onSuccess: () => {
      toast.success("Task deleted successfully");
      utils.tasks.list.invalidate();
    },
    onError: (error) => {
      toast.error("Failed to delete task: " + error.message);
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    const taskData: any = {
      name: formData.name,
      description: formData.description || undefined,
      relatedTo: formData.relatedTo || undefined,
      relatedId: formData.relatedId ? parseInt(formData.relatedId) : undefined,
      hourlyRate: formData.hourlyRate ? Math.round(parseFloat(formData.hourlyRate) * 100) : undefined,
      startDate: formData.startDate,
      dueDate: formData.dueDate || undefined,
      priority: formData.priority,
      repeatEvery: formData.repeatEvery !== "None" ? formData.repeatEvery : undefined,
      tags: formData.tags ? JSON.stringify(formData.tags.split(",").map(t => t.trim())) : undefined,
      billable: formData.billable,
      isPublic: formData.isPublic,
      status: formData.status,
      assignedTo: formData.assignedTo,
      followers: formData.followers,
    };

    createTask.mutate(taskData);
  };

  const handleDelete = (id: number) => {
    if (confirm("Are you sure you want to delete this task?")) {
      deleteTask.mutate({ id });
    }
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold">Tasks</h1>
            <p className="text-muted-foreground">Manage your tasks and assignments</p>
          </div>
          <Button onClick={() => setIsCreateDialogOpen(true)}>
            <Plus className="mr-2 h-4 w-4" />
            Add New Task
          </Button>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>All Tasks</CardTitle>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="text-center py-8">Loading tasks...</div>
            ) : !tasks || tasks.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                No tasks found. Create your first task to get started.
              </div>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Task Name</TableHead>
                    <TableHead>Priority</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Start Date</TableHead>
                    <TableHead>Due Date</TableHead>
                    <TableHead>Billable</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {tasks.map((task) => (
                    <TableRow key={task.id}>
                      <TableCell className="font-medium">{task.name}</TableCell>
                      <TableCell>
                        <Badge className={priorityColors[task.priority || "Medium"]}>
                          {task.priority}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <Badge className={statusColors[task.status || "Not Started"]}>
                          {task.status}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        {task.startDate ? new Date(task.startDate).toLocaleDateString() : "N/A"}
                      </TableCell>
                      <TableCell>
                        {task.dueDate ? new Date(task.dueDate).toLocaleDateString() : "N/A"}
                      </TableCell>
                      <TableCell>{task.billable ? "Yes" : "No"}</TableCell>
                      <TableCell className="text-right">
                        <div className="flex justify-end gap-2">
                          <Button variant="ghost" size="icon">
                            <Edit className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => handleDelete(task.id)}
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

        <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Add New Task</DialogTitle>
              <DialogDescription>
                Create a new task with all required details
              </DialogDescription>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                {/* Task Name */}
                <div className="col-span-2">
                  <Label htmlFor="name">
                    Task Name <span className="text-red-500">*</span>
                  </Label>
                  <Input
                    id="name"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    placeholder="Enter task name"
                    required
                    maxLength={255}
                  />
                </div>

                {/* Related To */}
                <div>
                  <Label htmlFor="relatedTo">Related To</Label>
                  <Select
                    value={formData.relatedTo}
                    onValueChange={(value) =>
                      setFormData({ ...formData, relatedTo: value, relatedId: "" })
                    }
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select related type" />
                    </SelectTrigger>
                    <SelectContent>
                      {relatedToOptions.map((option) => (
                        <SelectItem key={option} value={option}>
                          {option}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                {/* Related Item */}
                {formData.relatedTo === "Project" && (
                  <div>
                    <Label htmlFor="relatedId">Project</Label>
                    <Select
                      value={formData.relatedId}
                      onValueChange={(value) =>
                        setFormData({ ...formData, relatedId: value })
                      }
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select project" />
                      </SelectTrigger>
                      <SelectContent>
                        {projects?.map((project) => (
                          <SelectItem key={project.id} value={project.id.toString()}>
                            {project.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                )}

                {/* Hourly Rate */}
                <div>
                  <Label htmlFor="hourlyRate">Hourly Rate</Label>
                  <Input
                    id="hourlyRate"
                    type="number"
                    step="0.01"
                    min="0"
                    value={formData.hourlyRate}
                    onChange={(e) =>
                      setFormData({ ...formData, hourlyRate: e.target.value })
                    }
                    placeholder="0.00"
                  />
                </div>

                {/* Start Date */}
                <div>
                  <Label htmlFor="startDate">
                    Start Date <span className="text-red-500">*</span>
                  </Label>
                  <Input
                    id="startDate"
                    type="date"
                    value={formData.startDate}
                    onChange={(e) =>
                      setFormData({ ...formData, startDate: e.target.value })
                    }
                    required
                  />
                </div>

                {/* Due Date */}
                <div>
                  <Label htmlFor="dueDate">Due Date</Label>
                  <Input
                    id="dueDate"
                    type="date"
                    value={formData.dueDate}
                    onChange={(e) =>
                      setFormData({ ...formData, dueDate: e.target.value })
                    }
                    min={formData.startDate}
                  />
                </div>

                {/* Priority */}
                <div>
                  <Label htmlFor="priority">
                    Priority <span className="text-red-500">*</span>
                  </Label>
                  <Select
                    value={formData.priority}
                    onValueChange={(value) =>
                      setFormData({ ...formData, priority: value })
                    }
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Low">Low</SelectItem>
                      <SelectItem value="Medium">Medium</SelectItem>
                      <SelectItem value="High">High</SelectItem>
                      <SelectItem value="Urgent">Urgent</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                {/* Repeat Every */}
                <div>
                  <Label htmlFor="repeatEvery">Repeat Every</Label>
                  <Select
                    value={formData.repeatEvery}
                    onValueChange={(value) =>
                      setFormData({ ...formData, repeatEvery: value })
                    }
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {repeatOptions.map((option) => (
                        <SelectItem key={option} value={option}>
                          {option}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                {/* Status */}
                <div>
                  <Label htmlFor="status">
                    Status <span className="text-red-500">*</span>
                  </Label>
                  <Select
                    value={formData.status}
                    onValueChange={(value) =>
                      setFormData({ ...formData, status: value })
                    }
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Not Started">Not Started</SelectItem>
                      <SelectItem value="In Progress">In Progress</SelectItem>
                      <SelectItem value="Testing">Testing</SelectItem>
                      <SelectItem value="Awaiting Feedback">Awaiting Feedback</SelectItem>
                      <SelectItem value="Complete">Complete</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                {/* Tags */}
                <div className="col-span-2">
                  <Label htmlFor="tags">Tags</Label>
                  <Input
                    id="tags"
                    value={formData.tags}
                    onChange={(e) => setFormData({ ...formData, tags: e.target.value })}
                    placeholder="Enter tags separated by commas"
                  />
                </div>

                {/* Task Description */}
                <div className="col-span-2">
                  <Label htmlFor="description">Task Description</Label>
                  <Textarea
                    id="description"
                    value={formData.description}
                    onChange={(e) =>
                      setFormData({ ...formData, description: e.target.value })
                    }
                    placeholder="Enter task description"
                    rows={4}
                  />
                </div>

                {/* Checkboxes */}
                <div className="col-span-2 flex gap-6">
                  <div className="flex items-center space-x-2">
                    <Checkbox
                      id="billable"
                      checked={formData.billable}
                      onCheckedChange={(checked) =>
                        setFormData({ ...formData, billable: checked as boolean })
                      }
                    />
                    <Label htmlFor="billable" className="cursor-pointer">
                      Billable
                    </Label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Checkbox
                      id="isPublic"
                      checked={formData.isPublic}
                      onCheckedChange={(checked) =>
                        setFormData({ ...formData, isPublic: checked as boolean })
                      }
                    />
                    <Label htmlFor="isPublic" className="cursor-pointer">
                      Public (visible to customers)
                    </Label>
                  </div>
                </div>
              </div>

              <DialogFooter>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setIsCreateDialogOpen(false)}
                >
                  Cancel
                </Button>
                <Button type="submit" disabled={createTask.isPending}>
                  {createTask.isPending ? "Creating..." : "Save"}
                </Button>
                <Button
                  type="button"
                  variant="secondary"
                  onClick={(e) => {
                    handleSubmit(e as any);
                    // Keep dialog open for creating another
                  }}
                  disabled={createTask.isPending}
                >
                  Save and Create New
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </div>
    </DashboardLayout>
  );
}
