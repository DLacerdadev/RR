import { EmpresaLayout } from "@/components/layouts/empresa-layout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { useGetEmpresaProduct, useAdjustEmpresaProductStock } from "@workspace/api-client-react";
import { useToast } from "@/hooks/use-toast";
import { useLocation, useParams } from "wouter";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { ArrowLeft, PackageOpen, ArrowRight } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { format } from "date-fns";
import { useQueryClient } from "@tanstack/react-query";
import { getGetEmpresaProductQueryKey } from "@workspace/api-client-react/src/generated/api";

const schema = z.object({
  type: z.enum(["entrada", "saida", "ajuste"]),
  quantity: z.coerce.number().int().min(1, "Quantidade deve ser pelo menos 1"),
  reason: z.string().optional()
});

export default function EmpresaProdutoEstoque() {
  const params = useParams();
  const id = params.id as string;
  const { toast } = useToast();
  const [, setLocation] = useLocation();
  const queryClient = useQueryClient();
  
  const { data: productResp, isLoading, refetch } = useGetEmpresaProduct(id, { query: { enabled: !!id } });
  const adjustStock = useAdjustEmpresaProductStock();
  
  const product = productResp?.data;

  const form = useForm<z.infer<typeof schema>>({
    resolver: zodResolver(schema),
    defaultValues: {
      type: "entrada",
      quantity: 1,
      reason: ""
    }
  });

  const type = form.watch("type");
  const quantity = form.watch("quantity") || 0;
  
  const currentStock = product?.stockQuantity || 0;
  let nextStock = currentStock;
  if (type === "entrada") nextStock += quantity;
  else if (type === "saida") nextStock = Math.max(0, currentStock - quantity);
  else if (type === "ajuste") nextStock = quantity; // Using 'ajuste' to set absolute value

  const onSubmit = async (values: z.infer<typeof schema>) => {
    if (values.type === "saida" && values.quantity > currentStock) {
      toast({ title: "Estoque insuficiente para saída", variant: "destructive" });
      return;
    }

    try {
      await adjustStock.mutateAsync({
        id,
        data: {
          type: values.type,
          quantity: values.quantity,
          reason: values.reason || undefined
        }
      });
      toast({ title: "Estoque ajustado com sucesso" });
      form.reset({ type: "entrada", quantity: 1, reason: "" });
      refetch();
    } catch (e) {
      toast({ title: "Erro ao ajustar estoque", variant: "destructive" });
    }
  };

  if (isLoading) {
    return <EmpresaLayout><div className="p-8"><Skeleton className="h-[400px] w-full" /></div></EmpresaLayout>;
  }

  return (
    <EmpresaLayout>
      <div className="flex items-center gap-4 mb-6">
        <Button variant="ghost" size="icon" onClick={() => setLocation("/empresa/produtos")}>
          <ArrowLeft className="h-5 w-5" />
        </Button>
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Ajustar Estoque</h1>
          <p className="text-muted-foreground text-sm">{product?.name} (SKU: {product?.sku || '-'})</p>
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Lançar Movimentação</CardTitle>
            <CardDescription>Registre entradas, saídas ou acertos no inventário.</CardDescription>
          </CardHeader>
          <CardContent>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                <div className="grid grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="type"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Tipo</FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue placeholder="Selecione" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value="entrada">Entrada</SelectItem>
                            <SelectItem value="saida">Saída</SelectItem>
                            <SelectItem value="ajuste">Ajuste (Valor Exato)</SelectItem>
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="quantity"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Quantidade</FormLabel>
                        <FormControl>
                          <Input type="number" min="1" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <FormField
                  control={form.control}
                  name="reason"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Motivo (Opcional)</FormLabel>
                      <FormControl>
                        <Input placeholder="Ex: Compra, Perda, Acerto..." {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <div className="bg-muted/50 rounded-lg p-4 flex items-center justify-between">
                  <div className="text-center">
                    <div className="text-xs text-muted-foreground mb-1">Estoque Atual</div>
                    <div className="text-2xl font-bold">{currentStock}</div>
                  </div>
                  <ArrowRight className="h-6 w-6 text-muted-foreground" />
                  <div className="text-center">
                    <div className="text-xs text-muted-foreground mb-1">Após Operação</div>
                    <div className={`text-2xl font-bold ${nextStock < 0 ? 'text-destructive' : 'text-primary'}`}>
                      {nextStock}
                    </div>
                  </div>
                </div>

                <Button type="submit" className="w-full" disabled={adjustStock.isPending}>
                  {adjustStock.isPending ? "Processando..." : "Confirmar Movimentação"}
                </Button>
              </form>
            </Form>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Histórico Recente</CardTitle>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Data</TableHead>
                  <TableHead>Operação</TableHead>
                  <TableHead className="text-right">Qtd.</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {!product?.movements?.length ? (
                  <TableRow>
                    <TableCell colSpan={3} className="text-center text-muted-foreground py-8">Nenhum movimento registrado.</TableCell>
                  </TableRow>
                ) : (
                  product.movements.slice(0, 10).map((m) => (
                    <TableRow key={m.id}>
                      <TableCell className="text-sm">{format(new Date(m.createdAt), 'dd/MM HH:mm')}</TableCell>
                      <TableCell>
                        <span className="capitalize text-sm font-medium">
                          {m.type}
                        </span>
                        {m.reason && <div className="text-xs text-muted-foreground">{m.reason}</div>}
                      </TableCell>
                      <TableCell className={`text-right font-medium ${m.type === 'saida' ? 'text-destructive' : m.type === 'entrada' ? 'text-green-600' : ''}`}>
                        {m.type === 'saida' ? '-' : '+'}{m.quantity}
                      </TableCell>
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