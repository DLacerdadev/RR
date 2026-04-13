import { useParams, Link, useLocation } from "wouter";
import { useCart } from "@/hooks/use-cart";
import { useAuth } from "@/hooks/use-auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { useToast } from "@/hooks/use-toast";
import { ShoppingBag, Trash2, ArrowLeft, AlertTriangle, ShoppingCart, User } from "lucide-react";
import { useState } from "react";

export default function LojaCarrinho() {
  const params = useParams<{ slug: string }>();
  const slug = params.slug;
  const { user } = useAuth();
  const [, navigate] = useLocation();
  const { toast } = useToast();
  const { cartData, isLoading, updateItem, removeItem, clearCart, checkout } = useCart();
  const [checkingOut, setCheckingOut] = useState(false);
  const [notes, setNotes] = useState("");

  const cart = cartData?.data;
  const items = cart?.items ?? [];
  const hasInsufficient = items.some((i) => i.stockInsufficient);

  const fmt = (v: number) =>
    new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(v);

  const handleCheckout = async () => {
    if (hasInsufficient) return;
    setCheckingOut(true);
    try {
      const result = await checkout(notes || undefined) as { data: { id: string } };
      toast({ title: "Pedido realizado com sucesso!" });
      navigate(`/loja/${slug}/pedidos/${result.data.id}`);
    } catch (err: unknown) {
      const e = err as { message?: string };
      toast({ title: "Erro ao finalizar pedido", description: e.message, variant: "destructive" });
    } finally {
      setCheckingOut(false);
    }
  };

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
              <Button variant="ghost" className="rounded-full text-sm">
                <User className="mr-2 h-4 w-4" /> {user.name}
              </Button>
            ) : (
              <Link href={`/loja/${slug}/login`}>
                <Button variant="ghost" className="rounded-full">Entrar</Button>
              </Link>
            )}
            <Button variant="outline" size="icon" className="rounded-full relative bg-slate-900 text-white border-slate-900">
              <ShoppingBag className="h-4 w-4" />
              {(cart?.total_items ?? 0) > 0 && (
                <span className="absolute -top-1.5 -right-1.5 h-4.5 w-4.5 min-w-[18px] flex items-center justify-center rounded-full bg-primary text-white text-[10px] font-bold px-1">
                  {cart?.total_items}
                </span>
              )}
            </Button>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-7xl mx-auto w-full px-4 py-10">
        <Link href={`/loja/${slug}`}>
          <Button variant="ghost" className="mb-6 pl-0 hover:bg-transparent hover:text-primary">
            <ArrowLeft className="mr-2 h-4 w-4" /> Continuar comprando
          </Button>
        </Link>

        <h1 className="text-3xl font-serif font-bold text-slate-900 mb-8">Seu Carrinho</h1>

        {isLoading ? (
          <div className="text-center py-20 text-slate-400">Carregando carrinho...</div>
        ) : items.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-24 text-center">
            <ShoppingCart className="h-16 w-16 text-slate-200 mb-4" />
            <h2 className="text-xl font-semibold text-slate-700 mb-2">Seu carrinho está vazio</h2>
            <p className="text-slate-500 mb-6">Explore nossos produtos e adicione itens ao carrinho.</p>
            <Link href={`/loja/${slug}`}>
              <Button>Explorar produtos</Button>
            </Link>
          </div>
        ) : (
          <div className="grid lg:grid-cols-3 gap-8">
            {/* Cart Items */}
            <div className="lg:col-span-2 space-y-4">
              {hasInsufficient && (
                <div className="flex items-center gap-3 bg-amber-50 border border-amber-200 rounded-xl p-4 text-amber-800 text-sm">
                  <AlertTriangle className="h-4 w-4 shrink-0" />
                  <span>Alguns itens não têm estoque suficiente. Ajuste as quantidades para continuar.</span>
                </div>
              )}

              <div className="bg-white rounded-2xl border border-slate-100 overflow-hidden">
                {items.map((item, idx) => (
                  <div key={item.id}>
                    <div className={`flex items-center gap-4 p-4 ${item.stockInsufficient ? "bg-red-50" : ""}`}>
                      {/* Product Image */}
                      <div className="w-16 h-16 rounded-lg bg-slate-100 overflow-hidden shrink-0">
                        {(item.product.images as string[]).length > 0 ? (
                          <img
                            src={(item.product.images as string[])[0]}
                            alt={item.product.name}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center text-slate-300 text-xs">
                            Sem imagem
                          </div>
                        )}
                      </div>

                      {/* Product Info */}
                      <div className="flex-1 min-w-0">
                        <div className="font-medium text-slate-900 truncate">{item.product.name}</div>
                        <div className="text-sm text-slate-500">{fmt(item.unitPrice)} / un</div>
                        {item.stockInsufficient && (
                          <div className="text-xs text-red-600 mt-1">
                            Estoque disponível: {item.product.stockQuantity} un
                          </div>
                        )}
                      </div>

                      {/* Quantity */}
                      <div className="flex items-center gap-2">
                        <Button
                          variant="outline"
                          size="icon"
                          className="h-7 w-7 rounded-full"
                          onClick={() => updateItem(item.id, item.quantity - 1)}
                          disabled={item.quantity <= 1}
                        >
                          <span className="text-lg leading-none">−</span>
                        </Button>
                        <span className="w-6 text-center text-sm font-medium">{item.quantity}</span>
                        <Button
                          variant="outline"
                          size="icon"
                          className="h-7 w-7 rounded-full"
                          onClick={() => updateItem(item.id, item.quantity + 1)}
                          disabled={item.quantity >= item.product.stockQuantity}
                        >
                          <span className="text-lg leading-none">+</span>
                        </Button>
                      </div>

                      {/* Subtotal */}
                      <div className="text-right shrink-0 min-w-[90px]">
                        <div className="font-medium text-slate-900">{fmt(item.subtotal)}</div>
                      </div>

                      {/* Remove */}
                      <Button
                        variant="ghost"
                        size="icon"
                        className="shrink-0 text-slate-400 hover:text-red-500"
                        onClick={() => removeItem(item.id)}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                    {idx < items.length - 1 && <Separator />}
                  </div>
                ))}
              </div>

              <Button
                variant="ghost"
                size="sm"
                className="text-slate-400 hover:text-red-500"
                onClick={() => clearCart()}
              >
                <Trash2 className="mr-2 h-4 w-4" /> Limpar carrinho
              </Button>
            </div>

            {/* Order Summary */}
            <div className="lg:col-span-1">
              <div className="bg-white rounded-2xl border border-slate-100 p-6 sticky top-24">
                <h2 className="text-lg font-semibold text-slate-900 mb-4">Resumo do Pedido</h2>

                <div className="space-y-2 text-sm mb-4">
                  <div className="flex justify-between text-slate-600">
                    <span>Subtotal ({cart?.total_items} itens)</span>
                    <span>{fmt(cart?.subtotal ?? 0)}</span>
                  </div>
                  <div className="flex justify-between text-slate-600">
                    <span>Frete</span>
                    <span className="text-green-600">A calcular</span>
                  </div>
                </div>

                <Separator className="my-4" />

                <div className="flex justify-between font-semibold text-slate-900 mb-6">
                  <span>Total</span>
                  <span className="text-xl font-serif">{fmt(cart?.subtotal ?? 0)}</span>
                </div>

                <div className="mb-4">
                  <Input
                    placeholder="Observações do pedido (opcional)"
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    className="text-sm"
                  />
                </div>

                {!user || user.role !== "cliente" ? (
                  <Link href={`/loja/${slug}/login`}>
                    <Button className="w-full rounded-full h-12">
                      Entrar para finalizar
                    </Button>
                  </Link>
                ) : (
                  <Button
                    className="w-full rounded-full h-12 shadow-lg"
                    disabled={hasInsufficient || checkingOut || items.length === 0}
                    onClick={handleCheckout}
                  >
                    {checkingOut ? "Processando..." : "Finalizar Pedido"}
                  </Button>
                )}

                <Link href={`/loja/${slug}/pedidos`}>
                  <Button variant="ghost" size="sm" className="w-full mt-3 text-slate-500">
                    Ver meus pedidos
                  </Button>
                </Link>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
