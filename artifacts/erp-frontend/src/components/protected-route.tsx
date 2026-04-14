import { ReactNode } from "react";
import { useAuth } from "@/hooks/use-auth";
import { Redirect } from "wouter";

export function ProtectedRoute({
  children,
  roles,
}: {
  children: ReactNode;
  roles?: string[];
}) {
  const { user, isAuthenticated } = useAuth();

  if (!isAuthenticated) {
    return <Redirect to="/login" />;
  }

  if (roles && user && !roles.includes(user.role)) {
    // Redirect to their respective dashboards if they don't have access
    if (user.role === "super_admin") return <Redirect to="/admin/dashboard" />;
    if (user.role === "admin_empresa") return <Redirect to="/empresa/dashboard" />;
    if (user.role === "cliente") {
      return <Redirect to={user.tenantSlug ? `/loja/${user.tenantSlug}` : "/login"} />;
    }
    
    return <Redirect to="/login" />;
  }

  return <>{children}</>;
}
