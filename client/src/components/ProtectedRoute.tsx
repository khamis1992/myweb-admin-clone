import { usePermissions } from "@/hooks/usePermissions";
import { MODULE_PERMISSIONS } from "@/lib/permissions";
import { useEffect } from "react";
import { useLocation } from "wouter";

interface ProtectedRouteProps {
  children: React.ReactNode;
  module: keyof typeof MODULE_PERMISSIONS;
  fallbackPath?: string;
}

/**
 * Wrapper component that protects routes based on user permissions
 * Redirects to fallback path if user doesn't have access
 */
export function ProtectedRoute({ 
  children, 
  module, 
  fallbackPath = "/" 
}: ProtectedRouteProps) {
  const { canAccessModule, isAdmin } = usePermissions();
  const [, setLocation] = useLocation();

  const hasAccess = isAdmin || canAccessModule(module);

  useEffect(() => {
    if (!hasAccess) {
      setLocation(fallbackPath);
    }
  }, [hasAccess, fallbackPath, setLocation]);

  if (!hasAccess) {
    return null;
  }

  return <>{children}</>;
}
