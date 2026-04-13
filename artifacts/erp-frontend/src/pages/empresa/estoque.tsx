import { EmpresaLayout } from "@/components/layouts/empresa-layout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useGetEmpresaStockSummary, useGetEmpresaLowStock } from "@workspace/api-client-react";
import { Package, AlertTriangle, XCircle, TrendingUp, ArrowRight } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { Link } from "wouter";

export default function EmpresaEstoque() {
  const { data: summaryResp, isLoading: summaryLoading } = useGetEmpresaStockSummary();
  const { data: lowStockResp, isLoading: lowStockLoading } = useGetEmpresaLowStock({ threshold: 5 });

  const summary = summaryResp?.data;
  const lowStockProducts = lowStockResp?.data || [];

  return (
    <EmpresaLayout>
      <div className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight">Dashboard de Estoque</h1>
        <p className="text-muted-foreground mt-1">Visão geral do inventário e alertas.</p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4 mb-8">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Total Produtos</CardTitle>
            <Package className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            {summaryLoading ? <Skeleton className="h-8 w-[100px]" /> : (
              <>
                <div className="text-2xl font-bold">{summary?.total_products || 0}</div>
                <p className="text-xs text-muted-foreground">{summary?.total_active || 0} ativos</p>
              </>
            )}
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Valor em Estoque</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            {summaryLoading ? <Skeleton className="h-8 w-[100px]" /> : (
              <div className="text-2xl font-bold text-primary">
                {new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(summary?.total_stock_value || 0)}
              </div>
            )}
          </CardContent>
        </Card>

        <Card className={summary?.low_stock && summary.low_stock > 0 ? "border-yellow-200 bg-yellow-50/30" : ""}>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-yellow-700">Estoque Baixo</CardTitle>
            <AlertTriangle className="h-4 w-4 text-yellow-600" />
          </CardHeader>
          <CardContent>
            {summaryLoading ? <Skeleton className="h-8 w-[50px]" /> : (
              <div className="text-2xl font-bold text-yellow-700">{summary?.low_stock || 0}</div>
            )}
          </CardContent>
        </Card>

        <Card className={summary?.out_of_stock && summary.out_of_stock > 0 ? "border-red-200 bg-red-50/30" : ""}>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-red-700">Sem Estoque</CardTitle>
            <XCircle className="h-4 w-4 text-red-600" />
          </CardHeader>
          <CardContent>
            {summaryLoading ? <Skeleton className="h-8 w-[50px]" /> : (
              <div className="text-2xl font-bold text-red-700">{summary?.out_of_stock || 0}</div>
            )}
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Produtos com Alerta de Estoque</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Produto</TableHead>
                <TableHead>SKU</TableHead>
                <TableHead>Estoque Atual</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Ação</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {lowStockLoading ? (
                Array.from({ length: 3 }).map((_, i) => (
                  <TableRow key={i}>
                    <TableCell><Skeleton className="h-5 w-[200px]" /></TableCell>
                    <TableCell><Skeleton className="h-5 w-[80px]" /></TableCell>
                    <TableCell><Skeleton className="h-5 w-[50px]" /></TableCell>
                    <TableCell><Skeleton className="h-5 w-[80px]" /></TableCell>
                    <TableCell><Skeleton className="h-8 w-[100px]" /></TableCell>
                  </TableRow>
                ))
              ) : lowStockProducts.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={5} className="h-24 text-center text-muted-foreground">
                    Nenhum produto com estoque baixo.
                  </TableCell>
                </TableRow>
              ) : (
                lowStockProducts.map((p: any) => (
                  <TableRow key={p.id}>
                    <TableCell className="font-medium">{p.name}</TableCell>
                    <TableCell>{p.sku || "-"}</TableCell>
                    <TableCell className="font-bold">{p.stockQuantity}</TableCell>
                    <TableCell>
                      {p.stockQuantity === 0 ? (
                        <Badge variant="outline" className="bg-red-50 text-red-700 border-red-200">Esgotado</Badge>
                      ) : (
                        <Badge variant="outline" className="bg-yellow-50 text-yellow-700 border-yellow-200">Crítico</Badge>
                      )}
                    </TableCell>
                    <TableCell className="text-right">
                      <Link href={`/empresa/produtos/${p.id}/estoque`}>
                        <Button variant="ghost" size="sm">
                          Ajustar <ArrowRight className="ml-2 h-4 w-4" />
                        </Button>
                      </Link>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </EmpresaLayout>
  );
}