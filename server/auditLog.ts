import { getDb } from "./db";
import { auditLogs, type InsertAuditLog } from "../drizzle/schema";
import type { Request } from "express";

/**
 * Log an audit event
 */
export async function logAudit(params: {
  userId: number;
  userName?: string;
  action: "CREATE" | "UPDATE" | "DELETE" | "VIEW" | "LOGIN" | "LOGOUT" | "EXPORT" | "IMPORT";
  module: string;
  entityType?: string;
  entityId?: number;
  entityName?: string;
  oldValues?: Record<string, any>;
  newValues?: Record<string, any>;
  description?: string;
  req?: Request;
}): Promise<void> {
  try {
    const db = await getDb();
    if (!db) {
      console.warn("[AuditLog] Database not available, skipping audit log");
      return;
    }

    const ipAddress = params.req?.ip || params.req?.socket?.remoteAddress || null;
    const userAgent = params.req?.get("user-agent") || null;

    const auditEntry: InsertAuditLog = {
      userId: params.userId,
      userName: params.userName || null,
      action: params.action,
      module: params.module,
      entityType: params.entityType || null,
      entityId: params.entityId || null,
      entityName: params.entityName || null,
      oldValues: params.oldValues ? JSON.stringify(params.oldValues) : null,
      newValues: params.newValues ? JSON.stringify(params.newValues) : null,
      ipAddress: ipAddress || null,
      userAgent: userAgent || null,
      description: params.description || null,
    };

    await db.insert(auditLogs).values(auditEntry);
  } catch (error) {
    console.error("[AuditLog] Failed to log audit event:", error);
    // Don't throw - audit logging should not break the main operation
  }
}

/**
 * Helper to create audit description for common operations
 */
export function createAuditDescription(params: {
  action: string;
  entityType: string;
  entityName?: string;
  details?: string;
}): string {
  const { action, entityType, entityName, details } = params;
  let description = `${action} ${entityType}`;
  
  if (entityName) {
    description += ` "${entityName}"`;
  }
  
  if (details) {
    description += `: ${details}`;
  }
  
  return description;
}

/**
 * Extract changed fields between old and new values
 */
export function getChangedFields(
  oldValues: Record<string, any>,
  newValues: Record<string, any>
): Record<string, { old: any; new: any }> {
  const changes: Record<string, { old: any; new: any }> = {};
  
  for (const key in newValues) {
    if (oldValues[key] !== newValues[key]) {
      changes[key] = {
        old: oldValues[key],
        new: newValues[key],
      };
    }
  }
  
  return changes;
}
