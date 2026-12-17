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

export interface CartProduct {
  id: string;
  slug: string;
  title: string;
  priceBdt: number;
  salePriceBdt: number | null;
  image: string;
}

export interface CartRow {
  id: string;
  size: string;
  quantity: number;
  product: CartProduct;
}

interface StoreContextValue {
  user: AuthUser | null;
  cartCount: number;
  cartItems: CartRow[];
  cartSubtotalBdt: number;
  cartReady: boolean;
  refreshUser: () => Promise<void>;
  refreshCart: () => Promise<void>;
}

const StoreContext = createContext<StoreContextValue>({
  user: null,
  cartCount: 0,
  cartItems: [],
  cartSubtotalBdt: 0,
  cartReady: false,
  refreshUser: async () => {},
  refreshCart: async () => {},
});

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [cartCount, setCartCount] = useState(0);
  const [cartItems, setCartItems] = useState<CartRow[]>([]);
  const [cartSubtotalBdt, setCartSubtotalBdt] = useState(0);
  const [cartReady, setCartReady] = useState(false);

  const refreshUser = useCallback(async () => {
    try {
      const res = await fetch("/api/auth/me", { cache: "no-store" });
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
      const res = await fetch("/api/cart", { cache: "no-store" });
      if (res.ok) {
        const data = await res.json();
        setCartCount(data.count ?? 0);
        setCartItems(data.items ?? []);
        setCartSubtotalBdt(data.subtotalBdt ?? 0);
      }
    } catch {
      // ignore
    } finally {
      setCartReady(true);
    }
  }, []);

  useEffect(() => {
    refreshUser();
    refreshCart();
  }, [refreshUser, refreshCart]);

  return (
    <StoreContext.Provider
      value={{
        user,
        cartCount,
        cartItems,
        cartSubtotalBdt,
        cartReady,
        refreshUser,
        refreshCart,
      }}
    >
      {children}
    </StoreContext.Provider>
  );
}

export function useStore() {
  return useContext(StoreContext);
}
