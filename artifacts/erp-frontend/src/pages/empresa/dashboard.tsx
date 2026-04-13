import { useAuth } from "@/hooks/use-auth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Building2, LayoutDashboard, Settings, LogOut, Package } from "lucide-react";
import { useLogout } from "@workspace/api-client-react";

export default function EmpresaDashboard() {
  const { user, logout } = useAuth();
  const logoutMutation = useLogout();

  const handleLogout = async () => {
    try {
      const refreshToken = localStorage.getItem("erp_refresh_token");
      if (refreshToken) {
        await logoutMutation.mutateAsync({ data: { refreshToken } });
      }
    } catch (e) {
      // Ignorar erros
    } finally {
      logout();
    }
  };

  return (
    <div className="min-h-screen w-full bg-muted/20">
      {/* Header simples provisório */}
      <header className="h-16 border-b bg-background flex items-center justify-between px-6 sticky top-0 z-10">
        <div className="flex items-center gap-2 text-primary font-bold text-lg">
          <Building2 className="h-5 w-5" />
          <span>Portal da Empresa</span>
        </div>
        <div className="flex items-center gap-4">
          <div className="flex flex-col items-end hidden sm:flex">
            <span className="text-sm font-medium leading-none">{user?.name}</span>
            <span className="text-xs text-muted-foreground mt-1">Admin Empresa</span>
          </div>
          <Button variant="outline" size="sm" onClick={handleLogout}>
            <LogOut className="mr-2 h-4 w-4" /> Sair
          </Button>
        </div>
      </header>

      <main className="p-6 md:p-12 max-w-6xl mx-auto w-full">
        <div className="mb-8">
          <h1 className="text-3xl font-bold tracking-tight">Dashboard da Empresa</h1>
          <p className="text-muted-foreground mt-1">Bem-vindo ao seu ambiente de gestão corporativa.</p>
        </div>

        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          <Card className="border-primary/20 bg-primary/5 shadow-none">
            <CardHeader className="pb-2">
              <CardTitle className="text-xl flex items-center gap-2">
                <LayoutDashboard className="h-5 w-5 text-primary" /> Módulo de Operações
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground mb-4">
                Visão consolidada de receitas, despesas e fluxo de caixa diário.
              </p>
              <BadgePlaceholder />
            </CardContent>
          </Card>

          <Card className="border-border shadow-sm">
            <CardHeader className="pb-2">
              <CardTitle className="text-xl flex items-center gap-2">
                <Package className="h-5 w-5 text-muted-foreground" /> Gestão de Estoque
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground mb-4">
                Controle de inventário, produtos e ordens de compra.
              </p>
              <BadgePlaceholder />
            </CardContent>
          </Card>

          <Card className="border-border shadow-sm">
            <CardHeader className="pb-2">
              <CardTitle className="text-xl flex items-center gap-2">
                <Settings className="h-5 w-5 text-muted-foreground" /> Configurações
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground mb-4">
                Gestão de permissões de usuários e preferências do sistema.
              </p>
              <BadgePlaceholder />
            </CardContent>
          </Card>
        </div>

        <div className="mt-12 bg-background border rounded-xl p-8 text-center max-w-2xl mx-auto shadow-sm">
          <h2 className="text-2xl font-bold mb-3 text-primary">Próxima Sprint</h2>
          <p className="text-muted-foreground mb-6">
            A infraestrutura base multi-tenant já está provisionada. Nas próximas atualizações, 
            os módulos completos de gestão serão liberados neste painel.
          </p>
          <div className="inline-flex h-2 w-full max-w-[200px] overflow-hidden rounded-full bg-secondary">
            <div className="h-full bg-primary w-1/4"></div>
          </div>
          <p className="text-xs text-muted-foreground mt-3 font-mono">Build v0.1.0 • Infraestrutura Core</p>
        </div>
      </main>
    </div>
  );
}

function BadgePlaceholder() {
  return (
    <span className="inline-flex items-center rounded-md bg-secondary px-2.5 py-0.5 text-xs font-semibold text-secondary-foreground transition-colors border border-transparent">
      Em breve
    </span>
  );
}
