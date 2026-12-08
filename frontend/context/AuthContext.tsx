"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { api, clearToken, getToken, setToken } from "@/lib/api";
import type { User } from "@/lib/types";

type Credentials = { email: string; password: string };
type Registration = { name: string; email: string; password: string };

interface AuthContextValue {
  user: User | null;
  loading: boolean;
  isAdmin: boolean;
  login: (input: Credentials) => Promise<User>;
  register: (input: Registration) => Promise<User>;
  logout: () => Promise<void>;
  refresh: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    async function restore() {
      if (!getToken()) {
        if (active) setLoading(false);
        return;
      }
      try {
        const { user: restored } = await api.auth.me();
        if (active) setUser(restored);
      } catch {
        clearToken();
        if (active) setUser(null);
      } finally {
        if (active) setLoading(false);
      }
    }
    void restore();
    return () => {
      active = false;
    };
  }, []);

  const completeAuth = useCallback(async (token: string, fallback: User) => {
    setToken(token);
    let nextUser = fallback;
    try {
      const { user: full } = await api.auth.me();
      nextUser = full;
    } catch {
      // Keep the user returned by the auth endpoint if /me is temporarily unavailable.
    }
    setUser(nextUser);
    return nextUser;
  }, []);

  const login = useCallback(
    async (input: Credentials) => {
      const response = await api.auth.login(input);
      return completeAuth(response.token, response.user);
    },
    [completeAuth],
  );

  const register = useCallback(
    async (input: Registration) => {
      const response = await api.auth.register(input);
      return completeAuth(response.token, response.user);
    },
    [completeAuth],
  );

  const logout = useCallback(async () => {
    try {
      await api.auth.logout();
    } catch {
      // Local logout must always succeed, even if the server is offline.
    }
    clearToken();
    setUser(null);
  }, []);

  const refresh = useCallback(async () => {
    if (!getToken()) {
      setUser(null);
      return;
    }
    try {
      const { user: full } = await api.auth.me();
      setUser(full);
    } catch {
      clearToken();
      setUser(null);
    }
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      loading,
      isAdmin: user?.role === "ADMIN",
      login,
      register,
      logout,
      refresh,
    }),
    [user, loading, login, register, logout, refresh],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used inside <AuthProvider>");
  return context;
}
