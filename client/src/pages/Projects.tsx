import DashboardLayout from "@/components/DashboardLayout";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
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
  "On Hold": "bg-yellow-500",
  "Cancelled": "bg-red-500",
  "Finished": "bg-green-500",
};

export default function Projects() {
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    customerId: "",
    billingType: "Fixed Rate",
    status: "Not Started",
    totalRate: "",
    ratePerHour: "",
    estimatedHours: "",
    startDate: new Date().toISOString().split("T")[0],
    deadline: "",
    tags: "",
    description: "",
    sendCreatedEmail: true,
    members: [] as number[],
  });

  const { data: projects, isLoading } = trpc.projects.list.useQuery();
  const { data: customers } = trpc.customers.list.useQuery();
  const { data: staff } = trpc.staff.list.useQuery();
  const utils = trpc.useUtils();

  const createProject = trpc.projects.create.useMutation({
    onSuccess: () => {
      toast.success("Project created successfully");
      setIsCreateDialogOpen(false);
      setFormData({
        name: "",
        customerId: "",
        billingType: "Fixed Rate",
        status: "Not Started",
        totalRate: "",
        ratePerHour: "",
        estimatedHours: "",
        startDate: new Date().toISOString().split("T")[0],
        deadline: "",
        tags: "",
        description: "",
        sendCreatedEmail: true,
        members: [],
      });
      utils.projects.list.invalidate();
    },
    onError: (error) => {
      toast.error("Failed to create project: " + error.message);
    },
  });

  const deleteProject = trpc.projects.delete.useMutation({
    onSuccess: () => {
      toast.success("Project deleted successfully");
      utils.projects.list.invalidate();
    },
    onError: (error) => {
      toast.error("Failed to delete project: " + error.message);
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    const projectData: any = {
      name: formData.name,
      customerId: parseInt(formData.customerId),
      billingType: formData.billingType,
      status: formData.status,
      totalRate: formData.totalRate ? Math.round(parseFloat(formData.totalRate) * 100) : undefined,
      ratePerHour: formData.ratePerHour ? Math.round(parseFloat(formData.ratePerHour) * 100) : undefined,
      estimatedHours: formData.estimatedHours ? Math.round(parseFloat(formData.estimatedHours) * 100) : undefined,
      startDate: formData.startDate,
      deadline: formData.deadline || undefined,
      tags: formData.tags ? JSON.stringify(formData.tags.split(",").map(t => t.trim())) : undefined,
      description: formData.description || undefined,
      sendCreatedEmail: formData.sendCreatedEmail,
      members: formData.members,
    };

    createProject.mutate(projectData);
  };

  const handleDelete = (id: number) => {
    if (confirm("Are you sure you want to delete this project?")) {
      deleteProject.mutate({ id });
    }
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Projects</h1>
            <p className="text-muted-foreground mt-2">
              Manage and track all your projects
            </p>
          </div>
          <Button onClick={() => setIsCreateDialogOpen(true)}>
            <Plus className="mr-2 h-4 w-4" />
            New Project
          </Button>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>All Projects</CardTitle>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="text-center py-8">Loading projects...</div>
            ) : !projects || projects.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                No projects found. Create your first project to get started.
              </div>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Project Name</TableHead>
                    <TableHead>Customer</TableHead>
                    <TableHead>Billing Type</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Start Date</TableHead>
                    <TableHead>Deadline</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {projects.map((project) => (
                    <TableRow key={project.id}>
                      <TableCell className="font-medium">{project.name}</TableCell>
                      <TableCell>
                        {customers?.find(c => c.id === project.customerId)?.company || "N/A"}
                      </TableCell>
                      <TableCell>{project.billingType}</TableCell>
                      <TableCell>
                        <Badge className={statusColors[project.status || "Not Started"]}>
                          {project.status}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        {project.startDate ? new Date(project.startDate).toLocaleDateString() : "N/A"}
                      </TableCell>
                      <TableCell>
                        {project.deadline ? new Date(project.deadline).toLocaleDateString() : "N/A"}
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex justify-end gap-2">
                          <Button variant="ghost" size="icon">
                            <Edit className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => handleDelete(project.id)}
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
              <DialogTitle>Add Project</DialogTitle>
              <DialogDescription>
                Create a new project with billing and timeline details
              </DialogDescription>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                {/* Project Name */}
                <div className="col-span-2">
                  <Label htmlFor="name">
                    Project Name <span className="text-red-500">*</span>
                  </Label>
                  <Input
                    id="name"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    placeholder="Enter project name"
                    required
                    maxLength={255}
                  />
                </div>

                {/* Customer */}
                <div className="col-span-2">
                  <Label htmlFor="customerId">
                    Customer <span className="text-red-500">*</span>
                  </Label>
                  <Select
                    value={formData.customerId}
                    onValueChange={(value) => setFormData({ ...formData, customerId: value })}
                    required
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select customer" />
                    </SelectTrigger>
                    <SelectContent>
                      {customers?.map((customer) => (
                        <SelectItem key={customer.id} value={customer.id.toString()}>
                          {customer.company}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                {/* Billing Type */}
                <div>
                  <Label htmlFor="billingType">
                    Billing Type <span className="text-red-500">*</span>
                  </Label>
                  <Select
                    value={formData.billingType}
                    onValueChange={(value) => setFormData({ ...formData, billingType: value })}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Fixed Rate">Fixed Rate</SelectItem>
                      <SelectItem value="Project Hours">Project Hours</SelectItem>
                      <SelectItem value="Task Hours">Task Hours</SelectItem>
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
                    onValueChange={(value) => setFormData({ ...formData, status: value })}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Not Started">Not Started</SelectItem>
                      <SelectItem value="In Progress">In Progress</SelectItem>
                      <SelectItem value="On Hold">On Hold</SelectItem>
                      <SelectItem value="Cancelled">Cancelled</SelectItem>
                      <SelectItem value="Finished">Finished</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                {/* Total Rate (Fixed Rate) */}
                {formData.billingType === "Fixed Rate" && (
                  <div>
                    <Label htmlFor="totalRate">
                      Total Rate <span className="text-red-500">*</span>
                    </Label>
                    <Input
                      id="totalRate"
                      type="number"
                      step="0.01"
                      min="0"
                      value={formData.totalRate}
                      onChange={(e) => setFormData({ ...formData, totalRate: e.target.value })}
                      placeholder="0.00"
                      required={formData.billingType === "Fixed Rate"}
                    />
                  </div>
                )}

                {/* Rate Per Hour */}
                {formData.billingType !== "Fixed Rate" && (
                  <div>
                    <Label htmlFor="ratePerHour">
                      Rate Per Hour <span className="text-red-500">*</span>
                    </Label>
                    <Input
                      id="ratePerHour"
                      type="number"
                      step="0.01"
                      min="0"
                      value={formData.ratePerHour}
                      onChange={(e) => setFormData({ ...formData, ratePerHour: e.target.value })}
                      placeholder="0.00"
                      required={formData.billingType !== "Fixed Rate"}
                    />
                  </div>
                )}

                {/* Estimated Hours */}
                <div>
                  <Label htmlFor="estimatedHours">Estimated Hours</Label>
                  <Input
                    id="estimatedHours"
                    type="number"
                    step="0.01"
                    min="0"
                    value={formData.estimatedHours}
                    onChange={(e) => setFormData({ ...formData, estimatedHours: e.target.value })}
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
                    onChange={(e) => setFormData({ ...formData, startDate: e.target.value })}
                    required
                  />
                </div>

                {/* Deadline */}
                <div>
                  <Label htmlFor="deadline">Deadline</Label>
                  <Input
                    id="deadline"
                    type="date"
                    value={formData.deadline}
                    onChange={(e) => setFormData({ ...formData, deadline: e.target.value })}
                    min={formData.startDate}
                  />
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

                {/* Description */}
                <div className="col-span-2">
                  <Label htmlFor="description">Description</Label>
                  <Textarea
                    id="description"
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    placeholder="Enter project description"
                    rows={4}
                  />
                </div>

                {/* Send Project Created Email */}
                <div className="col-span-2">
                  <div className="flex items-center space-x-2">
                    <Checkbox
                      id="sendCreatedEmail"
                      checked={formData.sendCreatedEmail}
                      onCheckedChange={(checked) =>
                        setFormData({ ...formData, sendCreatedEmail: checked as boolean })
                      }
                    />
                    <Label htmlFor="sendCreatedEmail" className="cursor-pointer">
                      Send Project Created Email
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
                <Button type="submit" disabled={createProject.isPending}>
                  {createProject.isPending ? "Creating..." : "Save"}
                </Button>
                <Button
                  type="button"
                  variant="secondary"
                  onClick={(e) => {
                    handleSubmit(e as any);
                  }}
                  disabled={createProject.isPending}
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
