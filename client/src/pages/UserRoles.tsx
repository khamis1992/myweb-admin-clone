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
import { Label } from "@/components/ui/label";
import { UserPlus, Shield, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";

export default function UserRoles() {
  const [open, setOpen] = useState(false);
  const [selectedStaffId, setSelectedStaffId] = useState("");
  const [selectedRoleId, setSelectedRoleId] = useState("");

  const { data: staff, isLoading: staffLoading } = trpc.staff.list.useQuery();
  const { data: roles, isLoading: rolesLoading } = trpc.roles.list.useQuery();
  const { data: userRoles, isLoading: userRolesLoading, refetch } = trpc.userRoles.list.useQuery();

  const assignRole = trpc.userRoles.assign.useMutation({
    onSuccess: () => {
      toast.success("Role assigned successfully");
      setOpen(false);
      setSelectedStaffId("");
      setSelectedRoleId("");
      refetch();
    },
    onError: (error: any) => {
      toast.error(`Failed to assign role: ${error.message}`);
    },
  });

  const removeRole = trpc.userRoles.remove.useMutation({
    onSuccess: () => {
      toast.success("Role removed successfully");
      refetch();
    },
    onError: (error: any) => {
      toast.error(`Failed to remove role: ${error.message}`);
    },
  });

  const handleAssignRole = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedStaffId || !selectedRoleId) {
      toast.error("Please select both staff member and role");
      return;
    }
    assignRole.mutate({
      staffId: parseInt(selectedStaffId),
      roleId: parseInt(selectedRoleId),
    });
  };

  const handleRemoveRole = (staffRoleId: number, staffName: string) => {
    if (confirm(`Remove role assignment for ${staffName}?`)) {
      removeRole.mutate({ id: staffRoleId });
    }
  };

  const getStaffName = (staffId: number) => {
    const member = staff?.find((s: any) => s.id === staffId);
    return member ? `${member.firstName} ${member.lastName}` : "Unknown";
  };

  const getRoleName = (roleId: number) => {
    const role = roles?.find((r: any) => r.id === roleId);
    return role?.name || "Unknown";
  };

  const getRolePermissionsCount = (roleId: number) => {
    const role = roles?.find((r: any) => r.id === roleId);
    if (!role || !role.permissions) return 0;
    try {
      const permissions = JSON.parse(role.permissions);
      return permissions.length;
    } catch {
      return 0;
    }
  };

  if (staffLoading || rolesLoading || userRolesLoading) {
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
            <h1 className="text-3xl font-bold tracking-tight">User Role Assignments</h1>
            <p className="text-muted-foreground mt-2">
              Assign roles to staff members to control their access permissions
            </p>
          </div>
          <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
              <Button>
                <UserPlus className="mr-2 h-4 w-4" />
                Assign Role
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Assign Role to Staff Member</DialogTitle>
              </DialogHeader>
              <form onSubmit={handleAssignRole} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="staff">Staff Member *</Label>
                  <select
                    id="staff"
                    value={selectedStaffId}
                    onChange={(e) => setSelectedStaffId(e.target.value)}
                    className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                    required
                  >
                    <option value="">Select Staff Member</option>
                    {staff?.map((member: any) => (
                      <option key={member.id} value={member.id}>
                        {member.firstName} {member.lastName} ({member.email || 'No email'})
                      </option>
                    ))}
                  </select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="role">Role *</Label>
                  <select
                    id="role"
                    value={selectedRoleId}
                    onChange={(e) => setSelectedRoleId(e.target.value)}
                    className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                    required
                  >
                    <option value="">Select Role</option>
                    {roles?.map((role: any) => (
                      <option key={role.id} value={role.id}>
                        {role.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="flex justify-end gap-2">
                  <Button type="button" variant="outline" onClick={() => setOpen(false)}>
                    Cancel
                  </Button>
                  <Button type="submit" disabled={assignRole.isPending}>
                    {assignRole.isPending ? "Assigning..." : "Assign Role"}
                  </Button>
                </div>
              </form>
            </DialogContent>
          </Dialog>
        </div>

        {/* Statistics Card */}
        <div className="grid gap-4 md:grid-cols-3">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Assignments</CardTitle>
              <Shield className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{userRoles?.length || 0}</div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Staff with Roles</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {new Set(userRoles?.map((ur: any) => ur.staffId)).size || 0}
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Available Roles</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{roles?.length || 0}</div>
            </CardContent>
          </Card>
        </div>

        {/* User Roles Table */}
        <Card>
          <CardHeader>
            <CardTitle>Role Assignments</CardTitle>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Staff Member</TableHead>
                  <TableHead>Role</TableHead>
                  <TableHead>Permissions</TableHead>
                  <TableHead>Assigned Date</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {userRoles && userRoles.length > 0 ? (
                  userRoles.map((userRole: any) => (
                    <TableRow key={userRole.id}>
                      <TableCell className="font-medium">
                        {getStaffName(userRole.staffId)}
                      </TableCell>
                      <TableCell>
                        <Badge variant="default">{getRoleName(userRole.roleId)}</Badge>
                      </TableCell>
                      <TableCell>
                        <Badge variant="secondary">
                          {getRolePermissionsCount(userRole.roleId)} permissions
                        </Badge>
                      </TableCell>
                      <TableCell>
                        {new Date(userRole.createdAt).toLocaleDateString()}
                      </TableCell>
                      <TableCell>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => handleRemoveRole(userRole.id, getStaffName(userRole.staffId))}
                        >
                          Remove
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))
                ) : (
                  <TableRow>
                    <TableCell colSpan={5} className="text-center text-muted-foreground">
                      No role assignments found. Assign roles to staff members to get started.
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
