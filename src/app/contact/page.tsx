'use client';

import React, { useState } from 'react';
import { Phone, Mail, MapPin, Clock, Send, CheckCircle2 } from 'lucide-react';
import { useApp } from '@/components/AppProvider';

export default function ContactPage() {
  const { user, toast } = useApp();
  const [form, setForm] = useState({
    name: user?.name || '',
    email: user?.email || '',
    phone: user?.phone || '',
    subject: '',
    message: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [ticket, setTicket] = useState<string | null>(null);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await fetch('/api/support', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) {
        toast(data.error || 'Could not submit inquiry', 'error');
        return;
      }
      setTicket(data.ticket_number);
      setForm({ name: user?.name || '', email: user?.email || '', phone: user?.phone || '', subject: '', message: '' });
      toast('Support inquiry received!', 'success');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen pt-20 md:pt-28 pb-16 px-4 md:px-10 w-full mx-auto">
      <div className="max-w-2xl mb-14">
        <p className="text-[11px] font-mono uppercase tracking-[0.26em] text-[#E11D24] mb-2">
          Contact &amp; Support
        </p>
        <h1 className="font-display font-extrabold uppercase metallic-text text-[clamp(3rem,6vw,5rem)] leading-[0.9]">
          Get In Touch
        </h1>
        <p className="text-[var(--fg-muted)] text-base mt-4 leading-relaxed">
          Have a fitment question, bulk dealer inquiry, or delivery update request? Send us a message and track your support ticket directly.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        {/* Direct Channels */}
        <div className="lg:col-span-5 space-y-4">
          {[
            { icon: Phone, label: 'Phone / WhatsApp', value: '+91 9582618173', href: 'tel:+919582618173' },
            { icon: Mail, label: 'Email Desk', value: 'support@rsmoto.in', href: 'mailto:support@rsmoto.in' },
            { icon: MapPin, label: 'Dispatch Hub', value: 'New Delhi, India · Pan-India Shipping', href: undefined },
            { icon: Clock, label: 'Working Hours', value: 'Mon – Sat · 9:30 AM to 7:00 PM IST', href: undefined },
          ].map((c) => {
            const Icon = c.icon;
            return (
              <div key={c.label} className="glass-panel rounded-3xl p-6 flex items-center gap-4">
                <div className="w-12 h-12 rounded-2xl bg-[#E11D24]/15 border border-[#E11D24]/30 flex items-center justify-center text-[#E11D24] shrink-0">
                  <Icon className="w-5 h-5" />
                </div>
                <div>
                  <div className="text-[11px] font-mono uppercase tracking-widest text-[var(--fg-muted)]">{c.label}</div>
                  {c.href ? (
                    <a href={c.href} className="text-base font-semibold hover:text-[#E11D24] transition">
                      {c.value}
                    </a>
                  ) : (
                    <div className="text-base font-semibold">{c.value}</div>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {/* Form */}
        <div className="lg:col-span-7">
          {ticket ? (
            <div className="glass-panel rounded-[2rem] p-10 text-center space-y-4">
              <CheckCircle2 className="w-14 h-14 text-emerald-400 mx-auto" />
              <h2 className="font-display text-4xl uppercase font-extrabold">Query Submitted</h2>
              <p className="text-[var(--fg-muted)] text-sm">
                Our support desk has logged your inquiry in the CMS. Reference Ticket:
              </p>
              <div className="inline-block px-5 py-2.5 rounded-full bg-[#E11D24]/15 border border-[#E11D24]/40 font-mono text-lg font-bold text-[#E11D24]">
                {ticket}
              </div>
              <div className="pt-4">
                <button
                  onClick={() => setTicket(null)}
                  className="px-6 py-3 rounded-full bg-[var(--fg)] text-[var(--bg)] text-sm font-semibold"
                >
                  Send Another Inquiry
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={submit} className="glass-panel rounded-3xl p-5 md:p-8 space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div>
                  <label className="rs-label">Full Name *</label>
                  <input
                    required
                    className="rs-input"
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    placeholder="Your name"
                  />
                </div>
                <div>
                  <label className="rs-label">Email Address *</label>
                  <input
                    required
                    type="email"
                    className="rs-input"
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    placeholder="you@workshop.in"
                  />
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div>
                  <label className="rs-label">Phone Number</label>
                  <input
                    className="rs-input"
                    value={form.phone}
                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                    placeholder="+91 98xxxxxxxx"
                  />
                </div>
                <div>
                  <label className="rs-label">Subject *</label>
                  <input
                    required
                    className="rs-input"
                    value={form.subject}
                    onChange={(e) => setForm({ ...form, subject: e.target.value })}
                    placeholder="Bulk pricing, SKU query, delivery..."
                  />
                </div>
              </div>
              <div>
                <label className="rs-label">Message *</label>
                <textarea
                  required
                  rows={5}
                  className="rs-input resize-none"
                  value={form.message}
                  onChange={(e) => setForm({ ...form, message: e.target.value })}
                  placeholder="Tell us the part SKU, quantity, or issue you need help with..."
                />
              </div>
              <button
                type="submit"
                disabled={submitting}
                className="w-full py-4 rounded-full bg-[#E11D24] text-white text-sm font-semibold hover:bg-[#b9141a] transition inline-flex items-center justify-center gap-2 disabled:opacity-50"
              >
                <Send className="w-4 h-4" />
                {submitting ? 'Sending...' : 'Submit Support Query'}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
