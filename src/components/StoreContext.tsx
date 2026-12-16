"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";

export interface AuthUser {
  id: string;
  name: string;
  phone: string;
  email: string | null;
  country: string;
  district: string | null;
  address: string | null;
  role: string;
}

interface StoreContextValue {
  user: AuthUser | null;
  cartCount: number;
  refreshUser: () => Promise<void>;
  refreshCart: () => Promise<void>;
}

const StoreContext = createContext<StoreContextValue>({
  user: null,
  cartCount: 0,
  refreshUser: async () => {},
  refreshCart: async () => {},
});

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [cartCount, setCartCount] = useState(0);

  const refreshUser = useCallback(async () => {
    try {
      const res = await fetch("/api/auth/me");
      if (res.ok) {
        const data = await res.json();
        setUser(data.user ?? null);
      }
    } catch {
      // ignore
    }
  }, []);

  const refreshCart = useCallback(async () => {
    try {
      const res = await fetch("/api/cart");
      if (res.ok) {
        const data = await res.json();
        setCartCount(data.count ?? 0);
      }
    } catch {
      // ignore
    }
  }, []);

  useEffect(() => {
    refreshUser();
    refreshCart();
  }, [refreshUser, refreshCart]);

  return (
    <StoreContext.Provider
      value={{ user, cartCount, refreshUser, refreshCart }}
    >
      {children}
    </StoreContext.Provider>
  );
}

export function useStore() {
  return useContext(StoreContext);
}
