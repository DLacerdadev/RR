import { useParams, Link } from "wouter";
import { useGetClienteOrder } from "@workspace/api-client-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ArrowLeft, CheckCircle2, Circle, Clock, Package, Truck, XCircle } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";

const STATUS_LABELS: Record<string, { label: string; class: string }> = {
  pendente: { label: "Pendente", class: "bg-yellow-50 text-yellow-700 border-yellow-200" },
  pago: { label: "Pago", class: "bg-blue-50 text-blue-700 border-blue-200" },
  em_separacao: { label: "Em Separação", class: "bg-purple-50 text-purple-700 border-purple-200" },
  enviado: { label: "Enviado", class: "bg-indigo-50 text-indigo-700 border-indigo-200" },
  entregue: { label: "Entregue", class: "bg-green-50 text-green-700 border-green-200" },
  cancelado: { label: "Cancelado", class: "bg-red-50 text-red-700 border-red-200" },
};

const STATUS_ORDER = ["pendente", "pago", "em_separacao", "enviado", "entregue"];

export default function PedidoDetalhe() {
  const params = useParams<{ slug: string; orderId: string }>();
  const { slug, orderId } = params;

  const { data: resp, isLoading } = useGetClienteOrder(orderId);
  const order = resp?.data;

  const fmt = (v: number) =>
    new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(v);

  const fmtDate = (d: string) =>
    new Date(d).toLocaleDateString("pt-BR", {
      day: "2-digit",
      month: "long",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });

  if (isLoading) {
    return (
      <div className="min-h-screen bg-[#FAFAFA] p-8">
        <div className="max-w-3xl mx-auto space-y-4">
          <Skeleton className="h-8 w-32" />
          <Skeleton className="h-40 w-full rounded-2xl" />
          <Skeleton className="h-60 w-full rounded-2xl" />
        </div>
      </div>
    );
  }

  if (!order) {
    return (
      <div className="min-h-screen bg-[#FAFAFA] flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-xl font-semibold text-slate-700 mb-2">Pedido não encontrado</h2>
          <Link href={`/loja/${slug}/pedidos`}>
            <Button variant="outline">Voltar aos pedidos</Button>
          </Link>
        </div>
      </div>
    );
  }

  const status = STATUS_LABELS[order.status] ?? { label: order.status, class: "" };
  const isCancelled = order.status === "cancelado";
  const currentStatusIdx = STATUS_ORDER.indexOf(order.status);

  return (
    <div className="min-h-screen flex flex-col bg-[#FAFAFA]">
      <header className="bg-white border-b sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 h-16 flex items-center">
          <Link href={`/loja/${slug}`}>
            <div className="font-serif text-xl font-bold tracking-tight hover:opacity-80">
              {slug.toUpperCase()}
            </div>
          </Link>
        </div>
      </header>

      <main className="flex-1 max-w-3xl mx-auto w-full px-4 py-10">
        <Link href={`/loja/${slug}/pedidos`}>
          <Button variant="ghost" className="mb-6 pl-0 hover:bg-transparent hover:text-primary">
            <ArrowLeft className="mr-2 h-4 w-4" /> Meus pedidos
          </Button>
        </Link>

        {/* Header */}
        <div className="bg-white rounded-2xl border border-slate-100 p-6 mb-4">
          <div className="flex items-start justify-between mb-4">
            <div>
              <h1 className="text-2xl font-serif font-bold text-slate-900">
                Pedido #{order.id.slice(0, 8).toUpperCase()}
              </h1>
              <p className="text-sm text-slate-500 mt-1">{fmtDate(order.createdAt)}</p>
            </div>
            <Badge variant="outline" className={`text-sm px-3 py-1 ${status.class}`}>
              {status.label}
            </Badge>
          </div>

          {/* Status Timeline */}
          {!isCancelled ? (
            <div className="flex items-center gap-0 mt-4 overflow-x-auto pb-1">
              {STATUS_ORDER.map((s, idx) => {
                const done = idx <= currentStatusIdx;
                const icons = [Clock, CheckCircle2, Package, Truck, CheckCircle2];
                const Icon = icons[idx];
                return (
                  <div key={s} className="flex items-center">
                    <div className="flex flex-col items-center">
                      <div className={`rounded-full p-1.5 ${done ? "text-primary" : "text-slate-200"}`}>
                        <Icon className="h-4 w-4" />
                      </div>
                      <span className={`text-[10px] mt-1 whitespace-nowrap ${done ? "text-primary font-medium" : "text-slate-400"}`}>
                        {STATUS_LABELS[s]?.label}
                      </span>
                    </div>
                    {idx < STATUS_ORDER.length - 1 && (
                      <div className={`h-0.5 w-8 mx-1 mb-4 ${idx < currentStatusIdx ? "bg-primary" : "bg-slate-200"}`} />
                    )}
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="flex items-center gap-2 mt-4 text-red-600">
              <XCircle className="h-4 w-4" />
              <span className="text-sm">
                Pedido cancelado
                {order.cancelledReason ? `: ${order.cancelledReason}` : ""}
              </span>
            </div>
          )}
        </div>

        {/* Items */}
        <div className="bg-white rounded-2xl border border-slate-100 overflow-hidden mb-4">
          <div className="p-4 border-b border-slate-100">
            <h2 className="font-semibold text-slate-900">Itens do Pedido</h2>
          </div>
          {(order.items ?? []).map((item) => (
            <div key={item.id} className="flex items-center gap-4 p-4 border-b border-slate-50 last:border-0">
              <div className="w-12 h-12 rounded-lg bg-slate-100 shrink-0 overflow-hidden">
                {item.product?.images && (item.product.images as string[]).length > 0 ? (
                  <img
                    src={(item.product.images as string[])[0]}
                    alt={item.productName}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-slate-300 text-xs">
                    <Package className="h-4 w-4" />
                  </div>
                )}
              </div>
              <div className="flex-1 min-w-0">
                <div className="font-medium text-slate-900 text-sm">{item.productName}</div>
                {item.productSku && (
                  <div className="text-xs text-slate-400">SKU: {item.productSku}</div>
                )}
                <div className="text-xs text-slate-500">
                  {item.quantity} × {fmt(item.unitPrice)}
                </div>
              </div>
              <div className="font-medium text-slate-900 text-sm shrink-0">{fmt(item.subtotal)}</div>
            </div>
          ))}
        </div>

        {/* Totals */}
        <div className="bg-white rounded-2xl border border-slate-100 p-6">
          <div className="space-y-2 text-sm text-slate-600">
            <div className="flex justify-between">
              <span>Subtotal</span>
              <span>{fmt(order.subtotal)}</span>
            </div>
            {order.discount > 0 && (
              <div className="flex justify-between text-green-600">
                <span>Desconto</span>
                <span>-{fmt(order.discount)}</span>
              </div>
            )}
          </div>
          <div className="border-t border-slate-100 mt-4 pt-4 flex justify-between font-semibold text-slate-900">
            <span>Total</span>
            <span className="text-xl font-serif">{fmt(order.total)}</span>
          </div>
          {order.notes && (
            <div className="mt-4 pt-4 border-t border-slate-100">
              <span className="text-xs text-slate-500 block mb-1">Observações:</span>
              <p className="text-sm text-slate-700">{order.notes}</p>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
