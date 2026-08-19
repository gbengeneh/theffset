"use client";

import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import * as accountApi from "@/lib/account-api";
import type { StoreUser } from "@/lib/account-api";

const TOKEN_KEY = "ffset_store_token";

type AuthContextValue = {
  user: StoreUser | null;
  token: string | null;
  loading: boolean;
  signIn: (email: string, password: string) => Promise<void>;
  signUp: (payload: { name: string; email: string; phone: string; password: string; password_confirmation: string }) => Promise<void>;
  signOut: () => Promise<void>;
  saveProfile: (payload: Omit<StoreUser, "id" | "email_verified">) => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<StoreUser | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      const stored = window.localStorage.getItem(TOKEN_KEY);
      if (!stored) {
        setLoading(false);
        return;
      }
      setToken(stored);
      accountApi.getProfile(stored)
        .then(setUser)
        .catch(() => {
          window.localStorage.removeItem(TOKEN_KEY);
          setToken(null);
        })
        .finally(() => setLoading(false));
    }, 0);

    return () => window.clearTimeout(timer);
  }, []);

  function acceptSession(session: { token: string }) {
    window.localStorage.setItem(TOKEN_KEY, session.token);
    setToken(session.token);
    return accountApi.getProfile(session.token).then(setUser);
  }

  async function signIn(email: string, password: string) {
    await acceptSession(await accountApi.login({ email, password }));
  }

  async function signUp(payload: { name: string; email: string; phone: string; password: string; password_confirmation: string }) {
    await acceptSession(await accountApi.register(payload));
  }

  async function signOut() {
    if (token) await accountApi.logout(token).catch(() => undefined);
    window.localStorage.removeItem(TOKEN_KEY);
    setToken(null);
    setUser(null);
  }

  async function saveProfile(payload: Omit<StoreUser, "id" | "email_verified">) {
    if (!token) throw new Error("Please sign in first.");
    setUser(await accountApi.updateProfile(token, payload));
  }

  return <AuthContext.Provider value={{ user, token, loading, signIn, signUp, signOut, saveProfile }}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const value = useContext(AuthContext);
  if (!value) throw new Error("useAuth must be used within AuthProvider.");
  return value;
}
