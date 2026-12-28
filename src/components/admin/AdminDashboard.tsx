'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  LayoutDashboard,
  Package,
  Truck,
  Tag,
  FileText,
  Star,
  MessageSquare,
  Users,
  FolderTree,
  LogOut,
  ExternalLink,
  AlertTriangle,
  IndianRupee,
} from 'lucide-react';
import { useApp } from '@/components/AppProvider';
import { formatINR, statusColor } from '@/lib/format';
import { AdminProducts } from './AdminProducts';
import { AdminOrders } from './AdminOrders';
import {
  AdminCoupons,
  AdminBlogs,
  AdminTestimonials,
  AdminSupport,
  AdminUsers,
  AdminCategories,
} from './AdminContent';

type TabKey =
  | 'overview'
  | 'products'
  | 'categories'
  | 'orders'
  | 'coupons'
  | 'blogs'
  | 'testimonials'
  | 'support'
  | 'users';

const NAV = [
  { key: 'overview', label: 'Overview', icon: LayoutDashboard },
  { key: 'products', label: 'Products (CRUD)', icon: Package },
  { key: 'categories', label: 'Categories', icon: FolderTree },
  { key: 'orders', label: 'Orders & Delivery', icon: Truck },
  { key: 'coupons', label: 'Coupons', icon: Tag },
  { key: 'blogs', label: 'Journal / Blogs', icon: FileText },
  { key: 'testimonials', label: 'Testimonials', icon: Star },
  { key: 'support', label: 'Support Queries', icon: MessageSquare },
  { key: 'users', label: 'Users & Buyers', icon: Users },
] as const;

