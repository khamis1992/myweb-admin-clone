import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { LucideIcon } from "lucide-react";
import { DonutChart } from "@/components/DonutChart";

// Color mapping from Tailwind to hex
const colorMap: Record<string, string> = {
  'text-red-600': '#dc2626',
  'text-orange-600': '#ea580c',
  'text-yellow-600': '#ca8a04',
  'text-green-600': '#16a34a',
  'text-emerald-600': '#059669',
  'text-teal-600': '#0d9488',
  'text-blue-600': '#2563eb',
  'text-purple-600': '#9333ea',
  'text-pink-600': '#db2777',
  'text-gray-600': '#4b5563',
};

interface StatusItem {
  label: string;
  count: number;
  percentage: number;
  icon: LucideIcon;
  color: string;
  bgColor: string;
}

interface StatusOverviewCardProps {
  title: string;
  total: number;
  statuses: StatusItem[];
}

export function StatusOverviewCard({ title, total, statuses }: StatusOverviewCardProps) {
  return (
    <Card className="bg-white border border-gray-200 shadow-sm">
      <CardHeader>
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <CardTitle className="text-lg font-semibold">{title}</CardTitle>
            <p className="text-sm text-muted-foreground">Total: {total}</p>
          </div>
          <DonutChart
            size={80}
            strokeWidth={12}
            segments={statuses.map(status => ({
              value: status.count,
              color: colorMap[status.color] || '#6b7280',
              label: status.label,
            }))}
          />
        </div>
      </CardHeader>
      <CardContent>
        {/* Compact Legend */}
        <div className="mb-4 flex flex-wrap gap-3 text-xs">
          {statuses.slice(0, 3).map((status) => (
            <div key={status.label} className="flex items-center gap-1.5">
              <div
                className="w-2.5 h-2.5 rounded-full"
                style={{ backgroundColor: colorMap[status.color] || '#6b7280' }}
              />
              <span className="text-muted-foreground">{status.label}</span>
            </div>
          ))}
          {statuses.length > 3 && (
            <span className="text-muted-foreground">+{statuses.length - 3} more</span>
          )}
        </div>
        
        <div className="space-y-3">
          {statuses.map((status) => {
            const Icon = status.icon;
            return (
              <div key={status.label} className="flex items-center justify-between">
                <div className="flex items-center gap-3 flex-1">
                  <div className={`p-2 rounded-lg ${status.bgColor}`}>
                    <Icon className={`h-4 w-4 ${status.color}`} />
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-medium">{status.label}</span>
                      <span className="text-sm text-muted-foreground">{status.count}</span>
                    </div>
                    <div className="mt-1 h-2 bg-gray-100 rounded-full overflow-hidden">
                      <div
                        className={`h-full ${status.bgColor} transition-all duration-300`}
                        style={{ width: `${status.percentage}%` }}
                      />
                    </div>
                  </div>
                </div>
                <span className="text-sm font-semibold ml-3 min-w-[3rem] text-right">
                  {status.percentage.toFixed(0)}%
                </span>
              </div>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
}
