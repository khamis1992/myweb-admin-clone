import DashboardLayout from "@/components/DashboardLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { trpc } from "@/lib/trpc";
import { useState } from "react";
import { toast } from "sonner";
import { Plus, Pencil, Trash2, Users, Palette, FolderOpen } from "lucide-react";
import { HexColorPicker } from "react-colorful";

export default function CustomerGroups() {
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [editingGroup, setEditingGroup] = useState<any>(null);
  const [formData, setFormData] = useState({ 
    name: "", 
    description: "",
    color: "#3b82f6"
  });
  const [selectedGroups, setSelectedGroups] = useState<number[]>([]);

  const { data: groups, isLoading } = trpc.customers.listGroups.useQuery();
  const utils = trpc.useUtils();

  const createGroup = trpc.customers.createGroup.useMutation({
    onSuccess: () => {
      toast.success("Customer group created successfully");
      utils.customers.listGroups.invalidate();
      setIsCreateOpen(false);
      setFormData({ name: "", description: "", color: "#3b82f6" });
    },
    onError: (error: any) => {
      toast.error("Failed to create group: " + error.message);
    },
  });

  const updateGroup = trpc.customers.updateGroup.useMutation({
    onSuccess: () => {
      toast.success("Customer group updated successfully");
      utils.customers.listGroups.invalidate();
      setIsEditOpen(false);
      setEditingGroup(null);
    },
    onError: (error: any) => {
      toast.error("Failed to update group: " + error.message);
    },
  });

  const deleteGroup = trpc.customers.deleteGroup.useMutation({
    onSuccess: () => {
      toast.success("Customer group deleted successfully");
      utils.customers.listGroups.invalidate();
    },
    onError: (error: any) => {
      toast.error("Failed to delete group: " + error.message);
    },
  });

  const bulkDeleteGroups = trpc.customers.bulkDeleteGroups.useMutation({
    onSuccess: () => {
      toast.success(`${selectedGroups.length} groups deleted successfully`);
      utils.customers.listGroups.invalidate();
      setSelectedGroups([]);
    },
    onError: (error: any) => {
      toast.error("Failed to delete groups: " + error.message);
    },
  });

  const handleCreate = () => {
    if (!formData.name.trim()) {
      toast.error("Please enter a group name");
      return;
    }
    createGroup.mutate(formData);
  };

  const handleEdit = (group: any) => {
    setEditingGroup(group);
    setFormData({ 
      name: group.name, 
      description: group.description || "",
      color: group.color || "#3b82f6"
    });
    setIsEditOpen(true);
  };

  const handleUpdate = () => {
    if (!formData.name.trim()) {
      toast.error("Please enter a group name");
      return;
    }
    updateGroup.mutate({ id: editingGroup.id, ...formData });
  };

  const handleDelete = (id: number) => {
    if (confirm("Are you sure you want to delete this customer group?")) {
      deleteGroup.mutate({ id });
    }
  };

  const handleBulkDelete = () => {
    if (selectedGroups.length === 0) {
      toast.error("Please select groups to delete");
      return;
    }
    if (confirm(`Are you sure you want to delete ${selectedGroups.length} groups?`)) {
      bulkDeleteGroups.mutate({ ids: selectedGroups });
    }
  };

  const toggleGroupSelection = (groupId: number) => {
    setSelectedGroups(prev =>
      prev.includes(groupId)
        ? prev.filter(id => id !== groupId)
        : [...prev, groupId]
    );
  };

  const toggleSelectAll = () => {
    if (selectedGroups.length === groups?.length) {
      setSelectedGroups([]);
    } else {
      setSelectedGroups(groups?.map(g => g.id) || []);
    }
  };

  // Calculate statistics
  const totalGroups = groups?.length || 0;
  const totalCustomersInGroups = groups?.reduce((sum, g) => sum + (g.customerCount || 0), 0) || 0;
  const averageCustomersPerGroup = totalGroups > 0 ? Math.round(totalCustomersInGroups / totalGroups) : 0;

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Customer Groups</h1>
            <p className="text-muted-foreground mt-2">
              Organize customers into groups for better management
            </p>
          </div>
          <Button onClick={() => setIsCreateOpen(true)}>
            <Plus className="mr-2 h-4 w-4" />
            New Group
          </Button>
        </div>

        {/* Statistics Cards */}
        <div className="grid gap-4 md:grid-cols-3">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Groups</CardTitle>
              <FolderOpen className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{totalGroups}</div>
              <p className="text-xs text-muted-foreground mt-1">
                Active customer groups
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Customers in Groups</CardTitle>
              <Users className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{totalCustomersInGroups}</div>
              <p className="text-xs text-muted-foreground mt-1">
                Total customers assigned
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Avg. per Group</CardTitle>
              <Palette className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{averageCustomersPerGroup}</div>
              <p className="text-xs text-muted-foreground mt-1">
                Average customers per group
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Bulk Actions */}
        {selectedGroups.length > 0 && (
          <Card className="border-destructive">
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <p className="text-sm font-medium">
                  {selectedGroups.length} group{selectedGroups.length > 1 ? "s" : ""} selected
                </p>
                <div className="flex gap-2">
                  <Button 
                    variant="outline" 
                    size="sm"
                    onClick={() => setSelectedGroups([])}
                  >
                    Clear Selection
                  </Button>
                  <Button 
                    variant="destructive" 
                    size="sm"
                    onClick={handleBulkDelete}
                  >
                    <Trash2 className="mr-2 h-4 w-4" />
                    Delete Selected
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Groups Table */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Users className="h-5 w-5" />
              All Customer Groups
            </CardTitle>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="text-center py-8 text-muted-foreground">Loading...</div>
            ) : !groups || groups.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                No customer groups found. Create your first group to get started.
              </div>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="w-12">
                      <Checkbox
                        checked={selectedGroups.length === groups.length}
                        onCheckedChange={toggleSelectAll}
                      />
                    </TableHead>
                    <TableHead className="w-12">Color</TableHead>
                    <TableHead>Name</TableHead>
                    <TableHead>Description</TableHead>
                    <TableHead className="text-center">Customers</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {groups.map((group) => (
                    <TableRow key={group.id}>
                      <TableCell>
                        <Checkbox
                          checked={selectedGroups.includes(group.id)}
                          onCheckedChange={() => toggleGroupSelection(group.id)}
                        />
                      </TableCell>
                      <TableCell>
                        <div
                          className="w-6 h-6 rounded-full border-2 border-gray-200"
                          style={{ backgroundColor: group.color || "#3b82f6" }}
                        />
                      </TableCell>
                      <TableCell className="font-medium">{group.name}</TableCell>
                      <TableCell className="text-muted-foreground">
                        {group.description || "-"}
                      </TableCell>
                      <TableCell className="text-center">
                        <span className="inline-flex items-center justify-center px-2 py-1 text-xs font-semibold rounded-full bg-blue-100 text-blue-800">
                          {group.customerCount || 0}
                        </span>
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex justify-end gap-2">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleEdit(group)}
                          >
                            <Pencil className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleDelete(group.id)}
                          >
                            <Trash2 className="h-4 w-4 text-destructive" />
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
      </div>

      {/* Create Dialog */}
      <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Create Customer Group</DialogTitle>
            <DialogDescription>
              Add a new customer group to organize your customers
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="name">Group Name *</Label>
              <Input
                id="name"
                placeholder="e.g., VIP Customers, Wholesale"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="description">Description</Label>
              <Textarea
                id="description"
                placeholder="Optional description"
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                rows={3}
              />
            </div>
            <div className="space-y-2">
              <Label>Group Color</Label>
              <div className="flex gap-4 items-start">
                <HexColorPicker
                  color={formData.color}
                  onChange={(color) => setFormData({ ...formData, color })}
                  style={{ width: "100%" }}
                />
                <div className="space-y-2">
                  <div
                    className="w-16 h-16 rounded-lg border-2 border-gray-200"
                    style={{ backgroundColor: formData.color }}
                  />
                  <Input
                    value={formData.color}
                    onChange={(e) => setFormData({ ...formData, color: e.target.value })}
                    placeholder="#3b82f6"
                    className="w-24 text-xs"
                  />
                </div>
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsCreateOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleCreate}>Create Group</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Edit Dialog */}
      <Dialog open={isEditOpen} onOpenChange={setIsEditOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Edit Customer Group</DialogTitle>
            <DialogDescription>
              Update the customer group details
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="edit-name">Group Name *</Label>
              <Input
                id="edit-name"
                placeholder="e.g., VIP Customers, Wholesale"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="edit-description">Description</Label>
              <Textarea
                id="edit-description"
                placeholder="Optional description"
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                rows={3}
              />
            </div>
            <div className="space-y-2">
              <Label>Group Color</Label>
              <div className="flex gap-4 items-start">
                <HexColorPicker
                  color={formData.color}
                  onChange={(color) => setFormData({ ...formData, color })}
                  style={{ width: "100%" }}
                />
                <div className="space-y-2">
                  <div
                    className="w-16 h-16 rounded-lg border-2 border-gray-200"
                    style={{ backgroundColor: formData.color }}
                  />
                  <Input
                    value={formData.color}
                    onChange={(e) => setFormData({ ...formData, color: e.target.value })}
                    placeholder="#3b82f6"
                    className="w-24 text-xs"
                  />
                </div>
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsEditOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleUpdate}>Update Group</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </DashboardLayout>
  );
}
