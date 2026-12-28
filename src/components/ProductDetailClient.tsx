'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  ArrowLeft,
  Heart,
  ShoppingBag,
  Minus,
  Plus,
  ShieldCheck,
  Truck,
  Phone,
  FileImage,
  Sparkles,
} from 'lucide-react';
import type { Product } from '@/lib/types';
import { formatINR } from '@/lib/format';
import { useApp } from './AppProvider';
import { ProductCard } from './ProductCard';

export function ProductDetailClient({ product, related }: { product: Product; related: Product[] }) {
  const { addToCart, wishlistIds, toggleWishlist } = useApp();
  const [qty, setQty] = useState(1);
  const [viewMode, setViewMode] = useState<'studio' | 'catalogue'>('studio');

  const wishlisted = wishlistIds.includes(Number(product.id));
  const outOfStock = Number(product.stock) <= 0;

  let specs: Record<string, string> = {};
  if (product.specs_json) {
    try {
      specs = typeof product.specs_json === 'string' ? JSON.parse(product.specs_json) : product.specs_json;
    } catch {
      specs = {};
    }
  }

  const displayImg =
    viewMode === 'catalogue' && product.catalogue_image_url
      ? product.catalogue_image_url
      : product.image_url;

  return (
    <div className="min-h-screen pt-20 md:pt-28 pb-16 px-4 md:px-10 w-full mx-auto">
      <Link
        href="/products"
        className="inline-flex items-center gap-2 text-xs font-mono uppercase tracking-widest text-[var(--fg-muted)] hover:text-[#E11D24] mb-8 transition"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to Catalogue
      </Link>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
        {/* Image Gallery */}
        <div className="lg:col-span-6 space-y-4">
          <div className="aspect-square rounded-[2rem] bg-[#f7f8fa] dark:bg-[#141418] border border-[var(--border)] overflow-hidden relative flex items-center justify-center p-6">
            <img
              src={displayImg}
              alt={product.name}
              className="w-full h-full object-contain transition-all duration-300"
            />
            <span className="absolute top-5 left-5 px-3 py-1 rounded-full bg-black/80 text-white font-mono text-xs tracking-wider">
              {product.sku}
            </span>
          </div>

          {product.catalogue_image_url && (
            <div className="flex gap-3">
              <button
                onClick={() => setViewMode('studio')}
                className={`flex-1 py-3 px-4 rounded-2xl border text-xs font-semibold inline-flex items-center justify-center gap-2 transition ${
                  viewMode === 'studio'
                    ? 'bg-[var(--fg)] text-[var(--bg)] border-transparent'
                    : 'border-[var(--border)] hover:border-[#E11D24]'
                }`}
              >
                <Sparkles className="w-4 h-4" />
                Part View
              </button>
              <button
                onClick={() => setViewMode('catalogue')}
                className={`flex-1 py-3 px-4 rounded-2xl border text-xs font-semibold inline-flex items-center justify-center gap-2 transition ${
                  viewMode === 'catalogue'
                    ? 'bg-[var(--fg)] text-[var(--bg)] border-transparent'
                    : 'border-[var(--border)] hover:border-[#E11D24]'
                }`}
              >
                <FileImage className="w-4 h-4" />
                Official Catalogue Sheet (p.{product.pdf_page})
              </button>
            </div>
          )}
        </div>

        {/* Details */}
        <div className="lg:col-span-6 space-y-6">
          <div>
            <Link
              href={`/products?category=${product.category_slug}`}
              className="text-[11px] font-mono uppercase tracking-[0.24em] text-[#E11D24] hover:underline"
            >
              {product.category_name}
            </Link>
            <h1 className="font-display font-extrabold uppercase text-[clamp(2.4rem,4.5vw,3.8rem)] leading-[0.95] mt-2">
              {product.name}
            </h1>
            <div className="flex items-center gap-4 mt-4">
              <span className="font-display text-4xl font-bold tabular-nums">{formatINR(product.price)}</span>
              {product.compare_price && Number(product.compare_price) > Number(product.price) && (
                <span className="text-lg text-[var(--fg-muted)] line-through tabular-nums">
                  {formatINR(product.compare_price)}
                </span>
              )}
              <span
                className={`px-3 py-1 rounded-full text-xs font-semibold border ${
                  outOfStock
                    ? 'bg-red-500/12 text-red-700 dark:text-red-400 border-red-500/30'
                    : 'bg-emerald-500/12 text-emerald-700 dark:text-emerald-400 border-emerald-500/30'
                }`}
              >
                {outOfStock ? 'Out of Stock' : `${product.stock} Units Ready`}
              </span>
            </div>
          </div>

          <p className="text-[15px] text-[var(--fg-muted)] leading-relaxed">{product.description}</p>

          {/* Quantity + CTA */}
          <div className="flex flex-wrap items-center gap-4 pt-2">
            <div className="flex items-center border border-[var(--border)] rounded-full overflow-hidden">
              <button
                onClick={() => setQty((v) => Math.max(1, v - 1))}
                className="px-4 py-3 hover:bg-black/5 dark:hover:bg-white/10 transition"
              >
                <Minus className="w-4 h-4" />
              </button>
              <span className="px-4 text-sm font-bold tabular-nums">{qty}</span>
              <button
                onClick={() => setQty((v) => Math.min(Math.max(1, Number(product.stock)), v + 1))}
                className="px-4 py-3 hover:bg-black/5 dark:hover:bg-white/10 transition"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>

            <button
              disabled={outOfStock}
              onClick={() =>
                addToCart(
                  {
                    productId: Number(product.id),
                    sku: product.sku,
                    slug: product.slug,
                    name: product.name,
                    price: Number(product.price),
                    image_url: product.image_url,
                    stock: Number(product.stock),
                  },
                  qty
                )
              }
              className="flex-1 min-w-[200px] py-3.5 px-7 rounded-full bg-[#E11D24] text-white text-sm font-semibold hover:bg-[#b9141a] disabled:opacity-40 transition inline-flex items-center justify-center gap-2"
            >
              <ShoppingBag className="w-4 h-4" />
              Add to Cart — {formatINR(Number(product.price) * qty)}
            </button>

            <button
              onClick={() => toggleWishlist(Number(product.id))}
              aria-label="Toggle wishlist"
              className={`w-12 h-12 rounded-full border flex items-center justify-center transition ${
                wishlisted
                  ? 'bg-[#E11D24] border-[#E11D24] text-white'
                  : 'border-[var(--border)] hover:border-[#E11D24]'
              }`}
            >
              <Heart className={`w-5 h-5 ${wishlisted ? 'fill-current' : ''}`} />
            </button>
          </div>

          {/* Trust Pills */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
            <div className="glass-panel rounded-2xl p-4 flex items-center gap-3 text-xs">
              <ShieldCheck className="w-5 h-5 text-[#E11D24] shrink-0" />
              <span>OEM Quality Tested</span>
            </div>
            <div className="glass-panel rounded-2xl p-4 flex items-center gap-3 text-xs">
              <Truck className="w-5 h-5 text-[#E11D24] shrink-0" />
              <span>Free Shipping &gt; ₹2,500</span>
            </div>
            <a
              href="tel:+919582618173"
              className="glass-panel rounded-2xl p-4 flex items-center gap-3 text-xs hover:border-[#E11D24] transition"
            >
              <Phone className="w-5 h-5 text-[#E11D24] shrink-0" />
              <span>Bulk: +91 9582618173</span>
            </a>
          </div>

          {/* Specifications Table */}
          {Object.keys(specs).length > 0 && (
            <div className="glass-panel rounded-3xl overflow-hidden">
              <div className="px-6 py-4 border-b border-[var(--border)] font-display uppercase tracking-wider text-lg font-bold">
                Technical Specifications
              </div>
              <dl className="divide-y divide-[var(--border)] text-sm">
                {Object.entries(specs).map(([k, v]) => (
                  <div key={k} className="px-6 py-3 flex items-center justify-between gap-4">
                    <dt className="text-[var(--fg-muted)]">{k}</dt>
                    <dd className="font-medium text-right">{String(v)}</dd>
                  </div>
                ))}
              </dl>
            </div>
          )}
        </div>
      </div>

      {/* Related Products */}
      {related.length > 0 && (
        <section className="mt-14 md:mt-20 pt-8 md:pt-12 border-t border-[var(--border)]">
          <h2 className="font-display text-2xl md:text-4xl uppercase font-extrabold mb-5 md:mb-8">Related Components</h2>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5">
            {related.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
