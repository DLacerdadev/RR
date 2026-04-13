import { useState } from "react";
import { Link, useLocation } from "wouter";
import { EmpresaLayout } from "@/components/layouts/empresa-layout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useListEmpresaProducts, useListEmpresaCategories, useDeleteEmpresaProduct } from "@workspace/api-client-react";
import { Plus, Search, Edit, Trash2, Box, EyeOff } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { Skeleton } from "@/components/ui/skeleton";

export default function EmpresaProdutos() {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [categoryId, setCategoryId] = useState<string>("all");
  const [active, setActive] = useState<string>("true");
  
  const [, setLocation] = useLocation();
  const { toast } = useToast();

  const { data: categoriesResp } = useListEmpresaCategories({ active: true });
  const categories = categoriesResp?.data || [];

  const { data: productsResp, isLoading, refetch } = useListEmpresaProducts({
    page,
    limit: 10,
    search: search || undefined,
    category_id: categoryId !== "all" ? categoryId : undefined,
    active: active === "all" ? undefined : active === "true"
  });

  const deleteProduct = useDeleteEmpresaProduct();

  const products = productsResp?.data.products || [];
  const total = productsResp?.data.total || 0;

  const handleDelete = async (id: string) => {
    if (!confirm("Tem certeza que deseja desativar este produto?")) return;
    try {
      await deleteProduct.mutateAsync({ id });
      toast({ title: "Produto desativado com sucesso" });
      refetch();
    } catch (e) {
      toast({ title: "Erro ao desativar produto", variant: "destructive" });
    }
  };

  const getStockBadge = (quantity: number) => {
    if (quantity > 5) return <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200">Em estoque ({quantity})</Badge>;
    if (quantity > 0) return <Badge variant="outline" className="bg-yellow-50 text-yellow-700 border-yellow-200">Baixo ({quantity})</Badge>;
    return <Badge variant="outline" className="bg-red-50 text-red-700 border-red-200">Esgotado</Badge>;
  };

  return (
    <EmpresaLayout>
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Produtos</h1>
          <p className="text-muted-foreground text-sm">Gerencie o catálogo de produtos e preços.</p>
        </div>
        <Button onClick={() => setLocation("/empresa/produtos/novo")}>
          <Plus className="mr-2 h-4 w-4" /> Novo Produto
        </Button>
      </div>

      <div className="flex flex-col sm:flex-row gap-4 mb-6">
        <div className="relative flex-1">
          <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Buscar por nome ou SKU..."
            className="pl-9"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <Select value={categoryId} onValueChange={setCategoryId}>
          <SelectTrigger className="w-[200px]">
            <SelectValue placeholder="Todas as categorias" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Todas as categorias</SelectItem>
            {categories.map((c) => (
              <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Select value={active} onValueChange={setActive}>
          <SelectTrigger className="w-[150px]">
            <SelectValue placeholder="Status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="true">Ativos</SelectItem>
            <SelectItem value="false">Inativos</SelectItem>
            <SelectItem value="all">Todos</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="border rounded-md bg-card">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Produto</TableHead>
              <TableHead>SKU</TableHead>
              <TableHead>Categoria</TableHead>
              <TableHead>Preço</TableHead>
              <TableHead>Estoque</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Ações</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              Array.from({ length: 5 }).map((_, i) => (
                <TableRow key={i}>
                  <TableCell><Skeleton className="h-5 w-[200px]" /></TableCell>
                  <TableCell><Skeleton className="h-5 w-[80px]" /></TableCell>
                  <TableCell><Skeleton className="h-5 w-[100px]" /></TableCell>
                  <TableCell><Skeleton className="h-5 w-[80px]" /></TableCell>
                  <TableCell><Skeleton className="h-5 w-[80px]" /></TableCell>
                  <TableCell><Skeleton className="h-5 w-[60px]" /></TableCell>
                  <TableCell><Skeleton className="h-8 w-[120px]" /></TableCell>
                </TableRow>
              ))
            ) : products.length === 0 ? (
              <TableRow>
                <TableCell colSpan={7} className="h-24 text-center text-muted-foreground">
                  Nenhum produto encontrado.
                </TableCell>
              </TableRow>
            ) : (
              products.map((p) => (
                <TableRow key={p.id}>
                  <TableCell className="font-medium">{p.name}</TableCell>
                  <TableCell>{p.sku || "-"}</TableCell>
                  <TableCell>{p.category?.name || "-"}</TableCell>
                  <TableCell>
                    {new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(p.price)}
                  </TableCell>
                  <TableCell>{getStockBadge(p.stockQuantity)}</TableCell>
                  <TableCell>
                    {p.active ? (
                      <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200">Ativo</Badge>
                    ) : (
                      <Badge variant="secondary">Inativo</Badge>
                    )}
                  </TableCell>
                  <TableCell className="text-right space-x-2">
                    <Button variant="ghost" size="icon" onClick={() => setLocation(`/empresa/produtos/${p.id}/estoque`)} title="Ajustar Estoque">
                      <Box className="h-4 w-4" />
                    </Button>
                    <Button variant="ghost" size="icon" onClick={() => setLocation(`/empresa/produtos/${p.id}/editar`)}>
                      <Edit className="h-4 w-4" />
                    </Button>
                    {p.active && (
                      <Button variant="ghost" size="icon" className="text-destructive hover:text-destructive/90" onClick={() => handleDelete(p.id)}>
                        <EyeOff className="h-4 w-4" />
                      </Button>
                    )}
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>
      
      {/* Pagination controls could be added here */}
    </EmpresaLayout>
  );
}