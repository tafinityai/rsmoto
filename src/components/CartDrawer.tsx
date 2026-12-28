'use client';

import React from 'react';
import Link from 'next/link';
import { X, Plus, Minus, Trash2, ArrowRight, ShoppingBag, Tag } from 'lucide-react';
import { useApp } from './AppProvider';
import { formatINR } from '@/lib/format';

export function CartDrawer() {
  const { cart, cartOpen, setCartOpen, updateQty, removeFromCart, cartSubtotal } = useApp();
  const freeShippingThreshold = 2500;
  const remaining = Math.max(0, freeShippingThreshold - cartSubtotal);

  if (!cartOpen) return null;

  return (
    <div className="fixed inset-0 z-[90] flex justify-end">
      <div
        className="absolute inset-0 bg-black/45 backdrop-blur-sm transition-opacity"
        onClick={() => setCartOpen(false)}
      />
      <aside className="relative w-full max-w-sm sm:max-w-md h-full bg-[var(--bg)] border-l border-[var(--border)] flex flex-col shadow-2xl">
        <div className="px-5 py-4 border-b border-[var(--border)] flex items-center justify-between">
          <div className="flex items-center gap-2">
            <ShoppingBag className="w-4 h-4 text-[#E11D24]" />
            <h2 className="font-display text-xl uppercase tracking-wide font-bold">Your Cart</h2>
            <span className="text-[11px] px-2 py-0.5 rounded-full bg-[var(--surface-tint)] text-[var(--fg-muted)] tabular-nums font-semibold">
              {cart.reduce((a, b) => a + b.quantity, 0)}
            </span>
          </div>
          <button
            onClick={() => setCartOpen(false)}
            className="p-1.5 rounded-full hover:bg-black/5 dark:hover:bg-white/10 transition"
            aria-label="Close cart"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {cart.length > 0 && (
          <div className="px-5 py-2.5 bg-[#E11D24]/8 border-b border-[#E11D24]/15 text-xs flex items-center justify-between gap-2">
            <span>
              {remaining > 0 ? (
                <>Add <strong>{formatINR(remaining)}</strong> more for <strong>Free Dispatch</strong></>
              ) : (
                <strong className="text-emerald-600 dark:text-emerald-400">Free Pan-India Dispatch Unlocked!</strong>
              )}
            </span>
            <Tag className="w-3.5 h-3.5 text-[#E11D24] shrink-0" />
          </div>
        )}

        <div className="flex-1 overflow-y-auto px-5 py-4 space-y-3">
          {cart.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center py-12">
              <div className="w-14 h-14 rounded-full bg-[var(--surface-tint)] border border-[var(--border)] flex items-center justify-center mb-3">
                <ShoppingBag className="w-6 h-6 text-[var(--fg-muted)]" />
              </div>
              <p className="font-display text-2xl uppercase tracking-wide mb-1.5">Cart is Empty</p>
              <p className="text-xs text-[var(--fg-muted)] max-w-[230px] mb-5">
                Explore our full 493-part electric scooter spare parts catalogue.
              </p>
              <Link
                href="/products"
                onClick={() => setCartOpen(false)}
                className="px-6 py-2.5 rounded-full bg-[var(--fg)] text-[var(--bg)] text-xs font-semibold hover:bg-[#E11D24] hover:text-white transition"
              >
                Browse Catalogue
              </Link>
            </div>
          ) : (
            cart.map((item) => (
              <div
                key={item.productId}
                className="flex gap-3 p-2.5 rounded-2xl border border-[var(--border)] bg-[var(--bg-card)]"
              >
                <Link
                  href={`/products/${item.slug}`}
                  onClick={() => setCartOpen(false)}
                  className="w-16 h-16 rounded-xl overflow-hidden bg-[#f5f6f8] dark:bg-[#0d0d10] shrink-0 border border-[var(--border)]"
                >
                  <img src={item.image_url} alt={item.name} className="w-full h-full object-contain p-1" />
                </Link>
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2">
                    <Link
                      href={`/products/${item.slug}`}
                      onClick={() => setCartOpen(false)}
                      className="text-xs font-semibold leading-tight hover:text-[#E11D24] transition line-clamp-2"
                    >
                      {item.name}
                    </Link>
                    <button
                      onClick={() => removeFromCart(item.productId)}
                      className="text-[var(--fg-muted)] hover:text-red-500 transition p-0.5"
                      aria-label="Remove item"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  <p className="text-[10px] font-mono text-[var(--fg-muted)] mt-0.5">{item.sku}</p>
                  <div className="flex items-center justify-between mt-2">
                    <div className="flex items-center border border-[var(--border-strong)] rounded-full overflow-hidden">
                      <button
                        onClick={() => updateQty(item.productId, item.quantity - 1)}
                        className="px-2 py-0.5 hover:bg-black/5 dark:hover:bg-white/10 transition"
                      >
                        <Minus className="w-3 h-3" />
                      </button>
                      <span className="px-2 text-[11px] font-semibold tabular-nums">{item.quantity}</span>
                      <button
                        onClick={() => updateQty(item.productId, item.quantity + 1)}
                        className="px-2 py-0.5 hover:bg-black/5 dark:hover:bg-white/10 transition"
                      >
                        <Plus className="w-3 h-3" />
                      </button>
                    </div>
                    <span className="text-xs font-bold tabular-nums">
                      {formatINR(item.price * item.quantity)}
                    </span>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {cart.length > 0 && (
          <div className="p-5 border-t border-[var(--border)] space-y-3 bg-[var(--bg-elevated)]">
            <div className="flex items-center justify-between text-[11px] text-[var(--fg-muted)]">
              <span>Use <strong className="text-[var(--fg)] font-mono">RSMOTO10</strong> at checkout</span>
              <span className="text-[#E11D24] font-semibold">10% OFF</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-xs text-[var(--fg-muted)]">Subtotal</span>
              <span className="font-display text-2xl font-bold tabular-nums">{formatINR(cartSubtotal)}</span>
            </div>
            <Link
              href="/checkout"
              onClick={() => setCartOpen(false)}
              className="w-full py-3 px-5 rounded-full bg-[var(--fg)] text-[var(--bg)] text-xs font-semibold flex items-center justify-center gap-2 hover:bg-[#E11D24] hover:text-white transition"
            >
              Proceed to Checkout
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        )}
      </aside>
    </div>
  );
}
