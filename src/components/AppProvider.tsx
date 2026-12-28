'use client';

import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import type { User } from '@/lib/types';

export interface CartItem {
  productId: number;
  sku: string;
  slug: string;
  name: string;
  price: number;
  image_url: string;
  quantity: number;
  stock: number;
}

interface ToastMsg {
  id: number;
  text: string;
  type: 'success' | 'error' | 'info';
}

interface AppContextValue {
  user: User | null;
  authLoading: boolean;
  refreshUser: () => Promise<void>;
  logout: () => Promise<void>;
  cart: CartItem[];
  cartCount: number;
  cartSubtotal: number;
  cartOpen: boolean;
  setCartOpen: (v: boolean) => void;
  addToCart: (item: Omit<CartItem, 'quantity'>, qty?: number) => void;
  updateQty: (productId: number, qty: number) => void;
  removeFromCart: (productId: number) => void;
  clearCart: () => void;
  wishlistIds: number[];
  toggleWishlist: (productId: number) => Promise<void>;
  theme: 'dark' | 'light';
  toggleTheme: () => void;
  toast: (text: string, type?: 'success' | 'error' | 'info') => void;
}

const AppContext = createContext<AppContextValue | null>(null);

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [cartOpen, setCartOpen] = useState(false);
  const [wishlistIds, setWishlistIds] = useState<number[]>([]);
  // Default to crisp WHITE ('light') mode
  const [theme, setTheme] = useState<'dark' | 'light'>('light');
  const [toasts, setToasts] = useState<ToastMsg[]>([]);

  const toast = useCallback((text: string, type: 'success' | 'error' | 'info' = 'success') => {
    const id = Date.now() + Math.random();
    setToasts((prev) => [...prev.slice(-3), { id, text, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3400);
  }, []);

  useEffect(() => {
    try {
      const savedCart = localStorage.getItem('rs_moto_cart');
      if (savedCart) setCart(JSON.parse(savedCart));
      const savedTheme = localStorage.getItem('rs_moto_theme_v2');
      if (savedTheme === 'dark') {
        setTheme('dark');
        document.documentElement.classList.add('dark');
      } else {
        setTheme('light');
        document.documentElement.classList.remove('dark');
      }
    } catch {
      // ignore storage errors
    }
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem('rs_moto_cart', JSON.stringify(cart));
    } catch {
      // ignore
    }
  }, [cart]);

  const refreshWishlist = useCallback(async () => {
    try {
      const res = await fetch('/api/wishlist');
      if (res.ok) {
        const data = await res.json();
        setWishlistIds(Array.isArray(data.ids) ? data.ids : []);
      }
    } catch {
      setWishlistIds([]);
    }
  }, []);

  const refreshUser = useCallback(async () => {
    setAuthLoading(true);
    try {
      const res = await fetch('/api/auth/me', { cache: 'no-store' });
      const data = await res.json();
      setUser(data.user || null);
      if (data.user) {
        await refreshWishlist();
      } else {
        setWishlistIds([]);
      }
    } catch {
      setUser(null);
    } finally {
      setAuthLoading(false);
    }
  }, [refreshWishlist]);

  useEffect(() => {
    refreshUser();
  }, [refreshUser]);

  const logout = useCallback(async () => {
    await fetch('/api/auth/logout', { method: 'POST' });
    setUser(null);
    setWishlistIds([]);
    toast('Signed out successfully', 'info');
  }, [toast]);

  const addToCart = useCallback(
    (item: Omit<CartItem, 'quantity'>, qty = 1) => {
      setCart((prev) => {
        const existing = prev.find((c) => c.productId === item.productId);
        if (existing) {
          return prev.map((c) =>
            c.productId === item.productId
              ? { ...c, quantity: Math.min(c.stock || 999, c.quantity + qty) }
              : c
          );
        }
        return [...prev, { ...item, quantity: qty }];
      });
      toast(`Added ${item.name}`, 'success');
      setCartOpen(true);
    },
    [toast]
  );

  const updateQty = useCallback((productId: number, qty: number) => {
    if (qty <= 0) {
      setCart((prev) => prev.filter((c) => c.productId !== productId));
      return;
    }
    setCart((prev) =>
      prev.map((c) => (c.productId === productId ? { ...c, quantity: Math.min(c.stock || 999, qty) } : c))
    );
  }, []);

  const removeFromCart = useCallback((productId: number) => {
    setCart((prev) => prev.filter((c) => c.productId !== productId));
  }, []);

  const clearCart = useCallback(() => setCart([]), []);

  const toggleWishlist = useCallback(
    async (productId: number) => {
      if (!user) {
        toast('Sign in with Email OTP to save wishlist items', 'info');
        return;
      }
      const res = await fetch('/api/wishlist', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ productId }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast(data.error || 'Unable to update wishlist', 'error');
        return;
      }
      if (data.wishlisted) {
        setWishlistIds((prev) => [...new Set([...prev, productId])]);
        toast('Saved to wishlist', 'success');
      } else {
        setWishlistIds((prev) => prev.filter((id) => id !== productId));
        toast('Removed from wishlist', 'info');
      }
    },
    [user, toast]
  );

  const toggleTheme = useCallback(() => {
    setTheme((prev) => {
      const next = prev === 'light' ? 'dark' : 'light';
      if (next === 'dark') {
        document.documentElement.classList.add('dark');
      } else {
        document.documentElement.classList.remove('dark');
      }
      try {
        localStorage.setItem('rs_moto_theme_v2', next);
      } catch {
        // ignore
      }
      return next;
    });
  }, []);

  const cartCount = cart.reduce((acc, item) => acc + item.quantity, 0);
  const cartSubtotal = cart.reduce((acc, item) => acc + item.price * item.quantity, 0);

  return (
    <AppContext.Provider
      value={{
        user,
        authLoading,
        refreshUser,
        logout,
        cart,
        cartCount,
        cartSubtotal,
        cartOpen,
        setCartOpen,
        addToCart,
        updateQty,
        removeFromCart,
        clearCart,
        wishlistIds,
        toggleWishlist,
        theme,
        toggleTheme,
        toast,
      }}
    >
      {children}
      {/* Sleek Pill Toasts (top-center below navbar so hosting badges never overlap) */}
      <div className="fixed top-20 left-1/2 -translate-x-1/2 z-[100] flex flex-col items-center gap-2 pointer-events-none px-4 w-full max-w-md">
        {toasts.map((t) => (
          <div
            key={t.id}
            className={`pointer-events-auto px-4 py-2.5 rounded-full text-xs font-medium tracking-wide border shadow-xl backdrop-blur-xl max-w-sm ${
              t.type === 'error'
                ? 'bg-red-600 text-white border-red-700'
                : t.type === 'info'
                ? 'bg-zinc-900 text-white border-zinc-800'
                : 'bg-zinc-950 text-white border-zinc-800'
            }`}
          >
            <span className="inline-block w-1.5 h-1.5 rounded-full mr-2 align-middle bg-[#E11D24]" />
            {t.text}
          </div>
        ))}
      </div>
    </AppContext.Provider>
  );
}
