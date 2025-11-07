import DashboardLayout from "@/components/DashboardLayout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { FileText } from "lucide-react";

export default function AccountingReports() {
  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold">Accounting Reports</h1>
          <p className="text-muted-foreground mt-1">Financial reports</p>
        </div>
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          <Card>
            <CardHeader><CardTitle>Balance Sheet</CardTitle></CardHeader>
            <CardContent><Button variant="outline"><FileText className="h-4 w-4 mr-2" />Generate</Button></CardContent>
          </Card>
          <Card>
            <CardHeader><CardTitle>Income Statement</CardTitle></CardHeader>
            <CardContent><Button variant="outline"><FileText className="h-4 w-4 mr-2" />Generate</Button></CardContent>
          </Card>
          <Card>
            <CardHeader><CardTitle>Cash Flow</CardTitle></CardHeader>
            <CardContent><Button variant="outline"><FileText className="h-4 w-4 mr-2" />Generate</Button></CardContent>
          </Card>
        </div>
      </div>
    </DashboardLayout>
  );
}