export function AdminDashboard() {
  const router = useRouter();
  const { user, authLoading, logout, theme } = useApp();
  const [tab, setTab] = useState<TabKey>('overview');
  const [overview, setOverview] = useState<{
    stats: Record<string, number>;
    pipeline: Array<{ status: string; count: number }>;
    recentOrders: Array<{ id: number; order_number: string; shipping_name: string; status: string; total_amount: number }>;
    lowStock: Array<{ id: number; sku: string; name: string; stock: number; image_url: string }>;
    categoryStats: Array<{ name: string; slug: string; count: number }>;
  } | null>(null);

  useEffect(() => {
    if (!authLoading && (!user || user.role !== 'ADMIN')) {
      router.replace('/login?next=/admin');
    }
  }, [authLoading, user, router]);

  useEffect(() => {
    if (user?.role === 'ADMIN' && tab === 'overview') {
      fetch('/api/admin/overview')
        .then((r) => r.json())
        .then((d) => {
          if (d.stats) setOverview(d);
        });
    }
  }, [user, tab]);

  if (authLoading || !user || user.role !== 'ADMIN') {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[var(--bg)] text-[var(--fg-muted)] text-sm">
        Verifying CMS administrator access...
      </div>
    );
  }

  const s = overview?.stats || {};
  const maxCat = Math.max(1, ...(overview?.categoryStats?.map((c) => Number(c.count)) || [1]));

  return (
    <div className="min-h-screen flex bg-[var(--bg)] text-[var(--fg)]">
      {/* Sidebar */}
      <aside className="hidden lg:flex flex-col w-64 border-r border-[var(--border)] bg-[var(--bg-elevated)] p-5 sticky top-0 h-screen">
        <Link href="/" className="flex items-center gap-3 pb-6 mb-5 border-b border-[var(--border)]">
          <img
            src={theme === 'dark' ? '/images/logo-dark.png' : '/images/logo-light.png'}
            alt="RS MOTO LLP"
            className="h-9 w-auto"
          />
          <span className="px-2 py-0.5 rounded bg-[#E11D24]/15 text-[#E11D24] font-mono text-[9px] font-bold uppercase tracking-widest">
            CMS
          </span>
        </Link>

        <nav className="flex-1 space-y-1 overflow-y-auto">
          {NAV.map((item) => {
            const Icon = item.icon;
            const active = tab === item.key;
            return (
              <button
                key={item.key}
                onClick={() => setTab(item.key)}
                className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-semibold transition ${
                  active
                    ? 'bg-[#E11D24] text-white shadow-lg shadow-[#E11D24]/20'
                    : 'text-[var(--fg-muted)] hover:bg-black/5 dark:hover:bg-white/5 hover:text-[var(--fg)]'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                {item.label}
              </button>
            );
          })}
        </nav>

        <div className="pt-5 mt-5 border-t border-[var(--border)] space-y-2">
          <div className="text-[11px] font-mono text-[var(--fg-muted)] truncate px-2">{user.email}</div>
          <Link
            href="/"
            className="w-full flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs border border-[var(--border)] hover:border-white/30 transition"
          >
            <ExternalLink className="w-3.5 h-3.5" /> View Storefront
          </Link>
          <button
            onClick={async () => {
              await logout();
              router.push('/');
            }}
            className="w-full flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs text-red-400 hover:bg-red-500/10 transition"
          >
            <LogOut className="w-3.5 h-3.5" /> Sign Out
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Mobile Tab Strip */}
        <div className="lg:hidden sticky top-0 z-30 bg-[var(--bg-elevated)] border-b border-[var(--border)] px-4 py-3 flex items-center gap-2 overflow-x-auto">
          {NAV.map((item) => (
            <button
              key={item.key}
              onClick={() => setTab(item.key)}
              className={`px-3 py-1.5 rounded-full text-[11px] font-semibold whitespace-nowrap shrink-0 ${
                tab === item.key ? 'bg-[#E11D24] text-white' : 'border border-[var(--border)] text-[var(--fg-muted)]'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        <main className="flex-1 p-5 md:p-10 w-full w-full mx-auto">
          {tab === 'overview' && (
            <div className="space-y-8">
              <div className="flex flex-wrap items-end justify-between gap-4">
                <div>
                  <p className="text-[11px] font-mono uppercase tracking-[0.26em] text-[#E11D24] mb-1">
                    RS MOTO LLP · Control Center
                  </p>
                  <h1 className="font-display text-4xl md:text-5xl uppercase font-extrabold leading-none">
                    CMS Overview
                  </h1>
                </div>
                <Link href="/products" className="px-5 py-2.5 rounded-full border border-[var(--border)] text-xs font-semibold inline-flex items-center gap-1.5">
                  Live Store <ExternalLink className="w-3.5 h-3.5" />
                </Link>
              </div>

              {/* KPI Cards */}
              <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
                {[
                  { label: 'Revenue', val: formatINR(s.total_revenue || 0), icon: IndianRupee, accent: true },
                  { label: 'Orders', val: String(s.total_orders || 0), icon: Truck },
                  { label: 'Catalogue Parts', val: String(s.total_products || 0), icon: Package },
                  { label: 'Customers', val: String(s.total_customers || 0), icon: Users },
                  { label: 'Open Queries', val: String(s.open_queries || 0), icon: MessageSquare },
                  { label: 'Active Coupons', val: String(s.active_coupons || 0), icon: Tag },
                ].map((k) => {
                  const Icon = k.icon;
                  return (
                    <div key={k.label} className="glass-panel rounded-3xl p-5 space-y-2">
                      <Icon className={`w-4 h-4 ${k.accent ? 'text-emerald-400' : 'text-[#E11D24]'}`} />
                      <div className="font-display text-3xl font-extrabold tabular-nums leading-none">{k.val}</div>
                      <div className="text-[10px] font-mono uppercase tracking-wider text-[var(--fg-muted)]">{k.label}</div>
                    </div>
                  );
                })}
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                {/* Category Inventory Breakdown */}
                <div className="lg:col-span-7 glass-panel rounded-3xl p-6 space-y-4">
                  <div className="flex justify-between items-center">
                    <h2 className="font-display text-2xl uppercase font-bold">Inventory by Category</h2>
                    <button onClick={() => setTab('products')} className="text-xs text-[#E11D24] hover:underline">
                      Manage all →
                    </button>
                  </div>
                  <div className="space-y-3">
                    {overview?.categoryStats?.map((c) => (
                      <div key={c.slug} className="space-y-1">
                        <div className="flex justify-between text-xs">
                          <span>{c.name}</span>
                          <span className="font-mono font-bold tabular-nums">{c.count}</span>
                        </div>
                        <div className="h-2 rounded-full bg-black/5 dark:bg-white/10 overflow-hidden">
                          <div
                            className="h-full rounded-full bg-gradient-to-r from-[#E11D24] to-[#ff6b70]"
                            style={{ width: `${(Number(c.count) / maxCat) * 100}%` }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Recent Orders */}
                <div className="lg:col-span-5 glass-panel rounded-3xl p-6 space-y-4">
                  <div className="flex justify-between items-center">
                    <h2 className="font-display text-2xl uppercase font-bold">Recent Orders</h2>
                    <button onClick={() => setTab('orders')} className="text-xs text-[#E11D24] hover:underline">
                      Manage →
                    </button>
                  </div>
                  <div className="space-y-3">
                    {overview?.recentOrders?.length ? (
                      overview.recentOrders.map((o) => (
                        <div key={o.id} className="p-3.5 rounded-2xl bg-[var(--surface-tint)] border border-[var(--border)] flex items-center justify-between gap-2 text-xs">
                          <div>
                            <div className="font-mono font-bold">{o.order_number}</div>
                            <div className="text-[var(--fg-muted)]">{o.shipping_name}</div>
                          </div>
                          <div className="text-right">
                            <div className="font-bold tabular-nums">{formatINR(o.total_amount)}</div>
                            <span className={`inline-block mt-0.5 px-2 py-0.5 rounded-full text-[9px] font-semibold border ${statusColor(o.status)}`}>
                              {o.status.replace(/_/g, ' ')}
                            </span>
                          </div>
                        </div>
                      ))
                    ) : (
                      <div className="text-xs text-[var(--fg-muted)] py-6 text-center">No orders yet.</div>
                    )}
                  </div>
                </div>
              </div>

              {/* Low Stock Alerts */}
              {overview?.lowStock && overview.lowStock.length > 0 && (
                <div className="glass-panel rounded-3xl p-6 space-y-4">
                  <div className="flex items-center gap-2">
                    <AlertTriangle className="w-5 h-5 text-amber-400" />
                    <h2 className="font-display text-2xl uppercase font-bold">Low Stock Watchlist</h2>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                    {overview.lowStock.map((it) => (
                      <div key={it.id} className="p-3 rounded-2xl border border-amber-500/25 bg-amber-500/5 flex items-center gap-3 text-xs">
                        <img src={it.image_url} alt={it.name} className="w-10 h-10 rounded-lg bg-[#f7f8fa] object-contain p-0.5" />
                        <div className="flex-1 min-w-0">
                          <div className="font-semibold truncate">{it.name}</div>
                          <div className="font-mono text-[10px] text-amber-400">{it.sku} · {it.stock} left</div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {tab === 'products' && <AdminProducts />}
          {tab === 'categories' && <AdminCategories />}
          {tab === 'orders' && <AdminOrders />}
          {tab === 'coupons' && <AdminCoupons />}
          {tab === 'blogs' && <AdminBlogs />}
          {tab === 'testimonials' && <AdminTestimonials />}
          {tab === 'support' && <AdminSupport />}
          {tab === 'users' && <AdminUsers />}
        </main>
      </div>
    </div>
  );
}
