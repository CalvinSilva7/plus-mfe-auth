import { useState, useEffect, useCallback, type ReactNode } from "react";
import { AuthContext } from "../contexts/AuthContext";
export { useAuth } from "../contexts/AuthContext";
import { api } from "../api/api";
import type { AuthUser, LoginResponse, RegisterResponse, MeResponse } from "../types";

interface AuthProviderProps {
  children: ReactNode;
}

export function AuthProvider({ children }: AuthProviderProps) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) {
      setIsLoading(false);
      return;
    }
    api
      .get<MeResponse>("/auth/me")
      .then((res) => setUser(res.data.data))
      .catch(() => {
        localStorage.removeItem("token");
        localStorage.removeItem("refresh");
      })
      .finally(() => setIsLoading(false));
  }, []);

  const login = useCallback(async (email: string, password: string) => {
    const res = await api.post<LoginResponse>("/auth/login", { email, password });
    const { accessToken, refreshToken, user: userInfo } = res.data.data;
    localStorage.setItem("token", accessToken);
    localStorage.setItem("refresh", refreshToken);
    setUser({ userId: userInfo.id, email: userInfo.email, role: userInfo.role });
  }, []);

  const register = useCallback(async (email: string, password: string) => {
    const res = await api.post<RegisterResponse>("/auth/register", { email, password });
    const { accessToken, refreshToken, user: userInfo } = res.data.data;
    localStorage.setItem("token", accessToken);
    localStorage.setItem("refresh", refreshToken);
    setUser({ userId: userInfo.id, email: userInfo.email, role: userInfo.role });
  }, []);

  const logout = useCallback(async () => {
    try {
      await api.post("/auth/logout");
    } finally {
      localStorage.removeItem("token");
      localStorage.removeItem("refresh");
      setUser(null);
    }
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: !!user,
        isLoading,
        login,
        register,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}
