import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { useLocation, useParams, Link } from "wouter";
import { useLoginCliente } from "@workspace/api-client-react";
import { useAuth } from "@/hooks/use-auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { useToast } from "@/hooks/use-toast";
import { ArrowLeft } from "lucide-react";

const loginSchema = z.object({
  email: z.string().email("Email inválido"),
  password: z.string().min(1, "Senha é obrigatória"),
});

export default function LojaLogin() {
  const params = useParams();
  const slug = params.slug as string;
  const [, setLocation] = useLocation();
  const { login } = useAuth();
  const loginMutation = useLoginCliente();
  const { toast } = useToast();

  const form = useForm<z.infer<typeof loginSchema>>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: "", password: "" },
  });

  const onSubmit = async (values: z.infer<typeof loginSchema>) => {
    try {
      const response = await loginMutation.mutateAsync({
        tenantSlug: slug,
        data: values,
      });

      if (response.success && response.data) {
        login(response.data);
        toast({ title: `Bem-vindo de volta!` });
        setLocation(`/loja/${slug}`);
      }
    } catch (error: any) {
      toast({
        title: "Erro ao entrar",
        description: error?.data?.error || "Credenciais inválidas.",
        variant: "destructive",
      });
    }
  };

  return (
    <div className="min-h-screen bg-[#FAFAFA] flex flex-col items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="mb-8 flex flex-col items-center">
          <Link href={`/loja/${slug}`}>
            <div className="w-16 h-16 bg-slate-900 text-white rounded-2xl flex items-center justify-center text-xl font-serif font-bold shadow-lg mb-6 hover:scale-105 transition-transform">
              {slug.substring(0, 2).toUpperCase()}
            </div>
          </Link>
          <h1 className="text-3xl font-serif font-bold text-slate-900 mb-2">Bem-vindo de volta</h1>
          <p className="text-slate-500">Acesse sua conta para continuar</p>
        </div>

        <div className="bg-white p-8 rounded-3xl shadow-xl border border-slate-100">
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-5">
              <FormField
                control={form.control}
                name="email"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>E-mail</FormLabel>
                    <FormControl>
                      <Input placeholder="seu@email.com" className="h-12 rounded-xl" {...field} />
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
                      <Input type="password" placeholder="••••••••" className="h-12 rounded-xl" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <Button type="submit" className="w-full h-12 rounded-xl text-md" disabled={loginMutation.isPending}>
                {loginMutation.isPending ? "Entrando..." : "Entrar"}
              </Button>
            </form>
          </Form>

          <div className="mt-8 text-center text-sm text-slate-500">
            Ainda não tem conta?{' '}
            <Link href={`/loja/${slug}/registro`} className="text-slate-900 font-semibold hover:underline">
              Crie agora
            </Link>
          </div>
        </div>

        <div className="mt-8 text-center">
          <Link href={`/loja/${slug}`}>
            <Button variant="ghost" className="text-slate-500 hover:text-slate-900">
              <ArrowLeft className="mr-2 h-4 w-4" /> Voltar para a loja
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
}