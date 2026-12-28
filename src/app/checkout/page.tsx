'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Tag, CheckCircle2, ShieldCheck, ArrowRight, ShoppingBag } from 'lucide-react';
import { useApp } from '@/components/AppProvider';
import { formatINR } from '@/lib/format';

export default function CheckoutPage() {
  const router = useRouter();
  const { user, cart, cartSubtotal, clearCart, toast } = useApp();

  const [shipping, setShipping] = useState({
    name: '',
    phone: '',
    email: '',
    address: '',
    city: '',
    state: '',
    pincode: '',
  });
  const [paymentMethod, setPaymentMethod] = useState<'COD' | 'UPI / Online' | 'Bank Transfer'>('COD');
  const [notes, setNotes] = useState('');
  const [couponInput, setCouponInput] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState<{ code: string; discount_amount: number; description: string } | null>(null);
  const [validatingCoupon, setValidatingCoupon] = useState(false);
  const [placing, setPlacing] = useState(false);
  const [placedOrder, setPlacedOrder] = useState<{ order_number: string; total_amount: number } | null>(null);

  useEffect(() => {
    if (user) {
      setShipping((prev) => ({
        name: prev.name || user.name || '',
        phone: prev.phone || user.phone || '',
        email: prev.email || user.email || '',
        address: prev.address || user.address_line1 || '',
        city: prev.city || user.city || '',
        state: prev.state || user.state || '',
        pincode: prev.pincode || user.pincode || '',
      }));
    }
  }, [user]);

  const applyCoupon = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!couponInput.trim()) return;
    setValidatingCoupon(true);
    try {
      const res = await fetch('/api/coupons/validate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code: couponInput.trim(), subtotal: cartSubtotal }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast(data.error || 'Invalid coupon', 'error');
        setAppliedCoupon(null);
        return;
      }
      setAppliedCoupon(data.coupon);
      toast(`Coupon ${data.coupon.code} applied! Saved ${formatINR(data.coupon.discount_amount)}`, 'success');
    } finally {
      setValidatingCoupon(false);
    }
  };

  const shippingFee = cartSubtotal >= 2500 ? 0 : cart.length ? 120 : 0;
  const discount = appliedCoupon ? appliedCoupon.discount_amount : 0;
  const grandTotal = Math.max(0, cartSubtotal - discount + shippingFee);

  const placeOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      toast('Please sign in with Email OTP first', 'info');
      router.push('/login?next=/checkout');
      return;
    }
    setPlacing(true);
    try {
      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          items: cart.map((i) => ({ productId: i.productId, quantity: i.quantity })),
          couponCode: appliedCoupon?.code || null,
          paymentMethod,
          shipping,
          notes,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast(data.error || 'Failed to place order', 'error');
        return;
      }
      clearCart();
      setPlacedOrder(data.order);
      toast(`Order ${data.order.order_number} confirmed!`, 'success');
    } finally {
      setPlacing(false);
    }
  };

  if (placedOrder) {
    return (
      <div className="min-h-screen pt-32 pb-20 px-5 flex items-center justify-center">
        <div className="max-w-lg w-full glass-panel rounded-[2.5rem] p-10 text-center space-y-5">
          <CheckCircle2 className="w-16 h-16 text-emerald-400 mx-auto" />
          <h1 className="font-display text-5xl uppercase font-extrabold">Order Confirmed</h1>
          <p className="text-sm text-[var(--fg-muted)]">
            Thank you for ordering with RS MOTO LLP. Your dispatch tracking starts immediately.
          </p>
          <div className="p-5 rounded-2xl bg-[var(--surface-tint)] border border-[var(--border)] space-y-1">
            <div className="text-[11px] font-mono uppercase tracking-widest text-[var(--fg-muted)]">Order Number</div>
            <div className="font-mono text-2xl font-bold text-[#E11D24]">{placedOrder.order_number}</div>
            <div className="text-sm font-semibold pt-1">Total: {formatINR(placedOrder.total_amount)}</div>
          </div>
          <div className="flex flex-wrap justify-center gap-3 pt-3">
            <Link
              href="/account"
              className="px-7 py-3.5 rounded-full bg-[#E11D24] text-white text-sm font-semibold hover:bg-[#b9141a] transition"
            >
              Track In My Account
            </Link>
            <Link
              href="/products"
              className="px-7 py-3.5 rounded-full border border-[var(--border)] text-sm font-semibold"
            >
              Continue Shopping
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (cart.length === 0) {
    return (
      <div className="min-h-screen pt-36 pb-20 px-5 flex flex-col items-center text-center">
        <ShoppingBag className="w-12 h-12 text-[var(--fg-muted)] mb-4" />
        <h1 className="font-display text-4xl uppercase font-extrabold mb-3">Your Cart is Empty</h1>
        <p className="text-sm text-[var(--fg-muted)] mb-6">Add EV spare parts before checking out.</p>
        <Link href="/products" className="px-7 py-3.5 rounded-full bg-[var(--fg)] text-[var(--bg)] text-sm font-semibold">
          Browse Catalogue
        </Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen pt-20 md:pt-28 pb-16 px-4 md:px-10 w-full mx-auto">
      <div className="mb-10">
        <p className="text-[11px] font-mono uppercase tracking-[0.26em] text-[#E11D24] mb-2">Secure Checkout</p>
        <h1 className="font-display font-extrabold uppercase metallic-text text-[clamp(2.8rem,5vw,4.5rem)] leading-[0.9]">
          Complete Order
        </h1>
      </div>

      {!user && (
        <div className="mb-8 p-5 rounded-3xl border border-[#E11D24]/40 bg-[#E11D24]/10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3 text-sm">
            <ShieldCheck className="w-5 h-5 text-[#E11D24] shrink-0" />
            <span>Sign in with Email OTP so your order links to your Order History &amp; Live Tracking.</span>
          </div>
          <Link
            href="/login?next=/checkout"
            className="px-6 py-2.5 rounded-full bg-[#E11D24] text-white text-xs font-semibold shrink-0 text-center"
          >
            Login With OTP
          </Link>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
        <form onSubmit={placeOrder} className="lg:col-span-7 glass-panel rounded-[2rem] p-5 md:p-7 space-y-5">
          <h2 className="font-display text-2xl uppercase font-bold">Shipping Details</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="rs-label">Full Name *</label>
              <input required className="rs-input" value={shipping.name} onChange={(e) => setShipping({ ...shipping, name: e.target.value })} />
            </div>
            <div>
              <label className="rs-label">Phone Number *</label>
              <input required className="rs-input" value={shipping.phone} onChange={(e) => setShipping({ ...shipping, phone: e.target.value })} />
            </div>
          </div>
          <div>
            <label className="rs-label">Email Address *</label>
            <input required type="email" className="rs-input" value={shipping.email} onChange={(e) => setShipping({ ...shipping, email: e.target.value })} />
          </div>
          <div>
            <label className="rs-label">Street Address / Workshop Name *</label>
            <textarea required rows={2} className="rs-input resize-none" value={shipping.address} onChange={(e) => setShipping({ ...shipping, address: e.target.value })} />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="rs-label">City *</label>
              <input required className="rs-input" value={shipping.city} onChange={(e) => setShipping({ ...shipping, city: e.target.value })} />
            </div>
            <div>
              <label className="rs-label">State *</label>
              <input required className="rs-input" value={shipping.state} onChange={(e) => setShipping({ ...shipping, state: e.target.value })} />
            </div>
            <div>
              <label className="rs-label">Pincode *</label>
              <input required className="rs-input" value={shipping.pincode} onChange={(e) => setShipping({ ...shipping, pincode: e.target.value })} />
            </div>
          </div>

          <div className="pt-4 border-t border-[var(--border)] space-y-3">
            <h3 className="font-display text-xl uppercase font-bold">Payment Method</h3>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {(['COD', 'UPI / Online', 'Bank Transfer'] as const).map((pm) => (
                <button
                  key={pm}
                  type="button"
                  onClick={() => setPaymentMethod(pm)}
                  className={`p-3.5 rounded-2xl border text-xs font-semibold transition ${
                    paymentMethod === pm
                      ? 'border-[#E11D24] bg-[#E11D24]/15 text-[var(--fg)]'
                      : 'border-[var(--border)] text-[var(--fg-muted)]'
                  }`}
                >
                  {pm === 'COD' ? 'Cash on Delivery' : pm}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="rs-label">Delivery Notes (Optional)</label>
            <input className="rs-input" value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Gate number, preferred timing, GST note..." />
          </div>

          <button
            type="submit"
            disabled={placing}
            className="w-full py-4 rounded-full bg-[#E11D24] text-white text-sm font-semibold hover:bg-[#b9141a] transition inline-flex items-center justify-center gap-2 disabled:opacity-50"
          >
            {placing ? 'Placing Order...' : `Place Order · ${formatINR(grandTotal)}`}
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>

        {/* Summary */}
        <div className="lg:col-span-5 glass-panel rounded-[2rem] p-5 md:p-7 space-y-5">
          <h2 className="font-display text-2xl uppercase font-bold">Order Summary</h2>
          <div className="space-y-3 max-h-72 overflow-y-auto pr-1">
            {cart.map((item) => (
              <div key={item.productId} className="flex items-center gap-3 text-sm">
                <div className="w-12 h-12 rounded-xl bg-[#f7f8fa] dark:bg-[#141418] overflow-hidden shrink-0 border border-white/10">
                  <img src={item.image_url} alt={item.name} className="w-full h-full object-contain p-1" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="font-medium truncate">{item.name}</div>
                  <div className="text-xs text-[var(--fg-muted)] font-mono">
                    {item.sku} · Qty {item.quantity}
                  </div>
                </div>
                <div className="font-semibold tabular-nums">{formatINR(item.price * item.quantity)}</div>
              </div>
            ))}
          </div>

          {/* Coupon Form */}
          <form onSubmit={applyCoupon} className="pt-4 border-t border-[var(--border)] space-y-2">
            <label className="rs-label flex items-center gap-1.5">
              <Tag className="w-3.5 h-3.5 text-[#E11D24]" />
              Apply Coupon Code
            </label>
            <div className="flex gap-2">
              <input
                value={couponInput}
                onChange={(e) => setCouponInput(e.target.value.toUpperCase())}
                placeholder="RSMOTO10"
                className="rs-input font-mono uppercase"
              />
              <button
                type="submit"
                disabled={validatingCoupon}
                className="px-5 rounded-xl bg-[var(--fg)] text-[var(--bg)] text-xs font-semibold shrink-0 hover:bg-[#E11D24] hover:text-white transition"
              >
                {validatingCoupon ? '...' : 'Apply'}
              </button>
            </div>
            {appliedCoupon && (
              <div className="text-xs text-emerald-400 flex items-center justify-between pt-1">
                <span>Applied: <strong>{appliedCoupon.code}</strong></span>
                <button type="button" onClick={() => setAppliedCoupon(null)} className="text-red-400 underline">
                  Remove
                </button>
              </div>
            )}
          </form>

          {/* Totals */}
          <div className="pt-4 border-t border-[var(--border)] space-y-2.5 text-sm">
            <div className="flex justify-between">
              <span className="text-[var(--fg-muted)]">Subtotal</span>
              <span className="tabular-nums">{formatINR(cartSubtotal)}</span>
            </div>
            {discount > 0 && (
              <div className="flex justify-between text-emerald-400">
                <span>Coupon Discount</span>
                <span className="tabular-nums">-{formatINR(discount)}</span>
              </div>
            )}
            <div className="flex justify-between">
              <span className="text-[var(--fg-muted)]">Shipping</span>
              <span className="tabular-nums">{shippingFee === 0 ? 'FREE' : formatINR(shippingFee)}</span>
            </div>
            <div className="flex justify-between pt-3 border-t border-[var(--border)] items-baseline">
              <span className="font-semibold">Total Payable</span>
              <span className="font-display text-3xl font-extrabold tabular-nums">{formatINR(grandTotal)}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
