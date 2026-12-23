import { createContext, useContext, useEffect, useState, ReactNode, useCallback } from "react";
import { api, getToken, setToken, type ApiUser } from "@/lib/api";

type AuthState = {
  user: ApiUser | null;
  ready: boolean;
  signUp: (name: string, email: string, password: string) => Promise<void>;
  signIn: (email: string, password: string) => Promise<void>;
  signOut: () => void;
};

const AuthContext = createContext<AuthState | null>(null);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<ApiUser | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (!getToken()) { setReady(true); return; }
    api<{ user: ApiUser }>("/auth/me")
      .then((d) => setUser(d.user))
      .catch(() => setToken(null))
      .finally(() => setReady(true));
  }, []);

  const signUp = useCallback(async (name: string, email: string, password: string) => {
    const d = await api<{ token: string; user: ApiUser }>("/auth/signup", { body: { name, email, password } });
    setToken(d.token);
    setUser(d.user);
  }, []);

  const signIn = useCallback(async (email: string, password: string) => {
    const d = await api<{ token: string; user: ApiUser }>("/auth/login", { body: { email, password } });
    setToken(d.token);
    setUser(d.user);
  }, []);

  const signOut = useCallback(() => {
    setToken(null);
    setUser(null);
  }, []);

  return (
    <AuthContext.Provider value={{ user, ready, signUp, signIn, signOut }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
};
