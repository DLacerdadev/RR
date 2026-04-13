import { useState } from "react";
import { useListTenants, useUpdateTenant } from "@workspace/api-client-react";
import { AdminLayout } from "@/components/layouts/admin-layout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Button } from "@/components/ui/button";
import { Plus, ExternalLink, Search } from "lucide-react";
import { Link } from "wouter";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";
import { useQueryClient } from "@tanstack/react-query";
import { getListTenantsQueryKey } from "@workspace/api-client-react";

export default function AdminEmpresasList() {
  const { data: tenantsResponse, isLoading } = useListTenants({ limit: 100 });
  const updateTenantMutation = useUpdateTenant();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [searchTerm, setSearchTerm] = useState("");

  const tenants = tenantsResponse?.data?.tenants || [];
  
  const filteredTenants = tenants.filter(t => 
    t.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
    t.slug.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleToggleStatus = async (id: string, currentStatus: boolean) => {
    try {
      await updateTenantMutation.mutateAsync({
        id,
        data: { active: !currentStatus }
      });
      
      toast({
        title: "Status atualizado",
        description: `A empresa foi ${!currentStatus ? 'ativada' : 'desativada'} com sucesso.`
      });
      
      // Invalidate the list
      queryClient.invalidateQueries({ queryKey: getListTenantsQueryKey() });
    } catch (e: any) {
      toast({
        title: "Erro ao atualizar",
        description: e?.data?.error || "Falha ao alterar o status.",
        variant: "destructive"
      });
    }
  };

  return (
    <AdminLayout>
      <div className="flex flex-col gap-8">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Gestão de Empresas</h1>
            <p className="text-muted-foreground">Gerencie os tenants cadastrados na plataforma.</p>
          </div>
          <Button asChild>
            <Link href="/admin/empresas/nova">
              <Plus className="mr-2 h-4 w-4" />
              Nova Empresa
            </Link>
          </Button>
        </div>

        <Card>
          <CardHeader className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-4">
            <div>
              <CardTitle>Empresas ({tenants.length})</CardTitle>
              <CardDescription>Lista completa de empresas e seus status operacionais.</CardDescription>
            </div>
            <div className="relative w-full sm:w-72">
              <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input
                type="search"
                placeholder="Buscar por nome ou slug..."
                className="pl-9 bg-background"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="flex flex-col gap-4">
                {[1,2,3,4].map(i => (
                  <div key={i} className="h-12 bg-muted/50 rounded-md animate-pulse" />
                ))}
              </div>
            ) : filteredTenants.length === 0 ? (
              <div className="flex flex-col items-center justify-center p-12 text-center border border-dashed rounded-lg bg-muted/20">
                <Building2 className="h-10 w-10 text-muted-foreground mb-4" />
                <h3 className="text-lg font-medium">Nenhuma empresa encontrada</h3>
                <p className="text-sm text-muted-foreground mb-4">
                  {searchTerm ? "Tente buscar com outros termos." : "Comece cadastrando a primeira empresa no sistema."}
                </p>
                {!searchTerm && (
                  <Button variant="outline" asChild>
                    <Link href="/admin/empresas/nova">Cadastrar Empresa</Link>
                  </Button>
                )}
              </div>
            ) : (
              <div className="rounded-md border overflow-hidden">
                <Table>
                  <TableHeader className="bg-muted/50">
                    <TableRow>
                      <TableHead>Empresa</TableHead>
                      <TableHead>Slug do Tenant</TableHead>
                      <TableHead>Status Operacional</TableHead>
                      <TableHead className="text-right">Acesso / Ativo</TableHead>
                      <TableHead className="w-[80px]"></TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredTenants.map((tenant) => (
                      <TableRow key={tenant.id} className="group">
                        <TableCell className="font-medium">
                          <div className="flex flex-col">
                            <span>{tenant.name}</span>
                            <span className="text-xs text-muted-foreground md:hidden">{tenant.slug}</span>
                          </div>
                        </TableCell>
                        <TableCell className="font-mono text-xs text-muted-foreground hidden md:table-cell">
                          {tenant.slug}
                        </TableCell>
                        <TableCell>
                          {tenant.active ? (
                            <Badge variant="outline" className="bg-emerald-50 text-emerald-700 border-emerald-200">Ativo</Badge>
                          ) : (
                            <Badge variant="outline" className="bg-rose-50 text-rose-700 border-rose-200">Bloqueado</Badge>
                          )}
                        </TableCell>
                        <TableCell className="text-right">
                          <Switch 
                            checked={tenant.active} 
                            onCheckedChange={() => handleToggleStatus(tenant.id, tenant.active)}
                            disabled={updateTenantMutation.isPending}
                            aria-label="Alternar status do tenant"
                          />
                        </TableCell>
                        <TableCell>
                          <Button variant="ghost" size="icon" asChild>
                            <Link href={`/admin/empresas/${tenant.id}`}>
                              <ExternalLink className="h-4 w-4" />
                              <span className="sr-only">Ver detalhes</span>
                            </Link>
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </AdminLayout>
  );
}
