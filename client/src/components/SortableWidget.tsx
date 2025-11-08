import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { GripVertical } from "lucide-react";

interface SortableWidgetProps {
  id: string;
  title: string;
  icon: any;
  color: string;
  bgColor: string;
  value: string | number;
  sparklineData?: number[];
  sparklineColor?: string;
}

export function SortableWidget({ id, title, icon: Icon, color, bgColor, value, sparklineData, sparklineColor }: SortableWidgetProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  };

  return (
    <Card 
      ref={setNodeRef} 
      style={style} 
      className="relative group bg-white border border-gray-200 shadow-sm hover:shadow-md transition-shadow"
    >
      <div
        {...attributes}
        {...listeners}
        className="absolute top-2 left-2 cursor-grab active:cursor-grabbing opacity-0 group-hover:opacity-100 transition-opacity z-10"
      >
        <GripVertical className="h-4 w-4 text-muted-foreground" />
      </div>
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-3 pt-5">
        <div className={`p-2.5 rounded-lg ${bgColor}`}>
          <Icon className={`h-5 w-5 ${color}`} />
        </div>
      </CardHeader>
      <CardContent className="pt-0">
        <div className="flex items-end justify-between gap-3">
          <div className="flex-1">
            <div className="text-2xl font-bold text-gray-900 mb-1">{value}</div>
            <CardTitle className="text-sm font-medium text-gray-600">{title}</CardTitle>
          </div>
          {sparklineData && sparklineData.length > 0 && (
            <div className="flex-shrink-0">
              <svg
                width="80"
                height="40"
                viewBox="0 0 80 40"
                preserveAspectRatio="none"
                className="opacity-80"
              >
                <polyline
                  points={sparklineData.map((value, index) => {
                    const max = Math.max(...sparklineData);
                    const min = Math.min(...sparklineData);
                    const range = max - min || 1;
                    const x = (index / (sparklineData.length - 1)) * 80;
                    const y = 40 - ((value - min) / range) * 40;
                    return `${x},${y}`;
                  }).join(' ')}
                  fill="none"
                  stroke={sparklineColor || color.replace('text-', '#')}
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
