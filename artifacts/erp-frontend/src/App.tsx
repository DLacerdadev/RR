import { Switch, Route, Router as WouterRouter } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { ProtectedRoute } from "@/components/protected-route";

// Pages
import NotFound from "@/pages/not-found";
import LoginPage from "@/pages/login";
import AdminDashboard from "@/pages/admin/dashboard";
import AdminEmpresasList from "@/pages/admin/empresas/index";
import AdminEmpresaNova from "@/pages/admin/empresas/nova";
import AdminEmpresaDetalhes from "@/pages/admin/empresas/[id]";
import EmpresaDashboard from "@/pages/empresa/dashboard";
import LojaDashboard from "@/pages/cliente/loja";

const queryClient = new QueryClient();

function Router() {
  return (
    <Switch>
      <Route path="/" component={LoginPage} />
      <Route path="/login" component={LoginPage} />
      
      {/* Super Admin Routes */}
      <Route path="/admin/dashboard">
        <ProtectedRoute roles={["super_admin"]}>
          <AdminDashboard />
        </ProtectedRoute>
      </Route>
      <Route path="/admin/empresas">
        <ProtectedRoute roles={["super_admin"]}>
          <AdminEmpresasList />
        </ProtectedRoute>
      </Route>
      <Route path="/admin/empresas/nova">
        <ProtectedRoute roles={["super_admin"]}>
          <AdminEmpresaNova />
        </ProtectedRoute>
      </Route>
      <Route path="/admin/empresas/:id">
        <ProtectedRoute roles={["super_admin"]}>
          <AdminEmpresaDetalhes />
        </ProtectedRoute>
      </Route>

      {/* Admin Empresa Routes */}
      <Route path="/empresa/dashboard">
        <ProtectedRoute roles={["admin_empresa"]}>
          <EmpresaDashboard />
        </ProtectedRoute>
      </Route>

      {/* Cliente Routes */}
      <Route path="/loja">
        <ProtectedRoute roles={["cliente"]}>
          <LojaDashboard />
        </ProtectedRoute>
      </Route>

      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
          <Router />
        </WouterRouter>
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
