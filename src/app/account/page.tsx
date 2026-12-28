'use client';

import React, { useState, useEffect, Suspense } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import {
  Package,
  Heart,
  MessageSquare,
  User as UserIcon,
  LogOut,
  CheckCircle2,
  Truck,
  LayoutDashboard,
} from 'lucide-react';
import { useApp } from '@/components/AppProvider';
import { ProductCard } from '@/components/ProductCard';
import type { Order, Product, SupportQuery } from '@/lib/types';
import { ORDER_STEPS, formatDate, formatDateTime, formatINR, statusColor } from '@/lib/format';

function AccountInner() {
  const router = useRouter();
  const sp = useSearchParams();
  const { user, authLoading, logout, refreshUser, toast } = useApp();

  const [tab, setTab] = useState<'orders' | 'wishlist' | 'support' | 'profile'>(
    (sp.get('tab') as 'orders' | 'wishlist' | 'support' | 'profile') || 'orders'
  );
  const [orders, setOrders] = useState<Order[]>([]);
  const [wishlist, setWishlist] = useState<Product[]>([]);
  const [queries, setQueries] = useState<SupportQuery[]>([]);
  const [profile, setProfile] = useState({
    name: '',
    phone: '',
    address_line1: '',
    city: '',
    state: '',
    pincode: '',
  });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!authLoading && !user) {
      router.replace('/login?next=/account');
    }
  }, [authLoading, user, router]);

  useEffect(() => {
    if (!user) return;
    setProfile({
      name: user.name || '',
      phone: user.phone || '',
      address_line1: user.address_line1 || '',
      city: user.city || '',
      state: user.state || '',
      pincode: user.pincode || '',
    });

    Promise.all([
      fetch('/api/orders').then((r) => r.json()),
      fetch('/api/wishlist').then((r) => r.json()),
      fetch('/api/support').then((r) => r.json()),
    ]).then(([oData, wData, sData]) => {
      setOrders(oData.orders || []);
      setWishlist(wData.items || []);
      setQueries(sData.queries || []);
    });
  }, [user]);

  const saveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch('/api/auth/me', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(profile),
      });
      if (!res.ok) {
        toast('Failed to save profile', 'error');
        return;
      }
      await refreshUser();
      toast('Profile updated!', 'success');
    } finally {
      setSaving(false);
    }
  };

  if (authLoading || !user) {
    return <div className="min-h-screen pt-36 text-center text-[var(--fg-muted)]">Loading account...</div>;
  }

  return (
    <div className="min-h-screen pt-20 md:pt-28 pb-16 px-4 md:px-10 w-full mx-auto">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-8 border-b border-[var(--border)] mb-10">
        <div>
          <p className="text-[11px] font-mono uppercase tracking-[0.26em] text-[#E11D24] mb-2">
            Customer Portal
          </p>
          <h1 className="font-display font-extrabold uppercase metallic-text text-[clamp(2.8rem,5vw,4.5rem)] leading-[0.9]">
            Welcome, {user.name.split(' ')[0] || 'Rider'}
          </h1>
          <p className="text-sm text-[var(--fg-muted)] mt-2 font-mono">{user.email}</p>
        </div>

        <div className="flex flex-wrap gap-3">
          {user.role === 'ADMIN' && (
            <Link
              href="/admin"
              className="px-5 py-2.5 rounded-full bg-[#E11D24] text-white text-xs font-semibold inline-flex items-center gap-2"
            >
              <LayoutDashboard className="w-4 h-4" />
              Open CMS Console
            </Link>
          )}
          <button
            onClick={async () => {
              await logout();
              router.push('/');
            }}
            className="px-5 py-2.5 rounded-full border border-[var(--border)] text-xs font-semibold hover:border-red-500 hover:text-red-400 transition inline-flex items-center gap-2"
          >
            <LogOut className="w-4 h-4" />
            Sign Out
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2 mb-8">
        {[
          { key: 'orders', label: `Orders & Tracking (${orders.length})`, icon: Package },
          { key: 'wishlist', label: `Wishlist (${wishlist.length})`, icon: Heart },
          { key: 'support', label: `Support Tickets (${queries.length})`, icon: MessageSquare },
          { key: 'profile', label: 'Profile & Address', icon: UserIcon },
        ].map((t) => {
          const Icon = t.icon;
          return (
            <button
              key={t.key}
              onClick={() => setTab(t.key as typeof tab)}
              className={`px-5 py-2.5 rounded-full text-xs font-semibold border transition inline-flex items-center gap-2 ${
                tab === t.key
                  ? 'bg-[var(--fg)] text-[var(--bg)] border-transparent'
                  : 'border-[var(--border)] text-[var(--fg-muted)] hover:text-[var(--fg)]'
              }`}
            >
              <Icon className="w-4 h-4" />
              {t.label}
            </button>
          );
        })}
      </div>

      {/* Orders & Tracking */}
      {tab === 'orders' && (
        <div className="space-y-6">
          {orders.length === 0 ? (
            <div className="glass-panel rounded-3xl p-14 text-center space-y-4">
              <Package className="w-10 h-10 text-[var(--fg-muted)] mx-auto" />
              <h2 className="font-display text-3xl uppercase font-bold">No Orders Yet</h2>
              <p className="text-sm text-[var(--fg-muted)]">Explore our 493-part EV catalogue to place your first order.</p>
              <Link href="/products" className="inline-block px-7 py-3 rounded-full bg-[#E11D24] text-white text-sm font-semibold">
                Shop Parts
              </Link>
            </div>
          ) : (
            orders.map((order) => {
              const currentIdx = ORDER_STEPS.findIndex((s) => s.key === order.status);
              return (
                <div key={order.id} className="glass-panel rounded-3xl p-5 md:p-5 md:p-7 space-y-5">
                  <div className="flex flex-wrap items-start justify-between gap-4 pb-5 border-b border-[var(--border)]">
                    <div>
                      <div className="font-mono text-xs text-[var(--fg-muted)]">Order #{order.order_number} · {formatDateTime(order.created_at)}</div>
                      <div className="font-display text-3xl font-extrabold tabular-nums mt-1">{formatINR(order.total_amount)}</div>
                      {order.coupon_code && (
                        <div className="text-[11px] text-emerald-400 mt-0.5">
                          Coupon {order.coupon_code} saved {formatINR(order.discount_amount)}
                        </div>
                      )}
                    </div>
                    <div className="flex flex-col items-end gap-2">
                      <span className={`px-3.5 py-1 rounded-full text-xs font-semibold border ${statusColor(order.status)}`}>
                        {order.status.replace(/_/g, ' ')}
                      </span>
                      {order.tracking_number && (
                        <span className="text-xs font-mono text-[var(--fg-muted)] inline-flex items-center gap-1.5">
                          <Truck className="w-3.5 h-3.5 text-[#E11D24]" />
                          {order.courier_name}: {order.tracking_number}
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Delivery Stepper */}
                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-2.5">
                    {ORDER_STEPS.map((step, i) => {
                      const done = currentIdx >= i && order.status !== 'CANCELLED';
                      return (
                        <div
                          key={step.key}
                          className={`p-2.5 rounded-xl border text-center ${
                            done ? 'border-emerald-500/40 bg-emerald-500/10' : 'border-[var(--border)] opacity-45'
                          }`}
                        >
                          <CheckCircle2 className={`w-4 h-4 mx-auto mb-1 ${done ? 'text-emerald-400' : 'text-[var(--fg-muted)]'}`} />
                          <div className="text-[10px] font-semibold leading-tight">{step.label}</div>
                        </div>
                      );
                    })}
                  </div>

                  {/* Items */}
                  {order.items && (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      {order.items.map((it) => (
                        <div key={it.id} className="flex items-center gap-3 p-3 rounded-2xl bg-[var(--surface-tint)] border border-[var(--border)]">
                          <img src={it.image_url} alt={it.product_name} className="w-12 h-12 rounded-xl bg-[#f7f8fa] object-contain p-1" />
                          <div className="flex-1 min-w-0">
                            <div className="text-sm font-semibold truncate">{it.product_name}</div>
                            <div className="text-[11px] font-mono text-[var(--fg-muted)]">{it.sku} × {it.quantity}</div>
                          </div>
                          <div className="text-sm font-semibold tabular-nums">{formatINR(it.line_total)}</div>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Latest Delivery Updates */}
                  {order.history && order.history.length > 0 && (
                    <div className="pt-3 border-t border-[var(--border)] text-xs text-[var(--fg-muted)] space-y-1.5">
                      <div className="font-mono uppercase tracking-wider text-[10px]">Delivery Timeline</div>
                      {order.history.slice(-3).reverse().map((h) => (
                        <div key={h.id} className="flex justify-between gap-3">
                          <span>
                            <strong className="text-[var(--fg)]">{h.status.replace(/_/g, ' ')}:</strong> {h.note}
                          </span>
                          <span className="font-mono shrink-0">{formatDate(h.created_at)}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>
      )}

      {/* Wishlist */}
      {tab === 'wishlist' && (
        wishlist.length === 0 ? (
          <div className="glass-panel rounded-3xl p-14 text-center space-y-4">
            <Heart className="w-10 h-10 text-[var(--fg-muted)] mx-auto" />
            <h2 className="font-display text-3xl uppercase font-bold">Your Wishlist is Empty</h2>
            <p className="text-sm text-[var(--fg-muted)]">Tap the heart icon on any part to bookmark it for quick reordering.</p>
            <Link href="/products" className="inline-block px-7 py-3 rounded-full bg-[#E11D24] text-white text-sm font-semibold">
              Explore Catalogue
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5">
            {wishlist.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        )
      )}

      {/* Support */}
      {tab === 'support' && (
        <div className="space-y-4">
          <div className="flex justify-end">
            <Link href="/contact" className="px-5 py-2.5 rounded-full bg-[#E11D24] text-white text-xs font-semibold">
              + New Support Query
            </Link>
          </div>
          {queries.length === 0 ? (
            <div className="glass-panel rounded-3xl p-12 text-center text-sm text-[var(--fg-muted)]">
              No support inquiries yet.
            </div>
          ) : (
            queries.map((q) => (
              <div key={q.id} className="glass-panel rounded-3xl p-6 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <span className="font-mono text-xs text-[var(--fg-muted)]">{q.ticket_number}</span>
                    <h3 className="font-display text-2xl uppercase font-bold">{q.subject}</h3>
                  </div>
                  <span className={`px-3 py-1 rounded-full text-xs font-semibold border ${statusColor(q.status)}`}>
                    {q.status.replace(/_/g, ' ')}
                  </span>
                </div>
                <p className="text-sm text-[var(--fg-muted)]">{q.message}</p>
                {q.admin_reply && (
                  <div className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 text-sm">
                    <div className="text-[10px] font-mono uppercase tracking-widest text-emerald-400 mb-1">
                      RS Moto Support Reply
                    </div>
                    {q.admin_reply}
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      )}

      {/* Profile */}
      {tab === 'profile' && (
        <form onSubmit={saveProfile} className="max-w-2xl glass-panel rounded-[2rem] p-8 space-y-5">
          <h2 className="font-display text-2xl uppercase font-bold">Account Profile</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="rs-label">Full Name</label>
              <input className="rs-input" value={profile.name} onChange={(e) => setProfile({ ...profile, name: e.target.value })} />
            </div>
            <div>
              <label className="rs-label">Phone Number</label>
              <input className="rs-input" value={profile.phone} onChange={(e) => setProfile({ ...profile, phone: e.target.value })} />
            </div>
          </div>
          <div>
            <label className="rs-label">Default Shipping Address</label>
            <input className="rs-input" value={profile.address_line1} onChange={(e) => setProfile({ ...profile, address_line1: e.target.value })} />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="rs-label">City</label>
              <input className="rs-input" value={profile.city} onChange={(e) => setProfile({ ...profile, city: e.target.value })} />
            </div>
            <div>
              <label className="rs-label">State</label>
              <input className="rs-input" value={profile.state} onChange={(e) => setProfile({ ...profile, state: e.target.value })} />
            </div>
            <div>
              <label className="rs-label">Pincode</label>
              <input className="rs-input" value={profile.pincode} onChange={(e) => setProfile({ ...profile, pincode: e.target.value })} />
            </div>
          </div>
          <button
            type="submit"
            disabled={saving}
            className="px-8 py-3.5 rounded-full bg-[#E11D24] text-white text-sm font-semibold hover:bg-[#b9141a] transition"
          >
            {saving ? 'Saving...' : 'Save Changes'}
          </button>
        </form>
      )}
    </div>
  );
}

export default function AccountPage() {
  return (
    <Suspense fallback={<div className="pt-36 text-center">Loading account...</div>}>
      <AccountInner />
    </Suspense>
  );
}
