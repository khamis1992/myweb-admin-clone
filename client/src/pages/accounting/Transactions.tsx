import DashboardLayout from "@/components/DashboardLayout";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Plus } from "lucide-react";

export default function Transactions() {
  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold">Transactions</h1>
            <p className="text-muted-foreground mt-1">Financial transaction tracking</p>
          </div>
          <Button><Plus className="h-4 w-4 mr-2" />New Transaction</Button>
        </div>
        <Card>
          <CardHeader><CardTitle>Recent Transactions</CardTitle></CardHeader>
          <CardContent><div className="text-sm text-muted-foreground">No transactions found</div></CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}
