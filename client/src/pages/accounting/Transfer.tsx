import DashboardLayout from "@/components/DashboardLayout";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Plus } from "lucide-react";

export default function Transfer() {
  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold">Transfer</h1>
            <p className="text-muted-foreground mt-1">Fund transfers between accounts</p>
          </div>
          <Button><Plus className="h-4 w-4 mr-2" />New Transfer</Button>
        </div>
        <Card>
          <CardHeader><CardTitle>Transfers</CardTitle></CardHeader>
          <CardContent><div className="text-sm text-muted-foreground">No transfers found</div></CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}
