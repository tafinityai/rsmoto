'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Search, SlidersHorizontal, ChevronLeft, ChevronRight, X, Package } from 'lucide-react';
import type { Product, Category } from '@/lib/types';
import { ProductCard } from './ProductCard';

export function ProductsClient({
  initialProducts,
  initialCategories,
  initialTotal,
  initialTotalPages,
}: {
  initialProducts: Product[];
  initialCategories: Category[];
  initialTotal: number;
  initialTotalPages: number;
}) {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [products, setProducts] = useState<Product[]>(initialProducts);
  const [categories, setCategories] = useState<Category[]>(initialCategories);
  const [total, setTotal] = useState(initialTotal);
  const [totalPages, setTotalPages] = useState(initialTotalPages);
  const [loading, setLoading] = useState(false);

  const [q, setQ] = useState(searchParams.get('q') || '');
  const [category, setCategory] = useState(searchParams.get('category') || 'all');
  const [sort, setSort] = useState(searchParams.get('sort') || 'catalogue');
  const [inStock, setInStock] = useState(searchParams.get('inStock') === '1');
  const [page, setPage] = useState(Math.max(1, Number(searchParams.get('page') || 1)));

  const fetchProducts = useCallback(
    async (opts: { q: string; category: string; sort: string; inStock: boolean; page: number }) => {
      setLoading(true);
      try {
        const sp = new URLSearchParams();
        if (opts.q.trim()) sp.set('q', opts.q.trim());
        if (opts.category && opts.category !== 'all') sp.set('category', opts.category);
        if (opts.sort && opts.sort !== 'catalogue') sp.set('sort', opts.sort);
        if (opts.inStock) sp.set('inStock', '1');
        sp.set('page', String(opts.page));
        sp.set('limit', '24');

        const res = await fetch(`/api/products?${sp.toString()}`);
        const data = await res.json();
        if (res.ok) {
          setProducts(data.items || []);
          setTotal(Number(data.total || 0));
          setTotalPages(Number(data.totalPages || 1));
          if (Array.isArray(data.categories)) setCategories(data.categories);
        }
        router.replace(`/products?${sp.toString()}`, { scroll: false });
      } finally {
        setLoading(false);
      }
    },
    [router]
  );

  // Sync URL category change from navbar / footer / landing links
  useEffect(() => {
    const urlCat = searchParams.get('category') || 'all';
    const urlQ = searchParams.get('q') || '';
    const urlPage = Math.max(1, Number(searchParams.get('page') || 1));
    if (urlCat !== category || urlQ !== q || urlPage !== page) {
      setCategory(urlCat);
      setQ(urlQ);
      setPage(urlPage);
      fetchProducts({ q: urlQ, category: urlCat, sort, inStock, page: urlPage });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams]);

  const applyFilter = (overrides: Partial<{ q: string; category: string; sort: string; inStock: boolean; page: number }>) => {
    const next = {
      q,
      category,
      sort,
      inStock,
      page: 1,
      ...overrides,
    };
    setQ(next.q);
    setCategory(next.category);
    setSort(next.sort);
    setInStock(next.inStock);
    setPage(next.page);
    fetchProducts(next);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen pt-20 md:pt-28 pb-16 px-4 md:px-10 w-full mx-auto">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6 md:mb-8 pb-5 border-b border-[var(--border)]">
        <div>
          <p className="text-[10px] md:text-[11px] font-mono uppercase tracking-[0.22em] text-[#E11D24] mb-1">
            Complete EV Scooter Catalogue
          </p>
          <h1 className="font-display uppercase metallic-text text-[clamp(1.7rem,3.5vw,3rem)] leading-[1.08]">
            All Products
          </h1>
          <p className="text-xs md:text-sm text-[var(--fg-muted)] mt-1.5">
            Showing <strong className="text-[var(--fg)] tabular-nums">{total}</strong> verified parts from RS MOTO LLP.
          </p>
        </div>

        {/* Search Input */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            applyFilter({ q, page: 1 });
          }}
          className="relative w-full md:w-96"
        >
          <Search className="w-4 h-4 text-[var(--fg-muted)] absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search part or SKU (RSM-001)..."
            className="rs-input pl-10 pr-16 rounded-full text-xs md:text-sm"
          />
          {q && (
            <button
              type="button"
              onClick={() => applyFilter({ q: '', page: 1 })}
              className="absolute right-14 top-1/2 -translate-y-1/2 p-1 text-[var(--fg-muted)] hover:text-[var(--fg)]"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
          <button
            type="submit"
            className="absolute right-1.5 top-1/2 -translate-y-1/2 px-3.5 py-1.5 rounded-full bg-[var(--fg)] text-[var(--bg)] text-[11px] font-semibold hover:bg-[#E11D24] hover:text-white transition"
          >
            Go
          </button>
        </form>
      </div>

      {/* Category Filter Pills (single clean horizontal swipe on mobile!) */}
      <div className="flex flex-nowrap md:flex-wrap gap-2 mb-5 overflow-x-auto no-scrollbar pb-1">
        <button
          onClick={() => applyFilter({ category: 'all' })}
          className={`px-3.5 py-1.5 rounded-full text-[11px] font-semibold border transition shrink-0 ${
            category === 'all'
              ? 'bg-[#E11D24] border-[#E11D24] text-white'
              : 'border-[var(--border-strong)] text-[var(--fg-muted)] hover:text-[var(--fg)]'
          }`}
        >
          All Parts
        </button>
        {categories.map((cat) => (
          <button
            key={cat.slug}
            onClick={() => applyFilter({ category: cat.slug })}
            className={`px-3.5 py-1.5 rounded-full text-[11px] font-semibold border transition inline-flex items-center gap-1.5 shrink-0 ${
              category === cat.slug
                ? 'bg-[#E11D24] border-[#E11D24] text-white'
                : 'border-[var(--border-strong)] text-[var(--fg-muted)] hover:text-[var(--fg)]'
            }`}
          >
            {cat.name}
            {typeof cat.product_count !== 'undefined' && (
              <span className="opacity-70 tabular-nums text-[10px]">{cat.product_count}</span>
            )}
          </button>
        ))}
      </div>

      {/* Toolbar: Sort & Stock Toggle */}
      <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
        <div className="flex items-center gap-2.5 text-xs text-[var(--fg-muted)]">
          <SlidersHorizontal className="w-3.5 h-3.5" />
          <label className="inline-flex items-center gap-1.5 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={inStock}
              onChange={(e) => applyFilter({ inStock: e.target.checked })}
              className="accent-[#E11D24] rounded"
            />
            <span>In stock only</span>
          </label>
          {(category !== 'all' || q || inStock) && (
            <button
              onClick={() => applyFilter({ q: '', category: 'all', inStock: false, sort: 'catalogue', page: 1 })}
              className="text-[#E11D24] hover:underline ml-1"
            >
              Reset
            </button>
          )}
        </div>

        <select
          value={sort}
          onChange={(e) => applyFilter({ sort: e.target.value })}
          className="px-3.5 py-1.5 rounded-full border border-[var(--border-strong)] bg-[var(--bg)] text-[11px] font-medium outline-none focus:border-[#E11D24]"
        >
          <option value="catalogue">Catalogue Order</option>
          <option value="name_asc">Name (A → Z)</option>
          <option value="price_asc">Price (Low → High)</option>
          <option value="price_desc">Price (High → Low)</option>
          <option value="newest">Newest Added</option>
        </select>
      </div>

      {/* Products Grid (Sleek 2-col mobile, 4-col desktop!) */}
      {loading ? (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5">
          {[...Array(8)].map((_, i) => (
            <div key={i} className="h-64 sm:h-80 rounded-2xl border border-[var(--border)] bg-[var(--surface-tint)] animate-pulse" />
          ))}
        </div>
      ) : products.length === 0 ? (
        <div className="glass-panel rounded-3xl p-10 md:p-16 text-center">
          <Package className="w-9 h-9 text-[var(--fg-muted)] mx-auto mb-3" />
          <h3 className="font-display text-2xl md:text-3xl uppercase font-bold mb-1.5">No Parts Match</h3>
          <p className="text-xs md:text-sm text-[var(--fg-muted)] mb-5">
            Try searching &ldquo;alloy&rdquo;, &ldquo;brake&rdquo;, &ldquo;switch&rdquo;, or clear filters.
          </p>
          <button
            onClick={() => applyFilter({ q: '', category: 'all', inStock: false, page: 1 })}
            className="px-6 py-2.5 rounded-full bg-[var(--fg)] text-[var(--bg)] text-xs font-semibold"
          >
            Show All Parts
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5">
          {products.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      )}

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="mt-14 flex items-center justify-center gap-3 flex-wrap">
          <button
            disabled={page <= 1}
            onClick={() => applyFilter({ page: page - 1 })}
            className="px-4 py-2.5 rounded-full border border-[var(--border)] text-xs font-medium inline-flex items-center gap-1 disabled:opacity-35 hover:border-[#E11D24] transition"
          >
            <ChevronLeft className="w-4 h-4" />
            Prev
          </button>

          <span className="px-4 py-2 rounded-full bg-[var(--surface-tint)] border border-[var(--border)] text-xs font-mono tabular-nums">
            Page {page} of {totalPages}
          </span>

          <button
            disabled={page >= totalPages}
            onClick={() => applyFilter({ page: page + 1 })}
            className="px-4 py-2.5 rounded-full border border-[var(--border)] text-xs font-medium inline-flex items-center gap-1 disabled:opacity-35 hover:border-[#E11D24] transition"
          >
            Next
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      )}
    </div>
  );
}
