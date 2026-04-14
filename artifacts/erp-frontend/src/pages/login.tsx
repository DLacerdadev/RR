import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { useLocation } from "wouter";
import { useLogin } from "@workspace/api-client-react";
import { useAuth } from "@/hooks/use-auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { Building2, ShieldCheck, LayoutDashboard } from "lucide-react";

const loginSchema = z.object({
  email: z.string().email({ message: "Email inválido" }),
  password: z.string().min(6, { message: "A senha deve ter no mínimo 6 caracteres" }),
});

export default function LoginPage() {
  const [, setLocation] = useLocation();
  const { login } = useAuth();
  const loginMutation = useLogin();
  const { toast } = useToast();

  const form = useForm<z.infer<typeof loginSchema>>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: "",
      password: "",
    },
  });

  async function onSubmit(values: z.infer<typeof loginSchema>) {
    try {
      const response = await loginMutation.mutateAsync({
        data: values,
      });

      if (response.success && response.data) {
        login(response.data);
        
        toast({
          title: "Login bem-sucedido",
          description: `Bem-vindo, ${response.data.user.name}`,
        });

        // Redirect based on role
        if (response.data.user.role === "super_admin") {
          setLocation("/admin/dashboard");
        } else if (response.data.user.role === "admin_empresa") {
          setLocation("/empresa/dashboard");
        } else {
          const slug = response.data.user.tenantSlug;
          setLocation(slug ? `/loja/${slug}` : "/login");
        }
      }
    } catch (error: any) {
      toast({
        title: "Erro de autenticação",
        description: error?.data?.error || "Credenciais inválidas. Tente novamente.",
        variant: "destructive",
      });
    }
  }

  return (
    <div className="min-h-screen w-full flex items-center justify-center bg-muted/40 p-4">
      <div className="w-full max-w-[1000px] grid md:grid-cols-2 bg-background rounded-xl border shadow-xl overflow-hidden">
        
        {/* Left Side - Form */}
        <div className="p-8 md:p-12 flex flex-col justify-center">
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-primary mb-2">Acesso ao Sistema</h1>
            <p className="text-muted-foreground">Insira suas credenciais para acessar o painel de gestão corporativa.</p>
          </div>

          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
              <FormField
                control={form.control}
                name="email"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Email Corporativo</FormLabel>
                    <FormControl>
                      <Input placeholder="nome@empresa.com.br" type="email" disabled={loginMutation.isPending} {...field} />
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
                    <FormLabel>Senha</FormLabel>
                    <FormControl>
                      <Input placeholder="••••••••" type="password" disabled={loginMutation.isPending} {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <Button type="submit" className="w-full" size="lg" disabled={loginMutation.isPending}>
                {loginMutation.isPending ? "Autenticando..." : "Entrar no Cockpit"}
              </Button>
            </form>
          </Form>
        </div>

        {/* Right Side - Branding */}
        <div className="bg-primary/5 hidden md:flex flex-col items-center justify-center p-12 border-l relative overflow-hidden">
          <div className="absolute top-0 right-0 p-8 text-primary/10">
            <LayoutDashboard size={200} strokeWidth={1} />
          </div>
          
          <div className="relative z-10 text-center max-w-sm">
            <div className="bg-background w-16 h-16 rounded-2xl flex items-center justify-center shadow-md mx-auto mb-6 border">
              <Building2 className="text-primary h-8 w-8" />
            </div>
            <h2 className="text-2xl font-bold text-primary mb-4">Plataforma SaaS ERP</h2>
            <p className="text-muted-foreground mb-8">
              Gestão multi-tenant precisa, escalável e segura para empresas modernas. O seu centro de comando corporativo.
            </p>

            <div className="space-y-4 text-left">
              <div className="flex items-center p-4 bg-background rounded-lg border shadow-sm">
                <ShieldCheck className="text-primary mr-3 h-5 w-5" />
                <div className="text-sm">
                  <span className="block font-medium">Controle Total</span>
                  <span className="text-muted-foreground">Gestão granular de permissões e tenants</span>
                </div>
              </div>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
