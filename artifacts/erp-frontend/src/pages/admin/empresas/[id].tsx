import { useState } from "react";
import { useRoute, Link } from "wouter";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { 
  useGetTenant, 
  useCreateTenantUser,
  useUpdateTenant,
  getGetTenantQueryKey
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { AdminLayout } from "@/components/layouts/admin-layout";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import { ArrowLeft, Building2, Mail, ShieldAlert, User, Clock, Building } from "lucide-react";

const userSchema = z.object({
  name: z.string().min(2, { message: "O nome deve ter no mínimo 2 caracteres" }),
  email: z.string().email({ message: "Email inválido" }),
  password: z.string().min(6, { message: "A senha deve ter no mínimo 6 caracteres" }),
  role: z.enum(["admin_empresa", "cliente"], { required_error: "Selecione um nível de acesso" }),
});

export default function AdminEmpresaDetalhes() {
  const [, params] = useRoute("/admin/empresas/:id");
  const id = params?.id || "";
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [isUserModalOpen, setIsUserModalOpen] = useState(false);

  const { data: tenantResponse, isLoading } = useGetTenant(id, { 
    query: { enabled: !!id } 
  });
  
  const createTenantUserMutation = useCreateTenantUser();
  const updateTenantMutation = useUpdateTenant();

  const form = useForm<z.infer<typeof userSchema>>({
    resolver: zodResolver(userSchema),
    defaultValues: {
      name: "",
      email: "",
      password: "",
      role: "admin_empresa",
    },
  });

  const tenant = tenantResponse?.data;

  const handleToggleStatus = async (currentStatus: boolean) => {
    try {
      await updateTenantMutation.mutateAsync({
        id,
        data: { active: !currentStatus }
      });
      
      toast({
        title: "Status atualizado",
        description: `A empresa foi ${!currentStatus ? 'ativada' : 'desativada'} com sucesso.`
      });
      
      queryClient.invalidateQueries({ queryKey: getGetTenantQueryKey(id) });
    } catch (e: any) {
      toast({
        title: "Erro ao atualizar",
        description: e?.data?.error || "Falha ao alterar o status.",
        variant: "destructive"
      });
    }
  };

  async function onSubmitUser(values: z.infer<typeof userSchema>) {
    try {
      await createTenantUserMutation.mutateAsync({
        id,
        data: values,
      });

      toast({
        title: "Usuário criado",
        description: `O usuário ${values.name} foi adicionado à empresa.`,
      });
      
      form.reset();
      setIsUserModalOpen(false);
      queryClient.invalidateQueries({ queryKey: getGetTenantQueryKey(id) });
    } catch (error: any) {
      toast({
        title: "Erro ao criar usuário",
        description: error?.data?.error || "Falha ao criar o usuário. O email pode já estar em uso.",
        variant: "destructive",
      });
    }
  }

  if (isLoading) {
    return (
      <AdminLayout>
        <div className="flex items-center gap-4 mb-8">
          <div className="h-10 w-10 bg-muted rounded animate-pulse" />
          <div className="h-8 w-64 bg-muted rounded animate-pulse" />
        </div>
        <div className="grid gap-6 md:grid-cols-2">
          <div className="h-[200px] bg-muted rounded-xl animate-pulse" />
          <div className="h-[200px] bg-muted rounded-xl animate-pulse" />
        </div>
      </AdminLayout>
    );
  }

  if (!tenant) {
    return (
      <AdminLayout>
        <div className="text-center py-20">
          <h2 className="text-xl font-semibold">Empresa não encontrada</h2>
          <Button variant="link" asChild className="mt-4">
            <Link href="/admin/empresas">Voltar para listagem</Link>
          </Button>
        </div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout>
      <div className="flex flex-col gap-6">
        <div className="flex items-center gap-4">
          <Button variant="outline" size="icon" asChild>
            <Link href="/admin/empresas">
              <ArrowLeft className="h-4 w-4" />
            </Link>
          </Button>
          <div>
            <div className="flex items-center gap-3">
              <h1 className="text-3xl font-bold tracking-tight">{tenant.name}</h1>
              {tenant.active ? (
                <Badge className="bg-emerald-500 text-white hover:bg-emerald-600">Ativa</Badge>
              ) : (
                <Badge variant="destructive">Bloqueada</Badge>
              )}
            </div>
            <p className="text-muted-foreground flex items-center gap-2 mt-1 font-mono text-sm">
              <Building2 className="h-3.5 w-3.5" /> {tenant.slug}
            </p>
          </div>
          <div className="ml-auto flex items-center gap-3">
            <span className="text-sm font-medium text-muted-foreground">Operação:</span>
            <Switch 
              checked={tenant.active} 
              onCheckedChange={() => handleToggleStatus(tenant.active)}
              disabled={updateTenantMutation.isPending}
            />
          </div>
        </div>

        <div className="grid gap-6 md:grid-cols-3">
          <Card className="md:col-span-1 shadow-sm">
            <CardHeader className="bg-muted/30 border-b pb-4">
              <CardTitle className="text-lg flex items-center gap-2">
                <Building className="h-4 w-4" /> Detalhes do Tenant
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-6 space-y-4 text-sm">
              <div className="flex justify-between border-b pb-3">
                <span className="text-muted-foreground">ID do Sistema</span>
                <span className="font-mono text-xs">{tenant.id}</span>
              </div>
              <div className="flex justify-between border-b pb-3">
                <span className="text-muted-foreground">Criado em</span>
                <span className="font-medium flex items-center gap-1">
                  <Clock className="h-3.5 w-3.5" /> 
                  {new Date(tenant.createdAt).toLocaleDateString("pt-BR")}
                </span>
              </div>
              <div className="flex justify-between pb-1">
                <span className="text-muted-foreground">Usuários</span>
                <Badge variant="secondary">{tenant.users.length} vinculados</Badge>
              </div>
            </CardContent>
          </Card>

          <Card className="md:col-span-2 shadow-sm">
            <CardHeader className="flex flex-row items-center justify-between bg-muted/30 border-b pb-4">
              <div>
                <CardTitle className="text-lg flex items-center gap-2">
                  <User className="h-4 w-4" /> Usuários da Empresa
                </CardTitle>
                <CardDescription>Contas com acesso a este ambiente.</CardDescription>
              </div>
              
              <Dialog open={isUserModalOpen} onOpenChange={setIsUserModalOpen}>
                <DialogTrigger asChild>
                  <Button size="sm">Adicionar Usuário</Button>
                </DialogTrigger>
                <DialogContent className="sm:max-w-[425px]">
                  <DialogHeader>
                    <DialogTitle>Novo Usuário de Empresa</DialogTitle>
                    <DialogDescription>
                      Crie um acesso exclusivo para este tenant ({tenant.name}).
                    </DialogDescription>
                  </DialogHeader>
                  <Form {...form}>
                    <form onSubmit={form.handleSubmit(onSubmitUser)} className="space-y-4 pt-4">
                      <FormField
                        control={form.control}
                        name="name"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Nome Completo</FormLabel>
                            <FormControl>
                              <Input placeholder="Nome do usuário" {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <FormField
                        control={form.control}
                        name="email"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Email de Acesso</FormLabel>
                            <FormControl>
                              <Input type="email" placeholder="usuario@empresa.com" {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <FormField
                        control={form.control}
                        name="password"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Senha Temporária</FormLabel>
                            <FormControl>
                              <Input type="password" placeholder="••••••" {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <FormField
                        control={form.control}
                        name="role"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Nível de Acesso</FormLabel>
                            <Select onValueChange={field.onChange} defaultValue={field.value}>
                              <FormControl>
                                <SelectTrigger>
                                  <SelectValue placeholder="Selecione um nível" />
                                </SelectTrigger>
                              </FormControl>
                              <SelectContent>
                                <SelectItem value="admin_empresa">Administrador da Empresa</SelectItem>
                                <SelectItem value="cliente">Cliente / Operador</SelectItem>
                              </SelectContent>
                            </Select>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <div className="flex justify-end pt-4">
                        <Button type="submit" disabled={createTenantUserMutation.isPending}>
                          {createTenantUserMutation.isPending ? "Criando..." : "Criar Usuário"}
                        </Button>
                      </div>
                    </form>
                  </Form>
                </DialogContent>
              </Dialog>
            </CardHeader>
            <CardContent className="p-0">
              {tenant.users.length === 0 ? (
                <div className="text-center py-12 px-4">
                  <ShieldAlert className="mx-auto h-10 w-10 text-muted-foreground mb-3" />
                  <h3 className="text-lg font-medium">Sem usuários</h3>
                  <p className="text-sm text-muted-foreground mt-1">
                    Esta empresa ainda não possui usuários com acesso. Crie um administrador para começar.
                  </p>
                </div>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow className="bg-muted/10 hover:bg-muted/10">
                      <TableHead className="pl-6">Usuário</TableHead>
                      <TableHead>Perfil</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead className="text-right pr-6">Data de Ingresso</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {tenant.users.map((u) => (
                      <TableRow key={u.id}>
                        <TableCell className="pl-6">
                          <div className="flex flex-col">
                            <span className="font-medium text-sm">{u.name}</span>
                            <span className="text-xs text-muted-foreground flex items-center gap-1 mt-0.5">
                              <Mail className="h-3 w-3" /> {u.email}
                            </span>
                          </div>
                        </TableCell>
                        <TableCell>
                          {u.role === "admin_empresa" ? (
                            <Badge variant="outline" className="bg-primary/5 text-primary border-primary/20">Admin</Badge>
                          ) : (
                            <Badge variant="outline" className="bg-secondary text-secondary-foreground border-border">Cliente</Badge>
                          )}
                        </TableCell>
                        <TableCell>
                          {u.active ? (
                            <span className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-600">
                              <span className="h-2 w-2 rounded-full bg-emerald-500"></span> Ativo
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1.5 text-xs font-medium text-rose-600">
                              <span className="h-2 w-2 rounded-full bg-rose-500"></span> Inativo
                            </span>
                          )}
                        </TableCell>
                        <TableCell className="text-right pr-6 text-sm text-muted-foreground">
                          {new Date(u.createdAt).toLocaleDateString("pt-BR")}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </AdminLayout>
  );
}
