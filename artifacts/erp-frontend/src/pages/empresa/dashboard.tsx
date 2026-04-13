import { EmpresaLayout } from "@/components/layouts/empresa-layout";
import { useAuth } from "@/hooks/use-auth";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { LayoutDashboard, Package, Boxes, Tags, ArrowRight } from "lucide-react";
import { Link } from "wouter";

export default function EmpresaDashboard() {
  const { user } = useAuth();

  return (
    <EmpresaLayout>
      <div className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight">Dashboard da Empresa</h1>
        <p className="text-muted-foreground mt-1">Bem-vindo ao seu ambiente de gestão corporativa.</p>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        <Link href="/empresa/produtos" className="group block">
          <Card className="border-border shadow-sm h-full transition-colors hover:border-primary/50">
            <CardHeader className="pb-2 flex flex-row items-center justify-between">
              <CardTitle className="text-xl flex items-center gap-2">
                <Package className="h-5 w-5 text-primary" /> Produtos
              </CardTitle>
              <ArrowRight className="h-4 w-4 text-muted-foreground opacity-0 transition-opacity group-hover:opacity-100" />
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground">
                Gerencie seu catálogo de produtos, preços e detalhes de exibição na loja.
              </p>
            </CardContent>
          </Card>
        </Link>

        <Link href="/empresa/estoque" className="group block">
          <Card className="border-border shadow-sm h-full transition-colors hover:border-primary/50">
            <CardHeader className="pb-2 flex flex-row items-center justify-between">
              <CardTitle className="text-xl flex items-center gap-2">
                <Boxes className="h-5 w-5 text-primary" /> Estoque
              </CardTitle>
              <ArrowRight className="h-4 w-4 text-muted-foreground opacity-0 transition-opacity group-hover:opacity-100" />
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground">
                Controle de inventário, ajustes e monitoramento de produtos em baixa.
              </p>
            </CardContent>
          </Card>
        </Link>

        <Link href="/empresa/categorias" className="group block">
          <Card className="border-border shadow-sm h-full transition-colors hover:border-primary/50">
            <CardHeader className="pb-2 flex flex-row items-center justify-between">
              <CardTitle className="text-xl flex items-center gap-2">
                <Tags className="h-5 w-5 text-primary" /> Categorias
              </CardTitle>
              <ArrowRight className="h-4 w-4 text-muted-foreground opacity-0 transition-opacity group-hover:opacity-100" />
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground">
                Organize seus produtos em categorias para facilitar a navegação.
              </p>
            </CardContent>
          </Card>
        </Link>
      </div>

      <div className="mt-12 bg-background border rounded-xl p-8 text-center max-w-2xl mx-auto shadow-sm">
        <h2 className="text-2xl font-bold mb-3 text-primary">Status do Sistema</h2>
        <p className="text-muted-foreground mb-6">
          A infraestrutura e módulos de gestão de catálogo estão ativos.
        </p>
        <p className="text-xs text-muted-foreground mt-3 font-mono">Build v0.2.0 • Catálogo e Estoque</p>
      </div>
    </EmpresaLayout>
  );
}
