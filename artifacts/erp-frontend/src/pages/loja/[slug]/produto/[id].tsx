import { useParams, Link, useLocation } from "wouter";
import { useGetLojaProduct } from "@workspace/api-client-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ArrowLeft, ShoppingBag, Truck, ShieldCheck, User, ShoppingCart } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { useAuth } from "@/hooks/use-auth";
import { useCart } from "@/hooks/use-cart";
import { useToast } from "@/hooks/use-toast";
import { useState } from "react";

export default function LojaProduto() {
  const params = useParams();
  const slug = params.slug as string;
  const id = params.id as string;
  const { user } = useAuth();
  const { addItem, totalItems } = useCart();
  const { toast } = useToast();
  const [, navigate] = useLocation();
  const [adding, setAdding] = useState(false);
  
  const { data: productResp, isLoading } = useGetLojaProduct(slug, id);

  const product = productResp?.data;

  const getAvailability = (quantity: number) => {
    if (quantity > 5) return { label: "Em estoque", class: "bg-green-50 text-green-700 border-green-200", canBuy: true };
    if (quantity > 0) return { label: `Últimas ${quantity} unidades`, class: "bg-yellow-50 text-yellow-700 border-yellow-200", canBuy: true };
    return { label: "Esgotado", class: "bg-red-50 text-red-700 border-red-200", canBuy: false };
  };

  const handleAddToCart = async () => {
    if (!user || user.role !== "cliente") {
      navigate(`/loja/${slug}/login`);
      return;
    }
    setAdding(true);
    try {
      await addItem(product!.id, 1);
      toast({ title: "Adicionado ao carrinho!" });
    } catch (err: unknown) {
      const e = err as { message?: string };
      toast({ title: "Erro ao adicionar", description: e.message, variant: "destructive" });
    } finally {
      setAdding(false);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-[#FAFAFA]">
        <div className="max-w-6xl mx-auto px-4 py-12">
          <Skeleton className="h-8 w-[100px] mb-8" />
          <div className="grid md:grid-cols-2 gap-12">
            <Skeleton className="aspect-square rounded-3xl" />
            <div className="space-y-6">
              <Skeleton className="h-10 w-3/4" />
              <Skeleton className="h-6 w-1/4" />
              <Skeleton className="h-32 w-full" />
              <Skeleton className="h-14 w-full rounded-full" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!product) return <div>Produto não encontrado</div>;

  const status = getAvailability(product.stockQuantity);

  return (
    <div className="min-h-screen flex flex-col bg-[#FAFAFA]">
      <header className="bg-white border-b sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
          <Link href={`/loja/${slug}`}>
            <div className="font-serif text-xl font-bold tracking-tight hover:opacity-80 transition-opacity">
              {slug.toUpperCase()}
            </div>
          </Link>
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

      <main className="flex-1 max-w-6xl mx-auto w-full px-4 py-12">
        <Link href={`/loja/${slug}`}>
          <Button variant="ghost" className="mb-8 pl-0 hover:bg-transparent hover:text-primary">
            <ArrowLeft className="mr-2 h-4 w-4" /> Voltar para a loja
          </Button>
        </Link>

        <div className="grid md:grid-cols-2 gap-12 lg:gap-16">
          {/* Images Gallery */}
          <div className="space-y-4">
            <div className="aspect-square bg-slate-100 rounded-3xl overflow-hidden border border-slate-200">
              {product.images && product.images.length > 0 ? (
                <img src={product.images[0]} alt={product.name} className="w-full h-full object-cover" />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-slate-300">Sem Imagem</div>
              )}
            </div>
          </div>

          {/* Product Info */}
          <div className="flex flex-col">
            <div className="mb-2 flex items-center justify-between">
              <span className="text-sm font-medium text-slate-500 uppercase tracking-wider">{product.category?.name || 'Sem Categoria'}</span>
              <Badge variant="outline" className={`${status.class}`}>
                {status.label}
              </Badge>
            </div>
            
            <h1 className="text-4xl font-serif font-bold text-slate-900 mb-4 leading-tight">{product.name}</h1>
            
            <div className="text-3xl font-serif text-slate-900 mb-8">
              {new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(product.price)}
            </div>

            <div className="prose prose-slate mb-10 text-slate-600">
              {product.description ? (
                <p>{product.description}</p>
              ) : (
                <p className="italic">Nenhuma descrição disponível para este produto.</p>
              )}
            </div>

            <div className="mt-auto space-y-4">
              <Button 
                size="lg" 
                className="w-full rounded-full h-14 text-lg font-medium shadow-xl hover:shadow-2xl transition-all"
                disabled={!status.canBuy || adding}
                onClick={handleAddToCart}
              >
                {!status.canBuy ? (
                  "Produto Indisponível"
                ) : adding ? (
                  "Adicionando..."
                ) : (
                  <><ShoppingCart className="mr-2 h-5 w-5" />Adicionar ao Carrinho</>
                )}
              </Button>

              {user && user.role === "cliente" && totalItems > 0 && (
                <Link href={`/loja/${slug}/carrinho`}>
                  <Button variant="outline" size="lg" className="w-full rounded-full h-12">
                    <ShoppingBag className="mr-2 h-4 w-4" />
                    Ver carrinho ({totalItems} {totalItems === 1 ? "item" : "itens"})
                  </Button>
                </Link>
              )}

              <div className="grid grid-cols-2 gap-4 pt-6 border-t border-slate-200">
                <div className="flex items-center text-sm text-slate-500">
                  <Truck className="mr-3 h-5 w-5 text-slate-400" />
                  <span>Frete calculado no checkout</span>
                </div>
                <div className="flex items-center text-sm text-slate-500">
                  <ShieldCheck className="mr-3 h-5 w-5 text-slate-400" />
                  <span>Compra 100% segura</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
