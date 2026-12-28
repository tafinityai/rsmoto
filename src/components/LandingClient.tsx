'use client';

import React, { useRef, useState } from 'react';
import Link from 'next/link';
import { motion, useScroll, useTransform } from 'framer-motion';
import {
  ArrowRight,
  ArrowUpRight,
  CircleDot,
  Cpu,
  BatteryCharging,
  Disc,
  GitFork,
  Gauge,
  Star,
  Copy,
  Check,
  Phone,
  Truck,
  ShieldCheck,
  Package,
} from 'lucide-react';
import type { Product, Category, BlogPost, Testimonial, Coupon } from '@/lib/types';
import { ProductCard } from './ProductCard';
import { formatDate } from '@/lib/format';
import { useApp } from './AppProvider';

const ANGLE_CARDS_LEFT = [
  {
    slug: 'wheels-rims',
    icon: CircleDot,
    title: 'Wheels & Rims',
    desc: '10–12 inch alloy discs, drum rims & hubs.',
  },
  {
    slug: 'motor-controller',
    icon: Cpu,
    title: 'Motor & Controller',
    desc: 'Hub motors, sine-wave controllers & sensors.',
  },
  {
    slug: 'battery-charging',
    icon: BatteryCharging,
    title: 'Battery & Charging',
    desc: 'MCB breakers, chargers & BMS sockets.',
  },
];

const ANGLE_CARDS_RIGHT = [
  {
    slug: 'brakes-discs',
    icon: Disc,
    title: 'Brakes & Discs',
    desc: '110mm brake shoes, rotors & calipers.',
  },
  {
    slug: 'suspension-forks',
    icon: GitFork,
    title: 'Suspension & Forks',
    desc: 'Front shockers, handle T-sets & mounts.',
  },
  {
    slug: 'throttle-meters',
    icon: Gauge,
    title: 'Throttle & Meters',
    desc: 'LCD meters, smart switches & locks.',
  },
];

interface Props {
  featuredProducts: Product[];
  categories: Category[];
  testimonials: Testimonial[];
  blogs: BlogPost[];
  activeCoupon: Coupon | null;
  totalProducts: number;
}

