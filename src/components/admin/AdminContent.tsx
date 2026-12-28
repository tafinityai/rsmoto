'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { Plus, Pencil, Trash2, X, Star, Search } from 'lucide-react';
import type { Coupon, BlogPost, Testimonial, SupportQuery, User, Category } from '@/lib/types';
import { formatDate, formatINR, statusColor } from '@/lib/format';
import { useApp } from '@/components/AppProvider';

/* ============================= COUPONS CRUD ============================= */
export function AdminCoupons() {
  const { toast } = useApp();
  const [coupons, setCoupons] = useState<Coupon[]>([]);
  const [modal, setModal] = useState(false);
  const [form, setForm] = useState({
    id: 0, code: '', description: '', discount_type: 'PERCENT', discount_value: 10,
    min_order_amount: 0, max_discount: '', usage_limit: '', is_active: true, expires_at: '',
  });

  const load = useCallback(async () => {
    const res = await fetch('/api/admin/coupons');
    const d = await res.json();
    if (res.ok) setCoupons(d.coupons || []);
  }, []);

  useEffect(() => { load(); }, [load]);

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch('/api/admin/coupons', {
      method: form.id ? 'PATCH' : 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(form),
    });
    const d = await res.json();
    if (!res.ok) { toast(d.error || 'Failed', 'error'); return; }
    toast(form.id ? 'Coupon updated' : 'Coupon created!', 'success');
    setModal(false);
    load();
  };

  const del = async (id: number) => {
    if (!confirm('Delete this coupon?')) return;
    await fetch(`/api/admin/coupons?id=${id}`, { method: 'DELETE' });
    toast('Coupon deleted', 'info');
    load();
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center gap-4">
        <div>
          <h2 className="font-display text-3xl uppercase font-extrabold">Coupons ({coupons.length})</h2>
          <p className="text-xs text-[var(--fg-muted)]">Create percentage or flat discount codes synced live with checkout.</p>
        </div>
        <button
          onClick={() => {
            setForm({ id: 0, code: '', description: '', discount_type: 'PERCENT', discount_value: 10, min_order_amount: 500, max_discount: '', usage_limit: '', is_active: true, expires_at: '' });
            setModal(true);
          }}
          className="px-5 py-2.5 rounded-full bg-[#E11D24] text-white text-xs font-semibold inline-flex items-center gap-1.5"
        >
          <Plus className="w-4 h-4" /> Create Coupon
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {coupons.map((c) => (
          <div key={c.id} className="glass-panel rounded-3xl p-6 space-y-4">
            <div className="flex items-start justify-between gap-2">
              <div>
                <div className="font-mono text-2xl font-bold text-[#E11D24]">{c.code}</div>
                <span className={`inline-block mt-1 px-2.5 py-0.5 rounded-full text-[10px] font-semibold ${c.is_active ? 'bg-emerald-500/12 text-emerald-700 dark:text-emerald-400' : 'bg-zinc-200 text-zinc-700 dark:bg-zinc-800 dark:text-zinc-400'}`}>
                  {c.is_active ? 'Active' : 'Paused'}
                </span>
              </div>
              <div className="flex gap-1">
                <button
                  onClick={() => {
                    setForm({
                      id: c.id, code: c.code, description: c.description, discount_type: c.discount_type,
                      discount_value: Number(c.discount_value), min_order_amount: Number(c.min_order_amount),
                      max_discount: c.max_discount ? String(c.max_discount) : '',
                      usage_limit: c.usage_limit ? String(c.usage_limit) : '',
                      is_active: Boolean(c.is_active),
                      expires_at: c.expires_at ? String(c.expires_at).slice(0, 10) : '',
                    });
                    setModal(true);
                  }}
                  className="p-2 rounded-lg hover:bg-black/5 dark:hover:bg-white/10"
                >
                  <Pencil className="w-3.5 h-3.5" />
                </button>
                <button onClick={() => del(c.id)} className="p-2 rounded-lg hover:bg-red-500/12 text-red-700 dark:text-red-400">
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
            <p className="text-xs text-[var(--fg-muted)]">{c.description}</p>
            <div className="pt-3 border-t border-[var(--border)] text-xs space-y-1">
              <div className="flex justify-between">
                <span className="text-[var(--fg-muted)]">Value</span>
                <span className="font-bold">{c.discount_type === 'PERCENT' ? `${c.discount_value}%` : formatINR(c.discount_value)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[var(--fg-muted)]">Min Order</span>
                <span>{formatINR(c.min_order_amount)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[var(--fg-muted)]">Used</span>
                <span className="font-mono">{c.used_count} / {c.usage_limit || '∞'}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[var(--fg-muted)]">Expires</span>
                <span>{formatDate(c.expires_at)}</span>
              </div>
            </div>
          </div>
        ))}
      </div>

      {modal && (
        <div className="fixed inset-0 z-[100] bg-black/45 backdrop-blur-sm flex items-center justify-center p-4">
          <form onSubmit={save} className="w-full max-w-lg glass-panel rounded-3xl p-7 space-y-4 bg-[var(--bg)]">
            <div className="flex justify-between items-center">
              <h3 className="font-display text-2xl uppercase font-bold">{form.id ? 'Edit Coupon' : 'New Coupon'}</h3>
              <button type="button" onClick={() => setModal(false)}><X className="w-5 h-5" /></button>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div><label className="rs-label">Code *</label><input required className="rs-input font-mono uppercase" value={form.code} onChange={(e) => setForm({ ...form, code: e.target.value })} /></div>
              <div>
                <label className="rs-label">Type</label>
                <select className="rs-input bg-[var(--bg)]" value={form.discount_type} onChange={(e) => setForm({ ...form, discount_type: e.target.value })}>
                  <option value="PERCENT">Percent (%)</option>
                  <option value="FLAT">Flat (₹)</option>
                </select>
              </div>
            </div>
            <div><label className="rs-label">Description</label><input className="rs-input" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} /></div>
            <div className="grid grid-cols-3 gap-3">
              <div><label className="rs-label">Value *</label><input required type="number" className="rs-input" value={form.discount_value} onChange={(e) => setForm({ ...form, discount_value: Number(e.target.value) })} /></div>
              <div><label className="rs-label">Min Order</label><input type="number" className="rs-input" value={form.min_order_amount} onChange={(e) => setForm({ ...form, min_order_amount: Number(e.target.value) })} /></div>
              <div><label className="rs-label">Max Off</label><input type="number" className="rs-input" value={form.max_discount} onChange={(e) => setForm({ ...form, max_discount: e.target.value })} /></div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div><label className="rs-label">Usage Limit</label><input type="number" className="rs-input" value={form.usage_limit} onChange={(e) => setForm({ ...form, usage_limit: e.target.value })} placeholder="Unlimited" /></div>
              <div><label className="rs-label">Expiry Date</label><input type="date" className="rs-input" value={form.expires_at} onChange={(e) => setForm({ ...form, expires_at: e.target.value })} /></div>
            </div>
            <label className="inline-flex items-center gap-2 text-xs">
              <input type="checkbox" className="accent-[#E11D24]" checked={form.is_active} onChange={(e) => setForm({ ...form, is_active: e.target.checked })} /> Active
            </label>
            <div className="flex justify-end gap-3 pt-2">
              <button type="button" onClick={() => setModal(false)} className="px-5 py-2.5 rounded-full border border-[var(--border)] text-xs">Cancel</button>
              <button type="submit" className="px-6 py-2.5 rounded-full bg-[#E11D24] text-white text-xs font-semibold">Save Coupon</button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}

/* ============================= BLOGS CRUD ============================= */
export function AdminBlogs() {
  const { toast } = useApp();
  const [posts, setPosts] = useState<BlogPost[]>([]);
  const [modal, setModal] = useState(false);
  const [form, setForm] = useState({
    id: 0, title: '', excerpt: '', content: '', cover_image: '/images/hero-scooter-angle.jpg',
    author: 'RS Moto Engineering', category: 'Technical', read_time: '5 min read', is_published: true,
  });

  const load = useCallback(async () => {
    const res = await fetch('/api/admin/blogs');
    const d = await res.json();
    if (res.ok) setPosts(d.posts || []);
  }, []);

  useEffect(() => { load(); }, [load]);

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch('/api/admin/blogs', {
      method: form.id ? 'PATCH' : 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(form),
    });
    if (!res.ok) { toast('Failed to save article', 'error'); return; }
    toast(form.id ? 'Article updated' : 'Article published!', 'success');
    setModal(false);
    load();
  };

  const del = async (id: number) => {
    if (!confirm('Delete this blog post?')) return;
    await fetch(`/api/admin/blogs?id=${id}`, { method: 'DELETE' });
    toast('Article deleted', 'info');
    load();
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="font-display text-3xl uppercase font-extrabold">Journal / Blogs ({posts.length})</h2>
          <p className="text-xs text-[var(--fg-muted)]">Publish technical guides, maintenance notes, and product announcements.</p>
        </div>
        <button
          onClick={() => {
            setForm({ id: 0, title: '', excerpt: '', content: '', cover_image: '/images/hero-scooter-angle.jpg', author: 'RS Moto Engineering', category: 'Technical', read_time: '5 min read', is_published: true });
            setModal(true);
          }}
          className="px-5 py-2.5 rounded-full bg-[#E11D24] text-white text-xs font-semibold inline-flex items-center gap-1.5"
        >
          <Plus className="w-4 h-4" /> Write Article
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {posts.map((p) => (
          <div key={p.id} className="glass-panel rounded-3xl overflow-hidden flex flex-col">
            <img src={p.cover_image || '/images/hero-scooter-angle.jpg'} alt={p.title} className="h-40 w-full object-cover" />
            <div className="p-5 flex-1 flex flex-col gap-3">
              <div className="flex items-center justify-between text-[10px] font-mono">
                <span className="text-[#E11D24] uppercase">{p.category}</span>
                <span className={`px-2 py-0.5 rounded-full ${p.is_published ? 'bg-emerald-500/12 text-emerald-700 dark:text-emerald-400' : 'bg-zinc-200 text-zinc-700 dark:bg-zinc-800 dark:text-zinc-400'}`}>
                  {p.is_published ? 'Published' : 'Draft'}
                </span>
              </div>
              <h3 className="font-display text-xl uppercase font-bold leading-tight">{p.title}</h3>
              <p className="text-xs text-[var(--fg-muted)] line-clamp-2">{p.excerpt}</p>
              <div className="mt-auto flex justify-between items-center pt-3 border-t border-[var(--border)]">
                <span className="text-[10px] font-mono text-[var(--fg-muted)]">{formatDate(p.published_at)}</span>
                <div className="flex gap-1">
                  <button
                    onClick={() => {
                      setForm({
                        id: p.id, title: p.title, excerpt: p.excerpt, content: p.content,
                        cover_image: p.cover_image, author: p.author, category: p.category,
                        read_time: p.read_time, is_published: Boolean(p.is_published),
                      });
                      setModal(true);
                    }}
                    className="p-2 rounded-lg hover:bg-black/5 dark:hover:bg-white/10"
                  >
                    <Pencil className="w-3.5 h-3.5" />
                  </button>
                  <button onClick={() => del(p.id)} className="p-2 rounded-lg hover:bg-red-500/12 text-red-700 dark:text-red-400">
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {modal && (
        <div className="fixed inset-0 z-[100] bg-black/45 backdrop-blur-sm flex items-center justify-center p-4">
          <form onSubmit={save} className="w-full max-w-2xl max-h-[92vh] overflow-y-auto glass-panel rounded-3xl p-7 space-y-4 bg-[var(--bg)]">
            <div className="flex justify-between items-center">
              <h3 className="font-display text-2xl uppercase font-bold">{form.id ? 'Edit Article' : 'New Article'}</h3>
              <button type="button" onClick={() => setModal(false)}><X className="w-5 h-5" /></button>
            </div>
            <div><label className="rs-label">Title *</label><input required className="rs-input" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} /></div>
            <div className="grid grid-cols-3 gap-3">
              <div><label className="rs-label">Category</label><input className="rs-input" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} /></div>
              <div><label className="rs-label">Read Time</label><input className="rs-input" value={form.read_time} onChange={(e) => setForm({ ...form, read_time: e.target.value })} /></div>
              <div><label className="rs-label">Cover URL</label><input className="rs-input" value={form.cover_image} onChange={(e) => setForm({ ...form, cover_image: e.target.value })} /></div>
            </div>
            <div><label className="rs-label">Excerpt</label><textarea rows={2} className="rs-input resize-none" value={form.excerpt} onChange={(e) => setForm({ ...form, excerpt: e.target.value })} /></div>
            <div><label className="rs-label">Content (supports ### headings)</label><textarea rows={7} required className="rs-input resize-none font-mono text-xs" value={form.content} onChange={(e) => setForm({ ...form, content: e.target.value })} /></div>
            <label className="inline-flex items-center gap-2 text-xs">
              <input type="checkbox" className="accent-[#E11D24]" checked={form.is_published} onChange={(e) => setForm({ ...form, is_published: e.target.checked })} /> Published
            </label>
            <div className="flex justify-end gap-3 pt-2">
              <button type="button" onClick={() => setModal(false)} className="px-5 py-2.5 rounded-full border border-[var(--border)] text-xs">Cancel</button>
              <button type="submit" className="px-6 py-2.5 rounded-full bg-[#E11D24] text-white text-xs font-semibold">Save Article</button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}

/* ============================= TESTIMONIALS CRUD ============================= */
export function AdminTestimonials() {
  const { toast } = useApp();
  const [rows, setRows] = useState<Testimonial[]>([]);
  const [modal, setModal] = useState(false);
  const [form, setForm] = useState({
    id: 0, author_name: '', author_role: 'EV Workshop Partner', location: 'India',
    rating: 5, quote: '', is_featured: true, is_active: true, sort_order: 10,
  });

  const load = useCallback(async () => {
    const res = await fetch('/api/admin/testimonials');
    const d = await res.json();
    if (res.ok) setRows(d.testimonials || []);
  }, []);

  useEffect(() => { load(); }, [load]);

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch('/api/admin/testimonials', {
      method: form.id ? 'PATCH' : 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(form),
    });
    if (!res.ok) { toast('Failed to save', 'error'); return; }
    toast(form.id ? 'Testimonial updated' : 'Testimonial added!', 'success');
    setModal(false);
    load();
  };

  const del = async (id: number) => {
    if (!confirm('Delete testimonial?')) return;
    await fetch(`/api/admin/testimonials?id=${id}`, { method: 'DELETE' });
    toast('Removed', 'info');
    load();
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="font-display text-3xl uppercase font-extrabold">Testimonials ({rows.length})</h2>
          <p className="text-xs text-[var(--fg-muted)]">Showcase authentic rider, garage, and dealer reviews on the landing page.</p>
        </div>
        <button
          onClick={() => {
            setForm({ id: 0, author_name: '', author_role: 'EV Workshop Partner', location: 'India', rating: 5, quote: '', is_featured: true, is_active: true, sort_order: 10 });
            setModal(true);
          }}
          className="px-5 py-2.5 rounded-full bg-[#E11D24] text-white text-xs font-semibold inline-flex items-center gap-1.5"
        >
          <Plus className="w-4 h-4" /> Add Testimonial
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {rows.map((t) => (
          <div key={t.id} className="glass-panel rounded-3xl p-6 space-y-4">
            <div className="flex justify-between items-start gap-2">
              <div className="flex gap-1 text-amber-400">
                {[...Array(t.rating)].map((_, i) => <Star key={i} className="w-4 h-4 fill-current" />)}
              </div>
              <div className="flex gap-1">
                <button
                  onClick={() => {
                    setForm({
                      id: t.id, author_name: t.author_name, author_role: t.author_role, location: t.location,
                      rating: t.rating, quote: t.quote, is_featured: Boolean(t.is_featured),
                      is_active: Boolean(t.is_active), sort_order: t.sort_order,
                    });
                    setModal(true);
                  }}
                  className="p-2 rounded-lg hover:bg-black/5 dark:hover:bg-white/10"
                >
                  <Pencil className="w-3.5 h-3.5" />
                </button>
                <button onClick={() => del(t.id)} className="p-2 rounded-lg hover:bg-red-500/12 text-red-700 dark:text-red-400">
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
            <p className="text-sm leading-relaxed">&ldquo;{t.quote}&rdquo;</p>
            <div className="text-xs text-[var(--fg-muted)] pt-3 border-t border-[var(--border)] flex justify-between">
              <span><strong className="text-[var(--fg)]">{t.author_name}</strong> · {t.author_role} ({t.location})</span>
              <span className={t.is_active ? 'text-emerald-400' : 'text-zinc-500'}>{t.is_active ? 'Visible' : 'Hidden'}</span>
            </div>
          </div>
        ))}
      </div>

      {modal && (
        <div className="fixed inset-0 z-[100] bg-black/45 backdrop-blur-sm flex items-center justify-center p-4">
          <form onSubmit={save} className="w-full max-w-lg glass-panel rounded-3xl p-7 space-y-4 bg-[var(--bg)]">
            <div className="flex justify-between items-center">
              <h3 className="font-display text-2xl uppercase font-bold">{form.id ? 'Edit Testimonial' : 'Add Testimonial'}</h3>
              <button type="button" onClick={() => setModal(false)}><X className="w-5 h-5" /></button>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div><label className="rs-label">Author Name *</label><input required className="rs-input" value={form.author_name} onChange={(e) => setForm({ ...form, author_name: e.target.value })} /></div>
              <div><label className="rs-label">Rating (1-5)</label><input type="number" min={1} max={5} className="rs-input" value={form.rating} onChange={(e) => setForm({ ...form, rating: Number(e.target.value) })} /></div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div><label className="rs-label">Role / Workshop</label><input className="rs-input" value={form.author_role} onChange={(e) => setForm({ ...form, author_role: e.target.value })} /></div>
              <div><label className="rs-label">Location</label><input className="rs-input" value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} /></div>
            </div>
            <div><label className="rs-label">Quote *</label><textarea required rows={3} className="rs-input resize-none" value={form.quote} onChange={(e) => setForm({ ...form, quote: e.target.value })} /></div>
            <div className="flex gap-5 text-xs">
              <label className="inline-flex items-center gap-2"><input type="checkbox" className="accent-[#E11D24]" checked={form.is_active} onChange={(e) => setForm({ ...form, is_active: e.target.checked })} /> Active</label>
              <label className="inline-flex items-center gap-2"><input type="checkbox" className="accent-[#E11D24]" checked={form.is_featured} onChange={(e) => setForm({ ...form, is_featured: e.target.checked })} /> Featured</label>
            </div>
            <div className="flex justify-end gap-3 pt-2">
              <button type="button" onClick={() => setModal(false)} className="px-5 py-2.5 rounded-full border border-[var(--border)] text-xs">Cancel</button>
              <button type="submit" className="px-6 py-2.5 rounded-full bg-[#E11D24] text-white text-xs font-semibold">Save</button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}

/* ============================= SUPPORT QUERIES ============================= */
export function AdminSupport() {
  const { toast } = useApp();
  const [rows, setRows] = useState<SupportQuery[]>([]);
  const [filter, setFilter] = useState('ALL');
  const [selected, setSelected] = useState<SupportQuery | null>(null);
  const [replyForm, setReplyForm] = useState({ status: 'IN_PROGRESS', priority: 'MEDIUM', admin_reply: '' });

  const load = useCallback(async (st = filter) => {
    const res = await fetch(`/api/admin/support?status=${st}`);
    const d = await res.json();
    if (res.ok) setRows(d.queries || []);
  }, [filter]);

  useEffect(() => { load('ALL'); }, [load]);

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selected) return;
    const res = await fetch('/api/admin/support', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id: selected.id, ...replyForm }),
    });
    if (!res.ok) { toast('Update failed', 'error'); return; }
    toast('Ticket updated & reply saved!', 'success');
    setSelected(null);
    load(filter);
  };

  const del = async (id: number) => {
    if (!confirm('Delete this support ticket?')) return;
    await fetch(`/api/admin/support?id=${id}`, { method: 'DELETE' });
    toast('Deleted', 'info');
    load(filter);
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-display text-3xl uppercase font-extrabold">Support Queries ({rows.length})</h2>
        <p className="text-xs text-[var(--fg-muted)]">Respond to Contact Us messages and customer tickets directly.</p>
      </div>

      <div className="flex flex-wrap gap-2">
        {['ALL', 'OPEN', 'IN_PROGRESS', 'RESOLVED', 'CLOSED'].map((st) => (
          <button
            key={st}
            onClick={() => { setFilter(st); load(st); }}
            className={`px-3.5 py-1.5 rounded-full text-[11px] font-semibold border transition ${
              filter === st ? 'bg-[#E11D24] border-[#E11D24] text-white' : 'border-[var(--border)] text-[var(--fg-muted)]'
            }`}
          >
            {st.replace(/_/g, ' ')}
          </button>
        ))}
      </div>

      <div className="space-y-4">
        {rows.map((q) => (
          <div key={q.id} className="glass-panel rounded-3xl p-6 space-y-3">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <span className="font-mono text-[11px] text-[var(--fg-muted)]">{q.ticket_number} · {formatDate(q.created_at)}</span>
                <h3 className="font-display text-2xl uppercase font-bold">{q.subject}</h3>
                <p className="text-xs text-[var(--fg-muted)]">{q.name} · {q.email} {q.phone ? `· ${q.phone}` : ''}</p>
              </div>
              <div className="flex items-center gap-2">
                <span className={`px-3 py-1 rounded-full text-[10px] font-semibold border ${statusColor(q.status)}`}>
                  {q.status.replace(/_/g, ' ')}
                </span>
                <button
                  onClick={() => {
                    setSelected(q);
                    setReplyForm({ status: q.status, priority: q.priority, admin_reply: q.admin_reply || '' });
                  }}
                  className="px-3.5 py-1.5 rounded-full bg-[var(--surface-tint)] hover:bg-[#E11D24] hover:text-white text-xs font-semibold transition"
                >
                  Reply
                </button>
                <button onClick={() => del(q.id)} className="p-2 rounded-lg hover:bg-red-500/12 text-red-700 dark:text-red-400">
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
            <p className="text-sm text-[var(--fg)]/85">{q.message}</p>
            {q.admin_reply && (
              <div className="p-3.5 rounded-2xl bg-emerald-500/10 border border-emerald-500/25 text-xs">
                <strong className="text-emerald-400">Admin Reply:</strong> {q.admin_reply}
              </div>
            )}
          </div>
        ))}
      </div>

      {selected && (
        <div className="fixed inset-0 z-[100] bg-black/45 backdrop-blur-sm flex items-center justify-center p-4">
          <form onSubmit={save} className="w-full max-w-lg glass-panel rounded-3xl p-7 space-y-4 bg-[var(--bg)]">
            <div className="flex justify-between items-center">
              <h3 className="font-display text-2xl uppercase font-bold">{selected.ticket_number}</h3>
              <button type="button" onClick={() => setSelected(null)}><X className="w-5 h-5" /></button>
            </div>
            <p className="text-xs text-[var(--fg-muted)]">{selected.message}</p>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="rs-label">Status</label>
                <select className="rs-input bg-[var(--bg)]" value={replyForm.status} onChange={(e) => setReplyForm({ ...replyForm, status: e.target.value })}>
                  {['OPEN', 'IN_PROGRESS', 'RESOLVED', 'CLOSED'].map((s) => <option key={s} value={s}>{s}</option>)}
                </select>
              </div>
              <div>
                <label className="rs-label">Priority</label>
                <select className="rs-input bg-[var(--bg)]" value={replyForm.priority} onChange={(e) => setReplyForm({ ...replyForm, priority: e.target.value })}>
                  {['LOW', 'MEDIUM', 'HIGH'].map((s) => <option key={s} value={s}>{s}</option>)}
                </select>
              </div>
            </div>
            <div>
              <label className="rs-label">Admin Reply</label>
              <textarea rows={4} className="rs-input resize-none" value={replyForm.admin_reply} onChange={(e) => setReplyForm({ ...replyForm, admin_reply: e.target.value })} />
            </div>
            <div className="flex justify-end gap-3">
              <button type="button" onClick={() => setSelected(null)} className="px-5 py-2.5 rounded-full border border-[var(--border)] text-xs">Cancel</button>
              <button type="submit" className="px-6 py-2.5 rounded-full bg-[#E11D24] text-white text-xs font-semibold">Save Reply</button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}

/* ============================= USERS MANAGEMENT ============================= */
export function AdminUsers() {
  const { toast } = useApp();
  const [users, setUsers] = useState<User[]>([]);
  const [q, setQ] = useState('');
  const [editing, setEditing] = useState<User | null>(null);
  const [form, setForm] = useState({ name: '', phone: '', role: 'USER', is_active: true });

  const load = useCallback(async (queryStr = q) => {
    const res = await fetch(`/api/admin/users?q=${encodeURIComponent(queryStr)}`);
    const d = await res.json();
    if (res.ok) setUsers(d.users || []);
  }, [q]);

  useEffect(() => { load(''); }, [load]);

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    const res = await fetch('/api/admin/users', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id: editing.id, ...form }),
    });
    const d = await res.json();
    if (!res.ok) { toast(d.error || 'Update failed', 'error'); return; }
    toast('User updated!', 'success');
    setEditing(null);
    load(q);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap justify-between items-center gap-4">
        <div>
          <h2 className="font-display text-3xl uppercase font-extrabold">Users &amp; Buyers ({users.length})</h2>
          <p className="text-xs text-[var(--fg-muted)]">Manage signed-up accounts, roles, lifetime spend, and access status.</p>
        </div>
        <form onSubmit={(e) => { e.preventDefault(); load(q); }} className="relative w-72">
          <Search className="w-4 h-4 text-[var(--fg-muted)] absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input className="rs-input pl-10 py-2 text-xs" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search email, name, phone..." />
        </form>
      </div>

      <div className="glass-panel rounded-3xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-[var(--border)] bg-[var(--surface-tint)] text-[10px] font-mono uppercase tracking-wider text-[var(--fg-muted)]">
              <tr>
                <th className="py-3.5 px-4">User</th>
                <th className="py-3.5 px-3">Role</th>
                <th className="py-3.5 px-3 text-right">Orders</th>
                <th className="py-3.5 px-3 text-right">Spent</th>
                <th className="py-3.5 px-3 text-right">Wishlist</th>
                <th className="py-3.5 px-3">Status</th>
                <th className="py-3.5 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border)]">
              {users.map((u) => (
                <tr key={u.id} className="hover:bg-[var(--surface-tint)]">
                  <td className="py-3 px-4">
                    <div className="font-semibold">{u.name || 'Unnamed'}</div>
                    <div className="text-[11px] font-mono text-[var(--fg-muted)]">{u.email}</div>
                  </td>
                  <td className="py-3 px-3">
                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-semibold ${u.role === 'ADMIN' ? 'bg-[#E11D24]/20 text-[#E11D24]' : 'bg-black/5 text-zinc-700 dark:bg-white/10 dark:text-zinc-300'}`}>
                      {u.role}
                    </span>
                  </td>
                  <td className="py-3 px-3 text-right tabular-nums">{u.order_count || 0}</td>
                  <td className="py-3 px-3 text-right font-semibold tabular-nums">{formatINR(u.total_spent || 0)}</td>
                  <td className="py-3 px-3 text-right tabular-nums">{u.wishlist_count || 0}</td>
                  <td className="py-3 px-3">
                    <span className={u.is_active ? 'text-emerald-400' : 'text-red-400'}>
                      {u.is_active ? 'Active' : 'Suspended'}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-right">
                    <button
                      onClick={() => {
                        setEditing(u);
                        setForm({ name: u.name, phone: u.phone || '', role: u.role, is_active: Boolean(u.is_active) });
                      }}
                      className="p-2 rounded-lg hover:bg-black/5 dark:hover:bg-white/10"
                    >
                      <Pencil className="w-3.5 h-3.5" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {editing && (
        <div className="fixed inset-0 z-[100] bg-black/45 backdrop-blur-sm flex items-center justify-center p-4">
          <form onSubmit={save} className="w-full max-w-md glass-panel rounded-3xl p-7 space-y-4 bg-[var(--bg)]">
            <div className="flex justify-between items-center">
              <h3 className="font-display text-2xl uppercase font-bold">Edit User</h3>
              <button type="button" onClick={() => setEditing(null)}><X className="w-5 h-5" /></button>
            </div>
            <div className="text-xs font-mono text-[var(--fg-muted)]">{editing.email}</div>
            <div><label className="rs-label">Name</label><input className="rs-input" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></div>
            <div><label className="rs-label">Phone</label><input className="rs-input" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} /></div>
            <div>
              <label className="rs-label">Role</label>
              <select className="rs-input bg-[var(--bg)]" value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })}>
                <option value="USER">USER (Customer)</option>
                <option value="ADMIN">ADMIN (CMS Access)</option>
              </select>
            </div>
            <label className="inline-flex items-center gap-2 text-xs">
              <input type="checkbox" className="accent-[#E11D24]" checked={form.is_active} onChange={(e) => setForm({ ...form, is_active: e.target.checked })} /> Account Active
            </label>
            <div className="flex justify-end gap-3 pt-2">
              <button type="button" onClick={() => setEditing(null)} className="px-5 py-2.5 rounded-full border border-[var(--border)] text-xs">Cancel</button>
              <button type="submit" className="px-6 py-2.5 rounded-full bg-[#E11D24] text-white text-xs font-semibold">Save</button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}

/* ============================= CATEGORIES CRUD ============================= */
export function AdminCategories() {
  const { toast } = useApp();
  const [cats, setCats] = useState<Category[]>([]);
  const [name, setName] = useState('');
  const [desc, setDesc] = useState('');

  const load = useCallback(async () => {
    const res = await fetch('/api/admin/categories');
    const d = await res.json();
    if (res.ok) setCats(d.categories || []);
  }, []);

  useEffect(() => { load(); }, [load]);

  const create = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch('/api/admin/categories', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, description: desc }),
    });
    if (!res.ok) { toast('Failed to create category', 'error'); return; }
    setName(''); setDesc('');
    toast('Category created!', 'success');
    load();
  };

  const del = async (id: number) => {
    const res = await fetch(`/api/admin/categories?id=${id}`, { method: 'DELETE' });
    const d = await res.json();
    if (!res.ok) { toast(d.error || 'Cannot delete category with products', 'error'); return; }
    toast('Deleted', 'info');
    load();
  };

  return (
    <div className="space-y-6">
      <h2 className="font-display text-3xl uppercase font-extrabold">Categories ({cats.length})</h2>
      <form onSubmit={create} className="glass-panel rounded-3xl p-5 flex flex-wrap gap-3 items-end">
        <div className="flex-1 min-w-[200px]"><label className="rs-label">New Category Name</label><input required className="rs-input py-2.5 text-xs" value={name} onChange={(e) => setName(e.target.value)} /></div>
        <div className="flex-[2] min-w-[220px]"><label className="rs-label">Description</label><input className="rs-input py-2.5 text-xs" value={desc} onChange={(e) => setDesc(e.target.value)} /></div>
        <button type="submit" className="px-6 py-2.5 rounded-xl bg-[#E11D24] text-white text-xs font-semibold">Add Category</button>
      </form>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {cats.map((c) => (
          <div key={c.id} className="glass-panel rounded-2xl p-5 flex justify-between items-start gap-3">
            <div>
              <div className="font-display text-xl uppercase font-bold">{c.name}</div>
              <div className="text-[11px] font-mono text-[var(--fg-muted)]">{c.slug} · {c.product_count || 0} parts</div>
              <p className="text-xs text-[var(--fg-muted)] mt-1">{c.description}</p>
            </div>
            <button onClick={() => del(c.id)} className="p-2 rounded-lg hover:bg-red-500/12 text-red-700 dark:text-red-400">
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
