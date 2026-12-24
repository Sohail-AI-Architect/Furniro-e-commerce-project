"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { apiFetch, ApiError } from "@/lib/api";

export type AuthUser = {
  id: number;
  full_name: string;
  email: string;
  created_at: string;
};

type AuthResponse = {
  access_token: string;
  token_type: string;
  user: AuthUser;
};

type AuthContextValue = {
  user: AuthUser | null;
  token: string | null;
  hydrated: boolean;
  loading: boolean;
  signIn: (email: string, password: string) => Promise<void>;
  signUp: (fullName: string, email: string, password: string) => Promise<void>;
  signOut: () => void;
};

const TOKEN_KEY = "furniro_auth_token";

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [hydrated, setHydrated] = useState(false);
  const [loading, setLoading] = useState(true);

  const clearSession = useCallback(() => {
    window.localStorage.removeItem(TOKEN_KEY);
    setToken(null);
    setUser(null);
  }, []);

  useEffect(() => {
    let cancelled = false;

    const restore = async () => {
      const stored = window.localStorage.getItem(TOKEN_KEY);
      if (!stored) {
        if (!cancelled) {
          setLoading(false);
          setHydrated(true);
        }
        return;
      }
      setToken(stored);
      try {
        const me = await apiFetch<AuthUser>("/api/auth/me", { token: stored });
        if (!cancelled) {
          setUser(me);
        }
      } catch (err) {
        // Invalid/expired token or unreachable backend: clear local token to avoid stale session.
        if (!cancelled) {
          if (err instanceof ApiError && (err.status === 401 || err.status === 403)) {
            window.localStorage.removeItem(TOKEN_KEY);
            setToken(null);
            setUser(null);
          } else {
            // Backend unreachable: keep token but mark user unknown; user can retry by refreshing.
            window.localStorage.removeItem(TOKEN_KEY);
            setToken(null);
            setUser(null);
          }
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
          setHydrated(true);
        }
      }
    };

    restore();
    return () => {
      cancelled = true;
    };
  }, []);

  const persistSession = useCallback((nextToken: string, nextUser: AuthUser) => {
    window.localStorage.setItem(TOKEN_KEY, nextToken);
    setToken(nextToken);
    setUser(nextUser);
  }, []);

  const signIn = useCallback(async (email: string, password: string) => {
    const res = await apiFetch<AuthResponse>("/api/auth/signin", {
      method: "POST",
      body: JSON.stringify({ email, password }),
    });
    persistSession(res.access_token, res.user);
  }, [persistSession]);

  const signUp = useCallback(async (fullName: string, email: string, password: string) => {
    const res = await apiFetch<AuthResponse>("/api/auth/signup", {
      method: "POST",
      body: JSON.stringify({ full_name: fullName, email, password }),
    });
    persistSession(res.access_token, res.user);
  }, [persistSession]);

  const signOut = useCallback(() => {
    clearSession();
  }, [clearSession]);

  const value = useMemo<AuthContextValue>(
    () => ({ user, token, hydrated, loading, signIn, signUp, signOut }),
    [user, token, hydrated, loading, signIn, signUp, signOut],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside AuthProvider");
  return ctx;
}
