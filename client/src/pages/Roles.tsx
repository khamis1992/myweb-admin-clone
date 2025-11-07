import { useState } from "react";
import { trpc } from "@/lib/trpc";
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
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Plus, Shield, Edit, Trash2, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";

const AVAILABLE_PERMISSIONS = [
  { id: "dashboard.view", label: "View Dashboard", module: "Dashboard" },
  { id: "tasks.view", label: "View Tasks", module: "Tasks" },
  { id: "tasks.create", label: "Create Tasks", module: "Tasks" },
  { id: "tasks.edit", label: "Edit Tasks", module: "Tasks" },
  { id: "tasks.delete", label: "Delete Tasks", module: "Tasks" },
  { id: "projects.view", label: "View Projects", module: "Projects" },
  { id: "projects.create", label: "Create Projects", module: "Projects" },
  { id: "projects.edit", label: "Edit Projects", module: "Projects" },
  { id: "projects.delete", label: "Delete Projects", module: "Projects" },
  { id: "customers.view", label: "View Customers", module: "Customers" },
  { id: "customers.create", label: "Create Customers", module: "Customers" },
  { id: "customers.edit", label: "Edit Customers", module: "Customers" },
  { id: "customers.delete", label: "Delete Customers", module: "Customers" },
  { id: "invoices.view", label: "View Invoices", module: "Invoices" },
  { id: "invoices.create", label: "Create Invoices", module: "Invoices" },
  { id: "invoices.edit", label: "Edit Invoices", module: "Invoices" },
  { id: "invoices.delete", label: "Delete Invoices", module: "Invoices" },
  { id: "estimates.view", label: "View Estimates", module: "Estimates" },
  { id: "estimates.create", label: "Create Estimates", module: "Estimates" },
  { id: "proposals.view", label: "View Proposals", module: "Proposals" },
  { id: "proposals.create", label: "Create Proposals", module: "Proposals" },
  { id: "payments.view", label: "View Payments", module: "Payments" },
  { id: "payments.create", label: "Create Payments", module: "Payments" },
  { id: "tickets.view", label: "View Support Tickets", module: "Support" },
  { id: "tickets.create", label: "Create Support Tickets", module: "Support" },
  { id: "tickets.edit", label: "Edit Support Tickets", module: "Support" },
  { id: "leads.view", label: "View Leads", module: "Leads" },
  { id: "leads.create", label: "Create Leads", module: "Leads" },
  { id: "staff.view", label: "View Staff", module: "HR" },
  { id: "staff.create", label: "Create Staff", module: "HR" },
  { id: "staff.edit", label: "Edit Staff", module: "HR" },
  { id: "expenses.view", label: "View Expenses", module: "Expenses" },
  { id: "expenses.create", label: "Create Expenses", module: "Expenses" },
  { id: "subscriptions.view", label: "View Subscriptions", module: "Subscriptions" },
  { id: "subscriptions.create", label: "Create Subscriptions", module: "Subscriptions" },
  { id: "timesheets.view", label: "View Timesheets", module: "Timesheets" },
  { id: "timesheets.create", label: "Create Timesheets", module: "Timesheets" },
  { id: "leave.view", label: "View Leave Requests", module: "Leave" },
  { id: "leave.create", label: "Create Leave Requests", module: "Leave" },
  { id: "leave.approve", label: "Approve Leave Requests", module: "Leave" },
  { id: "documents.view", label: "View Documents", module: "Documents" },
  { id: "documents.upload", label: "Upload Documents", module: "Documents" },
  { id: "contracts.view", label: "View Contracts", module: "Contracts" },
  { id: "contracts.create", label: "Create Contracts", module: "Contracts" },
  { id: "knowledge.view", label: "View Knowledge Base", module: "Knowledge Base" },
  { id: "knowledge.create", label: "Create Articles", module: "Knowledge Base" },
  { id: "reports.view", label: "View Reports", module: "Reports" },
  { id: "reports.export", label: "Export Reports", module: "Reports" },
  { id: "setup.view", label: "View Setup", module: "Setup" },
  { id: "setup.edit", label: "Edit Setup", module: "Setup" },
  { id: "roles.manage", label: "Manage Roles & Permissions", module: "Administration" },
];

