import { useAuth } from "@/_core/hooks/useAuth";
import { hasPermission, hasAnyPermission, hasAllPermissions, canAccessModule, MODULE_PERMISSIONS, Permission } from "@/lib/permissions";

/**
 * Hook for checking user permissions in components
 */
export function usePermissions() {
  const { user } = useAuth();

  return {
    /**
     * Check if user has a specific permission
     */
    hasPermission: (permission: Permission) => hasPermission(user, permission),
    
    /**
     * Check if user has any of the specified permissions
     */
    hasAnyPermission: (permissions: Permission[]) => hasAnyPermission(user, permissions),
    
    /**
     * Check if user has all of the specified permissions
     */
    hasAllPermissions: (permissions: Permission[]) => hasAllPermissions(user, permissions),
    
    /**
     * Check if user can access a specific module
     */
    canAccessModule: (module: keyof typeof MODULE_PERMISSIONS) => canAccessModule(user, module),
    
    /**
     * Check if user is admin
     */
    isAdmin: user?.role === 'admin',
    
    /**
     * Get user's role
     */
    role: user?.role,
  };
}
