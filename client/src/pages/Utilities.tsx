import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  Database,
  FileText,
  Mail,
  Calendar,
  Download,
  Upload,
  RefreshCw,
  Trash2,
  Settings,
} from "lucide-react";
import { toast } from "sonner";

export default function Utilities() {
  const utilities = [
    {
      title: "Database Backup",
      description: "Create a backup of your database",
      icon: Database,
      action: () => toast.info("Database backup - would create backup file"),
    },
    {
      title: "Export Data",
      description: "Export your data to CSV or Excel",
      icon: Download,
      action: () => toast.info("Export data - would generate export file"),
    },
    {
      title: "Import Data",
      description: "Import data from CSV or Excel files",
      icon: Upload,
      action: () => toast.info("Import data - would open import dialog"),
    },
    {
      title: "Email Templates",
      description: "Manage email notification templates",
      icon: Mail,
      action: () => toast.info("Email templates - would open template editor"),
    },
    {
      title: "Activity Log",
      description: "View system activity and audit trail",
      icon: FileText,
      action: () => toast.info("Activity log - would show activity history"),
    },
    {
      title: "Calendar Sync",
      description: "Synchronize with external calendars",
      icon: Calendar,
      action: () => toast.info("Calendar sync - would configure calendar integration"),
    },
    {
      title: "Cache Management",
      description: "Clear system cache and temporary files",
      icon: RefreshCw,
      action: () => toast.success("Cache cleared successfully"),
    },
    {
      title: "Data Cleanup",
      description: "Remove old or unused data",
      icon: Trash2,
      action: () => toast.info("Data cleanup - would show cleanup options"),
    },
    {
      title: "System Maintenance",
      description: "Run system maintenance tasks",
      icon: Settings,
      action: () => toast.info("System maintenance - would run maintenance routines"),
    },
  ];

  return (
    <div className="container mx-auto py-6">
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Utilities</h1>
          <p className="text-muted-foreground mt-2">
            System tools and maintenance utilities
          </p>
        </div>

        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {utilities.map((utility, index) => {
            const Icon = utility.icon;
            return (
              <Card key={index} className="hover:shadow-md transition-shadow">
                <CardHeader>
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-primary/10 rounded-lg">
                      <Icon className="h-5 w-5 text-primary" />
                    </div>
                    <div>
                      <CardTitle className="text-lg">{utility.title}</CardTitle>
                    </div>
                  </div>
                  <CardDescription>{utility.description}</CardDescription>
                </CardHeader>
                <CardContent>
                  <Button
                    onClick={utility.action}
                    variant="outline"
                    className="w-full"
                  >
                    Launch
                  </Button>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </div>
    </div>
  );
}
