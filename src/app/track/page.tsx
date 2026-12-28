'use client';

import React, { useState } from 'react';
import { Search, Truck, PackageCheck, CheckCircle2, MapPin, Calendar } from 'lucide-react';
import type { Order } from '@/lib/types';
import { ORDER_STEPS, formatDate, formatDateTime, formatINR, statusColor } from '@/lib/format';
import { useApp } from '@/components/AppProvider';

export default function TrackOrderPage() {
  const { toast } = useApp();
  const [orderNumber, setOrderNumber] = useState('');
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [order, setOrder] = useState<Order | null>(null);

  const handleTrack = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const sp = new URLSearchParams({ orderNumber: orderNumber.trim(), email: email.trim() });
      const res = await fetch(`/api/orders/track?${sp.toString()}`);
      const data = await res.json();
      if (!res.ok) {
        setOrder(null);
        toast(data.error || 'Order not found', 'error');
        return;
      }
      setOrder(data.order);
    } finally {
      setLoading(false);
    }
  };

  const currentIdx = order
    ? ORDER_STEPS.findIndex((s) => s.key === order.status)
    : -1;

  return (
    <div className="min-h-screen pt-20 md:pt-28 pb-16 px-4 md:px-10 max-w-5xl mx-auto">
      <div className="text-center max-w-2xl mx-auto mb-12">
        <p className="text-[11px] font-mono uppercase tracking-[0.26em] text-[#E11D24] mb-2">
          Live Delivery Status
        </p>
        <h1 className="font-display font-extrabold uppercase metallic-text text-[clamp(3rem,6vw,5rem)] leading-[0.9]">
          Track Your Order
        </h1>
        <p className="text-sm text-[var(--fg-muted)] mt-4">
          Enter your order number (e.g. <span className="font-mono text-[var(--fg)]">RSM-2026-1001</span>) and email (<span className="font-mono text-[var(--fg)]">rider@rsmoto.in</span>) to inspect real-time dispatch milestones.
        </p>
      </div>

      <form onSubmit={handleTrack} className="glass-panel rounded-3xl p-5 md:p-7 grid grid-cols-1 md:grid-cols-12 gap-4 mb-10">
        <div className="md:col-span-5">
          <label className="rs-label">Order Number</label>
          <input
            required
            className="rs-input font-mono uppercase"
            value={orderNumber}
            onChange={(e) => setOrderNumber(e.target.value)}
            placeholder="RSM-2026-1001"
          />
        </div>
        <div className="md:col-span-5">
          <label className="rs-label">Order Email</label>
          <input
            required
            type="email"
            className="rs-input"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="rider@rsmoto.in"
          />
        </div>
        <div className="md:col-span-2 flex items-end">
          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 rounded-xl bg-[#E11D24] text-white text-sm font-semibold hover:bg-[#b9141a] transition inline-flex items-center justify-center gap-2"
          >
            <Search className="w-4 h-4" />
            {loading ? '...' : 'Track'}
          </button>
        </div>
      </form>

      {order && (
        <div className="glass-panel rounded-3xl p-5 md:p-8 space-y-8">
          <div className="flex flex-wrap items-start justify-between gap-4 pb-6 border-b border-[var(--border)]">
            <div>
              <span className="text-[11px] font-mono uppercase tracking-widest text-[var(--fg-muted)]">Order Reference</span>
              <h2 className="font-display text-4xl font-extrabold">{order.order_number}</h2>
              <p className="text-xs text-[var(--fg-muted)] mt-1">Placed on {formatDateTime(order.created_at)}</p>
            </div>
            <span className={`px-4 py-1.5 rounded-full text-xs font-semibold border ${statusColor(order.status)}`}>
              {order.status.replace(/_/g, ' ')}
            </span>
          </div>

          {/* Courier & ETA Meta */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="p-4 rounded-2xl bg-[var(--surface-tint)] border border-[var(--border)] flex items-center gap-3">
              <Truck className="w-5 h-5 text-[#E11D24]" />
              <div>
                <div className="text-[10px] font-mono uppercase text-[var(--fg-muted)]">Courier</div>
                <div className="text-sm font-semibold">{order.courier_name || 'Pending Assignment'}</div>
              </div>
            </div>
            <div className="p-4 rounded-2xl bg-[var(--surface-tint)] border border-[var(--border)] flex items-center gap-3">
              <PackageCheck className="w-5 h-5 text-[#E11D24]" />
              <div>
                <div className="text-[10px] font-mono uppercase text-[var(--fg-muted)]">AWB / Tracking ID</div>
                <div className="text-sm font-mono font-semibold">{order.tracking_number || 'Awaiting Dispatch'}</div>
              </div>
            </div>
            <div className="p-4 rounded-2xl bg-[var(--surface-tint)] border border-[var(--border)] flex items-center gap-3">
              <Calendar className="w-5 h-5 text-[#E11D24]" />
              <div>
                <div className="text-[10px] font-mono uppercase text-[var(--fg-muted)]">Est. Delivery</div>
                <div className="text-sm font-semibold">{formatDate(order.estimated_delivery)}</div>
              </div>
            </div>
          </div>

          {/* 6-Stage Progress Stepper */}
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-3 pt-2">
            {ORDER_STEPS.map((step, i) => {
              const done = currentIdx >= i && order.status !== 'CANCELLED';
              return (
                <div
                  key={step.key}
                  className={`p-3 rounded-2xl border text-center transition ${
                    done
                      ? 'border-emerald-500/40 bg-emerald-500/10'
                      : 'border-[var(--border)] opacity-50'
                  }`}
                >
                  <CheckCircle2 className={`w-5 h-5 mx-auto mb-2 ${done ? 'text-emerald-400' : 'text-[var(--fg-muted)]'}`} />
                  <div className="text-[11px] font-semibold leading-tight">{step.label}</div>
                </div>
              );
            })}
          </div>

          {/* Timeline Activity Log */}
          {order.history && order.history.length > 0 && (
            <div className="pt-4 border-t border-[var(--border)] space-y-4">
              <h3 className="font-display text-xl uppercase font-bold">Delivery Log</h3>
              <div className="space-y-3">
                {order.history.map((h) => (
                  <div key={h.id} className="flex items-start gap-4 text-sm">
                    <span className="w-2.5 h-2.5 rounded-full bg-[#E11D24] mt-1.5 shrink-0" />
                    <div className="flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-semibold">{h.status.replace(/_/g, ' ')}</span>
                        {h.location && (
                          <span className="text-xs text-[var(--fg-muted)] inline-flex items-center gap-1">
                            <MapPin className="w-3 h-3" /> {h.location}
                          </span>
                        )}
                      </div>
                      <p className="text-[var(--fg-muted)] text-xs mt-0.5">{h.note}</p>
                    </div>
                    <span className="text-[11px] font-mono text-[var(--fg-muted)] shrink-0">
                      {formatDateTime(h.created_at)}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Items */}
          {order.items && order.items.length > 0 && (
            <div className="pt-4 border-t border-[var(--border)] space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="font-display text-xl uppercase font-bold">Items Ordered</h3>
                <span className="font-display text-2xl font-bold">{formatINR(order.total_amount)}</span>
              </div>
              {order.items.map((it) => (
                <div key={it.id} className="flex items-center gap-4 text-sm p-3 rounded-2xl bg-[var(--surface-tint)] border border-[var(--border)]">
                  <img src={it.image_url} alt={it.product_name} className="w-12 h-12 rounded-xl bg-[#f7f8fa] object-contain p-1" />
                  <div className="flex-1 min-w-0">
                    <div className="font-medium truncate">{it.product_name}</div>
                    <div className="text-xs text-[var(--fg-muted)] font-mono">{it.sku} · Qty {it.quantity}</div>
                  </div>
                  <div className="font-semibold tabular-nums">{formatINR(it.line_total)}</div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
