import { useState, useEffect, useCallback } from "react";
import { UserData, AuthResponseData } from "@workspace/api-client-react/src/generated/api.schemas";
import { useLocation } from "wouter";

export function useAuth() {
  const [user, setUser] = useState<UserData | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [, setLocation] = useLocation();

  useEffect(() => {
    const storedToken = localStorage.getItem("erp_access_token");
    const storedUser = localStorage.getItem("erp_user");

    if (storedToken) {
      setToken(storedToken);
    }
    if (storedUser) {
      try {
        setUser(JSON.parse(storedUser));
      } catch (e) {
        console.error("Failed to parse stored user", e);
      }
    }
  }, []);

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
