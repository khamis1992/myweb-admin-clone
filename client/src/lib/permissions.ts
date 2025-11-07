// Permission checking utilities

export type Permission = string;

export interface UserWithPermissions {
  id: number;
  role: string;
  permissions?: Permission[];
}

/**
 * Check if user has a specific permission
 */
export function hasPermission(user: UserWithPermissions | null | undefined, permission: Permission): boolean {
  if (!user) return false;
  
  // Admin role has all permissions
  if (user.role === 'admin') return true;
  
  // Check if user has the specific permission
  if (user.permissions && user.permissions.includes(permission)) {
    return true;
  }
  
  return false;
}

/**
 * Check if user has any of the specified permissions
 */
export function hasAnyPermission(user: UserWithPermissions | null | undefined, permissions: Permission[]): boolean {
  if (!user) return false;
  if (user.role === 'admin') return true;
  
  return permissions.some(permission => hasPermission(user, permission));
}

/**
 * Check if user has all of the specified permissions
 */
export function hasAllPermissions(user: UserWithPermissions | null | undefined, permissions: Permission[]): boolean {
  if (!user) return false;
  if (user.role === 'admin') return true;
  
  return permissions.every(permission => hasPermission(user, permission));
}

/**
 * Module access permissions mapping
 */
export const MODULE_PERMISSIONS = {
  dashboard: ['dashboard.view'],
  tasks: ['tasks.view'],
  projects: ['projects.view'],
  customers: ['customers.view'],
  invoices: ['invoices.view'],
  estimates: ['estimates.view'],
  proposals: ['proposals.view'],
  payments: ['payments.view'],
  creditNotes: ['creditNotes.view'],
  items: ['items.view'],
  tickets: ['tickets.view'],
  leads: ['leads.view'],
  staff: ['staff.view'],
  expenses: ['expenses.view'],
  subscriptions: ['subscriptions.view'],
  timesheets: ['timesheets.view'],
  leaveRequests: ['leave.view'],
  documents: ['documents.view'],
  contracts: ['contracts.view'],
  knowledgeBase: ['knowledge.view'],
  utilities: ['setup.view'], // Utilities requires setup access
  reports: ['reports.view'],
  setup: ['setup.view'],
  roles: ['roles.manage'],
  accounting: ['accounting.view'],
} as const;

/**
 * Check if user can access a specific module
 */
export function canAccessModule(user: UserWithPermissions | null | undefined, module: keyof typeof MODULE_PERMISSIONS): boolean {
  if (!user) return false;
  if (user.role === 'admin') return true;
  
  const requiredPermissions = MODULE_PERMISSIONS[module];
  return hasAnyPermission(user, [...requiredPermissions]);
}
