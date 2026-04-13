import { ReactNode } from "react";
import { Link, useLocation } from "wouter";
import { useAuth } from "@/hooks/use-auth";
import { useLogout } from "@workspace/api-client-react";
import { Button } from "@/components/ui/button";
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
} from "@/components/ui/sidebar";
import { LayoutDashboard, Building2, LogOut, Settings } from "lucide-react";

export function AdminLayout({ children }: { children: ReactNode }) {
  const { user, logout } = useAuth();
  const [location] = useLocation();
  const logoutMutation = useLogout();

  const handleLogout = async () => {
    try {
      const refreshToken = localStorage.getItem("erp_refresh_token");
      if (refreshToken) {
        await logoutMutation.mutateAsync({ data: { refreshToken } });
      }
    } catch (e) {
      // Ignore errors on logout
    } finally {
      logout();
    }
  };

  return (
    <SidebarProvider>
      <div className="flex min-h-screen w-full bg-muted/30">
        <Sidebar className="border-r bg-background">
          <SidebarContent>
            <div className="p-6">
              <h2 className="text-xl font-bold tracking-tight text-primary">ERP Cockpit</h2>
              <p className="text-xs text-muted-foreground mt-1">Gestão Corporativa</p>
            </div>
            
            <SidebarGroup>
              <SidebarGroupLabel>Navegação</SidebarGroupLabel>
              <SidebarGroupContent>
                <SidebarMenu>
                  <SidebarMenuItem>
                    <SidebarMenuButton asChild isActive={location === "/admin/dashboard"}>
                      <Link href="/admin/dashboard">
                        <LayoutDashboard className="mr-2 h-4 w-4" />
                        <span>Dashboard</span>
                      </Link>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                  <SidebarMenuItem>
                    <SidebarMenuButton asChild isActive={location.startsWith("/admin/empresas")}>
                      <Link href="/admin/empresas">
                        <Building2 className="mr-2 h-4 w-4" />
                        <span>Empresas</span>
                      </Link>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                </SidebarMenu>
              </SidebarGroupContent>
            </SidebarGroup>
          </SidebarContent>
          <div className="mt-auto p-4 border-t">
            <div className="flex flex-col gap-2">
              <div className="flex items-center gap-3 px-2 py-1.5">
                <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center text-primary font-medium">
                  {user?.name?.charAt(0).toUpperCase() || "A"}
                </div>
                <div className="flex flex-col">
                  <span className="text-sm font-medium leading-none">{user?.name}</span>
                  <span className="text-xs text-muted-foreground mt-1">Super Admin</span>
                </div>
              </div>
              <Button variant="ghost" className="w-full justify-start text-destructive hover:text-destructive hover:bg-destructive/10" onClick={handleLogout}>
                <LogOut className="mr-2 h-4 w-4" />
                Sair do sistema
              </Button>
            </div>
          </div>
        </Sidebar>
        
        <main className="flex-1 flex flex-col min-w-0">
          <header className="h-14 border-b bg-background flex items-center px-6 sticky top-0 z-10">
            <div className="ml-auto flex items-center space-x-4">
              {/* Could add a global search or notifications here */}
            </div>
          </header>
          <div className="flex-1 p-6 md:p-8 max-w-7xl mx-auto w-full">
            {children}
          </div>
        </main>
      </div>
    </SidebarProvider>
  );
}
