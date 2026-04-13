import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { useLocation } from "wouter";
import { useCreateTenant } from "@workspace/api-client-react";
import { AdminLayout } from "@/components/layouts/admin-layout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { ArrowLeft, Building } from "lucide-react";
import { Link } from "wouter";

const tenantSchema = z.object({
  name: z.string().min(2, { message: "O nome deve ter pelo menos 2 caracteres" }),
  slug: z.string().min(2, { message: "O slug deve ter pelo menos 2 caracteres" })
    .regex(/^[a-z0-9-]+$/, { message: "Apenas letras minúsculas, números e hífens são permitidos" }),
});

const generateSlug = (name: string) => name.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '');

export default function AdminEmpresaNova() {
  const [, setLocation] = useLocation();
  const createTenantMutation = useCreateTenant();
  const { toast } = useToast();
  const [autoSlug, setAutoSlug] = useState(true);

  const form = useForm<z.infer<typeof tenantSchema>>({
    resolver: zodResolver(tenantSchema),
    defaultValues: {
      name: "",
      slug: "",
    },
  });

  const nameValue = form.watch("name");

  useEffect(() => {
    if (autoSlug && nameValue) {
      form.setValue("slug", generateSlug(nameValue), { shouldValidate: true });
    }
  }, [nameValue, autoSlug, form]);

  const handleSlugChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setAutoSlug(false);
    form.setValue("slug", e.target.value, { shouldValidate: true });
  };

  async function onSubmit(values: z.infer<typeof tenantSchema>) {
    try {
      const response = await createTenantMutation.mutateAsync({
        data: values,
      });

      if (response.success && response.data) {
        toast({
          title: "Empresa criada",
          description: `O tenant ${response.data.name} foi criado com sucesso.`,
        });
        setLocation(`/admin/empresas/${response.data.id}`);
      }
    } catch (error: any) {
      toast({
        title: "Erro ao criar empresa",
        description: error?.data?.error || "Verifique os dados e tente novamente. O slug pode já estar em uso.",
        variant: "destructive",
      });
    }
  }

  return (
    <AdminLayout>
      <div className="flex flex-col gap-6 max-w-2xl mx-auto">
        <div className="flex items-center gap-4">
          <Button variant="outline" size="icon" asChild>
            <Link href="/admin/empresas">
              <ArrowLeft className="h-4 w-4" />
            </Link>
          </Button>
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Nova Empresa</h1>
            <p className="text-muted-foreground">Cadastro de um novo tenant no sistema ERP.</p>
          </div>
        </div>

        <Card>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)}>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Building className="h-5 w-5" />
                  Dados da Organização
                </CardTitle>
                <CardDescription>
                  Forneça os detalhes básicos para provisionar a infraestrutura da empresa.
                </CardDescription>
              </CardHeader>
              
              <CardContent className="space-y-6">
                <FormField
                  control={form.control}
                  name="name"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Razão Social / Nome Fantasia</FormLabel>
                      <FormControl>
                        <Input placeholder="Acme Corp" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                
                <FormField
                  control={form.control}
                  name="slug"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Identificador do Tenant (Slug)</FormLabel>
                      <FormControl>
                        <div className="flex items-center gap-2">
                          <span className="text-muted-foreground bg-muted px-3 py-2 rounded-md text-sm font-mono border">
                            erp.app/
                          </span>
                          <Input 
                            placeholder="acme-corp" 
                            {...field} 
                            onChange={handleSlugChange}
                            className="font-mono"
                          />
                        </div>
                      </FormControl>
                      <FormDescription>
                        URL única para acesso da empresa. Apenas letras minúsculas, números e hífens.
                      </FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </CardContent>
              
              <CardFooter className="flex justify-end gap-2 border-t pt-6 bg-muted/20">
                <Button variant="ghost" asChild>
                  <Link href="/admin/empresas">Cancelar</Link>
                </Button>
                <Button type="submit" disabled={createTenantMutation.isPending}>
                  {createTenantMutation.isPending ? "Provisionando..." : "Salvar Empresa"}
                </Button>
              </CardFooter>
            </form>
          </Form>
        </Card>
      </div>
    </AdminLayout>
  );
}
