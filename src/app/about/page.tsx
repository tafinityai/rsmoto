import React from 'react';
import Link from 'next/link';
import { ShieldCheck, Truck, Cpu, Phone, ArrowRight } from 'lucide-react';

export default function AboutPage() {
  return (
    <div className="min-h-screen pt-20 md:pt-28 pb-16 px-4 md:px-10 w-full mx-auto space-y-20">
      {/* Hero */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
        <div className="lg:col-span-6 space-y-6">
          <p className="text-[11px] font-mono uppercase tracking-[0.26em] text-[#E11D24]">
            About RS MOTO LLP
          </p>
          <h1 className="font-display font-extrabold uppercase metallic-text text-[clamp(3rem,6vw,5.4rem)] leading-[0.9]">
            Your Ride.
            <br />
            Our Parts.
            <br />
            Better Tomorrow.
          </h1>
          <p className="text-[var(--fg-muted)] text-base leading-relaxed max-w-xl">
            RS MOTO LLP is a dedicated electric two-wheeler spare parts supplier serving independent workshops, EV dealerships, fleet operators, and riders across India. Our digitized catalogue houses 493+ fast-moving components — from 10-inch alloy disc wheels and hub motor sensor plates to wiring harnesses, MCBs, body panels, and high-tensile fasteners.
          </p>
          <div className="flex flex-wrap gap-4 pt-2">
            <Link
              href="/products"
              className="px-7 py-3.5 rounded-full bg-[var(--fg)] text-[var(--bg)] text-sm font-semibold hover:bg-[#E11D24] hover:text-white transition inline-flex items-center gap-2"
            >
              Explore Catalogue
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              href="/contact"
              className="px-7 py-3.5 rounded-full border border-[var(--border)] text-sm font-semibold hover:border-[#E11D24] transition"
            >
              Partner With Us
            </Link>
          </div>
        </div>
        <div className="lg:col-span-6">
          <div className="rounded-[2.5rem] overflow-hidden border border-[var(--border)] aspect-[16/11] bg-[#f7f7f8]">
            <img
              src="/images/hero-scooter-angle.jpg"
              alt="RS MOTO LLP Precision EV Engineering"
              className="w-full h-full object-cover"
            />
          </div>
        </div>
      </section>

      {/* Metrics */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-6">
        {[
          { num: '493+', label: 'Active Catalogue SKUs' },
          { num: '11', label: 'Core EV Part Systems' },
          { num: '28+', label: 'States Shipped To' },
          { num: '24H', label: 'Average Dispatch Time' },
        ].map((m) => (
          <div key={m.label} className="glass-panel rounded-3xl p-8">
            <div className="font-display text-5xl font-extrabold text-[#E11D24] tabular-nums">{m.num}</div>
            <div className="text-xs font-mono uppercase tracking-widest text-[var(--fg-muted)] mt-2">{m.label}</div>
          </div>
        ))}
      </section>

      {/* Pillars */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {[
          {
            icon: ShieldCheck,
            title: 'Quality-Verified Fitment',
            desc: 'Every batch is checked for electrical continuity, dimensional tolerance, and alloy durability before entering our catalogue inventory.',
          },
          {
            icon: Cpu,
            title: 'Complete EV Specialization',
            desc: 'Unlike generalist auto traders, we specialize exclusively in electric mobility spares — controllers, hall sensor plates, MCBs, converters, and drum/disc systems.',
          },
          {
            icon: Truck,
            title: 'End-to-End Delivery Tracking',
            desc: 'Every order moves transparently from Order Placed → Confirmed → Packed → Shipped → Out for Delivery → Delivered right inside your account.',
          },
        ].map((p) => {
          const Icon = p.icon;
          return (
            <div key={p.title} className="glass-panel rounded-3xl p-8 space-y-4">
              <div className="w-12 h-12 rounded-2xl bg-[#E11D24]/15 border border-[#E11D24]/30 flex items-center justify-center text-[#E11D24]">
                <Icon className="w-6 h-6" />
              </div>
              <h3 className="font-display text-2xl uppercase font-bold">{p.title}</h3>
              <p className="text-sm text-[var(--fg-muted)] leading-relaxed">{p.desc}</p>
            </div>
          );
        })}
      </section>

      {/* Direct Line */}
      <section className="glass-panel rounded-3xl md:rounded-[2.25rem] p-6 md:p-12 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div>
          <p className="text-[11px] font-mono uppercase tracking-[0.26em] text-[#E11D24] mb-2">Direct Sales Desk</p>
          <h2 className="font-display text-4xl uppercase font-extrabold">Need Bulk Dealer Pricing?</h2>
          <p className="text-sm text-[var(--fg-muted)] mt-2">
            Speak directly with our EV spare parts specialists for workshop packs and fleet supply.
          </p>
        </div>
        <a
          href="tel:+919582618173"
          className="px-8 py-4 rounded-full bg-[#E11D24] text-white text-sm font-semibold inline-flex items-center gap-2 hover:bg-[#b9141a] transition shrink-0"
        >
          <Phone className="w-4 h-4" />
          +91 9582618173
        </a>
      </section>
    </div>
  );
}
