import { z } from "zod";
import { processRecurringInvoices, generateNextRecurringInvoice } from "./recurring";
import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { getDb } from "./db";
import { systemRouter } from "./_core/systemRouter";
import { protectedProcedure, publicProcedure, router } from "./_core/trpc";
import * as db from "./db";
import { getRoles, getUserRoles } from "./db";
import { notifications } from "../drizzle/schema";
import { eq, and, desc, or, sql } from "drizzle-orm";

export const appRouter = router({
  // Global Search
  globalSearch: router({
    search: protectedProcedure
      .input(z.object({
        query: z.string(),
        limit: z.number().optional(),
      }))
      .query(async ({ input }) => {
        const { globalSearch } = await import("./globalSearch");
        return await globalSearch(input.query, input.limit);
      }),
  }),

  notifications: router({
    list: protectedProcedure.query(async ({ ctx }) => {
      const db = await getDb();
      if (!db) return [];
      const result = await db.select().from(notifications).where(eq(notifications.userId, ctx.user.id)).orderBy(desc(notifications.createdAt)).limit(50);
      return result;
    }),
    unreadCount: protectedProcedure.query(async ({ ctx }) => {
      const db = await getDb();
      if (!db) return 0;
      const result = await db.select().from(notifications).where(and(eq(notifications.userId, ctx.user.id), eq(notifications.isRead, 0)));
      return result.length;
    }),
    markAsRead: protectedProcedure.input(z.object({ id: z.number() })).mutation(async ({ input, ctx }) => {
      const db = await getDb();
      if (!db) return { success: false };
      await db.update(notifications).set({ isRead: 1 }).where(and(eq(notifications.id, input.id), eq(notifications.userId, ctx.user.id)));
      return { success: true };
    }),
    markAllAsRead: protectedProcedure.mutation(async ({ ctx }) => {
      const db = await getDb();
      if (!db) return { success: false };
      await db.update(notifications).set({ isRead: 1 }).where(eq(notifications.userId, ctx.user.id));
      return { success: true };
    }),
    create: protectedProcedure.input(z.object({
      title: z.string(),
      message: z.string(),
      type: z.enum(["info", "success", "warning", "error"]).optional(),
      module: z.string().optional(),
      relatedId: z.number().optional(),
    })).mutation(async ({ input, ctx }) => {
      const db = await getDb();
      if (!db) return { success: false };
      await db.insert(notifications).values({
        userId: ctx.user.id,
        title: input.title,
        message: input.message,
        type: input.type || "info",
        module: input.module,
        relatedId: input.relatedId,
        isRead: 0,
      });
      return { success: true };
    }),
  }),
  system: systemRouter,
  
  auth: router({
    me: publicProcedure.query(opts => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return {
        success: true,
      } as const;
    }),
  }),

  // =====================================================
  // USER PREFERENCES
  // =====================================================
  preferences: router({
    get: protectedProcedure.query(async ({ ctx }) => {
      return await db.getUserPreferences(ctx.user.id);
    }),
    
    setTourCompleted: protectedProcedure
      .input(z.object({ completed: z.boolean() }))
      .mutation(async ({ input, ctx }) => {
        await db.setTourCompleted(ctx.user.id, input.completed);
        return { success: true };
      }),
  }),

  // =====================================================
  // DASHBOARD
  // =====================================================
  dashboard: router({
    stats: protectedProcedure.query(async () => {
      return await db.getDashboardStats();
    }),
    
    recentActivity: protectedProcedure.query(async () => {
      return await db.getRecentActivity(10);
    }),
    
    // Get calendar events for a specific month
    calendarEvents: protectedProcedure
      .input(z.object({
        year: z.number(),
        month: z.number().min(1).max(12),
      }))
      .query(async ({ input }) => {
        const { getCalendarEvents } = await import('./calendarEvents');
        return await getCalendarEvents(input.year, input.month);
      }),
    
    // Get all presets for the current user
    getPresets: protectedProcedure.query(async ({ ctx }) => {
      const presets = await db.getDashboardPresets(ctx.user.id);
      return presets.map(p => ({
        id: p.id,
        name: p.name,
        visibleWidgets: JSON.parse(p.visibleWidgets),
        widgetOrder: JSON.parse(p.widgetOrder),
        isDefault: p.isDefault,
      }));
    }),
    
    // Get the default preset
    getDefaultPreset: protectedProcedure.query(async ({ ctx }) => {
      const preset = await db.getDefaultPreset(ctx.user.id);
      if (!preset) return null;
      return {
        id: preset.id,
        name: preset.name,
        visibleWidgets: JSON.parse(preset.visibleWidgets),
        widgetOrder: JSON.parse(preset.widgetOrder),
        isDefault: preset.isDefault,
      };
    }),
    
    // Create a new preset
    createPreset: protectedProcedure
      .input(z.object({
        name: z.string(),
        visibleWidgets: z.array(z.string()),
        widgetOrder: z.array(z.string()),
        isDefault: z.boolean().optional(),
      }))
      .mutation(async ({ input, ctx }) => {
        await db.createDashboardPreset(
          ctx.user.id,
          input.name,
          input.visibleWidgets,
          input.widgetOrder,
          input.isDefault || false
        );
        return { success: true };
      }),
    
    // Update an existing preset
    updatePreset: protectedProcedure
      .input(z.object({
        id: z.number(),
        name: z.string().optional(),
        visibleWidgets: z.array(z.string()).optional(),
        widgetOrder: z.array(z.string()).optional(),
        isDefault: z.boolean().optional(),
      }))
      .mutation(async ({ input }) => {
        await db.updateDashboardPreset(
          input.id,
          input.name,
          input.visibleWidgets,
          input.widgetOrder,
          input.isDefault
        );
        return { success: true };
      }),
    
    // Delete a preset
    deletePreset: protectedProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ input }) => {
        await db.deleteDashboardPreset(input.id);
        return { success: true };
      }),
  }),

  // =====================================================
  // STAFF MANAGEMENT
  // =====================================================
  staff: router({
    list: protectedProcedure.query(async () => {
      return await db.getAllStaff();
    }),
    
    getById: protectedProcedure
      .input(z.object({ id: z.number() }))
      .query(async ({ input }) => {
        return await db.getStaffById(input.id);
      }),
    
    create: protectedProcedure
      .input(z.object({
        firstName: z.string(),
        lastName: z.string(),
        email: z.string().email(),
        phone: z.string().optional(),
        position: z.string().optional(),
        department: z.string().optional(),
        active: z.boolean().optional(),
      }))
      .mutation(async ({ input }) => {
        return await db.createStaff(input);
      }),
    
    update: protectedProcedure
      .input(z.object({
        id: z.number(),
        firstName: z.string().optional(),
        lastName: z.string().optional(),
        email: z.string().email().optional(),
        phone: z.string().optional(),
        position: z.string().optional(),
        department: z.string().optional(),
        active: z.boolean().optional(),
      }))
      .mutation(async ({ input }) => {
        const { id, ...data } = input;
        await db.updateStaff(id, data);
        return { success: true };
      }),
    
    delete: protectedProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ input }) => {
        await db.deleteStaff(input.id);
        return { success: true };
      }),
  }),

  // =====================================================
  // CUSTOMER MANAGEMENT
  // =====================================================
  customers: router({
    list: protectedProcedure.query(async () => {
      return await db.getAllCustomers();
    }),
    
    stats: protectedProcedure.query(async () => {
      const customers = await db.getAllCustomers();
      const total = customers.length;
      const active = customers.filter(c => c.active !== false).length;
      const inactive = customers.filter(c => c.active === false).length;
      
      // Calculate VIP customers (customers with high transaction volume)
      // For now, use a simple heuristic - customers with groups containing 'VIP' or 'Premium'
      const vip = customers.filter(c => {
        const groups = c.groups ? JSON.parse(c.groups as string) : [];
        return groups.some((g: string) => g.toLowerCase().includes('vip') || g.toLowerCase().includes('premium'));
      }).length;
      
      return {
        total,
        active,
        inactive,
        vip,
        activePercentage: total > 0 ? (active / total) * 100 : 0,
        inactivePercentage: total > 0 ? (inactive / total) * 100 : 0,
        vipPercentage: total > 0 ? (vip / total) * 100 : 0,
      };
    }),
    
    getById: protectedProcedure
      .input(z.object({ id: z.number() }))
      .query(async ({ input }) => {
        return await db.getCustomerById(input.id);
      }),
    
    create: protectedProcedure
      .input(z.object({
        // Profile Tab
        company: z.string(),
        vatNumber: z.string().optional(),
        phone: z.string().optional(),
        website: z.string().optional(),
        groups: z.string().optional(),
        currency: z.string().optional(),
        defaultLanguage: z.string().optional(),
        address: z.string().optional(),
        city: z.string().optional(),
        state: z.string().optional(),
        zipCode: z.string().optional(),
        country: z.string().optional(),
        // Billing & Shipping Tab
        billingStreet: z.string().optional(),
        billingCity: z.string().optional(),
        billingState: z.string().optional(),
        billingZip: z.string().optional(),
        billingCountry: z.string().optional(),
        shippingStreet: z.string().optional(),
        shippingCity: z.string().optional(),
        shippingState: z.string().optional(),
        shippingZip: z.string().optional(),
        shippingCountry: z.string().optional(),
        // Contacts
        contacts: z.array(z.object({
          firstName: z.string(),
          lastName: z.string(),
          email: z.string(),
          phone: z.string(),
          position: z.string(),
          isPrimary: z.boolean(),
        })).optional(),
        active: z.boolean().optional(),
      }))
      .mutation(async ({ input, ctx }) => {
        return await db.createCustomer(input);
      }),
    
    update: protectedProcedure
      .input(z.object({
        id: z.number(),
        company: z.string().optional(),
        vatNumber: z.string().optional(),
        phone: z.string().optional(),
        website: z.string().optional(),
        address: z.string().optional(),
        city: z.string().optional(),
        state: z.string().optional(),
        zipCode: z.string().optional(),
        country: z.string().optional(),
        active: z.boolean().optional(),
      }))
      .mutation(async ({ input }) => {
        const { id, ...data } = input;
        await db.updateCustomer(id, data);
        return { success: true };
      }),
    
    delete: protectedProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ input }) => {
        await db.deleteCustomer(input.id);
        return { success: true };
      }),
    
    getContacts: protectedProcedure
      .input(z.object({ customerId: z.number() }))
      .query(async ({ input }) => {
        return await db.getCustomerContacts(input.customerId);
      }),
    
    listGroups: protectedProcedure.query(async () => {
      return await db.getAllCustomerGroups();
    }),
    
    createGroup: protectedProcedure
      .input(z.object({
        name: z.string(),
        description: z.string().optional(),
        color: z.string().optional(),
      }))
      .mutation(async ({ input }) => {
        await db.createCustomerGroup(input);
        return { success: true };
      }),
    
    updateGroup: protectedProcedure
      .input(z.object({
        id: z.number(),
        name: z.string(),
        description: z.string().optional(),
        color: z.string().optional(),
      }))
      .mutation(async ({ input }) => {
        const { id, ...data } = input;
        await db.updateCustomerGroup(id, data);
        return { success: true };
      }),
    
    deleteGroup: protectedProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ input }) => {
        await db.deleteCustomerGroup(input.id);
        return { success: true };
      }),
    
    bulkDeleteGroups: protectedProcedure
      .input(z.object({ ids: z.array(z.number()) }))
      .mutation(async ({ input }) => {
        await db.bulkDeleteCustomerGroups(input.ids);
        return { success: true };
      }),
    
    assignToGroup: protectedProcedure
      .input(z.object({
        customerId: z.number(),
        groupId: z.number(),
      }))
      .mutation(async ({ input }) => {
        return await db.assignCustomerToGroup(input.customerId, input.groupId);
      }),
    
    removeFromGroup: protectedProcedure
      .input(z.object({
        customerId: z.number(),
        groupId: z.number(),
      }))
      .mutation(async ({ input }) => {
        return await db.removeCustomerFromGroup(input.customerId, input.groupId);
      }),
    
    getCustomerGroups: protectedProcedure
      .input(z.object({ customerId: z.number() }))
      .query(async ({ input }) => {
        return await db.getCustomerGroups(input.customerId);
      }),
  }),

  // =====================================================
  // PROJECT MANAGEMENT
  // =====================================================
  projects: router({
    list: protectedProcedure.query(async () => {
      return await db.getAllProjects();
    }),
    
    stats: protectedProcedure.query(async () => {
      const projects = await db.getAllProjects();
      const total = projects.length;
      const notStarted = projects.filter(p => p.status === "Not Started").length;
      const inProgress = projects.filter(p => p.status === "In Progress").length;
      const onHold = projects.filter(p => p.status === "On Hold").length;
      const finished = projects.filter(p => p.status === "Finished").length;
      const cancelled = projects.filter(p => p.status === "Cancelled").length;
      
      return {
        total,
        notStarted,
        inProgress,
        onHold,
        finished,
        cancelled,
        active: inProgress,
        completed: finished,
      };
    }),
    
    getById: protectedProcedure
      .input(z.object({ id: z.number() }))
      .query(async ({ input }) => {
        return await db.getProjectById(input.id);
      }),
    
    create: protectedProcedure
      .input(z.object({
        name: z.string(),
        customerId: z.number(),
        billingType: z.enum(["Fixed Rate", "Project Hours", "Task Hours"]).default("Fixed Rate"),
        status: z.enum(["Not Started", "In Progress", "On Hold", "Cancelled", "Finished"]).default("Not Started"),
        totalRate: z.number().optional(),
        ratePerHour: z.number().optional(),
        estimatedHours: z.number().optional(),
        startDate: z.string(),
        deadline: z.string().optional(),
        tags: z.string().optional(),
        description: z.string().optional(),
        sendCreatedEmail: z.boolean().optional(),
        members: z.array(z.number()).optional(),
      }))
      .mutation(async ({ input, ctx }) => {
        const { startDate, deadline, members, ...data } = input;
        const projectId = await db.createProject({
          ...data,
          startDate: new Date(startDate),
          ...(deadline && { deadline: new Date(deadline) }),
          createdBy: ctx.user?.id,
        });
        
        // Handle members
        if (members && members.length > 0) {
          // TODO: Insert into projectMembers table
        }
        
        return projectId;
      }),
    
    update: protectedProcedure
      .input(z.object({
        id: z.number(),
        name: z.string().optional(),
        description: z.string().optional(),
        customerId: z.number().optional(),
        billingType: z.enum(["Fixed Rate", "Project Hours", "Task Hours"]).optional(),
        status: z.enum(["Not Started", "In Progress", "On Hold", "Cancelled", "Finished"]).optional(),
        totalRate: z.number().optional(),
        ratePerHour: z.number().optional(),
        estimatedHours: z.number().optional(),
        startDate: z.string().optional(),
        deadline: z.string().optional(),
        tags: z.string().optional(),
        sendCreatedEmail: z.boolean().optional(),
      }))
      .mutation(async ({ input }) => {
        const { id, startDate, deadline, ...data } = input;
        await db.updateProject(id, {
          ...data,
          ...(startDate && { startDate: new Date(startDate) }),
          ...(deadline && { deadline: new Date(deadline) }),
        });
        return { success: true };
      }),
    
    delete: protectedProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ input }) => {
        await db.deleteProject(input.id);
        return { success: true };
      }),
  }),

  // =====================================================
  // TASK MANAGEMENT
  // =====================================================
  tasks: router({
    list: protectedProcedure.query(async () => {
      return await db.getAllTasks();
    }),
    
    getById: protectedProcedure
      .input(z.object({ id: z.number() }))
      .query(async ({ input }) => {
        return await db.getTaskById(input.id);
      }),
    
    getByProject: protectedProcedure
      .input(z.object({ projectId: z.number() }))
      .query(async ({ input }) => {
        return await db.getTasksByProject(input.projectId);
      }),
    
    create: protectedProcedure
      .input(z.object({
        name: z.string(),
        description: z.string().optional(),
        relatedTo: z.string().optional(),
        relatedId: z.number().optional(),
        projectId: z.number().optional(),
        hourlyRate: z.number().optional(),
        startDate: z.string(),
        dueDate: z.string().optional(),
        priority: z.enum(["Low", "Medium", "High", "Urgent"]).default("Medium"),
        repeatEvery: z.string().optional(),
        assignedTo: z.array(z.number()).optional(),
        followers: z.array(z.number()).optional(),
        tags: z.string().optional(),
        billable: z.boolean().optional(),
        isPublic: z.boolean().optional(),
        status: z.enum(["Not Started", "In Progress", "Testing", "Awaiting Feedback", "Complete"]).default("Not Started"),
      }))
      .mutation(async ({ input, ctx }) => {
        const { startDate, dueDate, assignedTo, followers, ...data } = input;
        const result = await db.createTask({
          ...data,
          startDate: new Date(startDate),
          ...(dueDate && { dueDate: new Date(dueDate) }),
          createdBy: ctx.user?.id,
        });
        
        const taskId = Number((result as any).insertId);
        
        // Handle assignees
        if (assignedTo && assignedTo.length > 0) {
          await db.addTaskAssignees(taskId, assignedTo);
        }
        
        // Handle followers
        if (followers && followers.length > 0) {
          await db.addTaskFollowers(taskId, followers);
        }
        
        return { id: taskId, success: true };
      }),
    
    update: protectedProcedure
      .input(z.object({
        id: z.number(),
        name: z.string().optional(),
        description: z.string().optional(),
        relatedTo: z.string().optional(),
        relatedId: z.number().optional(),
        projectId: z.number().optional(),
        hourlyRate: z.number().optional(),
        startDate: z.string().optional(),
        dueDate: z.string().optional(),
        priority: z.enum(["Low", "Medium", "High", "Urgent"]).optional(),
        repeatEvery: z.string().optional(),
        tags: z.string().optional(),
        billable: z.boolean().optional(),
        isPublic: z.boolean().optional(),
        status: z.enum(["Not Started", "In Progress", "Testing", "Awaiting Feedback", "Complete"]).optional(),
        assignedTo: z.array(z.number()).optional(),
        followers: z.array(z.number()).optional(),
      }))
      .mutation(async ({ input }) => {
        const { id, startDate, dueDate, assignedTo, followers, ...data } = input;
        await db.updateTask(id, {
          ...data,
          ...(startDate && { startDate: new Date(startDate) }),
          ...(dueDate && { dueDate: new Date(dueDate) }),
        });
        
        // Update assignees if provided
        if (assignedTo !== undefined) {
          await db.replaceTaskAssignees(id, assignedTo);
        }
        
        // Update followers if provided
        if (followers !== undefined) {
          await db.replaceTaskFollowers(id, followers);
        }
        
        return { success: true };
      }),
    
    delete: protectedProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ input }) => {
        await db.deleteTask(input.id);
        return { success: true };
      }),
  }),

  // =====================================================
  // INVOICE MANAGEMENT
  // =====================================================
  invoices: router({
    list: protectedProcedure
      .input(z.object({ status: z.string().optional() }).optional())
      .query(async ({ input }) => {
        return await db.getAllInvoices(input?.status);
      }),
    
    stats: protectedProcedure.query(async () => {
      return await db.getInvoiceStats();
    }),
    
    getById: protectedProcedure
      .input(z.object({ id: z.number() }))
      .query(async ({ input }) => {
        return await db.getInvoiceById(input.id);
      }),
    
    getItems: protectedProcedure
      .input(z.object({ invoiceId: z.number() }))
      .query(async ({ input }) => {
        return await db.getInvoiceItems(input.invoiceId);
      }),
    
    create: protectedProcedure
      .input(z.object({
        number: z.string(),
        customerId: z.number(),
        projectId: z.number().optional(),
        status: z.enum(["Draft", "Not Sent", "Sent", "Unpaid", "Partially Paid", "Paid", "Overdue", "Cancelled"]).optional(),
        date: z.string(),
        dueDate: z.string(),
        subtotal: z.number().optional(),
        total: z.number().optional(),
        currency: z.string().optional(),
        terms: z.string().optional(),
        clientNote: z.string().optional(),
      }))
      .mutation(async ({ input, ctx }) => {
        return await db.createInvoice({
          ...input,
          date: new Date(input.date),
          dueDate: new Date(input.dueDate),
          createdBy: ctx.user?.id,
        });
      }),
    
    update: protectedProcedure
      .input(z.object({
        id: z.number(),
        status: z.enum(["Draft", "Not Sent", "Sent", "Unpaid", "Partially Paid", "Paid", "Overdue", "Cancelled"]).optional(),
        subtotal: z.number().optional(),
        total: z.number().optional(),
        terms: z.string().optional(),
        clientNote: z.string().optional(),
      }))
      .mutation(async ({ input }) => {
        const { id, ...data } = input;
        await db.updateInvoice(id, data);
        return { success: true };
      }),
    
    delete: protectedProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ input }) => {
        await db.deleteInvoice(input.id);
        return { success: true };
      }),
    
    processRecurring: protectedProcedure
      .mutation(async () => {
        return await processRecurringInvoices();
      }),
    generateNext: protectedProcedure
      .input(z.object({ invoiceId: z.number() }))
      .mutation(async ({ input }) => {
        return await generateNextRecurringInvoice(input.invoiceId);
      }),
    sendEmail: protectedProcedure
      .input(z.object({
        invoiceId: z.number(),
        to: z.string().email(),
        cc: z.array(z.string().email()).optional(),
        subject: z.string(),
        message: z.string(),
        attachPDF: z.boolean().default(true),
      }))
      .mutation(async ({ input }) => {
        // TODO: Implement actual email sending logic
        // For now, just log and return success
        console.log("Sending invoice email:", input);
        
        // In production, you would:
        // 1. Get invoice data
        // 2. Generate PDF if attachPDF is true
        // 3. Send email using email service (SendGrid, AWS SES, etc.)
        // 4. Log email sent event in database
        
        return { success: true, message: "Email sent successfully (simulated)" };
      }),
    
    generatePDF: protectedProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ input }) => {
        const { generateInvoicePDF } = await import("./pdfGenerator");
        
        // Get invoice data
        const invoice = await db.getInvoiceById(input.id);
        if (!invoice) throw new Error("Invoice not found");
        
        // Get customer data
        const customer = await db.getCustomerById(invoice.customerId);
        
        // Get line items
        const lineItems = await db.getInvoiceItems(input.id);
        
        // Prepare data for PDF
        const pdfData = {
          number: invoice.number || "",
          date: invoice.date?.toString() || new Date().toISOString(),
          dueDate: invoice.dueDate?.toString(),
          status: invoice.status || "Draft",
          customerName: customer?.company || "Unknown Customer",
          customerEmail: customer?.email,
          customerAddress: customer?.address,
          subtotal: invoice.subtotal || 0,
          totalTax: invoice.totalTax || 0,
          discountTotal: invoice.discountTotal,
          adjustment: invoice.adjustment,
          total: invoice.total || 0,
          lineItems: lineItems.map(item => ({
            description: item.description || "",
            quantity: item.quantity || 0,
            rate: item.rate || 0,
            amount: item.amount || 0,
          })),
          clientNote: invoice.clientNote,
          terms: invoice.terms,
          currency: invoice.currency,
        };
        
        // Generate PDF
        const pdfBuffer = generateInvoicePDF(pdfData);
        
        // Return base64 encoded PDF
        return {
          success: true,
          pdf: pdfBuffer.toString('base64'),
          filename: `Invoice-${invoice.number}.pdf`,
        };
      }),
  }),

  // =====================================================
  // PAYMENT MANAGEMENT
  // =====================================================
  payments: router({
    list: protectedProcedure.query(async () => {
      const database = await getDb();
      if (!database) return [];
      const { payments } = await import("../drizzle/schema");
      const result = await database.select().from(payments);
      return result;
    }),
    
    getByInvoice: protectedProcedure
      .input(z.object({ invoiceId: z.number() }))
      .query(async ({ input }) => {
        const database = await getDb();
        if (!database) return [];
        const { payments } = await import("../drizzle/schema");
        const { eq } = await import("drizzle-orm");
        const result = await database.select().from(payments).where(eq(payments.invoiceId, input.invoiceId));
        return result;
      }),
    
    create: protectedProcedure
      .input(z.object({
        invoiceId: z.number(),
        amount: z.number(),
        paymentDate: z.string(),
        paymentMode: z.string(),
        transactionId: z.string().optional(),
        note: z.string().optional(),
      }))
      .mutation(async ({ input }) => {
        const database = await getDb();
        if (!database) throw new Error("Database not available");
        const { payments, invoices } = await import("../drizzle/schema");
        const { eq, sql } = await import("drizzle-orm");
        
        // Insert payment
        const result = await database.insert(payments).values(input);
        
        // Get invoice and calculate total paid
        const invoice = await database.select().from(invoices).where(eq(invoices.id, input.invoiceId)).limit(1);
        if (invoice.length === 0) throw new Error("Invoice not found");
        
        const totalPaid = await database
          .select({ total: sql<number>`COALESCE(SUM(${payments.amount}), 0)` })
          .from(payments)
          .where(eq(payments.invoiceId, input.invoiceId));
        
        const amountPaid = totalPaid[0]?.total || 0;
        const invoiceTotal = invoice[0].total || 0;
        
        // Update invoice status
        let newStatus = invoice[0].status;
        if (amountPaid >= invoiceTotal) {
          newStatus = "Paid";
        } else if (amountPaid > 0) {
          newStatus = "Partially Paid";
        }
        
        await database.update(invoices)
          .set({ status: newStatus })
          .where(eq(invoices.id, input.invoiceId));
        
        return { success: true, id: result[0].insertId };
      }),
  }),

  // =====================================================
  // CREDIT NOTES MANAGEMENT
  // =====================================================
  creditNotes: router({
    list: protectedProcedure.query(async () => {
      const database = await getDb();
      if (!database) return [];
      const { creditNotes } = await import("../drizzle/schema");
      const result = await database.select().from(creditNotes);
      return result;
    }),
    
    create: protectedProcedure
      .input(z.object({
        number: z.string(),
        customerId: z.number(),
        invoiceId: z.number().optional(),
        status: z.enum(["Open", "Closed", "Void"]).default("Open"),
        date: z.date(),
        subtotal: z.number().default(0),
        total: z.number(),
        clientNote: z.string().optional(),
      }))
      .mutation(async ({ input }) => {
        const database = await getDb();
        if (!database) throw new Error("Database not available");
        const { creditNotes } = await import("../drizzle/schema");
        const result = await database.insert(creditNotes).values(input);
        return { success: true, id: result[0].insertId };
      }),
  }),

  // =====================================================
  // ESTIMATE MANAGEMENT
  // =====================================================
  estimates: router({
    list: protectedProcedure.query(async () => {
      return await db.getAllEstimates();
    }),
    
    stats: protectedProcedure.query(async () => {
      const estimates = await db.getAllEstimates();
      const total = estimates.length;
      const draft = estimates.filter(e => e.status === "Draft").length;
      const sent = estimates.filter(e => e.status === "Sent").length;
      const accepted = estimates.filter(e => e.status === "Accepted").length;
      const declined = estimates.filter(e => e.status === "Declined").length;
      const expired = estimates.filter(e => e.status === "Expired").length;
      
      return {
        total,
        draft,
        sent,
        accepted,
        declined,
        expired,
        draftPercentage: total > 0 ? (draft / total) * 100 : 0,
        sentPercentage: total > 0 ? (sent / total) * 100 : 0,
        acceptedPercentage: total > 0 ? (accepted / total) * 100 : 0,
        declinedPercentage: total > 0 ? (declined / total) * 100 : 0,
        expiredPercentage: total > 0 ? (expired / total) * 100 : 0,
      };
    }),
    
    getById: protectedProcedure
      .input(z.object({ id: z.number() }))
      .query(async ({ input }) => {
        return await db.getEstimateById(input.id);
      }),
    
    create: protectedProcedure
      .input(z.object({
        customerId: z.number(),
        estimateNumber: z.string(),
        estimateDate: z.string(),
        expiryDate: z.string(),
        currency: z.string(),
        saleAgent: z.string().optional(),
        tags: z.string().optional(),
        recurring: z.boolean(),
        discountType: z.string(),
        discountValue: z.number(),
        adminNote: z.string().optional(),
        clientNote: z.string().optional(),
        terms: z.string().optional(),
        subtotal: z.number(),
        tax: z.number(),
        discount: z.number(),
        total: z.number(),
        status: z.string(),
        lineItems: z.array(z.any()).optional(),
      }))
      .mutation(async ({ input }) => {
        const estimate = await db.createEstimate(input);
        return estimate;
      }),
    
    delete: protectedProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ input }) => {
        await db.deleteEstimate(input.id);
        return { success: true };
      }),
    
    convertToInvoice: protectedProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ input }) => {
        const estimate = await db.getEstimateById(input.id);
        if (!estimate) throw new Error("Estimate not found");
        
        // Create invoice from estimate
        const invoice = await db.createInvoice({
          customerId: estimate.customerId,
          number: `INV-${estimate.number}`,
          total: estimate.total,
          clientNote: estimate.clientNote,
          status: "Draft",
          date: new Date(),
          dueDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
        });
        
        return invoice;
      }),
    
    generatePDF: protectedProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ input }) => {
        const { generateEstimatePDF } = await import("./pdfGenerator");
        
        // Get estimate data
        const estimate = await db.getEstimateById(input.id);
        if (!estimate) throw new Error("Estimate not found");
        
        // Get customer data
        const customer = await db.getCustomerById(estimate.customerId);
        
        // Get line items (assuming similar structure to invoices)
        // For now, use empty array as placeholder
        const lineItems: any[] = [];
        
        // Prepare data for PDF
        const pdfData = {
          number: estimate.number || "",
          date: estimate.date?.toString() || new Date().toISOString(),
          expiryDate: estimate.expiryDate?.toString(),
          status: estimate.status || "Draft",
          customerName: customer?.company || "Unknown Customer",
          customerEmail: customer?.email,
          customerAddress: customer?.address,
          subtotal: estimate.subtotal || 0,
          totalTax: estimate.totalTax || 0,
          discountTotal: estimate.discountTotal,
          adjustment: estimate.adjustment,
          total: estimate.total || 0,
          lineItems: lineItems.map(item => ({
            description: item.description || "",
            quantity: item.quantity || 0,
            rate: item.rate || 0,
            amount: item.amount || 0,
          })),
          clientNote: estimate.clientNote,
          terms: estimate.terms,
          currency: estimate.currency,
        };
        
        // Generate PDF
        const pdfBuffer = generateEstimatePDF(pdfData);
        
        // Return base64 encoded PDF
        return {
          success: true,
          pdf: pdfBuffer.toString('base64'),
          filename: `Estimate-${estimate.number}.pdf`,
        };
      }),
  }),

  // =====================================================
  // PROPOSAL MANAGEMENT
  // =====================================================
  proposals: router({
    list: protectedProcedure.query(async () => {
      return await db.getAllProposals();
    }),
    
    getById: protectedProcedure
      .input(z.object({ id: z.number() }))
      .query(async ({ input }) => {
        return await db.getProposalById(input.id);
      }),
  }),

  // =====================================================
  // TICKET MANAGEMENT
  // =====================================================
  tickets: router({
    list: protectedProcedure.query(async () => {
      return await db.getAllTickets();
    }),
    
    getById: protectedProcedure
      .input(z.object({ id: z.number() }))
      .query(async ({ input }) => {
        return await db.getTicketById(input.id);
      }),
    
    getReplies: protectedProcedure
      .input(z.object({ ticketId: z.number() }))
      .query(async ({ input }) => {
        return await db.getTicketReplies(input.ticketId);
      }),
    
    create: protectedProcedure
      .input(z.object({
        ticketNumber: z.string(),
        subject: z.string(),
        customerId: z.number().optional(),
        departmentId: z.number(),
        status: z.enum(["Open", "In Progress", "Answered", "On Hold", "Closed"]).optional(),
        priority: z.enum(["Low", "Medium", "High", "Urgent"]).optional(),
      }))
      .mutation(async ({ input, ctx }) => {
        return await db.createTicket({
          ...input,
          createdBy: ctx.user?.id,
        });
      }),
    
    update: protectedProcedure
      .input(z.object({
        id: z.number(),
        status: z.enum(["Open", "In Progress", "Answered", "On Hold", "Closed"]).optional(),
        priority: z.enum(["Low", "Medium", "High", "Urgent"]).optional(),
        assignedTo: z.number().optional(),
      }))
      .mutation(async ({ input }) => {
        const { id, ...data } = input;
        await db.updateTicket(id, data);
        return { success: true };
      }),
  }),

  // =====================================================
  // TIMESHEET MANAGEMENT
  // =====================================================
  timesheets: router({
    list: protectedProcedure.query(async () => {
      return await db.getAllTimesheets();
    }),
    
    getByStaff: protectedProcedure
      .input(z.object({ staffId: z.number() }))
      .query(async ({ input }) => {
        return await db.getTimesheetsByStaff(input.staffId);
      }),
    
    create: protectedProcedure
      .input(z.object({
        staffId: z.number(),
        projectId: z.number().optional(),
        taskId: z.number().optional(),
        date: z.date(),
        startTime: z.string(),
        endTime: z.string(),
        hours: z.number(),
        description: z.string().optional(),
      }))
      .mutation(async ({ input }) => {
        const database = await getDb();
        if (!database) throw new Error("Database not available");
        const { timesheets } = await import("../drizzle/schema");
        // Parse time strings to create timestamps
        const dateStr = input.date.toISOString().split('T')[0];
        const startTimestamp = new Date(`${dateStr}T${input.startTime}:00`);
        const endTimestamp = new Date(`${dateStr}T${input.endTime}:00`);
        
        const result = await database.insert(timesheets).values({
          staffId: input.staffId,
          projectId: input.projectId,
          taskId: input.taskId,
          startTime: startTimestamp,
          endTime: endTimestamp,
          hours: Math.round(input.hours * 100), // Store as hundredths
          description: input.description,
        });
        return { success: true, id: result[0].insertId };
      }),
  }),

  // =====================================================
  // LEAD MANAGEMENT
  // =====================================================
  leads: router({
    list: protectedProcedure.query(async () => {
      return await db.getAllLeads();
    }),
    
    getById: protectedProcedure
      .input(z.object({ id: z.number() }))
      .query(async ({ input }) => {
        return await db.getLeadById(input.id);
      }),
    

  }),

  // =====================================================
  // KNOWLEDGE BASE
  // =====================================================
  kb: router({
    articles: protectedProcedure.query(async () => {
      return await db.getAllArticles();
    }),
    
    getBySlug: protectedProcedure
      .input(z.object({ slug: z.string() }))
      .query(async ({ input }) => {
        return await db.getArticleBySlug(input.slug);
      }),
  }),

  // =====================================================
  // SETTINGS & CONFIGURATION
  // =====================================================
  settings: router({
    list: protectedProcedure.query(async () => {
      return await db.getAllSettings();
    }),
    
    getByKey: protectedProcedure
      .input(z.object({ key: z.string() }))
      .query(async ({ input }) => {
        return await db.getSettingByKey(input.key);
      }),
  }),

  taxRates: router({
    list: protectedProcedure.query(async () => {
      return await db.getAllTaxRates();
    }),
  }),

  items: router({
    list: protectedProcedure.query(async () => {
      return await db.getAllItems();
    }),
    
    create: protectedProcedure
      .input(z.object({
        description: z.string(),
        longDescription: z.string().optional(),
        rate: z.number(),
        taxRateId: z.number().optional(),
        unit: z.string().optional(),
      }))
      .mutation(async ({ input }) => {
        const database = await getDb();
        if (!database) throw new Error("Database not available");
        const { items } = await import("../drizzle/schema");
        const result = await database.insert(items).values(input);
        return { success: true, id: result[0].insertId };
      }),
  }),

  expenses: router({
    list: protectedProcedure.query(async () => {
      const database = await getDb();
      if (!database) return [];
      const { expenses } = await import("../drizzle/schema");
      return await database.select().from(expenses);
    }),
    
    create: protectedProcedure
      .input(z.object({
        expenseDate: z.date(),
        category: z.string(),
        amount: z.number(),
        note: z.string().optional(),
        paymentMode: z.string(),
      }))
      .mutation(async ({ input }) => {
        const database = await getDb();
        if (!database) throw new Error("Database not available");
        const { expenses } = await import("../drizzle/schema");
        const result = await database.insert(expenses).values({
          ...input,
          amount: input.amount.toString(),
        });
        return { success: true, id: result[0].insertId };
      }),
  }),

  ticketDepartments: router({
    list: protectedProcedure.query(async () => {
      return await db.getTicketDepartments();
    }),
  }),

  ticketServices: router({
    list: protectedProcedure.query(async () => {
      return await db.getTicketServices();
    }),
  }),

  // =====================================================
  // SUBSCRIPTIONS
  // =====================================================
  subscriptions: router({
    list: protectedProcedure.query(async () => {
      return await db.getSubscriptions();
    }),
    create: protectedProcedure
      .input(z.object({
        customerId: z.number(),
        planId: z.number(),
        startDate: z.date(),
        status: z.string(),
      }))
      .mutation(async ({ input }) => {
        const database = await getDb();
        if (!database) throw new Error("Database not available");
        const { subscriptions } = await import("../drizzle/schema");
        
        // Calculate next billing date (30 days from start)
        const nextBillingDate = new Date(input.startDate);
        nextBillingDate.setDate(nextBillingDate.getDate() + 30);
        
        const result = await database.insert(subscriptions).values({
          customerId: input.customerId,
          planId: input.planId,
          startDate: input.startDate,
          nextBillingDate: nextBillingDate,
          status: input.status === "active" ? "Active" : input.status === "cancelled" ? "Cancelled" : "Expired",
        });
        return { success: true, id: result[0].insertId };
      }),
  }),

  subscriptionPlans: router({
    list: protectedProcedure.query(async () => {
      return await db.getSubscriptionPlans();
    }),
  }),

  // =====================================================
  // LEAVE MANAGEMENT
  // =====================================================
  leaveRequests: router({
    list: protectedProcedure.query(async () => {
      return await db.getLeaveRequests();
    }),
    create: protectedProcedure
      .input(z.object({
        staffId: z.number(),
        leaveTypeId: z.number(),
        startDate: z.date(),
        endDate: z.date(),
        reason: z.string(),
      }))
      .mutation(async ({ input }) => {
        const database = await getDb();
        if (!database) throw new Error("Database not available");
        const { leaveRequests } = await import("../drizzle/schema");
        // Calculate number of days
        const diffTime = Math.abs(input.endDate.getTime() - input.startDate.getTime());
        const days = Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1;
        
        const result = await database.insert(leaveRequests).values({
          staffId: input.staffId,
          leaveTypeId: input.leaveTypeId,
          startDate: input.startDate,
          endDate: input.endDate,
          days: days,
          reason: input.reason,
        });
        return { success: true, id: result[0].insertId };
      }),
    updateStatus: protectedProcedure
      .input(z.object({
        id: z.number(),
        status: z.string(),
      }))
      .mutation(async ({ input }) => {
        const database = await getDb();
        if (!database) throw new Error("Database not available");
        const { leaveRequests } = await import("../drizzle/schema");
        // Validate status enum
        const validStatus = ["Pending", "Approved", "Rejected"].includes(input.status) 
          ? input.status as "Pending" | "Approved" | "Rejected"
          : "Pending";
        
        await database.update(leaveRequests)
          .set({ status: validStatus })
          .where(eq(leaveRequests.id, input.id));
        return { success: true };
      }),
  }),

  leaveTypes: router({
    list: protectedProcedure.query(async () => {
      return await db.getLeaveTypes();
    }),
  }),

  // =====================================================
  // DOCUMENT MANAGEMENT
  // =====================================================
  documents: router({
    list: protectedProcedure.query(async () => {
      return await db.getDocuments();
    }),
    create: protectedProcedure
      .input(z.object({
        title: z.string(),
        description: z.string().optional(),
        category: z.string().optional(),
        relatedTo: z.string().optional(),
        relatedId: z.number().optional(),
        fileUrl: z.string(),
        fileName: z.string(),
        fileSize: z.number().optional(),
        visibility: z.string(),
      }))
      .mutation(async ({ input }) => {
        const database = await getDb();
        if (!database) throw new Error("Database not available");
        const { documents } = await import("../drizzle/schema");
        // Map to schema fields
        const values: any = {
          name: input.title,
          filePath: input.fileUrl,
          fileSize: input.fileSize,
          fileType: input.fileName.split('.').pop(),
        };
        
        // Handle related entities
        if (input.relatedTo === 'customer' && input.relatedId) {
          values.customerId = input.relatedId;
        } else if (input.relatedTo === 'project' && input.relatedId) {
          values.projectId = input.relatedId;
        }
        
        const result = await database.insert(documents).values(values);
        return { success: true, id: result[0].insertId };
      }),
  }),

  // =====================================================
  // CONTRACT MANAGEMENT
  // =====================================================
  contracts: router({
    list: protectedProcedure.query(async () => {
      return await db.getContracts();
    }),
    create: protectedProcedure
      .input(z.object({
        subject: z.string(),
        customerId: z.number(),
        contractValue: z.string(),
        startDate: z.date(),
        endDate: z.date().optional(),
        description: z.string().optional(),
      }))
      .mutation(async ({ input }) => {
        const database = await getDb();
        if (!database) throw new Error("Database not available");
        const { contracts } = await import("../drizzle/schema");
        const result = await database.insert(contracts).values({
          subject: input.subject,
          customerId: input.customerId,
          contractValue: Math.round(parseFloat(input.contractValue) * 100), // Store as cents
          startDate: input.startDate,
          endDate: input.endDate,
          description: input.description,
        });
        return { success: true, id: result[0].insertId };
      }),
  }),

  // =====================================================
  // KNOWLEDGE BASE
  // =====================================================
  knowledgeBase: router({
    list: protectedProcedure.query(async () => {
      return await db.getKnowledgeBaseArticles();
    }),
    create: protectedProcedure
      .input(z.object({
        title: z.string(),
        content: z.string(),
        category: z.string().optional(),
        visibility: z.string(),
      }))
      .mutation(async ({ input }) => {
        const database = await getDb();
        if (!database) throw new Error("Database not available");
        const { kbArticles } = await import("../drizzle/schema");
        const slug = input.title.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '');
        const result = await database.insert(kbArticles).values({
          title: input.title,
          slug: slug,
          content: input.content,
          categoryId: input.category ? parseInt(input.category) : null,
          isPublic: input.visibility === 'public',
        });
        return { success: true, id: result[0].insertId };
      }),
  }),

  // =====================================================
  // ROLES & PERMISSIONS
  // =====================================================
  roles: router({
    list: protectedProcedure.query(async () => {
      return await getRoles();
    }),
    create: protectedProcedure
      .input(z.object({
        name: z.string(),
        description: z.string().optional(),
        permissions: z.array(z.string()),
      }))
      .mutation(async ({ input, ctx }) => {
        const database = await getDb();
        if (!database) throw new Error("Database not available");
        const { roles } = await import("../drizzle/schema");
        const result = await database.insert(roles).values({
          name: input.name,
          description: input.description,
          permissions: JSON.stringify(input.permissions),
        });
        
        const roleId = result[0].insertId;
        
        // Audit log
        const { logAudit, createAuditDescription } = await import("./auditLog");
        await logAudit({
          userId: ctx.user.id,
          userName: ctx.user.name || undefined,
          action: "CREATE",
          module: "roles",
          entityType: "role",
          entityId: roleId,
          entityName: input.name,
          newValues: { name: input.name, description: input.description, permissions: input.permissions },
          description: createAuditDescription({
            action: "Created",
            entityType: "role",
            entityName: input.name,
            details: `${input.permissions.length} permissions assigned`,
          }),
          req: ctx.req,
        });
        
        return { success: true, id: roleId };
      }),
    update: protectedProcedure
      .input(z.object({
        id: z.number(),
        name: z.string(),
        description: z.string().optional(),
        permissions: z.array(z.string()),
      }))
      .mutation(async ({ input, ctx }) => {
        const database = await getDb();
        if (!database) throw new Error("Database not available");
        const { roles } = await import("../drizzle/schema");
        
        // Get old values
        const oldRole = await database.select().from(roles).where(eq(roles.id, input.id)).limit(1);
        if (oldRole.length === 0) throw new Error("Role not found");
        
        const oldValues = {
          name: oldRole[0].name,
          description: oldRole[0].description,
          permissions: JSON.parse(oldRole[0].permissions || '[]'),
        };
        
        // Update role
        await database.update(roles).set({
          name: input.name,
          description: input.description,
          permissions: JSON.stringify(input.permissions),
        }).where(eq(roles.id, input.id));
        
        // Audit log
        const { logAudit, createAuditDescription, getChangedFields } = await import("./auditLog");
        const changes = getChangedFields(
          oldValues,
          { name: input.name, description: input.description, permissions: input.permissions }
        );
        
        await logAudit({
          userId: ctx.user.id,
          userName: ctx.user.name || undefined,
          action: "UPDATE",
          module: "roles",
          entityType: "role",
          entityId: input.id,
          entityName: input.name,
          oldValues,
          newValues: { name: input.name, description: input.description, permissions: input.permissions },
          description: createAuditDescription({
            action: "Updated",
            entityType: "role",
            entityName: input.name,
            details: Object.keys(changes).map(key => `${key} changed`).join(", "),
          }),
          req: ctx.req,
        });
        
        return { success: true };
      }),
    delete: protectedProcedure
      .input(z.object({
        id: z.number(),
      }))
      .mutation(async ({ input, ctx }) => {
        const database = await getDb();
        if (!database) throw new Error("Database not available");
        const { roles } = await import("../drizzle/schema");
        
        // Get role before deletion
        const role = await database.select().from(roles).where(eq(roles.id, input.id)).limit(1);
        if (role.length === 0) throw new Error("Role not found");
        
        const roleData = {
          name: role[0].name,
          description: role[0].description,
          permissions: JSON.parse(role[0].permissions || '[]'),
        };
        
        // Delete role
        await database.delete(roles).where(eq(roles.id, input.id));
        
        // Audit log
        const { logAudit, createAuditDescription } = await import("./auditLog");
        await logAudit({
          userId: ctx.user.id,
          userName: ctx.user.name || undefined,
          action: "DELETE",
          module: "roles",
          entityType: "role",
          entityId: input.id,
          entityName: roleData.name,
          oldValues: roleData,
          description: createAuditDescription({
            action: "Deleted",
            entityType: "role",
            entityName: roleData.name,
            details: `${roleData.permissions.length} permissions removed`,
          }),
          req: ctx.req,
        });
        
        return { success: true };
      }),
  }),

  // User Role Assignments
  userRoles: router({
    list: protectedProcedure.query(async () => {
      return await getUserRoles();
    }),
    assign: protectedProcedure
      .input(z.object({
        staffId: z.number(),
        roleId: z.number(),
      }))
      .mutation(async ({ input, ctx }) => {
        const database = await getDb();
        if (!database) throw new Error("Database not available");
        const { staffRoles, staff, roles } = await import("../drizzle/schema");
        
        // Get staff and role names for audit log
        const staffData = await database.select().from(staff).where(eq(staff.id, input.staffId)).limit(1);
        const roleData = await database.select().from(roles).where(eq(roles.id, input.roleId)).limit(1);
        
        const staffName = staffData.length > 0 ? `${staffData[0].firstName} ${staffData[0].lastName}` : `Staff #${input.staffId}`;
        const roleName = roleData.length > 0 ? roleData[0].name : `Role #${input.roleId}`;
        
        const result = await database.insert(staffRoles).values({
          staffId: input.staffId,
          roleId: input.roleId,
        });
        
        const assignmentId = result[0].insertId;
        
        // Audit log
        const { logAudit, createAuditDescription } = await import("./auditLog");
        await logAudit({
          userId: ctx.user.id,
          userName: ctx.user.name || undefined,
          action: "CREATE",
          module: "user_roles",
          entityType: "role_assignment",
          entityId: assignmentId,
          entityName: `${staffName} → ${roleName}`,
          newValues: { staffId: input.staffId, staffName, roleId: input.roleId, roleName },
          description: createAuditDescription({
            action: "Assigned",
            entityType: "role",
            entityName: roleName,
            details: `to user ${staffName}`,
          }),
          req: ctx.req,
        });
        
        return { success: true, id: assignmentId };
      }),
    remove: protectedProcedure
      .input(z.object({
        id: z.number(),
      }))
      .mutation(async ({ input, ctx }) => {
        const database = await getDb();
        if (!database) throw new Error("Database not available");
        const { staffRoles, staff, roles } = await import("../drizzle/schema");
        
        // Get assignment before deletion
        const assignment = await database.select().from(staffRoles).where(eq(staffRoles.id, input.id)).limit(1);
        if (assignment.length === 0) throw new Error("Assignment not found");
        
        // Get staff and role names
        const staffData = await database.select().from(staff).where(eq(staff.id, assignment[0].staffId)).limit(1);
        const roleData = await database.select().from(roles).where(eq(roles.id, assignment[0].roleId)).limit(1);
        
        const staffName = staffData.length > 0 ? `${staffData[0].firstName} ${staffData[0].lastName}` : `Staff #${assignment[0].staffId}`;
        const roleName = roleData.length > 0 ? roleData[0].name : `Role #${assignment[0].roleId}`;
        
        // Delete assignment
        await database.delete(staffRoles).where(eq(staffRoles.id, input.id));
        
        // Audit log
        const { logAudit, createAuditDescription } = await import("./auditLog");
        await logAudit({
          userId: ctx.user.id,
          userName: ctx.user.name || undefined,
          action: "DELETE",
          module: "user_roles",
          entityType: "role_assignment",
          entityId: input.id,
          entityName: `${staffName} → ${roleName}`,
          oldValues: { staffId: assignment[0].staffId, staffName, roleId: assignment[0].roleId, roleName },
          description: createAuditDescription({
            action: "Removed",
            entityType: "role",
            entityName: roleName,
            details: `from user ${staffName}`,
          }),
          req: ctx.req,
        });
        
        return { success: true };
      }),
  }),

  // =====================================================
  // ACCOUNTING MODULE
  // =====================================================
  accounting: router({
    getDashboardStats: protectedProcedure.query(async () => {
      const database = await getDb();
      if (!database) return null;
      
      const { chartOfAccounts, bankAccounts, bills, budgets } = await import("../drizzle/schema");
      
      // Get all accounts
      const accounts = await database.select().from(chartOfAccounts);
      
      // Calculate totals by account type
      const totalAssets = accounts
        .filter(a => a.accountType === "Asset")
        .reduce((sum, a) => sum + (a.balance || 0), 0);
      
      const totalLiabilities = accounts
        .filter(a => a.accountType === "Liability")
        .reduce((sum, a) => sum + (a.balance || 0), 0);
      
      const totalRevenue = accounts
        .filter(a => a.accountType === "Revenue")
        .reduce((sum, a) => sum + (a.balance || 0), 0);
      
      const totalExpenses = accounts
        .filter(a => a.accountType === "Expense")
        .reduce((sum, a) => sum + (a.balance || 0), 0);
      
      const netIncome = totalRevenue - totalExpenses;
      
      // Get bank accounts
      const bankAccountsList = await database.select().from(bankAccounts).where(eq(bankAccounts.isActive, true));
      const totalBankBalance = bankAccountsList.reduce((sum, a) => sum + (a.balance || 0), 0);
      
      // Get unpaid bills
      const unpaidBillsList = await database.select().from(bills).where(eq(bills.status, "Unpaid"));
      const unpaidBillsAmount = unpaidBillsList.reduce((sum, b) => sum + ((b.amount || 0) - (b.paidAmount || 0)), 0);
      
      // Get active budgets
      const activeBudgetsList = await database.select().from(budgets).where(eq(budgets.isActive, true));
      const totalBudgetedAmount = activeBudgetsList.reduce((sum, b) => sum + (b.budgetedAmount || 0), 0);
      
      return {
        totalAssets,
        totalLiabilities,
        netIncome,
        unpaidBills: unpaidBillsList.length,
        unpaidBillsAmount,
        bankAccountsCount: bankAccountsList.length,
        totalBankBalance,
        activeBudgetsCount: activeBudgetsList.length,
        totalBudgetedAmount,
      };
    }),
  }),

  // =====================================================
  // SALES DASHBOARD
  // =====================================================
  salesDashboard: router({
    stats: protectedProcedure
      .input(z.object({
        startDate: z.string().optional(),
        endDate: z.string().optional(),
      }).optional())
      .query(async ({ input }) => {
      let invoices = await db.getAllInvoices();
      let estimates = await db.getAllEstimates();
      const customers = await db.getAllCustomers();
      
      // Apply date range filter if provided
      if (input?.startDate && input?.endDate) {
        const startDate = new Date(input.startDate);
        const endDate = new Date(input.endDate);
        
        invoices = invoices.filter(inv => {
          const invDate = new Date(inv.date);
          return invDate >= startDate && invDate <= endDate;
        });
        
        estimates = estimates.filter(est => {
          const estDate = new Date(est.date);
          return estDate >= startDate && estDate <= endDate;
        });
      }
      
      // Calculate total revenue (paid invoices)
      const paidInvoices = invoices.filter(inv => inv.status === "Paid");
      const totalRevenue = paidInvoices.reduce((sum, inv) => sum + (inv.total || 0), 0);
      
      // Calculate pending and overdue amounts
      const pendingInvoices = invoices.filter(inv => inv.status === "Unpaid" || inv.status === "Partially Paid");
      const pendingAmount = pendingInvoices.reduce((sum, inv) => sum + ((inv.total || 0) - (inv.amountPaid || 0)), 0);
      
      const overdueInvoices = invoices.filter(inv => inv.status === "Overdue");
      const overdueAmount = overdueInvoices.reduce((sum, inv) => sum + ((inv.total || 0) - (inv.amountPaid || 0)), 0);
      
      // Calculate conversion rate
      const acceptedEstimates = estimates.filter(est => est.status === "Accepted").length;
      const conversionRate = estimates.length > 0 ? (acceptedEstimates / estimates.length) * 100 : 0;
      
      // Monthly revenue (last 6 months)
      const monthlyRevenue = [];
      const now = new Date();
      for (let i = 5; i >= 0; i--) {
        const month = new Date(now.getFullYear(), now.getMonth() - i, 1);
        const monthStart = new Date(month.getFullYear(), month.getMonth(), 1);
        const monthEnd = new Date(month.getFullYear(), month.getMonth() + 1, 0);
        
        const monthInvoices = paidInvoices.filter(inv => {
          const invDate = new Date(inv.date);
          return invDate >= monthStart && invDate <= monthEnd;
        });
        
        const revenue = monthInvoices.reduce((sum, inv) => sum + (inv.total || 0), 0);
        
        monthlyRevenue.push({
          month: month.toLocaleDateString('en-US', { month: 'short', year: 'numeric' }),
          revenue: revenue / 100, // Convert cents to dollars
        });
      }
      
      // Invoice status distribution
      const statusDistribution = [
        { name: 'Paid', value: invoices.filter(inv => inv.status === 'Paid').length },
        { name: 'Unpaid', value: invoices.filter(inv => inv.status === 'Unpaid').length },
        { name: 'Partially Paid', value: invoices.filter(inv => inv.status === 'Partially Paid').length },
        { name: 'Overdue', value: invoices.filter(inv => inv.status === 'Overdue').length },
        { name: 'Draft', value: invoices.filter(inv => inv.status === 'Draft').length },
      ].filter(item => item.value > 0);
      
      // Top customers by revenue
      const customerRevenue = customers.map(customer => {
        const customerInvoices = paidInvoices.filter(inv => inv.customerId === customer.id);
        const revenue = customerInvoices.reduce((sum, inv) => sum + (inv.total || 0), 0);
        return {
          id: customer.id,
          name: customer.company,
          revenue: revenue / 100,
          invoiceCount: customerInvoices.length,
        };
      }).filter(c => c.revenue > 0)
        .sort((a, b) => b.revenue - a.revenue)
        .slice(0, 10);
      
      return {
        totalRevenue: totalRevenue / 100,
        paidInvoicesCount: paidInvoices.length,
        pendingAmount: pendingAmount / 100,
        pendingInvoicesCount: pendingInvoices.length,
        overdueAmount: overdueAmount / 100,
        overdueInvoicesCount: overdueInvoices.length,
        conversionRate: Math.round(conversionRate * 10) / 10,
        totalEstimates: estimates.length,
        acceptedEstimates,
        monthlyRevenue,
        statusDistribution,
        topCustomers: customerRevenue,
      };
    }),
  }),

  // =====================================================
  // AUDIT TRAIL
  // =====================================================
  audit: router({
    list: protectedProcedure
      .input(z.object({
        search: z.string().optional(),
        action: z.string().optional(),
        module: z.string().optional(),
        limit: z.number().optional(),
      }))
      .query(async ({ input }) => {
        const database = await getDb();
        if (!database) return [];
        
        const { auditLogs } = await import("../drizzle/schema");
        
        let query = database.select().from(auditLogs);
        
        // Apply filters
        const conditions = [];
        if (input.search) {
          // Search in userName, entityName, or description
          conditions.push(
            or(
              sql`${auditLogs.userName} LIKE ${`%${input.search}%`}`,
              sql`${auditLogs.entityName} LIKE ${`%${input.search}%`}`,
              sql`${auditLogs.description} LIKE ${`%${input.search}%`}`
            )
          );
        }
        if (input.action) {
          conditions.push(eq(auditLogs.action, input.action as any));
        }
        if (input.module) {
          conditions.push(eq(auditLogs.module, input.module));
        }
        
        if (conditions.length > 0) {
          query = query.where(and(...conditions)) as any;
        }
        
        const result = await query
          .orderBy(desc(auditLogs.createdAt))
          .limit(input.limit || 100);
        
        return result;
      }),
  }),

});

export type AppRouter = typeof appRouter;
