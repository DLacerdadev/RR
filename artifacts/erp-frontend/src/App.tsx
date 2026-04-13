import { Switch, Route, Router as WouterRouter } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { ProtectedRoute } from "@/components/protected-route";
import { CartProvider } from "@/hooks/use-cart";

// Pages
import NotFound from "@/pages/not-found";
import LoginPage from "@/pages/login";
import AdminDashboard from "@/pages/admin/dashboard";
import AdminEmpresasList from "@/pages/admin/empresas/index";
import AdminEmpresaNova from "@/pages/admin/empresas/nova";
import AdminEmpresaDetalhes from "@/pages/admin/empresas/[id]";

// Empresa Pages
import EmpresaDashboard from "@/pages/empresa/dashboard";
import EmpresaProdutos from "@/pages/empresa/produtos/index";
import EmpresaProdutoNovo from "@/pages/empresa/produtos/novo";
import EmpresaProdutoEditar from "@/pages/empresa/produtos/[id]/editar";
import EmpresaProdutoEstoque from "@/pages/empresa/produtos/[id]/estoque";
import EmpresaEstoque from "@/pages/empresa/estoque";
import EmpresaCategorias from "@/pages/empresa/categorias";
import EmpresaPedidos from "@/pages/empresa/pedidos/index";
import EmpresaPedidoDetalhe from "@/pages/empresa/pedidos/[orderId]";

// Loja Pages
import LojaDashboard from "@/pages/cliente/loja";
import LojaPagina from "@/pages/loja/[slug]/index";
import LojaProduto from "@/pages/loja/[slug]/produto/[id]";
import LojaLogin from "@/pages/loja/[slug]/login";
import LojaRegistro from "@/pages/loja/[slug]/registro";
import LojaCarrinho from "@/pages/loja/[slug]/carrinho";
import MeusPedidos from "@/pages/loja/[slug]/pedidos/index";
import PedidoDetalhe from "@/pages/loja/[slug]/pedidos/[orderId]";

const queryClient = new QueryClient();

function Router() {
  return (
    <Switch>
      <Route path="/" component={LoginPage} />
      <Route path="/login" component={LoginPage} />
      
      {/* Super Admin Routes */}
      <Route path="/admin/dashboard">
        <ProtectedRoute roles={["super_admin"]}>
          <AdminDashboard />
        </ProtectedRoute>
      </Route>
      <Route path="/admin/empresas">
        <ProtectedRoute roles={["super_admin"]}>
          <AdminEmpresasList />
        </ProtectedRoute>
      </Route>
      <Route path="/admin/empresas/nova">
        <ProtectedRoute roles={["super_admin"]}>
          <AdminEmpresaNova />
        </ProtectedRoute>
      </Route>
      <Route path="/admin/empresas/:id">
        <ProtectedRoute roles={["super_admin"]}>
          <AdminEmpresaDetalhes />
        </ProtectedRoute>
      </Route>

      {/* Admin Empresa Routes */}
      <Route path="/empresa/dashboard">
        <ProtectedRoute roles={["admin_empresa"]}>
          <EmpresaDashboard />
        </ProtectedRoute>
      </Route>
      <Route path="/empresa/produtos">
        <ProtectedRoute roles={["admin_empresa"]}>
          <EmpresaProdutos />
        </ProtectedRoute>
      </Route>
      <Route path="/empresa/produtos/novo">
        <ProtectedRoute roles={["admin_empresa"]}>
          <EmpresaProdutoNovo />
        </ProtectedRoute>
      </Route>
      <Route path="/empresa/produtos/:id/editar">
        <ProtectedRoute roles={["admin_empresa"]}>
          <EmpresaProdutoEditar />
        </ProtectedRoute>
      </Route>
      <Route path="/empresa/produtos/:id/estoque">
        <ProtectedRoute roles={["admin_empresa"]}>
          <EmpresaProdutoEstoque />
        </ProtectedRoute>
      </Route>
      <Route path="/empresa/estoque">
        <ProtectedRoute roles={["admin_empresa"]}>
          <EmpresaEstoque />
        </ProtectedRoute>
      </Route>
      <Route path="/empresa/categorias">
        <ProtectedRoute roles={["admin_empresa"]}>
          <EmpresaCategorias />
        </ProtectedRoute>
      </Route>
      <Route path="/empresa/pedidos/:orderId">
        <ProtectedRoute roles={["admin_empresa"]}>
          <EmpresaPedidoDetalhe />
        </ProtectedRoute>
      </Route>
      <Route path="/empresa/pedidos">
        <ProtectedRoute roles={["admin_empresa"]}>
          <EmpresaPedidos />
        </ProtectedRoute>
      </Route>

      {/* Loja Public Routes */}
      <Route path="/loja/:slug/carrinho" component={LojaCarrinho} />
      <Route path="/loja/:slug/pedidos/:orderId" component={PedidoDetalhe} />
      <Route path="/loja/:slug/pedidos" component={MeusPedidos} />
      <Route path="/loja/:slug/produto/:id" component={LojaProduto} />
      <Route path="/loja/:slug/login" component={LojaLogin} />
      <Route path="/loja/:slug/registro" component={LojaRegistro} />
      <Route path="/loja/:slug" component={LojaPagina} />

      {/* Legacy Cliente Route */}
      <Route path="/loja">
        <ProtectedRoute roles={["cliente"]}>
          <LojaDashboard />
        </ProtectedRoute>
      </Route>

      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
          <CartProvider>
            <Router />
          </CartProvider>
        </WouterRouter>
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
