import { useState, useCallback } from "react";
import type { UserData, AuthResponseData } from "@workspace/api-client-react";
import { useLocation } from "wouter";

// Lê do localStorage de forma síncrona para evitar flash de redirect
function getStoredUser(): UserData | null {
  const stored = localStorage.getItem("erp_user");
  if (!stored) return null;
  try {
    return JSON.parse(stored) as UserData;
  } catch {
    return null;
  }
}

function getStoredToken(): string | null {
  return localStorage.getItem("erp_access_token");
}

export function useAuth() {
  // Inicialização síncrona: evita o piscar de redirect no primeiro render
  const [user, setUser] = useState<UserData | null>(getStoredUser);
  const [token, setToken] = useState<string | null>(getStoredToken);
  const [, setLocation] = useLocation();

  const login = useCallback((data: AuthResponseData) => {
    localStorage.setItem("erp_access_token", data.accessToken);
    localStorage.setItem("erp_refresh_token", data.refreshToken);
    localStorage.setItem("erp_user", JSON.stringify(data.user));
    setToken(data.accessToken);
    setUser(data.user);
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem("erp_access_token");
    localStorage.removeItem("erp_refresh_token");
    localStorage.removeItem("erp_user");
    setToken(null);
    setUser(null);
    setLocation("/login");
  }, [setLocation]);

  return { user, token, login, logout, isAuthenticated: !!token };
}
