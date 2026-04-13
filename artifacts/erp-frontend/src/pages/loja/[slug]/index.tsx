import { useState } from "react";
import { useParams, Link } from "wouter";
import { useListLojaProducts, useListLojaCategories } from "@workspace/api-client-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Search, ShoppingBag, User } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { useAuth } from "@/hooks/use-auth";
import { useCart } from "@/hooks/use-cart";

export default function LojaPagina() {
  const params = useParams();
  const slug = params.slug as string;
  const { user } = useAuth();
  const { totalItems } = useCart();
  
  const [search, setSearch] = useState("");
  const [categoryId, setCategoryId] = useState("all");

  const { data: categoriesResp } = useListLojaCategories(slug);
  const categories = categoriesResp?.data || [];

  const { data: productsResp, isLoading } = useListLojaProducts(slug);
  
  const products = productsResp?.data.products || [];

  // Filter client side if API doesn't support it directly in this simple version, 
  // or build params properly. Let's filter client side for now to ensure it works,
  // or use the correct params.
  const filteredProducts = products.filter(p => {
    if (search && !p.name.toLowerCase().includes(search.toLowerCase())) return false;
    if (categoryId !== "all" && p.category?.id !== categoryId) return false;
    return true;
  });

  const getAvailability = (quantity: number) => {
    if (quantity > 5) return { label: "Em estoque", class: "bg-green-50 text-green-700 border-green-200" };
    if (quantity > 0) return { label: `Últimas ${quantity} unidades`, class: "bg-yellow-50 text-yellow-700 border-yellow-200" };
    return { label: "Esgotado", class: "bg-red-50 text-red-700 border-red-200" };
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#FAFAFA]">
      <header className="bg-white border-b sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="font-serif text-xl font-bold tracking-tight">
            {slug.toUpperCase()}
          </div>
          <div className="flex items-center gap-4">
            {user && user.role === "cliente" ? (
              <Button variant="ghost" className="rounded-full">
                <User className="mr-2 h-4 w-4" /> {user.name}
              </Button>
            ) : (
              <Link href={`/loja/${slug}/login`}>
                <Button variant="ghost" className="rounded-full">Entrar</Button>
              </Link>
            )}
            <Link href={`/loja/${slug}/carrinho`}>
              <Button variant="outline" size="icon" className="rounded-full relative">
                <ShoppingBag className="h-4 w-4" />
                {totalItems > 0 && (
                  <span className="absolute -top-1.5 -right-1.5 min-w-[18px] h-[18px] flex items-center justify-center rounded-full bg-primary text-white text-[10px] font-bold px-1">
                    {totalItems}
                  </span>
                )}
              </Button>
            </Link>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-7xl mx-auto w-full px-4 py-12">
        <div className="text-center mb-12">
          <h1 className="text-4xl font-serif font-bold text-slate-900 mb-4">Descubra Nossos Produtos</h1>
          <p className="text-slate-500 max-w-2xl mx-auto">Navegue por nossa seleção exclusiva. Qualidade e design em cada detalhe.</p>
        </div>

        <div className="flex flex-col sm:flex-row gap-4 mb-8">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
            <Input 
              placeholder="Buscar produtos..." 
              className="pl-10 rounded-full bg-white border-slate-200"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <Select value={categoryId} onValueChange={setCategoryId}>
            <SelectTrigger className="w-full sm:w-[250px] rounded-full bg-white border-slate-200">
              <SelectValue placeholder="Todas as categorias" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Todas as categorias</SelectItem>
              {categories.map(c => (
                <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {isLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {Array.from({ length: 8 }).map((_, i) => (
              <div key={i} className="space-y-4">
                <Skeleton className="h-[250px] w-full rounded-2xl" />
                <Skeleton className="h-4 w-2/3" />
                <Skeleton className="h-4 w-1/3" />
              </div>
            ))}
          </div>
        ) : filteredProducts.length === 0 ? (
          <div className="text-center py-24 bg-white rounded-3xl border border-slate-100">
            <PackageOpen className="mx-auto h-12 w-12 text-slate-300 mb-4" />
            <h3 className="text-lg font-medium text-slate-900">Nenhum produto encontrado</h3>
            <p className="text-slate-500">Tente ajustar seus filtros de busca.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {filteredProducts.map(p => {
              const status = getAvailability(p.stockQuantity);
              return (
                <Link key={p.id} href={`/loja/${slug}/produto/${p.id}`} className="group">
                  <Card className="h-full overflow-hidden border-transparent bg-transparent shadow-none transition-all hover:bg-white hover:border-slate-100 hover:shadow-xl rounded-3xl">
                    <div className="aspect-[4/5] bg-slate-100 relative overflow-hidden rounded-2xl m-2 mb-0">
                      {p.image ? (
                        <img src={p.image} alt={p.name} className="object-cover w-full h-full group-hover:scale-105 transition-transform duration-500" />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-slate-300">
                          Sem Imagem
                        </div>
                      )}
                      <div className="absolute top-3 left-3">
                        <Badge variant="secondary" className={`${status.class} backdrop-blur-md bg-opacity-90`}>
                          {status.label}
                        </Badge>
                      </div>
                    </div>
                    <CardContent className="p-4 pt-5">
                      <div className="text-xs text-slate-500 mb-1 uppercase tracking-wider">{p.category?.name}</div>
                      <h3 className="font-medium text-slate-900 leading-tight mb-2 group-hover:text-primary transition-colors">{p.name}</h3>
                      <div className="font-serif text-lg">
                        {new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(p.price)}
                      </div>
                    </CardContent>
                  </Card>
                </Link>
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
}

function PackageOpen(props: any) {
  return (
    <svg
      {...props}
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M12 22v-9" />
      <path d="M15.17 2.21a1.67 1.67 0 0 1 1.63 0L21 4.57a1.93 1.93 0 0 1 1 1.7v9.46a1.93 1.93 0 0 1-1 1.7l-4.2 2.36a1.67 1.67 0 0 1-1.63 0L11 17.43" />
      <path d="M20 5.5l-8 4.5-8-4.5" />
      <path d="M2 9.5l8 4.5v9" />
      <path d="M2.83 2.21a1.67 1.67 0 0 0-1.63 0L2 4.57a1.93 1.93 0 0 0-1 1.7v9.46a1.93 1.93 0 0 0 1 1.7l4.2 2.36a1.67 1.67 0 0 0 1.63 0L13 17.43" />
    </svg>
  );
}