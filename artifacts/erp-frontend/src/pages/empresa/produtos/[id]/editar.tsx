import { useEffect, useRef } from "react";
import { EmpresaLayout } from "@/components/layouts/empresa-layout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { useGetEmpresaProduct, useUpdateEmpresaProduct, useListEmpresaCategories } from "@workspace/api-client-react";
import { useToast } from "@/hooks/use-toast";
import { useLocation, useParams } from "wouter";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ArrowLeft, Box } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { format } from "date-fns";

const schema = z.object({
  name: z.string().min(1, "Nome é obrigatório"),
  description: z.string().optional().nullable(),
  price: z.coerce.number().min(0, "Preço deve ser maior ou igual a zero"),
  sku: z.string().optional().nullable(),
  categoryId: z.string().optional().nullable(),
  active: z.boolean().default(true)
});

export default function EmpresaProdutoEditar() {
  const params = useParams();
  const id = params.id as string;
  const { toast } = useToast();
  const [, setLocation] = useLocation();
  
  const { data: productResp, isLoading } = useGetEmpresaProduct(id, { query: { enabled: !!id } });
  const updateProduct = useUpdateEmpresaProduct();
  const { data: categoriesResp } = useListEmpresaCategories({ active: true });
  
  const product = productResp?.data;
  const categories = categoriesResp?.data || [];

  const form = useForm<z.infer<typeof schema>>({
    resolver: zodResolver(schema),
    defaultValues: {
      name: "",
      description: "",
      price: 0,
      sku: "",
      categoryId: undefined,
      active: true
    }
  });

  const initRef = useRef(false);

  useEffect(() => {
    if (product && !initRef.current) {
      form.reset({
        name: product.name,
        description: product.description || "",
        price: product.price,
        sku: product.sku || "",
        categoryId: product.categoryId || undefined,
        active: product.active
      });
      initRef.current = true;
    }
  }, [product, form]);

  const onSubmit = async (values: z.infer<typeof schema>) => {
    try {
      await updateProduct.mutateAsync({
        id,
        data: {
          name: values.name,
          description: values.description || undefined,
          price: values.price,
          sku: values.sku || undefined,
          categoryId: values.categoryId || null,
          active: values.active
        }
      });
      toast({ title: "Produto atualizado com sucesso" });
      setLocation("/empresa/produtos");
    } catch (e) {
      toast({ title: "Erro ao atualizar produto", variant: "destructive" });
    }
  };

  if (isLoading) {
    return <EmpresaLayout><div className="p-8"><Skeleton className="h-[400px] w-full" /></div></EmpresaLayout>;
  }

  return (
    <EmpresaLayout>
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between mb-6 gap-4">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" onClick={() => setLocation("/empresa/produtos")}>
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <div>
            <h1 className="text-2xl font-bold tracking-tight">Editar Produto</h1>
            <p className="text-muted-foreground text-sm">{product?.name}</p>
          </div>
        </div>
        <Button variant="secondary" onClick={() => setLocation(`/empresa/produtos/${id}/estoque`)}>
          <Box className="mr-2 h-4 w-4" /> Ajustar Estoque
        </Button>
      </div>

      <div className="grid gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Informações do Produto</CardTitle>
          </CardHeader>
          <CardContent>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <FormField
                    control={form.control}
                    name="name"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Nome do Produto *</FormLabel>
                        <FormControl>
                          <Input {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="sku"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>SKU / Código</FormLabel>
                        <FormControl>
                          <Input {...field} value={field.value || ""} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="price"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Preço (R$) *</FormLabel>
                        <FormControl>
                          <Input type="number" step="0.01" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="categoryId"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Categoria</FormLabel>
                        <Select onValueChange={field.onChange} value={field.value || undefined}>
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue placeholder="Selecione uma categoria" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            {categories.map((c) => (
                              <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="active"
                    render={({ field }) => (
                      <FormItem className="flex flex-row items-center justify-between rounded-lg border p-4 md:col-span-2">
                        <div className="space-y-0.5">
                          <FormLabel className="text-base">Ativo na Loja</FormLabel>
                          <div className="text-sm text-muted-foreground">
                            O produto estará visível para os clientes.
                          </div>
                        </div>
                        <FormControl>
                          <Switch
                            checked={field.value}
                            onCheckedChange={field.onChange}
                          />
                        </FormControl>
                      </FormItem>
                    )}
                  />
                </div>

                <FormField
                  control={form.control}
                  name="description"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Descrição</FormLabel>
                      <FormControl>
                        <Textarea className="min-h-[100px]" {...field} value={field.value || ""} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <div className="flex justify-end gap-4">
                  <Button variant="outline" type="button" onClick={() => setLocation("/empresa/produtos")}>
                    Cancelar
                  </Button>
                  <Button type="submit" disabled={updateProduct.isPending}>
                    {updateProduct.isPending ? "Salvando..." : "Salvar Alterações"}
                  </Button>
                </div>
              </form>
            </Form>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Histórico de Estoque</CardTitle>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Data</TableHead>
                  <TableHead>Tipo</TableHead>
                  <TableHead className="text-right">Qtd.</TableHead>
                  <TableHead className="text-right">Anterior</TableHead>
                  <TableHead className="text-right">Atual</TableHead>
                  <TableHead>Motivo</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {!product?.movements?.length ? (
                  <TableRow>
                    <TableCell colSpan={6} className="text-center text-muted-foreground">Nenhum movimento registrado.</TableCell>
                  </TableRow>
                ) : (
                  product.movements.map((m) => (
                    <TableRow key={m.id}>
                      <TableCell>{format(new Date(m.createdAt), 'dd/MM/yyyy HH:mm')}</TableCell>
                      <TableCell className="capitalize">{m.type}</TableCell>
                      <TableCell className="text-right font-medium">
                        {m.type === 'saida' ? '-' : '+'}{m.quantity}
                      </TableCell>
                      <TableCell className="text-right">{m.quantityBefore}</TableCell>
                      <TableCell className="text-right">{m.quantityAfter}</TableCell>
                      <TableCell>{m.reason || '-'}</TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>
    </EmpresaLayout>
  );
}