import DashboardLayout from "@/components/DashboardLayout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export default function Registers() {
  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold">Registers</h1>
          <p className="text-muted-foreground mt-1">Account registers</p>
        </div>
        <Card>
          <CardHeader><CardTitle>Account Registers</CardTitle></CardHeader>
          <CardContent><div className="text-sm text-muted-foreground">No registers found</div></CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}