export function LandingClient({
  featuredProducts,
  categories,
  testimonials,
  blogs,
  activeCoupon,
  totalProducts,
}: Props) {
  const { toast } = useApp();
  const [copied, setCopied] = useState(false);

  const heroRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress: heroProgress } = useScroll({
    target: heroRef,
    offset: ['start start', 'end start'],
  });
  const scooterY = useTransform(heroProgress, [0, 1], [0, 48]);
  const wordmarkY = useTransform(heroProgress, [0, 1], [0, -32]);

  const seriesRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress: seriesProgress } = useScroll({
    target: seriesRef,
    offset: ['start end', 'end start'],
  });
  const angleScale = useTransform(seriesProgress, [0, 0.5, 1], [0.95, 1.02, 0.98]);

  const copyCoupon = async (code: string) => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      toast(`Coupon ${code} copied`, 'success');
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast(`Use code ${code} at checkout`, 'info');
    }
  };

  return (
    <div className="bg-[var(--bg)] text-[var(--fg)]">
      {/* ================================================================
          SECTION 1: PURE-WHITE TYPEONE-INSPIRED HERO
          - Mobile: tightly balanced centered stack with giant edge-to-edge scooter (zero blank gaps!)
          - Desktop: full-viewport asymmetric Typeone showroom
      ================================================================ */}
      <section
        ref={heroRef}
        className="relative md:min-h-[100dvh] w-full flex flex-col justify-start md:justify-center overflow-hidden studio-spotlight pt-20 pb-6 md:py-0"
      >
        {/* DESKTOP Giant Outlined Background Wordmark */}
        <motion.div
          style={{ y: wordmarkY }}
          className="hidden md:flex absolute inset-x-0 top-[7%] justify-center pointer-events-none select-none overflow-hidden px-2"
          aria-hidden="true"
        >
          <span className="font-watermark font-extrabold uppercase mega-outline text-[21vw] tracking-[-0.02em] whitespace-nowrap">
            RS MOTO
          </span>
        </motion.div>

        {/* Copy Block (centered & tight on mobile; left-anchored on desktop) */}
        <div className="relative z-10 w-full mx-auto px-5 sm:px-6 lg:px-10 xl:px-12 pt-5 md:pt-20 pb-2 md:pb-20 text-center md:text-left">
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
            className="max-w-xl mx-auto md:mx-0 flex flex-col items-center md:items-start"
          >
            <h1 className="font-display uppercase metallic-text text-[clamp(1.75rem,4.5vw,4.15rem)] leading-[1.08] tracking-[-0.02em]">
              <span className="block">DRIVE THE</span>
              <span className="block">ELECTRIC</span>
            </h1>

            <p className="mt-3 md:mt-5 font-sans text-[13px] md:text-[15px] text-[var(--fg-muted)] max-w-[310px] md:max-w-md leading-relaxed">
              Precision electric scooter spare parts, engineered for everyday reliability and rapid fleet dispatch.
            </p>

            <div className="mt-5 md:mt-8 flex items-center justify-center md:justify-start gap-2.5 md:gap-4 w-full sm:w-auto">
              <Link
                href="/products"
                className="flex-1 sm:flex-none px-6 md:px-8 py-3 md:py-3.5 rounded-full bg-[var(--fg)] text-[var(--bg)] text-xs md:text-sm font-semibold hover:bg-[#E11D24] hover:text-white transition-all shadow-md inline-flex items-center justify-center gap-1.5"
              >
                Shop now
              </Link>
              <Link
                href="/track"
                className="flex-1 sm:flex-none px-5 md:px-6 py-3 md:py-3.5 rounded-full border border-[var(--border-strong)] bg-[var(--bg)]/85 text-[var(--fg)] text-xs md:text-sm font-medium hover:border-[#E11D24] hover:text-[#E11D24] transition inline-flex items-center justify-center gap-1.5"
              >
                Track order
                <ArrowRight className="w-3.5 h-3.5 md:w-4 md:h-4" />
              </Link>
            </div>
          </motion.div>
        </div>

        {/* MOBILE Scooter Stage: Tightly cropped big scooter + crisp RS MOTO watermark behind it */}
        <div className="md:hidden relative w-full mt-5 px-2 pt-4 pb-1 flex flex-col items-center">
          <span
            aria-hidden="true"
            className="absolute top-0 inset-x-0 text-center font-watermark font-extrabold uppercase mega-outline text-[27vw] leading-[0.82] tracking-[-0.02em] select-none pointer-events-none"
          >
            RS MOTO
          </span>
          <img
            src="/images/hero-scooter-side-tight.jpg"
            alt="Minimalist Unbranded Electric Scooter Side Profile"
            className="relative z-10 w-[94%] max-w-[440px] h-auto object-contain mx-auto mix-blend-multiply dark:mix-blend-normal"
          />
        </div>

        {/* DESKTOP Scooter Visual (layered bottom-right with seamless pure-white edge) */}
        <motion.div
          style={{ y: scooterY }}
          className="hidden md:flex absolute inset-0 pointer-events-none items-end justify-end overflow-hidden"
        >
          <img
            src="/images/hero-scooter-side.jpg"
            alt="Minimalist Unbranded Electric Scooter Side Profile"
            className="w-[88%] lg:w-[82%] max-w-none h-[86vh] object-contain object-[80%_bottom] mix-blend-multiply dark:mix-blend-normal"
            style={{
              maskImage: 'linear-gradient(to top, #000 72%, transparent 98%)',
              WebkitMaskImage: 'linear-gradient(to top, #000 72%, transparent 98%)',
            }}
          />
        </motion.div>

        {/* Bottom Center Scroll Indicator (desktop) */}
        <div className="hidden md:flex absolute bottom-6 inset-x-0 z-10 flex-col items-center gap-2 pointer-events-none">
          <span className="text-[10px] font-mono uppercase tracking-[0.28em] text-[var(--fg-muted)]">Scroll</span>
          <motion.div
            animate={{ scaleY: [0.4, 1, 0.4], opacity: [0.4, 1, 0.4] }}
            transition={{ repeat: Infinity, duration: 2.2, ease: 'easeInOut' }}
            className="w-px h-6 bg-gradient-to-b from-[var(--fg)] to-transparent origin-top"
          />
        </div>
      </section>

      {/* Compact Spec Ribbon (uses clean Inter font for crisp scannability) */}
      <div className="border-y border-[var(--border)] bg-[var(--bg-elevated)] font-sans">
        <div className="w-full mx-auto px-4 md:px-10 py-4 md:py-5 grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6">
          {[
            { icon: Package, title: `${totalProducts || 493}+`, sub: 'Catalogue Parts' },
            { icon: ShieldCheck, title: 'OEM Grade', sub: 'Verified Fitment' },
            { icon: Truck, title: 'Pan-India', sub: 'Tracked Dispatch' },
            { icon: Phone, title: '+91 9582618173', sub: 'Direct Support' },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <div key={item.sub} className="flex items-center gap-2.5 md:gap-3">
                <div className="w-8 h-8 md:w-9 md:h-9 rounded-xl bg-[#E11D24]/10 flex items-center justify-center shrink-0">
                  <Icon className="w-4 h-4 text-[#E11D24]" />
                </div>
                <div className="min-w-0">
                  <div className="font-sans text-sm md:text-base font-semibold leading-tight tabular-nums truncate">
                    {item.title}
                  </div>
                  <div className="font-sans text-[10px] md:text-[11px] text-[var(--fg-muted)] mt-0.5 truncate">
                    {item.sub}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* ================================================================
          SECTION 2: MODEL 01 / SCOOTER 3/4 SHOWCASE
      ================================================================ */}
      <section ref={seriesRef} className="relative py-12 md:py-28 overflow-hidden">
        <div className="w-full mx-auto px-4 md:px-10 grid grid-cols-1 lg:grid-cols-12 gap-7 md:gap-10 items-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.65 }}
            className="lg:col-span-5"
          >
            <p className="text-[10px] md:text-[11px] font-mono uppercase tracking-[0.22em] text-[#E11D24] mb-2">
              Series 01 · Official Catalogue
            </p>
            <h2 className="font-display uppercase metallic-text text-[clamp(1.65rem,3.6vw,3.15rem)] leading-[1.08] tracking-[-0.02em]">
              <span className="block">RS MOTO</span>
              <span className="block">TYPE 01</span>
            </h2>
            <p className="mt-3 md:mt-5 text-[var(--fg-muted)] text-sm md:text-[15px] leading-relaxed max-w-md">
              Every component from our complete electric scooter spare parts catalogue — searchable by SKU or name, workshop-ready, and backed by live dispatch tracking.
            </p>
            <div className="mt-5 md:mt-7 flex flex-wrap gap-2.5 md:gap-3">
              <Link
                href="/products"
                className="px-5 md:px-6 py-2.5 md:py-3 rounded-full bg-[var(--fg)] text-[var(--bg)] text-xs md:text-sm font-semibold hover:bg-[#E11D24] hover:text-white transition inline-flex items-center gap-1.5"
              >
                Explore All Parts
                <ArrowUpRight className="w-4 h-4" />
              </Link>
              <Link
                href="/about"
                className="px-5 md:px-6 py-2.5 md:py-3 rounded-full border border-[var(--border-strong)] text-xs md:text-sm font-medium hover:border-[#E11D24] hover:text-[#E11D24] transition"
              >
                Our Story
              </Link>
            </div>
          </motion.div>

          <motion.div style={{ scale: angleScale }} className="lg:col-span-7">
            <div className="relative rounded-3xl md:rounded-[2.5rem] overflow-hidden border border-[var(--border)] bg-[#f7f7f8] aspect-[16/10] shadow-sm">
              <img
                src="/images/hero-scooter-angle.jpg"
                alt="Unbranded Electric Scooter 3/4 View"
                className="w-full h-full object-contain md:object-cover object-center p-2 md:p-0 mix-blend-multiply dark:mix-blend-normal"
              />
              <div className="absolute bottom-3 left-3 right-3 sm:bottom-5 sm:left-5 sm:right-5 flex items-end justify-between gap-3">
                <div className="px-3 py-1.5 sm:px-4 sm:py-2 rounded-2xl bg-white/90 dark:bg-black/75 backdrop-blur-md border border-[var(--border)]">
                  <span className="text-[9px] font-mono uppercase tracking-[0.18em] text-[var(--fg-muted)] block">
                    Catalogue Index
                  </span>
                  <div className="font-display text-base sm:text-xl uppercase font-bold leading-tight">
                    RSM-001 — RSM-{totalProducts || 493}
                  </div>
                </div>
                <span className="px-3 py-1 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-emerald-700 dark:text-emerald-300 text-[10px] font-mono font-semibold">
                  IN STOCK
                </span>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* ================================================================
          SECTION 3: "BUILT TO EVERY ANGLE" (Compact 2-col grid on mobile!)
      ================================================================ */}
      <section className="relative py-12 md:py-24 px-4 md:px-10 bg-[var(--bg-elevated)] border-y border-[var(--border)]">
        <div className="w-full mx-auto">
          <div className="text-center mb-8 md:mb-14">
            <p className="text-[10px] md:text-[11px] font-mono uppercase tracking-[0.22em] text-[#E11D24] mb-1.5">
              Every System Covered
            </p>
            <h2 className="font-display uppercase metallic-text text-[clamp(1.55rem,3.4vw,2.9rem)] leading-[1.08]">
              BUILT TO EVERY ANGLE
            </h2>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 md:gap-6 items-center">
            {/* Left 3 cards (2-col compact on mobile!) */}
            <div className="lg:col-span-4 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-1 gap-3 md:gap-4">
              {ANGLE_CARDS_LEFT.map((c) => {
                const Icon = c.icon;
                return (
                  <Link
                    key={c.slug}
                    href={`/products?category=${c.slug}`}
                    className="group block rounded-2xl md:rounded-3xl bg-[var(--bg-card)] border border-[var(--border)] p-4 md:p-5 transition-all hover:border-[#E11D24]/50 hover:shadow-md"
                  >
                    <div className="w-9 h-9 rounded-xl bg-[var(--surface-tint)] border border-[var(--border)] flex items-center justify-center mb-3 group-hover:bg-[#E11D24] group-hover:border-[#E11D24] group-hover:text-white transition-colors">
                      <Icon className="w-4 h-4" />
                    </div>
                    <div className="flex items-center justify-between gap-1">
                      <h3 className="font-display text-[12px] md:text-[14px] uppercase tracking-[0.02em] leading-[1.3]">
                        {c.title}
                      </h3>
                      <ArrowUpRight className="w-3.5 h-3.5 text-[var(--fg-muted)] group-hover:text-[#E11D24] shrink-0 transition" />
                    </div>
                    <p className="text-[11px] md:text-xs text-[var(--fg-muted)] mt-1 leading-relaxed">{c.desc}</p>
                  </Link>
                );
              })}
            </div>

            {/* Center Minimalist Circular Scooter Frame (hidden bloat on tiny phones, crisp medium badge on tablet+) */}
            <div className="hidden lg:flex lg:col-span-4 flex-col items-center justify-center">
              <div className="relative w-full max-w-[330px] aspect-square rounded-full p-2 border border-[var(--border)] bg-[var(--bg)] shadow-inner flex items-center justify-center">
                <div className="w-full h-full rounded-full overflow-hidden bg-[#f7f7f8] relative flex items-center justify-center">
                  <img
                    src="/images/hero-scooter-side.jpg"
                    alt="Electric Scooter Overview"
                    className="w-[155%] max-w-none h-auto object-contain translate-x-[-8%] mix-blend-multiply dark:mix-blend-normal"
                  />
                  <div className="absolute bottom-6 inset-x-0 text-center">
                    <span className="inline-flex flex-col items-center px-4 py-1.5 rounded-2xl bg-white/90 dark:bg-black/70 border border-[var(--border)]">
                      <span className="font-display text-2xl font-extrabold leading-none text-[#E11D24]">
                        {categories.length || 11}
                      </span>
                      <span className="text-[9px] font-mono uppercase tracking-[0.2em] text-[var(--fg-muted)]">
                        Systems
                      </span>
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Right 3 cards */}
            <div className="lg:col-span-4 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-1 gap-3 md:gap-4">
              {ANGLE_CARDS_RIGHT.map((c) => {
                const Icon = c.icon;
                return (
                  <Link
                    key={c.slug}
                    href={`/products?category=${c.slug}`}
                    className="group block rounded-2xl md:rounded-3xl bg-[var(--bg-card)] border border-[var(--border)] p-4 md:p-5 transition-all hover:border-[#E11D24]/50 hover:shadow-md"
                  >
                    <div className="w-9 h-9 rounded-xl bg-[var(--surface-tint)] border border-[var(--border)] flex items-center justify-center mb-3 group-hover:bg-[#E11D24] group-hover:border-[#E11D24] group-hover:text-white transition-colors">
                      <Icon className="w-4 h-4" />
                    </div>
                    <div className="flex items-center justify-between gap-1">
                      <h3 className="font-display text-[12px] md:text-[14px] uppercase tracking-[0.02em] leading-[1.3]">
                        {c.title}
                      </h3>
                      <ArrowUpRight className="w-3.5 h-3.5 text-[var(--fg-muted)] group-hover:text-[#E11D24] shrink-0 transition" />
                    </div>
                    <p className="text-[11px] md:text-xs text-[var(--fg-muted)] mt-1 leading-relaxed">{c.desc}</p>
                  </Link>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* ================================================================
          SECTION 4: FEATURED PARTS (Sleek 2-column grid on mobile!)
      ================================================================ */}
      <section className="py-12 md:py-20 px-4 md:px-10">
        <div className="w-full mx-auto">
          <div className="flex items-end justify-between gap-4 mb-6 md:mb-10">
            <div>
              <p className="text-[10px] md:text-[11px] font-mono uppercase tracking-[0.22em] text-[#E11D24] mb-1">
                Featured Inventory
              </p>
              <h2 className="font-display uppercase text-[clamp(1.4rem,2.8vw,2.45rem)] leading-[1.08]">
                Top EV Parts
              </h2>
            </div>
            <Link
              href="/products"
              className="px-4 md:px-6 py-2 md:py-2.5 rounded-full border border-[var(--border-strong)] text-[11px] md:text-sm font-semibold hover:bg-[var(--fg)] hover:text-[var(--bg)] transition inline-flex items-center gap-1.5 shrink-0"
            >
              View All
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5">
            {featuredProducts.slice(0, 8).map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </div>
      </section>

      {/* ================================================================
          SECTION 5: ACTIVE COUPON SPOTLIGHT
      ================================================================ */}
      {activeCoupon && (
        <section className="py-6 md:py-10 px-4 md:px-10">
          <div className="w-full mx-auto">
            <div className="rounded-3xl md:rounded-[2.25rem] border border-[#E11D24]/25 bg-gradient-to-r from-[#fff5f5] via-white to-[#fafafa] dark:from-[#160708] dark:via-[#0e0a0b] dark:to-[#111114] p-6 md:p-12 flex flex-col md:flex-row items-start md:items-center justify-between gap-5 shadow-sm">
              <div className="max-w-xl">
                <span className="inline-block px-2.5 py-0.5 rounded-full bg-[#E11D24]/10 border border-[#E11D24]/25 text-[#E11D24] text-[10px] font-mono uppercase tracking-[0.18em] mb-2.5">
                  Active Promo Coupon
                </span>
                <h3 className="font-display text-[clamp(1.4rem,2.9vw,2.6rem)] uppercase leading-[1.08]">
                  Save {activeCoupon.discount_type === 'PERCENT' ? `${activeCoupon.discount_value}%` : `₹${activeCoupon.discount_value}`} Today
                </h3>
                <p className="text-[var(--fg-muted)] text-xs md:text-sm mt-2">{activeCoupon.description}</p>
              </div>
              <button
                onClick={() => copyCoupon(activeCoupon.code)}
                className="w-full md:w-auto flex items-center justify-between md:justify-start gap-4 px-5 py-3.5 rounded-2xl bg-[var(--bg)] border border-dashed border-[#E11D24]/50 hover:bg-[#E11D24]/5 transition shadow-sm"
              >
                <div className="text-left">
                  <div className="text-[9px] font-mono uppercase tracking-widest text-[var(--fg-muted)]">Tap to copy</div>
                  <div className="font-mono text-xl font-bold tracking-widest text-[#E11D24]">{activeCoupon.code}</div>
                </div>
                {copied ? <Check className="w-5 h-5 text-emerald-500" /> : <Copy className="w-4 h-4 text-[var(--fg-muted)]" />}
              </button>
            </div>
          </div>
        </section>
      )}

      {/* ================================================================
          SECTION 6: TESTIMONIALS (Horizontal swipe on mobile!)
      ================================================================ */}
      {testimonials.length > 0 && (
        <section className="py-12 md:py-20 px-4 md:px-10">
          <div className="w-full mx-auto">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 mb-7 md:mb-10">
              <div>
                <p className="text-[10px] md:text-[11px] font-mono uppercase tracking-[0.22em] text-[#E11D24] mb-1">
                  Trusted Workshops
                </p>
                <h2 className="font-display uppercase text-[clamp(1.4rem,2.8vw,2.45rem)] leading-[1.08]">
                  Dealer Reviews
                </h2>
              </div>
              <div className="flex items-center gap-1 text-amber-500">
                {[...Array(5)].map((_, i) => (
                  <Star key={i} className="w-3.5 h-3.5 fill-current" />
                ))}
                <span className="text-xs font-medium text-[var(--fg-muted)] ml-1.5">5.0 / 5</span>
              </div>
            </div>

            <div className="flex md:grid md:grid-cols-2 lg:grid-cols-4 gap-3.5 md:gap-5 overflow-x-auto no-scrollbar snap-x snap-mandatory pb-2 md:pb-0">
              {testimonials.slice(0, 4).map((t) => (
                <div
                  key={t.id}
                  className="min-w-[80vw] sm:min-w-[46vw] md:min-w-0 snap-start rounded-2xl md:rounded-3xl border border-[var(--border)] bg-[var(--bg-card)] p-5 flex flex-col justify-between gap-4 shadow-sm"
                >
                  <div>
                    <div className="flex gap-0.5 text-amber-500 mb-3">
                      {[...Array(Math.max(1, Math.min(5, Number(t.rating || 5))))].map((_, idx) => (
                        <Star key={idx} className="w-3.5 h-3.5 fill-current" />
                      ))}
                    </div>
                    <p className="text-xs md:text-sm leading-relaxed text-[var(--fg)]/85">&ldquo;{t.quote}&rdquo;</p>
                  </div>
                  <div className="pt-3 border-t border-[var(--border)] flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-full bg-[#E11D24]/10 border border-[#E11D24]/25 text-[#E11D24] font-display font-bold text-sm flex items-center justify-center shrink-0">
                      {t.author_name.slice(0, 2).toUpperCase()}
                    </div>
                    <div className="min-w-0">
                      <div className="text-xs font-semibold leading-tight truncate">{t.author_name}</div>
                      <div className="text-[10px] text-[var(--fg-muted)] truncate">
                        {t.author_role} · {t.location}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ================================================================
          SECTION 7: TECHNICAL JOURNAL / BLOGS
      ================================================================ */}
      {blogs.length > 0 && (
        <section className="py-12 md:py-20 px-4 md:px-10 bg-[var(--bg-elevated)] border-t border-[var(--border)]">
          <div className="w-full mx-auto">
            <div className="flex items-end justify-between gap-4 mb-7 md:mb-10">
              <div>
                <p className="text-[10px] md:text-[11px] font-mono uppercase tracking-[0.22em] text-[#E11D24] mb-1">
                  Technical Journal
                </p>
                <h2 className="font-display uppercase text-[clamp(1.4rem,2.8vw,2.45rem)] leading-[1.08]">
                  Workshop Guides
                </h2>
              </div>
              <Link
                href="/blogs"
                className="px-4 md:px-6 py-2 md:py-2.5 rounded-full border border-[var(--border-strong)] text-[11px] md:text-sm font-semibold hover:bg-[var(--fg)] hover:text-[var(--bg)] transition inline-flex items-center gap-1.5 shrink-0"
              >
                All Guides
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 md:gap-6">
              {blogs.slice(0, 3).map((post) => (
                <Link
                  key={post.id}
                  href={`/blogs/${post.slug}`}
                  className="group rounded-2xl md:rounded-3xl border border-[var(--border)] bg-[var(--bg-card)] overflow-hidden flex flex-col hover:border-[var(--border-strong)] hover:shadow-md transition"
                >
                  <div className="aspect-[16/9] bg-[#f4f4f6] overflow-hidden relative">
                    <img
                      src={post.cover_image || '/images/hero-scooter-side.jpg'}
                      alt={post.title}
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                    <span className="absolute top-2.5 left-2.5 px-2.5 py-0.5 rounded-full bg-white/95 text-zinc-900 border border-black/10 text-[9px] font-mono uppercase tracking-widest font-semibold">
                      {post.category}
                    </span>
                  </div>
                  <div className="p-4 md:p-5 flex-1 flex flex-col">
                    <div className="text-[10px] font-mono text-[var(--fg-muted)] mb-1.5">
                      {formatDate(post.published_at)} · {post.read_time}
                    </div>
                    <h3 className="font-display text-[13px] md:text-[14px] uppercase leading-[1.35] group-hover:text-[#E11D24] transition mb-2">
                      {post.title}
                    </h3>
                    <p className="text-xs text-[var(--fg-muted)] line-clamp-2 mb-3">{post.excerpt}</p>
                    <span className="mt-auto inline-flex items-center gap-1 text-[11px] font-semibold uppercase tracking-wider group-hover:text-[#E11D24] transition">
                      Read Guide
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ================================================================
          SECTION 8: CLEAN MINIMAL CTA
      ================================================================ */}
      <section className="py-10 md:py-16 px-4 md:px-10">
        <div className="w-full mx-auto rounded-3xl md:rounded-[2.5rem] border border-[var(--border)] bg-[var(--bg-card)] px-6 py-10 md:p-16 text-center shadow-sm">
          <p className="text-[10px] font-mono uppercase tracking-[0.24em] text-[#E11D24] mb-2">
            Your Ride · Our Parts · Better Tomorrow
          </p>
          <h2 className="font-display uppercase metallic-text text-[clamp(1.5rem,3.4vw,2.9rem)] leading-[1.1]">
            Power Your EV Business
          </h2>
          <p className="text-[var(--fg-muted)] text-xs md:text-[15px] mt-3 max-w-lg mx-auto leading-relaxed">
            Need wholesale bulk rates, workshop packs, or scooter fitment guidance? Reach RS MOTO LLP directly.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Link
              href="/products"
              className="px-6 md:px-8 py-3 rounded-full bg-[var(--fg)] text-[var(--bg)] text-xs md:text-sm font-semibold hover:bg-[#E11D24] hover:text-white transition"
            >
              Shop Full Catalogue
            </Link>
            <Link
              href="/contact"
              className="px-6 md:px-8 py-3 rounded-full border border-[var(--border-strong)] text-xs md:text-sm font-semibold hover:border-[#E11D24] hover:text-[#E11D24] transition"
            >
              Contact Support
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
