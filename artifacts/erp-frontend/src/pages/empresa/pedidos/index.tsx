import { useState } from "react";
import { Link } from "wouter";
import { useListEmpresaOrders, useGetEmpresaOrdersSummary } from "@workspace/api-client-react";
import { EmpresaLayout } from "@/components/layouts/empresa-layout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Search, ShoppingCart, TrendingUp, Clock } from "lucide-react";

const STATUS_LABELS: Record<string, { label: string; class: string }> = {
  pendente: { label: "Pendente", class: "bg-yellow-50 text-yellow-700 border-yellow-200" },
  pago: { label: "Pago", class: "bg-blue-50 text-blue-700 border-blue-200" },
  em_separacao: { label: "Em Separação", class: "bg-purple-50 text-purple-700 border-purple-200" },
  enviado: { label: "Enviado", class: "bg-indigo-50 text-indigo-700 border-indigo-200" },
  entregue: { label: "Entregue", class: "bg-green-50 text-green-700 border-green-200" },
  cancelado: { label: "Cancelado", class: "bg-red-50 text-red-700 border-red-200" },
};

export default function EmpresaPedidos() {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("all");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");

  const { data: summaryResp } = useGetEmpresaOrdersSummary();
  const summary = summaryResp?.data;

  const { data: ordersResp, isLoading } = useListEmpresaOrders({
    page,
    limit: 20,
    search: search || undefined,
    status: status !== "all" ? status : undefined,
    date_from: dateFrom || undefined,
    date_to: dateTo || undefined,
  });

  const orders = ordersResp?.data?.orders ?? [];
  const total = ordersResp?.data?.total ?? 0;
  const totalPages = Math.ceil(total / 20);

  const fmt = (v: number) =>
    new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(v);

  const fmtDate = (d: string) =>
    new Date(d).toLocaleDateString("pt-BR", { day: "2-digit", month: "short", year: "numeric" });

  return (
    <EmpresaLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Pedidos</h1>
          <p className="text-slate-500 text-sm mt-1">Gerencie todos os pedidos da sua empresa</p>
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-slate-500 flex items-center gap-2">
                <ShoppingCart className="h-4 w-4" /> Pedidos Hoje
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{summary?.today.total_orders ?? 0}</div>
              <div className="text-sm text-slate-500">{fmt(summary?.today.total_revenue ?? 0)}</div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-slate-500 flex items-center gap-2">
                <TrendingUp className="h-4 w-4" /> Este Mês
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{summary?.this_month.total_orders ?? 0}</div>
              <div className="text-sm text-slate-500">{fmt(summary?.this_month.total_revenue ?? 0)}</div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-slate-500 flex items-center gap-2">
                <Clock className="h-4 w-4" /> Pendentes
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-yellow-600">{summary?.by_status?.pendente ?? 0}</div>
              <div className="text-sm text-slate-500">aguardando ação</div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-slate-500">Cancelados</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-red-600">{summary?.by_status?.cancelado ?? 0}</div>
              <div className="text-sm text-slate-500">total</div>
            </CardContent>
          </Card>
        </div>

        {/* Filters */}
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
            <Input
              placeholder="Buscar por ID ou cliente..."
              value={search}
              onChange={(e) => { setSearch(e.target.value); setPage(1); }}
              className="pl-9"
            />
          </div>
          <Select value={status} onValueChange={(v) => { setStatus(v); setPage(1); }}>
            <SelectTrigger className="w-[180px]">
              <SelectValue placeholder="Todos os status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Todos os status</SelectItem>
              {Object.entries(STATUS_LABELS).map(([k, v]) => (
                <SelectItem key={k} value={k}>{v.label}</SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Input
            type="date"
            value={dateFrom}
            onChange={(e) => { setDateFrom(e.target.value); setPage(1); }}
            className="w-[160px]"
            placeholder="De"
          />
          <Input
            type="date"
            value={dateTo}
            onChange={(e) => { setDateTo(e.target.value); setPage(1); }}
            className="w-[160px]"
            placeholder="Até"
          />
        </div>

        {/* Table */}
        <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-slate-50 border-b border-slate-200">
                <tr>
                  <th className="text-left p-3 font-medium text-slate-600">Pedido</th>
                  <th className="text-left p-3 font-medium text-slate-600">Cliente</th>
                  <th className="text-left p-3 font-medium text-slate-600">Data</th>
                  <th className="text-left p-3 font-medium text-slate-600">Itens</th>
                  <th className="text-right p-3 font-medium text-slate-600">Total</th>
                  <th className="text-left p-3 font-medium text-slate-600">Status</th>
                  <th className="p-3" />
                </tr>
              </thead>
              <tbody>
                {isLoading ? (
                  [1, 2, 3, 4].map((i) => (
                    <tr key={i}>
                      <td colSpan={7} className="p-3">
                        <Skeleton className="h-8 w-full" />
                      </td>
                    </tr>
                  ))
                ) : orders.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="p-12 text-center text-slate-400">
                      Nenhum pedido encontrado
                    </td>
                  </tr>
                ) : (
                  orders.map((order) => {
                    const s = STATUS_LABELS[order.status] ?? { label: order.status, class: "" };
                    return (
                      <tr key={order.id} className="border-b border-slate-100 hover:bg-slate-50 transition-colors">
                        <td className="p-3">
                          <span className="font-mono font-medium text-slate-900">
                            #{order.id.slice(0, 8).toUpperCase()}
                          </span>
                        </td>
                        <td className="p-3">
                          <div className="font-medium text-slate-900">{order.cliente?.name}</div>
                          <div className="text-xs text-slate-500">{order.cliente?.email}</div>
                        </td>
                        <td className="p-3 text-slate-600">{fmtDate(order.createdAt)}</td>
                        <td className="p-3 text-slate-600">{order.totalItems ?? "—"}</td>
                        <td className="p-3 text-right font-medium text-slate-900">{fmt(order.total)}</td>
                        <td className="p-3">
                          <Badge variant="outline" className={`text-xs ${s.class}`}>{s.label}</Badge>
                        </td>
                        <td className="p-3">
                          <Link href={`/empresa/pedidos/${order.id}`}>
                            <Button variant="ghost" size="sm">Ver</Button>
                          </Link>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex justify-center gap-2">
            <Button variant="outline" size="sm" onClick={() => setPage((p) => Math.max(1, p - 1))} disabled={page === 1}>
              Anterior
            </Button>
            <span className="text-sm text-slate-500 px-3 py-1.5">{page} / {totalPages}</span>
            <Button variant="outline" size="sm" onClick={() => setPage((p) => Math.min(totalPages, p + 1))} disabled={page === totalPages}>
              Próxima
            </Button>
          </div>
        )}
      </div>
    </EmpresaLayout>
  );
}
