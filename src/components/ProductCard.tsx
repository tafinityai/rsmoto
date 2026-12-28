'use client';

import React from 'react';
import Link from 'next/link';
import { Heart, ShoppingBag } from 'lucide-react';
import type { Product } from '@/lib/types';
import { formatINR } from '@/lib/format';
import { useApp } from './AppProvider';

export function ProductCard({ product }: { product: Product }) {
  const { addToCart, wishlistIds, toggleWishlist } = useApp();
  const wishlisted = wishlistIds.includes(Number(product.id));
  const outOfStock = Number(product.stock) <= 0;
  const discountPct =
    product.compare_price && Number(product.compare_price) > Number(product.price)
      ? Math.round(((Number(product.compare_price) - Number(product.price)) / Number(product.compare_price)) * 100)
      : 0;

  return (
    <div className="group flex flex-col rounded-2xl sm:rounded-3xl border border-[var(--border)] bg-[var(--bg-card)] overflow-hidden transition-all duration-300 hover:border-[var(--border-strong)] hover:shadow-lg hover:shadow-black/[0.04] hover:-translate-y-0.5">
      {/* Clean White-Studio Product Image */}
      <div className="relative aspect-[4/3] bg-[#f7f8fa] dark:bg-[#141418] overflow-hidden border-b border-[var(--border)]/60">
        <Link href={`/products/${product.slug}`} className="block w-full h-full">
          <img
            src={product.image_url}
            alt={product.name}
            loading="lazy"
            className="w-full h-full object-contain p-2 sm:p-3 transition-transform duration-500 group-hover:scale-105"
          />
        </Link>

        {/* Compact SKU + Discount Badges */}
        <div className="absolute top-2 left-2 sm:top-2.5 sm:left-2.5 flex flex-wrap gap-1">
          <span className="px-2 py-0.5 rounded-full bg-white/95 border border-black/10 text-zinc-800 font-mono text-[9px] sm:text-[10px] font-semibold tracking-wide shadow-sm">
            {product.sku}
          </span>
          {discountPct > 0 && (
            <span className="px-1.5 py-0.5 rounded-full bg-[#E11D24] text-white text-[9px] sm:text-[10px] font-bold">
              -{discountPct}%
            </span>
          )}
        </div>

        {/* Wishlist Heart */}
        <button
          onClick={() => toggleWishlist(Number(product.id))}
          aria-label="Toggle wishlist"
          className={`absolute top-2 right-2 sm:top-2.5 sm:right-2.5 w-7 h-7 sm:w-8 sm:h-8 rounded-full flex items-center justify-center border transition shadow-sm ${
            wishlisted
              ? 'bg-[#E11D24] border-[#E11D24] text-white'
              : 'bg-white/95 border-black/10 text-zinc-600 hover:text-[#E11D24]'
          }`}
        >
          <Heart className={`w-3.5 h-3.5 ${wishlisted ? 'fill-current' : ''}`} />
        </button>
      </div>

      {/* Compact Card Body (sleek on 2-col mobile!) */}
      <div className="p-3 sm:p-4 flex-1 flex flex-col">
        <div className="flex items-center justify-between gap-1 mb-1">
          <span className="text-[9px] sm:text-[10px] font-mono uppercase tracking-[0.12em] text-[var(--fg-muted)] truncate">
            {product.category_name || 'EV Part'}
          </span>
          <span
            className={`hidden sm:inline text-[10px] font-medium shrink-0 ${
              outOfStock ? 'text-red-500' : Number(product.stock) <= 15 ? 'text-amber-600' : 'text-emerald-600 dark:text-emerald-400'
            }`}
          >
            {outOfStock ? 'Out' : 'In stock'}
          </span>
        </div>

        <Link
          href={`/products/${product.slug}`}
          className="font-display text-[11px] sm:text-[12.5px] uppercase tracking-[0.02em] leading-[1.35] text-[var(--fg)] group-hover:text-[#E11D24] transition line-clamp-2 mb-2.5 sm:mb-3"
        >
          {product.name}
        </Link>

        <div className="mt-auto flex items-center justify-between gap-2 pt-2.5 border-t border-[var(--border)]">
          <div className="min-w-0">
            <div className="text-sm sm:text-base font-bold tabular-nums leading-none">{formatINR(product.price)}</div>
            {product.compare_price && Number(product.compare_price) > Number(product.price) && (
              <div className="text-[10px] text-[var(--fg-muted)] line-through tabular-nums mt-0.5">
                {formatINR(product.compare_price)}
              </div>
            )}
          </div>

          <button
            disabled={outOfStock}
            onClick={() =>
              addToCart({
                productId: Number(product.id),
                sku: product.sku,
                slug: product.slug,
                name: product.name,
                price: Number(product.price),
                image_url: product.image_url,
                stock: Number(product.stock),
              })
            }
            className="inline-flex items-center justify-center gap-1 px-2.5 sm:px-3.5 py-1.5 sm:py-2 rounded-full bg-[var(--fg)] text-[var(--bg)] text-[10px] sm:text-xs font-semibold hover:bg-[#E11D24] hover:text-white disabled:opacity-40 transition-colors shrink-0"
          >
            <ShoppingBag className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
            <span>Add</span>
          </button>
        </div>
      </div>
    </div>
  );
}
