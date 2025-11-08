import { getDb } from "./db";
import { tasks, invoices, projects } from "../drizzle/schema";
import { sql, and, gte, lte } from "drizzle-orm";

export interface CalendarEvent {
  id: number;
  title: string;
  date: Date;
  type: 'task' | 'invoice' | 'deadline';
  status?: string;
  relatedId: number;
  description?: string;
}

/**
 * Get calendar events for a specific month
 * Includes: tasks with due dates, invoices due dates, project deadlines
 */
export async function getCalendarEvents(year: number, month: number): Promise<CalendarEvent[]> {
  const db = await getDb();
  if (!db) return [];

  // Calculate start and end dates for the month
  const startDate = new Date(year, month - 1, 1);
  const endDate = new Date(year, month, 0, 23, 59, 59);

  const events: CalendarEvent[] = [];

  try {
    // Get tasks with due dates in this month
    const taskResults = await db
      .select({
        id: tasks.id,
        name: tasks.name,
        dueDate: tasks.dueDate,
        status: tasks.status,
        priority: tasks.priority,
      })
      .from(tasks)
      .where(
        and(
          sql`${tasks.dueDate} >= ${startDate}`,
          sql`${tasks.dueDate} <= ${endDate}`
        )
      );

    taskResults.forEach((task) => {
      if (task.dueDate) {
        events.push({
          id: task.id,
          title: task.name,
          date: new Date(task.dueDate),
          type: 'task',
          status: task.status || undefined,
          relatedId: task.id,
          description: `Priority: ${task.priority || 'Medium'}`,
        });
      }
    });

    // Get invoices with due dates in this month
    const invoiceResults = await db
      .select({
        id: invoices.id,
        number: invoices.number,
        dueDate: invoices.dueDate,
        status: invoices.status,
        total: invoices.total,
      })
      .from(invoices)
      .where(
        and(
          sql`${invoices.dueDate} >= ${startDate}`,
          sql`${invoices.dueDate} <= ${endDate}`
        )
      );

    invoiceResults.forEach((invoice) => {
      if (invoice.dueDate) {
        events.push({
          id: invoice.id,
          title: `Invoice ${invoice.number}`,
          date: new Date(invoice.dueDate),
          type: 'invoice',
          status: invoice.status || undefined,
          relatedId: invoice.id,
          description: `Amount: $${((invoice.total || 0) / 100).toFixed(2)}`,
        });
      }
    });

    // Get project deadlines in this month
    const projectResults = await db
      .select({
        id: projects.id,
        name: projects.name,
        deadline: projects.deadline,
        status: projects.status,
      })
      .from(projects)
      .where(
        and(
          sql`${projects.deadline} >= ${startDate}`,
          sql`${projects.deadline} <= ${endDate}`
        )
      );

    projectResults.forEach((project) => {
      if (project.deadline) {
        events.push({
          id: project.id,
          title: `${project.name} Deadline`,
          date: new Date(project.deadline),
          type: 'deadline',
          status: project.status || undefined,
          relatedId: project.id,
          description: 'Project deadline',
        });
      }
    });

    // Sort events by date
    events.sort((a, b) => a.date.getTime() - b.date.getTime());

    return events;
  } catch (error) {
    console.error('[Calendar] Error fetching events:', error);
    return [];
  }
}
