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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Plus, Clock, Calendar, Loader2, Play, Square } from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";

export default function Timesheets() {
  const [open, setOpen] = useState(false);
  const [isTimerRunning, setIsTimerRunning] = useState(false);
  const [timerSeconds, setTimerSeconds] = useState(0);
  const [formData, setFormData] = useState({
    staffId: "",
    projectId: "",
    taskId: "",
    date: new Date().toISOString().split('T')[0],
    startTime: "09:00",
    endTime: "17:00",
    hours: "8",
    description: "",
  });

  const { data: timesheets, isLoading, refetch } = trpc.timesheets.list.useQuery();
  const { data: staff } = trpc.staff.list.useQuery();
  const { data: projects } = trpc.projects.list.useQuery();
  const { data: tasks } = trpc.tasks.list.useQuery();
  
  const createTimesheet = trpc.timesheets.create.useMutation({
    onSuccess: () => {
      toast.success("Timesheet entry created successfully");
      setOpen(false);
      refetch();
      setFormData({
        staffId: "",
        projectId: "",
        taskId: "",
        date: new Date().toISOString().split('T')[0],
        startTime: "09:00",
        endTime: "17:00",
        hours: "8",
        description: "",
      });
    },
    onError: (error: any) => {
      toast.error(`Failed to create timesheet: ${error.message}`);
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    createTimesheet.mutate({
      staffId: parseInt(formData.staffId),
      projectId: formData.projectId ? parseInt(formData.projectId) : undefined,
      taskId: formData.taskId ? parseInt(formData.taskId) : undefined,
      date: new Date(formData.date),
      startTime: formData.startTime,
      endTime: formData.endTime,
      hours: parseFloat(formData.hours),
      description: formData.description,
    });
  };

  const toggleTimer = () => {
    if (isTimerRunning) {
      // Stop timer
      setIsTimerRunning(false);
      const hours = (timerSeconds / 3600).toFixed(2);
      setFormData({ ...formData, hours });
      toast.success(`Timer stopped: ${hours} hours`);
    } else {
      // Start timer
      setIsTimerRunning(true);
      setTimerSeconds(0);
      toast.success("Timer started");
    }
  };

  // Timer effect
  useState(() => {
    if (isTimerRunning) {
      const interval = setInterval(() => {
        setTimerSeconds(prev => prev + 1);
      }, 1000);
      return () => clearInterval(interval);
    }
  });

  const formatTime = (seconds: number) => {
    const hrs = Math.floor(seconds / 3600);
    const mins = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;
    return `${hrs.toString().padStart(2, '0')}:${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const totalHours = timesheets?.reduce((sum: number, ts: any) => sum + ((ts.hours || 0) / 100), 0) || 0;
  const thisWeekHours = timesheets?.filter((ts: any) => {
    const tsDate = new Date(ts.startTime);
    const now = new Date();
    const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
    return tsDate >= weekAgo && tsDate <= now;
  }).reduce((sum: number, ts: any) => sum + ((ts.hours || 0) / 100), 0) || 0;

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
            <h1 className="text-3xl font-bold tracking-tight">Timesheets</h1>
            <p className="text-muted-foreground mt-2">
              Track time spent on projects and tasks
            </p>
          </div>
          <div className="flex gap-2">
            <Button
              variant={isTimerRunning ? "destructive" : "outline"}
              onClick={toggleTimer}
            >
              {isTimerRunning ? (
                <>
                  <Square className="mr-2 h-4 w-4" />
                  Stop Timer ({formatTime(timerSeconds)})
                </>
              ) : (
                <>
                  <Play className="mr-2 h-4 w-4" />
                  Start Timer
                </>
              )}
            </Button>
            <Dialog open={open} onOpenChange={setOpen}>
              <DialogTrigger asChild>
                <Button>
                  <Plus className="mr-2 h-4 w-4" />
                  Add Entry
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-2xl">
                <DialogHeader>
                  <DialogTitle>Add Timesheet Entry</DialogTitle>
                </DialogHeader>
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="staffId">Staff Member *</Label>
                      <Select
                        value={formData.staffId}
                        onValueChange={(value) => setFormData({ ...formData, staffId: value })}
                        required
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Select staff" />
                        </SelectTrigger>
                        <SelectContent>
                          {staff?.map((member: any) => (
                            <SelectItem key={member.id} value={member.id.toString()}>
                              {member.firstName} {member.lastName}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="date">Date *</Label>
                      <Input
                        id="date"
                        type="date"
                        value={formData.date}
                        onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                        required
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="projectId">Project</Label>
                      <Select
                        value={formData.projectId}
                        onValueChange={(value) => setFormData({ ...formData, projectId: value })}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Select project (optional)" />
                        </SelectTrigger>
                        <SelectContent>
                          {projects?.map((project: any) => (
                            <SelectItem key={project.id} value={project.id.toString()}>
                              {project.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="taskId">Task</Label>
                      <Select
                        value={formData.taskId}
                        onValueChange={(value) => setFormData({ ...formData, taskId: value })}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Select task (optional)" />
                        </SelectTrigger>
                        <SelectContent>
                          {tasks?.map((task: any) => (
                            <SelectItem key={task.id} value={task.id.toString()}>
                              {task.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                  <div className="grid grid-cols-3 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="startTime">Start Time</Label>
                      <Input
                        id="startTime"
                        type="time"
                        value={formData.startTime}
                        onChange={(e) => setFormData({ ...formData, startTime: e.target.value })}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="endTime">End Time</Label>
                      <Input
                        id="endTime"
                        type="time"
                        value={formData.endTime}
                        onChange={(e) => setFormData({ ...formData, endTime: e.target.value })}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="hours">Hours *</Label>
                      <Input
                        id="hours"
                        type="number"
                        step="0.25"
                        value={formData.hours}
                        onChange={(e) => setFormData({ ...formData, hours: e.target.value })}
                        required
                      />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="description">Description</Label>
                    <Textarea
                      id="description"
                      value={formData.description}
                      onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                      placeholder="What did you work on?"
                      rows={3}
                    />
                  </div>
                  <div className="flex justify-end gap-2">
                    <Button type="button" variant="outline" onClick={() => setOpen(false)}>
                      Cancel
                    </Button>
                    <Button type="submit" disabled={createTimesheet.isPending}>
                      {createTimesheet.isPending ? "Adding..." : "Add Entry"}
                    </Button>
                  </div>
                </form>
              </DialogContent>
            </Dialog>
          </div>
        </div>

        {/* Statistics Cards */}
        <div className="grid gap-4 md:grid-cols-3">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Hours</CardTitle>
              <Clock className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{totalHours.toFixed(2)}h</div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">This Week</CardTitle>
              <Calendar className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{thisWeekHours.toFixed(2)}h</div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Entries</CardTitle>
              <Clock className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{timesheets?.length || 0}</div>
            </CardContent>
          </Card>
        </div>

        {/* Timesheets Table */}
        <Card>
          <CardHeader>
            <CardTitle>Time Entries</CardTitle>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Date</TableHead>
                  <TableHead>Staff</TableHead>
                  <TableHead>Project</TableHead>
                  <TableHead>Task</TableHead>
                  <TableHead>Hours</TableHead>
                  <TableHead>Description</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {timesheets && timesheets.length > 0 ? (
                  timesheets.map((timesheet: any) => (
                    <TableRow key={timesheet.id}>
                      <TableCell>{new Date(timesheet.startTime).toLocaleDateString()}</TableCell>
                      <TableCell className="font-medium">
                        Staff #{timesheet.staffId}
                      </TableCell>
                      <TableCell>
                        {timesheet.projectId ? `Project #${timesheet.projectId}` : '-'}
                      </TableCell>
                      <TableCell>
                        {timesheet.taskId ? `Task #${timesheet.taskId}` : '-'}
                      </TableCell>
                      <TableCell>
                        <Badge variant="outline">{((timesheet.hours || 0) / 100).toFixed(2)}h</Badge>
                      </TableCell>
                      <TableCell className="max-w-xs truncate">
                        {timesheet.description || '-'}
                      </TableCell>
                    </TableRow>
                  ))
                ) : (
                  <TableRow>
                    <TableCell colSpan={6} className="text-center text-muted-foreground">
                      No time entries found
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
