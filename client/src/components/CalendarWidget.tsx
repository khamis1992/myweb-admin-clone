import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ChevronLeft, ChevronRight, Calendar as CalendarIcon, CheckSquare, Receipt, Target } from "lucide-react";
import { useState } from "react";
import { trpc } from "@/lib/trpc";
import { useLocation } from "wouter";

interface CalendarEvent {
  id: number;
  title: string;
  date: Date;
  type: 'task' | 'invoice' | 'deadline';
  status?: string;
  relatedId: number;
  description?: string;
}

export function CalendarWidget() {
  const [, navigate] = useLocation();
  const [currentDate, setCurrentDate] = useState(new Date());
  
  const year = currentDate.getFullYear();
  const month = currentDate.getMonth() + 1; // JavaScript months are 0-indexed
  
  const { data: events = [], isLoading } = trpc.dashboard.calendarEvents.useQuery({
    year,
    month,
  });

  // Get month name
  const monthName = currentDate.toLocaleString('default', { month: 'long', year: 'numeric' });

  // Get first day of month and number of days
  const firstDay = new Date(year, month - 1, 1).getDay();
  const daysInMonth = new Date(year, month, 0).getDate();
  
  // Previous/Next month navigation
  const goToPreviousMonth = () => {
    setCurrentDate(new Date(year, month - 2, 1));
  };
  
  const goToNextMonth = () => {
    setCurrentDate(new Date(year, month, 1));
  };

  // Get events for a specific day
  const getEventsForDay = (day: number): CalendarEvent[] => {
    return events.filter((event: any) => {
      const eventDate = new Date(event.date);
      return eventDate.getDate() === day && 
             eventDate.getMonth() === month - 1 && 
             eventDate.getFullYear() === year;
    });
  };

  // Get event icon and color
  const getEventStyle = (type: string) => {
    switch (type) {
      case 'task':
        return { icon: CheckSquare, color: 'text-blue-600', bg: 'bg-blue-100' };
      case 'invoice':
        return { icon: Receipt, color: 'text-orange-600', bg: 'bg-orange-100' };
      case 'deadline':
        return { icon: Target, color: 'text-red-600', bg: 'bg-red-100' };
      default:
        return { icon: CalendarIcon, color: 'text-gray-600', bg: 'bg-gray-100' };
    }
  };

  // Navigate to related item
  const handleEventClick = (event: CalendarEvent) => {
    switch (event.type) {
      case 'task':
        navigate('/tasks');
        break;
      case 'invoice':
        navigate(`/invoices/${event.relatedId}`);
        break;
      case 'deadline':
        navigate('/projects');
        break;
    }
  };

  // Generate calendar grid
  const calendarDays = [];
  
  // Empty cells for days before the first day of the month
  for (let i = 0; i < firstDay; i++) {
    calendarDays.push(<div key={`empty-${i}`} className="h-20 border border-gray-100"></div>);
  }
  
  // Days of the month
  for (let day = 1; day <= daysInMonth; day++) {
    const dayEvents = getEventsForDay(day);
    const isToday = 
      day === new Date().getDate() && 
      month === new Date().getMonth() + 1 && 
      year === new Date().getFullYear();
    
    calendarDays.push(
      <div 
        key={day} 
        className={`h-20 border border-gray-100 p-1 overflow-hidden ${isToday ? 'bg-blue-50 border-blue-300' : ''}`}
      >
        <div className={`text-sm font-medium mb-1 ${isToday ? 'text-blue-600' : 'text-gray-700'}`}>
          {day}
        </div>
        <div className="space-y-0.5">
          {dayEvents.slice(0, 2).map((event: CalendarEvent) => {
            const style = getEventStyle(event.type);
            const Icon = style.icon;
            return (
              <div
                key={event.id}
                onClick={() => handleEventClick(event)}
                className={`text-xs ${style.bg} ${style.color} px-1 py-0.5 rounded cursor-pointer hover:opacity-80 flex items-center gap-1 truncate`}
                title={event.title}
              >
                <Icon className="h-2.5 w-2.5 flex-shrink-0" />
                <span className="truncate">{event.title}</span>
              </div>
            );
          })}
          {dayEvents.length > 2 && (
            <div className="text-xs text-gray-500 px-1">
              +{dayEvents.length - 2} more
            </div>
          )}
        </div>
      </div>
    );
  }

  return (
    <Card className="bg-white border border-gray-200 shadow-sm col-span-full">
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-4">
        <CardTitle className="text-lg font-semibold flex items-center gap-2">
          <CalendarIcon className="h-5 w-5 text-blue-600" />
          Calendar - {monthName}
        </CardTitle>
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={goToPreviousMonth}
            className="h-8 w-8 p-0"
          >
            <ChevronLeft className="h-4 w-4" />
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={goToNextMonth}
            className="h-8 w-8 p-0"
          >
            <ChevronRight className="h-4 w-4" />
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <div className="text-center py-8 text-gray-500">Loading calendar...</div>
        ) : (
          <>
            {/* Day headers */}
            <div className="grid grid-cols-7 mb-2">
              {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => (
                <div key={day} className="text-center text-sm font-semibold text-gray-600 py-2">
                  {day}
                </div>
              ))}
            </div>
            
            {/* Calendar grid */}
            <div className="grid grid-cols-7 gap-0 border-t border-l border-gray-200">
              {calendarDays}
            </div>

            {/* Legend */}
            <div className="mt-4 flex items-center gap-4 text-sm">
              <div className="flex items-center gap-1.5">
                <CheckSquare className="h-4 w-4 text-blue-600" />
                <span className="text-gray-600">Tasks</span>
              </div>
              <div className="flex items-center gap-1.5">
                <Receipt className="h-4 w-4 text-orange-600" />
                <span className="text-gray-600">Invoices</span>
              </div>
              <div className="flex items-center gap-1.5">
                <Target className="h-4 w-4 text-red-600" />
                <span className="text-gray-600">Deadlines</span>
              </div>
            </div>
          </>
        )}
      </CardContent>
    </Card>
  );
}
