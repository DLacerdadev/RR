import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { useLocation, useParams, Link } from "wouter";
import { useRegisterCliente } from "@workspace/api-client-react";
import { useAuth } from "@/hooks/use-auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { useToast } from "@/hooks/use-toast";
import { ArrowLeft } from "lucide-react";

const registerSchema = z.object({
  name: z.string().min(2, "Nome é obrigatório"),
  email: z.string().email("Email inválido"),
  password: z.string().min(6, "A senha deve ter pelo menos 6 caracteres"),
});

export default function LojaRegistro() {
  const params = useParams();
  const slug = params.slug as string;
  const [, setLocation] = useLocation();
  const { login } = useAuth();
  const registerMutation = useRegisterCliente();
  const { toast } = useToast();

  const form = useForm<z.infer<typeof registerSchema>>({
    resolver: zodResolver(registerSchema),
    defaultValues: { name: "", email: "", password: "" },
  });

  const onSubmit = async (values: z.infer<typeof registerSchema>) => {
    try {
      const response = await registerMutation.mutateAsync({
        tenantSlug: slug,
        data: values,
      });

      if (response.success && response.data) {
        login(response.data);
        toast({ title: `Conta criada com sucesso!` });
        setLocation(`/loja/${slug}`);
      }
    } catch (error: any) {
      toast({
        title: "Erro ao registrar",
        description: error?.data?.error || "Ocorreu um erro ao criar a conta.",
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
          <h1 className="text-3xl font-serif font-bold text-slate-900 mb-2">Criar Conta</h1>
          <p className="text-slate-500">Junte-se a nós para uma experiência exclusiva</p>
        </div>

        <div className="bg-white p-8 rounded-3xl shadow-xl border border-slate-100">
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-5">
              <FormField
                control={form.control}
                name="name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Nome Completo</FormLabel>
                    <FormControl>
                      <Input placeholder="Seu nome" className="h-12 rounded-xl" {...field} />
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
                    <FormLabel>E-mail</FormLabel>
                    <FormControl>
                      <Input placeholder="seu@email.com" type="email" className="h-12 rounded-xl" {...field} />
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
                      <Input type="password" placeholder="Mínimo 6 caracteres" className="h-12 rounded-xl" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <Button type="submit" className="w-full h-12 rounded-xl text-md mt-2" disabled={registerMutation.isPending}>
                {registerMutation.isPending ? "Criando..." : "Criar Conta"}
              </Button>
            </form>
          </Form>

          <div className="mt-8 text-center text-sm text-slate-500">
            Já tem uma conta?{' '}
            <Link href={`/loja/${slug}/login`} className="text-slate-900 font-semibold hover:underline">
              Fazer login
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