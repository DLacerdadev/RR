import { useParams, Link } from "wouter";
import { useListClienteOrders } from "@workspace/api-client-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ArrowLeft, Package, ChevronRight } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { useState } from "react";

const STATUS_LABELS: Record<string, { label: string; class: string }> = {
  pendente: { label: "Pendente", class: "bg-yellow-50 text-yellow-700 border-yellow-200" },
  pago: { label: "Pago", class: "bg-blue-50 text-blue-700 border-blue-200" },
  em_separacao: { label: "Em Separação", class: "bg-purple-50 text-purple-700 border-purple-200" },
  enviado: { label: "Enviado", class: "bg-indigo-50 text-indigo-700 border-indigo-200" },
  entregue: { label: "Entregue", class: "bg-green-50 text-green-700 border-green-200" },
  cancelado: { label: "Cancelado", class: "bg-red-50 text-red-700 border-red-200" },
};

export default function MeusPedidos() {
  const params = useParams<{ slug: string }>();
  const slug = params.slug;
  const [page, setPage] = useState(1);

  const { data: resp, isLoading } = useListClienteOrders({ page, limit: 10 });
  const orders = resp?.data?.orders ?? [];
  const total = resp?.data?.total ?? 0;
  const totalPages = Math.ceil(total / 10);

  const fmt = (v: number) =>
    new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(v);

  const fmtDate = (d: string) =>
    new Date(d).toLocaleDateString("pt-BR", { day: "2-digit", month: "short", year: "numeric" });

  return (
    <div className="min-h-screen flex flex-col bg-[#FAFAFA]">
      <header className="bg-white border-b sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
          <Link href={`/loja/${slug}`}>
            <div className="font-serif text-xl font-bold tracking-tight hover:opacity-80">
              {slug.toUpperCase()}
            </div>
          </Link>
        </div>
      </header>

      <main className="flex-1 max-w-4xl mx-auto w-full px-4 py-10">
        <Link href={`/loja/${slug}`}>
          <Button variant="ghost" className="mb-6 pl-0 hover:bg-transparent hover:text-primary">
            <ArrowLeft className="mr-2 h-4 w-4" /> Voltar para a loja
          </Button>
        </Link>

        <h1 className="text-3xl font-serif font-bold text-slate-900 mb-8">Meus Pedidos</h1>

        {isLoading ? (
          <div className="space-y-3">
            {[1, 2, 3].map((i) => (
              <Skeleton key={i} className="h-20 w-full rounded-2xl" />
            ))}
          </div>
        ) : orders.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-24 text-center bg-white rounded-3xl border border-slate-100">
            <Package className="h-16 w-16 text-slate-200 mb-4" />
            <h2 className="text-xl font-semibold text-slate-700 mb-2">Nenhum pedido ainda</h2>
            <p className="text-slate-500 mb-6">Você ainda não fez nenhum pedido nesta loja.</p>
            <Link href={`/loja/${slug}`}>
              <Button>Explorar produtos</Button>
            </Link>
          </div>
        ) : (
          <div className="space-y-3">
            {orders.map((order) => {
              const status = STATUS_LABELS[order.status] ?? { label: order.status, class: "" };
              return (
                <Link key={order.id} href={`/loja/${slug}/pedidos/${order.id}`}>
                  <div className="bg-white rounded-2xl border border-slate-100 p-4 flex items-center gap-4 hover:border-slate-300 hover:shadow-sm transition-all cursor-pointer">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-3 mb-1">
                        <span className="font-mono text-sm font-medium text-slate-900">
                          #{order.id.slice(0, 8).toUpperCase()}
                        </span>
                        <Badge variant="outline" className={`text-xs ${status.class}`}>
                          {status.label}
                        </Badge>
                      </div>
                      <div className="text-sm text-slate-500">
                        {fmtDate(order.createdAt)} · {order.totalItems} {(order.totalItems ?? 0) === 1 ? "item" : "itens"}
                      </div>
                    </div>
                    <div className="text-right shrink-0">
                      <div className="font-medium text-slate-900">{fmt(order.total)}</div>
                    </div>
                    <ChevronRight className="h-4 w-4 text-slate-300" />
                  </div>
                </Link>
              );
            })}

            {totalPages > 1 && (
              <div className="flex justify-center gap-2 pt-4">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  disabled={page === 1}
                >
                  Anterior
                </Button>
                <span className="text-sm text-slate-500 px-3 py-1.5">
                  {page} / {totalPages}
                </span>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  disabled={page === totalPages}
                >
                  Próxima
                </Button>
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
}
