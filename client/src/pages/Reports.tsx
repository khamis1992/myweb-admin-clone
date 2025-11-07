import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  BarChart3,
  TrendingUp,
  DollarSign,
  Users,
  FileText,
  Calendar,
  PieChart,
  Activity,
  Download,
} from "lucide-react";
import { toast } from "sonner";

export default function Reports() {
  const reports = [
    {
      title: "Sales Report",
      description: "Comprehensive sales performance analysis",
      icon: TrendingUp,
      category: "Sales",
    },
    {
      title: "Revenue Report",
      description: "Revenue breakdown and trends",
      icon: DollarSign,
      category: "Financial",
    },
    {
      title: "Customer Report",
      description: "Customer analytics and demographics",
      icon: Users,
      category: "CRM",
    },
    {
      title: "Project Report",
      description: "Project status and completion rates",
      icon: BarChart3,
      category: "Projects",
    },
    {
      title: "Invoice Report",
      description: "Invoice summary and aging analysis",
      icon: FileText,
      category: "Financial",
    },
    {
      title: "Time Report",
      description: "Time tracking and utilization",
      icon: Calendar,
      category: "HR",
    },
    {
      title: "Expense Report",
      description: "Expense analysis by category",
      icon: PieChart,
      category: "Financial",
    },
    {
      title: "Activity Report",
      description: "User activity and system usage",
      icon: Activity,
      category: "System",
    },
  ];

  const handleGenerateReport = (reportTitle: string) => {
    toast.success(`Generating ${reportTitle}...`, {
      description: "Report will be downloaded when ready",
    });
  };

  return (
    <div className="container mx-auto py-6">
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Reports</h1>
          <p className="text-muted-foreground mt-2">
            Business intelligence and analytics reports
          </p>
        </div>

        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {reports.map((report, index) => {
            const Icon = report.icon;
            return (
              <Card key={index} className="hover:shadow-md transition-shadow">
                <CardHeader>
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-primary/10 rounded-lg">
                      <Icon className="h-5 w-5 text-primary" />
                    </div>
                    <div className="flex-1">
                      <CardTitle className="text-lg">{report.title}</CardTitle>
                      <div className="text-xs text-muted-foreground mt-1">
                        {report.category}
                      </div>
                    </div>
                  </div>
                  <CardDescription>{report.description}</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="flex gap-2">
                    <Button
                      onClick={() => toast.info(`Viewing ${report.title}`)}
                      variant="outline"
                      className="flex-1"
                    >
                      View
                    </Button>
                    <Button
                      onClick={() => handleGenerateReport(report.title)}
                      variant="default"
                      size="icon"
                    >
                      <Download className="h-4 w-4" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>

        {/* Custom Report Builder */}
        <Card>
          <CardHeader>
            <CardTitle>Custom Report Builder</CardTitle>
            <CardDescription>
              Create custom reports with your own criteria and filters
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button onClick={() => toast.info("Custom report builder - would open report designer")}>
              <BarChart3 className="mr-2 h-4 w-4" />
              Create Custom Report
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