export default function Roles() {
  const [open, setOpen] = useState(false);
  const [editingRole, setEditingRole] = useState<any>(null);
  const [formData, setFormData] = useState({
    name: "",
    description: "",
    permissions: [] as string[],
  });

  const { data: roles, isLoading, refetch } = trpc.roles.list.useQuery();
  
  const createRole = trpc.roles.create.useMutation({
    onSuccess: () => {
      toast.success("Role created successfully");
      setOpen(false);
      setEditingRole(null);
      refetch();
      resetForm();
    },
    onError: (error: any) => {
      toast.error(`Failed to create role: ${error.message}`);
    },
  });

  const updateRole = trpc.roles.update.useMutation({
    onSuccess: () => {
      toast.success("Role updated successfully");
      setOpen(false);
      setEditingRole(null);
      refetch();
      resetForm();
    },
    onError: (error: any) => {
      toast.error(`Failed to update role: ${error.message}`);
    },
  });

  const deleteRole = trpc.roles.delete.useMutation({
    onSuccess: () => {
      toast.success("Role deleted successfully");
      refetch();
    },
    onError: (error: any) => {
      toast.error(`Failed to delete role: ${error.message}`);
    },
  });

  const resetForm = () => {
    setFormData({
      name: "",
      description: "",
      permissions: [],
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingRole) {
      updateRole.mutate({
        id: editingRole.id,
        name: formData.name,
        description: formData.description,
        permissions: formData.permissions,
      });
    } else {
      createRole.mutate({
        name: formData.name,
        description: formData.description,
        permissions: formData.permissions,
      });
    }
  };

  const handleEdit = (role: any) => {
    setEditingRole(role);
    const permissions = role.permissions ? JSON.parse(role.permissions) : [];
    setFormData({
      name: role.name,
      description: role.description || "",
      permissions: permissions,
    });
    setOpen(true);
  };

  const handleDelete = (roleId: number, roleName: string) => {
    if (confirm(`Are you sure you want to delete the role "${roleName}"?`)) {
      deleteRole.mutate({ id: roleId });
    }
  };

  const togglePermission = (permissionId: string) => {
    setFormData(prev => ({
      ...prev,
      permissions: prev.permissions.includes(permissionId)
        ? prev.permissions.filter(p => p !== permissionId)
        : [...prev.permissions, permissionId]
    }));
  };

  const groupedPermissions = AVAILABLE_PERMISSIONS.reduce((acc, perm) => {
    if (!acc[perm.module]) {
      acc[perm.module] = [];
    }
    acc[perm.module].push(perm);
    return acc;
  }, {} as Record<string, typeof AVAILABLE_PERMISSIONS>);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-96">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  return (
    <div className="container mx-auto py-6">
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Roles & Permissions</h1>
            <p className="text-muted-foreground mt-2">
              Manage user roles and access control
            </p>
          </div>
          <Dialog open={open} onOpenChange={(isOpen) => {
            setOpen(isOpen);
            if (!isOpen) {
              setEditingRole(null);
              resetForm();
            }
          }}>
            <DialogTrigger asChild>
              <Button>
                <Plus className="mr-2 h-4 w-4" />
                New Role
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>{editingRole ? "Edit Role" : "Create New Role"}</DialogTitle>
              </DialogHeader>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="name">Role Name *</Label>
                  <Input
                    id="name"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    placeholder="e.g., Project Manager, Sales Representative"
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="description">Description</Label>
                  <Textarea
                    id="description"
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    placeholder="Describe this role's responsibilities"
                    rows={3}
                  />
                </div>
                <div className="space-y-3">
                  <Label>Permissions</Label>
                  <div className="border rounded-lg p-4 space-y-4 max-h-96 overflow-y-auto">
                    {Object.entries(groupedPermissions).map(([module, perms]) => (
                      <div key={module} className="space-y-2">
                        <h4 className="font-semibold text-sm">{module}</h4>
                        <div className="grid grid-cols-2 gap-2 ml-4">
                          {perms.map((perm) => (
                            <div key={perm.id} className="flex items-center space-x-2">
                              <Checkbox
                                id={perm.id}
                                checked={formData.permissions.includes(perm.id)}
                                onCheckedChange={() => togglePermission(perm.id)}
                              />
                              <label
                                htmlFor={perm.id}
                                className="text-sm cursor-pointer"
                              >
                                {perm.label}
                              </label>
                            </div>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
                <div className="flex justify-end gap-2">
                  <Button type="button" variant="outline" onClick={() => {
                    setOpen(false);
                    setEditingRole(null);
                    resetForm();
                  }}>
                    Cancel
                  </Button>
                  <Button type="submit" disabled={createRole.isPending || updateRole.isPending}>
                    {createRole.isPending || updateRole.isPending ? "Saving..." : editingRole ? "Update Role" : "Create Role"}
                  </Button>
                </div>
              </form>
            </DialogContent>
          </Dialog>
        </div>

        {/* Statistics Card */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Roles</CardTitle>
            <Shield className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{roles?.length || 0}</div>
          </CardContent>
        </Card>

        {/* Roles Table */}
        <Card>
          <CardHeader>
            <CardTitle>Roles List</CardTitle>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Role Name</TableHead>
                  <TableHead>Description</TableHead>
                  <TableHead>Permissions</TableHead>
                  <TableHead>Created</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {roles && roles.length > 0 ? (
                  roles.map((role: any) => {
                    const permissions = role.permissions ? JSON.parse(role.permissions) : [];
                    return (
                      <TableRow key={role.id}>
                        <TableCell className="font-medium">{role.name}</TableCell>
                        <TableCell className="max-w-xs truncate">{role.description || '-'}</TableCell>
                        <TableCell>
                          <Badge variant="secondary">{permissions.length} permissions</Badge>
                        </TableCell>
                        <TableCell>{new Date(role.createdAt).toLocaleDateString()}</TableCell>
                        <TableCell>
                          <div className="flex gap-2">
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => handleEdit(role)}
                            >
                              <Edit className="h-3 w-3" />
                            </Button>
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => handleDelete(role.id, role.name)}
                            >
                              <Trash2 className="h-3 w-3" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    );
                  })
                ) : (
                  <TableRow>
                    <TableCell colSpan={5} className="text-center text-muted-foreground">
                      No roles found. Create your first role to get started.
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
