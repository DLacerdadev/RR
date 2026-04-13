import { useAuth } from "@/hooks/use-auth";
import { Button } from "@/components/ui/button";
import { LogOut, ShoppingCart, Search, User } from "lucide-react";
import { useLogout } from "@workspace/api-client-react";

export default function LojaDashboard() {
  const { user, logout } = useAuth();
  const logoutMutation = useLogout();

  const handleLogout = async () => {
    try {
      const refreshToken = localStorage.getItem("erp_refresh_token");
      if (refreshToken) {
        await logoutMutation.mutateAsync({ data: { refreshToken } });
      }
    } catch (e) {
      // Ignorar erros
    } finally {
      logout();
    }
  };

  return (
    <div className="min-h-screen w-full bg-slate-50 flex flex-col">
      {/* Navbar simplificada para visão de cliente */}
      <header className="h-16 border-b bg-white flex items-center justify-between px-4 sm:px-8 sticky top-0 z-10 shadow-sm">
        <div className="flex items-center gap-2 font-bold text-xl tracking-tight text-slate-800">
          <ShoppingCart className="h-6 w-6 text-primary" />
          <span>Portal do Cliente</span>
        </div>
        
        <div className="flex items-center gap-4">
          <div className="hidden sm:flex items-center gap-2 text-sm text-slate-600 bg-slate-100 px-3 py-1.5 rounded-full">
            <User className="h-4 w-4" />
            <span className="font-medium">{user?.name}</span>
          </div>
          <Button variant="ghost" size="icon" onClick={handleLogout} className="text-slate-500 hover:text-rose-600 hover:bg-rose-50">
            <LogOut className="h-5 w-5" />
          </Button>
        </div>
      </header>

      <main className="flex-1 flex flex-col items-center justify-center p-6 text-center">
        <div className="bg-white p-8 md:p-12 rounded-2xl shadow-xl border border-slate-100 max-w-lg w-full relative overflow-hidden">
          <div className="absolute top-0 left-0 w-full h-2 bg-gradient-to-r from-primary to-blue-400"></div>
          
          <div className="h-20 w-20 bg-blue-50 text-primary rounded-full flex items-center justify-center mx-auto mb-6 shadow-inner border border-blue-100">
            <Search className="h-8 w-8" />
          </div>
          
          <h1 className="text-2xl md:text-3xl font-bold text-slate-800 mb-3">Bem-vindo à Loja</h1>
          <p className="text-slate-500 mb-8 leading-relaxed">
            Sua conta de cliente foi criada com sucesso. A vitrine de produtos e histórico de pedidos estará disponível na próxima atualização.
          </p>
          
          <div className="grid grid-cols-2 gap-4 text-left">
            <div className="bg-slate-50 p-4 rounded-xl border border-slate-100">
              <span className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1">Seu Perfil</span>
              <span className="block text-sm font-medium text-slate-700 truncate">{user?.email}</span>
            </div>
            <div className="bg-slate-50 p-4 rounded-xl border border-slate-100">
              <span className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1">Status</span>
              <span className="inline-flex items-center gap-1.5 text-sm font-medium text-emerald-600">
                <span className="h-2 w-2 rounded-full bg-emerald-500"></span> Conta Ativa
              </span>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
