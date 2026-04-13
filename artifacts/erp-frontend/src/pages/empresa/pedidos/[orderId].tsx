import { useParams, Link } from "wouter";
import { useGetEmpresaOrder, useUpdateEmpresaOrderStatus } from "@workspace/api-client-react";
import { EmpresaLayout } from "@/components/layouts/empresa-layout";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/hooks/use-toast";
import { ArrowLeft, Package, User } from "lucide-react";
import { useState } from "react";

const STATUS_LABELS: Record<string, { label: string; class: string }> = {
  pendente: { label: "Pendente", class: "bg-yellow-50 text-yellow-700 border-yellow-200" },
  pago: { label: "Pago", class: "bg-blue-50 text-blue-700 border-blue-200" },
  em_separacao: { label: "Em Separação", class: "bg-purple-50 text-purple-700 border-purple-200" },
  enviado: { label: "Enviado", class: "bg-indigo-50 text-indigo-700 border-indigo-200" },
  entregue: { label: "Entregue", class: "bg-green-50 text-green-700 border-green-200" },
  cancelado: { label: "Cancelado", class: "bg-red-50 text-red-700 border-red-200" },
};

const ALLOWED_TRANSITIONS: Record<string, string[]> = {
  pendente: ["pago", "cancelado"],
  pago: ["em_separacao", "cancelado"],
  em_separacao: ["enviado", "cancelado"],
  enviado: ["entregue"],
  entregue: [],
  cancelado: [],
};

