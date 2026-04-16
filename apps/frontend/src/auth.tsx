import { createContext, useCallback, useContext, useMemo, useState } from "react";

export type User = { id: string; email: string; role: "user" | "admin" };

type AuthState = {
  token: string | null;
  user: User | null;
  setAuth: (next: { token: string; user: User } | null) => void;
  logout: () => void;
};

const AuthCtx = createContext<AuthState | null>(null);

const LS_KEY = "auth";

function loadFromStorage(): { token: string; user: User } | null {
  try {
    const raw = localStorage.getItem(LS_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as { token: string; user: User };
  } catch {
    return null;
  }
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const initial = loadFromStorage();
  const [token, setToken] = useState<string | null>(initial?.token ?? null);
  const [user, setUser] = useState<User | null>(initial?.user ?? null);

  const setAuth = useCallback((next: { token: string; user: User } | null) => {
    if (!next) {
      localStorage.removeItem(LS_KEY);
      setToken(null);
      setUser(null);
      return;
    }
    localStorage.setItem(LS_KEY, JSON.stringify(next));
    setToken(next.token);
    setUser(next.user);
  }, []);

  const logout = useCallback(() => setAuth(null), [setAuth]);

  const value = useMemo(() => ({ token, user, setAuth, logout }), [token, user, setAuth, logout]);

  return <AuthCtx.Provider value={value}>{children}</AuthCtx.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthCtx);
  if (!ctx) throw new Error("AuthProvider is missing");
  return ctx;
}

