'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { Truck, X, Search, MapPin } from 'lucide-react';
import type { Order } from '@/lib/types';
import { ORDER_STEPS, formatDate, formatDateTime, formatINR, statusColor } from '@/lib/format';
import { useApp } from '@/components/AppProvider';

const ALL_STATUSES = [
  'PENDING',
  'CONFIRMED',
  'PACKED',
  'SHIPPED',
  'OUT_FOR_DELIVERY',
  'DELIVERED',
  'CANCELLED',
];

export function AdminOrders() {
  const { toast } = useApp();
  const [orders, setOrders] = useState<Order[]>([]);
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [q, setQ] = useState('');
  const [loading, setLoading] = useState(false);

  const [selected, setSelected] = useState<Order | null>(null);
  const [updateForm, setUpdateForm] = useState({
    status: 'CONFIRMED',
    courier_name: '',
    tracking_number: '',
    estimated_delivery: '',
    location: '',
    note: '',
  });
  const [saving, setSaving] = useState(false);

  const load = useCallback(async (st = statusFilter, queryStr = q) => {
    setLoading(true);
    try {
      const sp = new URLSearchParams();
      if (st !== 'ALL') sp.set('status', st);
      if (queryStr.trim()) sp.set('q', queryStr.trim());
      const res = await fetch(`/api/admin/orders?${sp.toString()}`);
      const data = await res.json();
      if (res.ok) setOrders(data.orders || []);
    } finally {
      setLoading(false);
    }
  }, [statusFilter, q]);

  useEffect(() => {
    load('ALL', '');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const openOrder = (o: Order) => {
    setSelected(o);
    setUpdateForm({
      status: o.status,
      courier_name: o.courier_name || '',
      tracking_number: o.tracking_number || '',
      estimated_delivery: o.estimated_delivery ? String(o.estimated_delivery).slice(0, 10) : '',
      location: '',
      note: '',
    });
  };

  const submitUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selected) return;
    setSaving(true);
    try {
      const res = await fetch('/api/admin/orders', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: selected.id, ...updateForm }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast(data.error || 'Failed to update delivery status', 'error');
        return;
      }
      toast(`Order ${selected.order_number} updated to ${updateForm.status.replace(/_/g, ' ')}`, 'success');
      setSelected(null);
      load(statusFilter, q);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-display text-3xl uppercase font-extrabold">Orders &amp; Delivery Pipeline</h2>
        <p className="text-xs text-[var(--fg-muted)]">
          Manage fulfillment end-to-end: Order Placed → Confirmed → Packed → Shipped → Out for Delivery → Delivered.
        </p>
      </div>

      {/* Stage Filter Pills */}
      <div className="flex flex-wrap gap-2">
        {['ALL', ...ALL_STATUSES].map((st) => (
          <button
            key={st}
            onClick={() => {
              setStatusFilter(st);
              load(st, q);
            }}
            className={`px-3.5 py-1.5 rounded-full text-[11px] font-semibold border transition ${
              statusFilter === st
                ? 'bg-[#E11D24] border-[#E11D24] text-white'
                : 'border-[var(--border)] text-[var(--fg-muted)] hover:text-[var(--fg)]'
            }`}
          >
            {st.replace(/_/g, ' ')}
          </button>
        ))}
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          load(statusFilter, q);
        }}
        className="relative max-w-md"
      >
        <Search className="w-4 h-4 text-[var(--fg-muted)] absolute left-3.5 top-1/2 -translate-y-1/2" />
        <input
          className="rs-input pl-10 py-2.5 text-xs"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Search order #, customer, email, or AWB..."
        />
      </form>

      {/* Orders Table */}
      <div className="glass-panel rounded-3xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-[var(--border)] bg-[var(--surface-tint)] text-[10px] font-mono uppercase tracking-wider text-[var(--fg-muted)]">
              <tr>
                <th className="py-3.5 px-4">Order #</th>
                <th className="py-3.5 px-3">Customer</th>
                <th className="py-3.5 px-3">Items</th>
                <th className="py-3.5 px-3">Tracking</th>
                <th className="py-3.5 px-3 text-right">Total</th>
                <th className="py-3.5 px-3">Status</th>
                <th className="py-3.5 px-4 text-right">Manage</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border)]">
              {loading ? (
                <tr><td colSpan={7} className="py-12 text-center text-[var(--fg-muted)]">Loading orders...</td></tr>
              ) : orders.length === 0 ? (
                <tr><td colSpan={7} className="py-12 text-center text-[var(--fg-muted)]">No orders in this stage.</td></tr>
              ) : (
                orders.map((o) => (
                  <tr key={o.id} className="hover:bg-[var(--surface-tint)]">
                    <td className="py-3.5 px-4">
                      <div className="font-mono font-bold">{o.order_number}</div>
                      <div className="text-[10px] text-[var(--fg-muted)]">{formatDate(o.created_at)}</div>
                    </td>
                    <td className="py-3.5 px-3">
                      <div className="font-medium">{o.shipping_name}</div>
                      <div className="text-[10px] text-[var(--fg-muted)]">{o.shipping_city}, {o.shipping_state}</div>
                    </td>
                    <td className="py-3.5 px-3 text-[var(--fg-muted)]">
                      {o.items?.length || 0} line(s)
                    </td>
                    <td className="py-3.5 px-3 font-mono text-[11px]">
                      {o.tracking_number ? (
                        <div>
                          <div>{o.tracking_number}</div>
                          <div className="text-[10px] text-[var(--fg-muted)]">{o.courier_name}</div>
                        </div>
                      ) : (
                        <span className="text-[var(--fg-muted)]">—</span>
                      )}
                    </td>
                    <td className="py-3.5 px-3 text-right font-bold tabular-nums">{formatINR(o.total_amount)}</td>
                    <td className="py-3.5 px-3">
                      <span className={`px-2.5 py-1 rounded-full text-[10px] font-semibold border whitespace-nowrap ${statusColor(o.status)}`}>
                        {o.status.replace(/_/g, ' ')}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      <button
                        onClick={() => openOrder(o)}
                        className="px-3.5 py-1.5 rounded-full bg-[var(--surface-tint)] hover:bg-[#E11D24] hover:text-white text-xs font-semibold transition inline-flex items-center gap-1.5"
                      >
                        <Truck className="w-3.5 h-3.5" />
                        Update
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Delivery Update Modal */}
      {selected && (
        <div className="fixed inset-0 z-[100] bg-black/45 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-2xl max-h-[92vh] overflow-y-auto glass-panel rounded-3xl p-5 md:p-7 space-y-5 bg-[var(--bg)]">
            <div className="flex items-start justify-between gap-4">
              <div>
                <div className="font-mono text-xs text-[var(--fg-muted)]">Order Dispatch Manager</div>
                <h3 className="font-display text-3xl uppercase font-extrabold">{selected.order_number}</h3>
                <p className="text-xs text-[var(--fg-muted)]">
                  {selected.shipping_name} · {selected.shipping_phone} · {selected.shipping_address}, {selected.shipping_city} - {selected.shipping_pincode}
                </p>
              </div>
              <button onClick={() => setSelected(null)} className="p-2 rounded-full hover:bg-black/5 dark:hover:bg-white/10">
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Quick Stage Buttons */}
            <div className="grid grid-cols-3 sm:grid-cols-6 gap-1.5">
              {ORDER_STEPS.map((st) => (
                <button
                  key={st.key}
                  type="button"
                  onClick={() => setUpdateForm({ ...updateForm, status: st.key })}
                  className={`p-2 rounded-xl border text-[10px] font-semibold transition ${
                    updateForm.status === st.key
                      ? 'border-[#E11D24] bg-[#E11D24] text-white'
                      : 'border-[var(--border)] text-[var(--fg-muted)] hover:border-white/30'
                  }`}
                >
                  {st.label}
                </button>
              ))}
            </div>

            <form onSubmit={submitUpdate} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="rs-label">Status</label>
                  <select
                    className="rs-input bg-[var(--bg)]"
                    value={updateForm.status}
                    onChange={(e) => setUpdateForm({ ...updateForm, status: e.target.value })}
                  >
                    {ALL_STATUSES.map((s) => (
                      <option key={s} value={s}>{s.replace(/_/g, ' ')}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="rs-label">Estimated Delivery Date</label>
                  <input
                    type="date"
                    className="rs-input"
                    value={updateForm.estimated_delivery}
                    onChange={(e) => setUpdateForm({ ...updateForm, estimated_delivery: e.target.value })}
                  />
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="rs-label">Courier Partner</label>
                  <input
                    className="rs-input"
                    value={updateForm.courier_name}
                    onChange={(e) => setUpdateForm({ ...updateForm, courier_name: e.target.value })}
                    placeholder="Delhivery, BlueDart, VRL..."
                  />
                </div>
                <div>
                  <label className="rs-label">AWB / Tracking Number</label>
                  <input
                    className="rs-input font-mono"
                    value={updateForm.tracking_number}
                    onChange={(e) => setUpdateForm({ ...updateForm, tracking_number: e.target.value })}
                    placeholder="DEL-RSM-884210"
                  />
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="rs-label">Checkpoint Location</label>
                  <input
                    className="rs-input"
                    value={updateForm.location}
                    onChange={(e) => setUpdateForm({ ...updateForm, location: e.target.value })}
                    placeholder="Delhi Hub / Pune Sort Center"
                  />
                </div>
                <div>
                  <label className="rs-label">Update Note (shown to customer)</label>
                  <input
                    className="rs-input"
                    value={updateForm.note}
                    onChange={(e) => setUpdateForm({ ...updateForm, note: e.target.value })}
                    placeholder="Dispatched via express surface..."
                  />
                </div>
              </div>
              <div className="flex justify-end gap-3 pt-2">
                <button type="button" onClick={() => setSelected(null)} className="px-5 py-2.5 rounded-full border border-[var(--border)] text-xs font-semibold">
                  Close
                </button>
                <button type="submit" disabled={saving} className="px-6 py-2.5 rounded-full bg-[#E11D24] text-white text-xs font-semibold">
                  {saving ? 'Updating...' : 'Save Delivery Update'}
                </button>
              </div>
            </form>

            {/* History Log */}
            {selected.history && selected.history.length > 0 && (
              <div className="pt-4 border-t border-[var(--border)] space-y-2.5">
                <div className="text-[10px] font-mono uppercase tracking-wider text-[var(--fg-muted)]">Delivery History</div>
                {selected.history.map((h) => (
                  <div key={h.id} className="text-xs flex justify-between gap-4">
                    <div>
                      <strong className="text-[var(--fg)]">{h.status.replace(/_/g, ' ')}</strong>
                      {h.location && (
                        <span className="text-[var(--fg-muted)] ml-1.5 inline-flex items-center gap-0.5">
                          <MapPin className="w-3 h-3" /> {h.location}
                        </span>
                      )}
                      <div className="text-[var(--fg-muted)]">{h.note}</div>
                    </div>
                    <span className="font-mono text-[10px] text-[var(--fg-muted)] shrink-0">{formatDateTime(h.created_at)}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