export default function EmpresaPedidoDetalhe() {
  const params = useParams<{ orderId: string }>();
  const { orderId } = params;
  const { toast } = useToast();

  const { data: resp, isLoading, refetch } = useGetEmpresaOrder(orderId);
  const order = resp?.data;
  const updateStatus = useUpdateEmpresaOrderStatus();

  const [newStatus, setNewStatus] = useState("none");
  const [statusNotes, setStatusNotes] = useState("");
  const [cancelReason, setCancelReason] = useState("");
  const [saving, setSaving] = useState(false);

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

  const handleUpdateStatus = async () => {
    if (!newStatus || newStatus === "none") return;
    if (newStatus === "cancelado" && !cancelReason.trim()) {
      toast({ title: "Informe o motivo do cancelamento", variant: "destructive" });
      return;
    }
    setSaving(true);
    try {
      await updateStatus.mutateAsync({
        orderId,
        data: {
          status: newStatus as "pendente" | "pago" | "em_separacao" | "enviado" | "entregue" | "cancelado",
          notes: statusNotes || undefined,
          cancelled_reason: newStatus === "cancelado" ? cancelReason : undefined,
        },
      });
      toast({ title: "Status atualizado com sucesso!" });
      setNewStatus("none");
      setStatusNotes("");
      setCancelReason("");
      refetch();
    } catch (err: unknown) {
      const e = err as { message?: string };
      toast({ title: "Erro ao atualizar status", description: e.message, variant: "destructive" });
    } finally {
      setSaving(false);
    }
  };

  if (isLoading) {
    return (
      <EmpresaLayout>
        <div className="space-y-4">
          <Skeleton className="h-8 w-48" />
          <Skeleton className="h-40 w-full rounded-xl" />
          <Skeleton className="h-60 w-full rounded-xl" />
        </div>
      </EmpresaLayout>
    );
  }

  if (!order) {
    return (
      <EmpresaLayout>
        <div className="text-center py-12 text-slate-500">Pedido não encontrado</div>
      </EmpresaLayout>
    );
  }

  const status = STATUS_LABELS[order.status] ?? { label: order.status, class: "" };
  const allowedNext = ALLOWED_TRANSITIONS[order.status] ?? [];

  return (
    <EmpresaLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center gap-4">
          <Link href="/empresa/pedidos">
            <Button variant="outline" size="icon" className="shrink-0">
              <ArrowLeft className="h-4 w-4" />
            </Button>
          </Link>
          <div>
            <h1 className="text-2xl font-bold text-slate-900">
              Pedido #{order.id.slice(0, 8).toUpperCase()}
            </h1>
            <p className="text-sm text-slate-500">{fmtDate(order.createdAt)}</p>
          </div>
          <Badge variant="outline" className={`ml-auto text-sm px-3 py-1 ${status.class}`}>
            {status.label}
          </Badge>
        </div>

        <div className="grid lg:grid-cols-3 gap-6">
          {/* Items + Totals */}
          <div className="lg:col-span-2 space-y-4">
            {/* Items */}
            <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
              <div className="p-4 border-b border-slate-200 font-medium text-slate-900">
                Itens do Pedido
              </div>
              <table className="w-full text-sm">
                <thead className="bg-slate-50">
                  <tr>
                    <th className="text-left p-3 font-medium text-slate-600">Produto</th>
                    <th className="text-center p-3 font-medium text-slate-600">Qtd</th>
                    <th className="text-right p-3 font-medium text-slate-600">Preço Unit.</th>
                    <th className="text-right p-3 font-medium text-slate-600">Subtotal</th>
                  </tr>
                </thead>
                <tbody>
                  {(order.items ?? []).map((item) => (
                    <tr key={item.id} className="border-t border-slate-100">
                      <td className="p-3">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-lg bg-slate-100 shrink-0 overflow-hidden">
                            {item.product?.images && (item.product.images as string[]).length > 0 ? (
                              <img
                                src={(item.product.images as string[])[0]}
                                alt={item.productName}
                                className="w-full h-full object-cover"
                              />
                            ) : (
                              <div className="w-full h-full flex items-center justify-center">
                                <Package className="h-4 w-4 text-slate-300" />
                              </div>
                            )}
                          </div>
                          <div>
                            <div className="font-medium text-slate-900">{item.productName}</div>
                            {item.productSku && (
                              <div className="text-xs text-slate-400">SKU: {item.productSku}</div>
                            )}
                          </div>
                        </div>
                      </td>
                      <td className="p-3 text-center text-slate-600">{item.quantity}</td>
                      <td className="p-3 text-right text-slate-600">{fmt(item.unitPrice)}</td>
                      <td className="p-3 text-right font-medium text-slate-900">{fmt(item.subtotal)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <div className="border-t border-slate-200 p-4 space-y-1 text-sm">
                <div className="flex justify-between text-slate-600">
                  <span>Subtotal</span>
                  <span>{fmt(order.subtotal)}</span>
                </div>
                {order.discount > 0 && (
                  <div className="flex justify-between text-green-600">
                    <span>Desconto</span>
                    <span>-{fmt(order.discount)}</span>
                  </div>
                )}
                <div className="flex justify-between font-semibold text-slate-900 text-base pt-2 border-t border-slate-100">
                  <span>Total</span>
                  <span>{fmt(order.total)}</span>
                </div>
              </div>
            </div>

            {/* Notes */}
            {(order.notes || order.cancelledReason) && (
              <div className="bg-white rounded-xl border border-slate-200 p-4">
                {order.notes && (
                  <div className="mb-3">
                    <div className="text-xs font-medium text-slate-500 mb-1">Observações do cliente</div>
                    <p className="text-sm text-slate-700">{order.notes}</p>
                  </div>
                )}
                {order.cancelledReason && (
                  <div>
                    <div className="text-xs font-medium text-red-500 mb-1">Motivo do cancelamento</div>
                    <p className="text-sm text-red-700">{order.cancelledReason}</p>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Sidebar */}
          <div className="space-y-4">
            {/* Customer Info */}
            <div className="bg-white rounded-xl border border-slate-200 p-4">
              <div className="flex items-center gap-2 mb-3">
                <User className="h-4 w-4 text-slate-400" />
                <span className="font-medium text-slate-900 text-sm">Cliente</span>
              </div>
              <div className="text-sm text-slate-700 font-medium">{order.cliente?.name}</div>
              <div className="text-sm text-slate-500">{order.cliente?.email}</div>
            </div>

            {/* Status Update */}
            {allowedNext.length > 0 && (
              <div className="bg-white rounded-xl border border-slate-200 p-4">
                <h3 className="font-medium text-slate-900 text-sm mb-3">Atualizar Status</h3>
                <div className="space-y-3">
                  <div>
                    <Label className="text-xs text-slate-500">Novo status</Label>
                    <Select value={newStatus} onValueChange={setNewStatus}>
                      <SelectTrigger className="mt-1">
                        <SelectValue placeholder="Selecionar..." />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="none">Selecionar...</SelectItem>
                        {allowedNext.map((s) => (
                          <SelectItem key={s} value={s}>
                            {STATUS_LABELS[s]?.label ?? s}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  {newStatus === "cancelado" && (
                    <div>
                      <Label className="text-xs text-red-500">Motivo do cancelamento *</Label>
                      <Textarea
                        value={cancelReason}
                        onChange={(e) => setCancelReason(e.target.value)}
                        placeholder="Informe o motivo..."
                        className="mt-1 text-sm"
                        rows={2}
                      />
                    </div>
                  )}

                  <div>
                    <Label className="text-xs text-slate-500">Notas (opcional)</Label>
                    <Textarea
                      value={statusNotes}
                      onChange={(e) => setStatusNotes(e.target.value)}
                      placeholder="Notas internas..."
                      className="mt-1 text-sm"
                      rows={2}
                    />
                  </div>

                  <Button
                    className="w-full"
                    onClick={handleUpdateStatus}
                    disabled={saving || newStatus === "none"}
                    variant={newStatus === "cancelado" ? "destructive" : "default"}
                  >
                    {saving ? "Salvando..." : "Confirmar"}
                  </Button>
                </div>
              </div>
            )}

            {allowedNext.length === 0 && (
              <div className="bg-slate-50 rounded-xl border border-slate-200 p-4 text-sm text-slate-500 text-center">
                {order.status === "entregue" ? "Pedido finalizado" : "Pedido cancelado — estado final"}
              </div>
            )}
          </div>
        </div>
      </div>
    </EmpresaLayout>
  );
}
