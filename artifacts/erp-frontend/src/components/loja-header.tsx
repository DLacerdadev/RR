import { Link, useLocation } from "wouter";
import { ShoppingBag, User, Settings, LogOut, ChevronDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useAuth } from "@/hooks/use-auth";
import { useCart } from "@/hooks/use-cart";
import { useLogout } from "@workspace/api-client-react";

interface LojaHeaderProps {
  slug: string;
}

export function LojaHeader({ slug }: LojaHeaderProps) {
  const { user, logout } = useAuth();
  const { totalItems } = useCart();
  const logoutMutation = useLogout();
  const [, navigate] = useLocation();

  const handleLogout = async () => {
    try {
      const refreshToken = localStorage.getItem("erp_refresh_token");
      if (refreshToken) {
        await logoutMutation.mutateAsync({ data: { refreshToken } });
      }
    } catch {
      // ignora erros no logout
    } finally {
      logout();
      navigate(`/loja/${slug}/login`);
    }
  };

  return (
    <header className="bg-white border-b sticky top-0 z-10">
      <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
        <Link href={`/loja/${slug}`}>
          <div className="font-serif text-xl font-bold tracking-tight hover:opacity-80 transition-opacity cursor-pointer">
            {slug.toUpperCase()}
          </div>
        </Link>

        <div className="flex items-center gap-3">
          {user && user.role === "cliente" ? (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="ghost"
                  className="rounded-full flex items-center gap-2 hover:bg-slate-100"
                >
                  <User className="h-4 w-4" />
                  <span className="max-w-[140px] truncate text-sm font-medium">
                    {user.name}
                  </span>
                  <ChevronDown className="h-3.5 w-3.5 text-slate-400" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-52">
                <DropdownMenuLabel className="font-normal">
                  <div className="flex flex-col gap-0.5">
                    <span className="text-sm font-semibold truncate">{user.name}</span>
                    <span className="text-xs text-muted-foreground truncate">{user.email}</span>
                  </div>
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem
                  className="cursor-pointer"
                  onClick={() => navigate(`/loja/${slug}/configuracoes`)}
                >
                  <Settings className="mr-2 h-4 w-4" />
                  Configurações
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem
                  className="cursor-pointer text-red-600 focus:text-red-600 focus:bg-red-50"
                  onClick={handleLogout}
                >
                  <LogOut className="mr-2 h-4 w-4" />
                  Sair
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          ) : (
            <Link href={`/loja/${slug}/login`}>
              <Button variant="ghost" className="rounded-full">
                Entrar
              </Button>
            </Link>
          )}

          <Link href={`/loja/${slug}/carrinho`}>
            <Button
              variant="outline"
              size="icon"
              className="rounded-full relative"
            >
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
  );
}
