'use client';

import React, { useState, useEffect, useCallback } from 'react';
import {
  Plus,
  Pencil,
  Trash2,
  Search,
  X,
  ChevronLeft,
  ChevronRight,
  FileImage,
  Star,
} from 'lucide-react';
import type { Product, Category } from '@/lib/types';
import { formatINR } from '@/lib/format';
import { useApp } from '@/components/AppProvider';

const EMPTY_FORM = {
  id: 0,
  sku: '',
  name: '',
  category_id: 1,
  price: 0,
  compare_price: '',
  stock: 25,
  moq: 1,
  image_url: '/images/hero-scooter-angle.png',
  catalogue_image_url: '',
  description: '',
  is_featured: false,
  is_active: true,
};

export function AdminProducts() {
  const { toast } = useApp();
  const [items, setItems] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [q, setQ] = useState('');
  const [category, setCategory] = useState('all');
  const [status, setStatus] = useState('all');
  const [loading, setLoading] = useState(false);

  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState<typeof EMPTY_FORM>(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [previewSheet, setPreviewSheet] = useState<string | null>(null);

  const load = useCallback(async (p = page, queryStr = q, cat = category, st = status) => {
    setLoading(true);
    try {
      const sp = new URLSearchParams({ page: String(p), limit: '25' });
      if (queryStr.trim()) sp.set('q', queryStr.trim());
      if (cat !== 'all') sp.set('category', cat);
      if (st !== 'all') sp.set('status', st);
      const res = await fetch(`/api/admin/products?${sp.toString()}`);
      const data = await res.json();
      if (res.ok) {
        setItems(data.items || []);
        setTotal(Number(data.total || 0));
        setTotalPages(Number(data.totalPages || 1));
        if (Array.isArray(data.categories)) setCategories(data.categories);
      } else {
        toast(data.error || 'Failed to load products', 'error');
      }
    } finally {
      setLoading(false);
    }
  }, [page, q, category, status, toast]);

  useEffect(() => {
    load(1, '', 'all', 'all');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const openCreate = () => {
    setForm({ ...EMPTY_FORM, category_id: categories[0]?.id || 1 });
    setModalOpen(true);
  };

  const openEdit = (prod: Product) => {
    setForm({
      id: Number(prod.id),
      sku: prod.sku,
      name: prod.name,
      category_id: Number(prod.category_id),
      price: Number(prod.price),
      compare_price: prod.compare_price ? String(prod.compare_price) : '',
      stock: Number(prod.stock),
      moq: Number(prod.moq || 1),
      image_url: prod.image_url,
      catalogue_image_url: prod.catalogue_image_url || '',
      description: prod.description || '',
      is_featured: Boolean(prod.is_featured),
      is_active: Boolean(prod.is_active),
    });
    setModalOpen(true);
  };

  const saveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const isEdit = form.id > 0;
      const res = await fetch('/api/admin/products', {
        method: isEdit ? 'PATCH' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) {
        toast(data.error || 'Failed to save product', 'error');
        return;
      }
      toast(isEdit ? 'Product updated!' : 'New product created!', 'success');
      setModalOpen(false);
      load(page, q, category, status);
    } finally {
      setSaving(false);
    }
  };

  const deleteProduct = async (id: number, name: string) => {
    if (!confirm(`Delete "${name}" permanently?`)) return;
    const res = await fetch(`/api/admin/products?id=${id}`, { method: 'DELETE' });
    if (res.ok) {
      toast('Product deleted', 'info');
      load(page, q, category, status);
    } else {
      toast('Delete failed', 'error');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-3xl uppercase font-extrabold">Products Catalogue ({total})</h2>
          <p className="text-xs text-[var(--fg-muted)]">Full CRUD management for every EV spare part imported from Catalogue.pdf.</p>
        </div>
        <button
          onClick={openCreate}
          className="px-5 py-2.5 rounded-full bg-[#E11D24] text-white text-xs font-semibold inline-flex items-center gap-1.5 hover:bg-[#b9141a] transition"
        >
          <Plus className="w-4 h-4" />
          Add New Part
        </button>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-3 items-center">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            setPage(1);
            load(1, q, category, status);
          }}
          className="relative flex-1 min-w-[220px] max-w-md"
        >
          <Search className="w-4 h-4 text-[var(--fg-muted)] absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            className="rs-input pl-10 py-2.5 text-xs"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search by name or SKU (RSM-001)..."
          />
        </form>
        <select
          value={category}
          onChange={(e) => {
            setCategory(e.target.value);
            setPage(1);
            load(1, q, e.target.value, status);
          }}
          className="px-3.5 py-2.5 rounded-xl border border-[var(--border)] bg-[var(--bg-elevated)] text-xs outline-none"
        >
          <option value="all">All Categories</option>
          {categories.map((c) => (
            <option key={c.slug} value={c.slug}>{c.name}</option>
          ))}
        </select>
        <select
          value={status}
          onChange={(e) => {
            setStatus(e.target.value);
            setPage(1);
            load(1, q, category, e.target.value);
          }}
          className="px-3.5 py-2.5 rounded-xl border border-[var(--border)] bg-[var(--bg-elevated)] text-xs outline-none"
        >
          <option value="all">All Status</option>
          <option value="active">Active Only</option>
          <option value="inactive">Hidden / Inactive</option>
          <option value="low">Low Stock (&le;20)</option>
          <option value="featured">Featured</option>
        </select>
      </div>

      {/* Table */}
      <div className="glass-panel rounded-3xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-[var(--border)] bg-[var(--surface-tint)] text-[10px] font-mono uppercase tracking-wider text-[var(--fg-muted)]">
              <tr>
                <th className="py-3.5 px-4">Part</th>
                <th className="py-3.5 px-3">SKU / PDF</th>
                <th className="py-3.5 px-3">Category</th>
                <th className="py-3.5 px-3 text-right">Price</th>
                <th className="py-3.5 px-3 text-right">Stock</th>
                <th className="py-3.5 px-3 text-center">Flags</th>
                <th className="py-3.5 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border)]">
              {loading ? (
                <tr><td colSpan={7} className="py-12 text-center text-[var(--fg-muted)]">Loading products...</td></tr>
              ) : items.length === 0 ? (
                <tr><td colSpan={7} className="py-12 text-center text-[var(--fg-muted)]">No matching parts found.</td></tr>
              ) : (
                items.map((p) => (
                  <tr key={p.id} className="hover:bg-[var(--surface-tint)] transition">
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-3 max-w-xs">
                        <img
                          src={p.image_url}
                          alt={p.name}
                          className="w-11 h-11 rounded-lg bg-[#f7f8fa] object-contain p-0.5 shrink-0"
                        />
                        <span className="font-semibold truncate">{p.name}</span>
                      </div>
                    </td>
                    <td className="py-3 px-3 font-mono whitespace-nowrap">
                      <div>{p.sku}</div>
                      {p.pdf_page && <div className="text-[10px] text-[var(--fg-muted)]">PDF p.{p.pdf_page}</div>}
                    </td>
                    <td className="py-3 px-3 text-[var(--fg-muted)] whitespace-nowrap">{p.category_name}</td>
                    <td className="py-3 px-3 text-right font-semibold tabular-nums whitespace-nowrap">
                      {formatINR(p.price)}
                    </td>
                    <td className="py-3 px-3 text-right tabular-nums">
                      <span className={Number(p.stock) <= 15 ? 'text-amber-400 font-bold' : ''}>{p.stock}</span>
                    </td>
                    <td className="py-3 px-3 text-center">
                      <div className="inline-flex items-center gap-1.5">
                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-semibold ${p.is_active ? 'bg-emerald-500/12 text-emerald-700 dark:text-emerald-400' : 'bg-zinc-200 text-zinc-700 dark:bg-zinc-800 dark:text-zinc-400'}`}>
                          {p.is_active ? 'Live' : 'Hidden'}
                        </span>
                        {Boolean(p.is_featured) && <Star className="w-3.5 h-3.5 text-amber-400 fill-current" />}
                      </div>
                    </td>
                    <td className="py-3 px-4 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-1">
                        {p.catalogue_image_url && (
                          <button
                            onClick={() => setPreviewSheet(p.catalogue_image_url)}
                            className="p-2 rounded-lg hover:bg-black/5 dark:hover:bg-white/10 text-[var(--fg-muted)] hover:text-white transition"
                            title="View Catalogue Sheet"
                          >
                            <FileImage className="w-3.5 h-3.5" />
                          </button>
                        )}
                        <button
                          onClick={() => openEdit(p)}
                          className="p-2 rounded-lg hover:bg-black/5 dark:hover:bg-black/5 text-zinc-700 dark:bg-white/10 dark:text-[var(--fg-muted)] hover:text-[var(--fg)] transition"
                          title="Edit"
                        >
                          <Pencil className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => deleteProduct(Number(p.id), p.name)}
                          className="p-2 rounded-lg hover:bg-red-500/15 text-[var(--fg-muted)] hover:text-red-500 transition"
                          title="Delete"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div className="px-5 py-3.5 border-t border-[var(--border)] flex items-center justify-between text-xs">
          <span className="text-[var(--fg-muted)] tabular-nums">
            Page {page} of {totalPages} · {total} items total
          </span>
          <div className="flex gap-2">
            <button
              disabled={page <= 1}
              onClick={() => {
                setPage(page - 1);
                load(page - 1, q, category, status);
              }}
              className="px-3 py-1.5 rounded-lg border border-[var(--border)] disabled:opacity-35 inline-flex items-center gap-1"
            >
              <ChevronLeft className="w-3.5 h-3.5" /> Prev
            </button>
            <button
              disabled={page >= totalPages}
              onClick={() => {
                setPage(page + 1);
                load(page + 1, q, category, status);
              }}
              className="px-3 py-1.5 rounded-lg border border-[var(--border)] disabled:opacity-35 inline-flex items-center gap-1"
            >
              Next <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* Create/Edit Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-[100] bg-black/45 backdrop-blur-sm flex items-center justify-center p-4">
          <form
            onSubmit={saveProduct}
            className="w-full max-w-2xl max-h-[90vh] overflow-y-auto glass-panel rounded-3xl p-7 space-y-5 bg-[var(--bg)]"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-display text-3xl uppercase font-bold">
                {form.id ? 'Edit Product' : 'Add New Part'}
              </h3>
              <button type="button" onClick={() => setModalOpen(false)} className="p-2 rounded-full hover:bg-black/5 dark:hover:bg-white/10">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="rs-label">Product Name *</label>
                <input required className="rs-input" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
              </div>
              <div>
                <label className="rs-label">SKU *</label>
                <input required className="rs-input font-mono uppercase" value={form.sku} onChange={(e) => setForm({ ...form, sku: e.target.value })} />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="rs-label">Category *</label>
                <select
                  className="rs-input bg-[var(--bg)]"
                  value={form.category_id}
                  onChange={(e) => setForm({ ...form, category_id: Number(e.target.value) })}
                >
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>{c.name}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="rs-label">Price (INR) *</label>
                <input required type="number" step="0.01" className="rs-input" value={form.price} onChange={(e) => setForm({ ...form, price: Number(e.target.value) })} />
              </div>
              <div>
                <label className="rs-label">MRP / Compare (INR)</label>
                <input type="number" step="0.01" className="rs-input" value={form.compare_price} onChange={(e) => setForm({ ...form, compare_price: e.target.value })} />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="rs-label">Stock Qty</label>
                <input type="number" className="rs-input" value={form.stock} onChange={(e) => setForm({ ...form, stock: Number(e.target.value) })} />
              </div>
              <div>
                <label className="rs-label">Min Order Qty</label>
                <input type="number" className="rs-input" value={form.moq} onChange={(e) => setForm({ ...form, moq: Number(e.target.value) })} />
              </div>
              <div>
                <label className="rs-label">Image URL</label>
                <input className="rs-input" value={form.image_url} onChange={(e) => setForm({ ...form, image_url: e.target.value })} />
              </div>
            </div>

            <div>
              <label className="rs-label">Description</label>
              <textarea rows={3} className="rs-input resize-none" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
            </div>

            <div className="flex flex-wrap gap-6 text-xs">
              <label className="inline-flex items-center gap-2 cursor-pointer">
                <input type="checkbox" className="accent-[#E11D24]" checked={form.is_active} onChange={(e) => setForm({ ...form, is_active: e.target.checked })} />
                Visible in Storefront
              </label>
              <label className="inline-flex items-center gap-2 cursor-pointer">
                <input type="checkbox" className="accent-[#E11D24]" checked={form.is_featured} onChange={(e) => setForm({ ...form, is_featured: e.target.checked })} />
                Featured on Landing Page
              </label>
            </div>

            <div className="flex justify-end gap-3 pt-3 border-t border-[var(--border)]">
              <button type="button" onClick={() => setModalOpen(false)} className="px-5 py-2.5 rounded-full border border-[var(--border)] text-xs font-semibold">
                Cancel
              </button>
              <button type="submit" disabled={saving} className="px-6 py-2.5 rounded-full bg-[#E11D24] text-white text-xs font-semibold">
                {saving ? 'Saving...' : form.id ? 'Update Product' : 'Create Product'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Official PDF Sheet Preview */}
      {previewSheet && (
        <div
          className="fixed inset-0 z-[110] bg-black/85 backdrop-blur-sm flex items-center justify-center p-6"
          onClick={() => setPreviewSheet(null)}
        >
          <div className="relative max-w-lg w-full" onClick={(e) => e.stopPropagation()}>
            <button
              onClick={() => setPreviewSheet(null)}
              className="absolute -top-4 -right-4 w-9 h-9 rounded-full bg-[#E11D24] text-white flex items-center justify-center"
            >
              <X className="w-5 h-5" />
            </button>
            <img src={previewSheet} alt="Catalogue PDF Sheet" className="w-full rounded-2xl border border-white/20 shadow-2xl" />
          </div>
        </div>
      )}
    </div>
  );
}
