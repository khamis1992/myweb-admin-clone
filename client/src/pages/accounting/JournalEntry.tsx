import DashboardLayout from "@/components/DashboardLayout";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Plus } from "lucide-react";

export default function JournalEntry() {
  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold">Journal Entry</h1>
            <p className="text-muted-foreground mt-1">Manual journal entries</p>
          </div>
          <Button><Plus className="h-4 w-4 mr-2" />New Entry</Button>
        </div>
        <Card>
          <CardHeader><CardTitle>Journal Entries</CardTitle></CardHeader>
          <CardContent><div className="text-sm text-muted-foreground">No journal entries found</div></CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}
