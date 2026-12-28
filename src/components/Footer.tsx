'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Phone, Mail, MapPin, ShieldCheck, ArrowUpRight } from 'lucide-react';
import { useApp } from './AppProvider';

export function Footer() {
  const pathname = usePathname();
  const { theme } = useApp();

  if (pathname?.startsWith('/admin')) return null;

  return (
    <footer className="font-sans border-t border-[var(--border)] bg-[var(--bg-elevated)] pt-12 md:pt-16 pb-8 px-4 md:px-10 mt-12 md:mt-16">
      <div className="w-full mx-auto">
        <div className="grid grid-cols-2 md:grid-cols-12 gap-8 md:gap-10 pb-10 border-b border-[var(--border)]">
          {/* Brand Column */}
          <div className="col-span-2 md:col-span-4 space-y-4">
            <img
              src={theme === 'dark' ? '/images/logo-dark.png' : '/images/logo-light.png'}
              alt="RS MOTO LLP"
              className="h-10 md:h-11 w-auto object-contain"
            />
            <p className="text-xs sm:text-sm text-[var(--fg-muted)] leading-relaxed max-w-sm">
              Your Ride. Our Parts. Better Tomorrow. OEM-grade electric scooter spare parts — alloy discs, hub motors, controllers, brakes, lighting &amp; wiring harnesses.
            </p>
            <div className="flex flex-col gap-2 text-xs sm:text-sm text-[var(--fg-muted)]">
              <a href="tel:+919582618173" className="inline-flex items-center gap-2 hover:text-[var(--fg)] transition">
                <Phone className="w-3.5 h-3.5 text-[#E11D24]" />
                +91 9582618173
              </a>
              <a href="mailto:support@rsmoto.in" className="inline-flex items-center gap-2 hover:text-[var(--fg)] transition">
                <Mail className="w-3.5 h-3.5 text-[#E11D24]" />
                support@rsmoto.in
              </a>
              <span className="inline-flex items-center gap-2">
                <MapPin className="w-3.5 h-3.5 text-[#E11D24]" />
                New Delhi · Pan-India Dispatch
              </span>
            </div>
          </div>

          {/* Catalogue */}
          <div className="col-span-1 md:col-span-2 space-y-3">
            <h3 className="text-[10px] font-mono uppercase tracking-[0.2em] text-[var(--fg-muted)]">Catalogue</h3>
            <ul className="space-y-2 text-xs sm:text-sm">
              <li><Link href="/products" className="hover:text-[#E11D24] transition">All 493+ Parts</Link></li>
              <li><Link href="/products?category=wheels-rims" className="hover:text-[#E11D24] transition">Wheels &amp; Rims</Link></li>
              <li><Link href="/products?category=brakes-discs" className="hover:text-[#E11D24] transition">Brakes &amp; Discs</Link></li>
              <li><Link href="/products?category=motor-controller" className="hover:text-[#E11D24] transition">Motors &amp; Controllers</Link></li>
              <li><Link href="/products?category=battery-charging" className="hover:text-[#E11D24] transition">Battery &amp; Charging</Link></li>
            </ul>
          </div>

          {/* Company */}
          <div className="col-span-1 md:col-span-2 space-y-3">
            <h3 className="text-[10px] font-mono uppercase tracking-[0.2em] text-[var(--fg-muted)]">Company</h3>
            <ul className="space-y-2 text-xs sm:text-sm">
              <li><Link href="/about" className="hover:text-[#E11D24] transition">About Us</Link></li>
              <li><Link href="/blogs" className="hover:text-[#E11D24] transition">Technical Journal</Link></li>
              <li><Link href="/contact" className="hover:text-[#E11D24] transition">Contact &amp; Support</Link></li>
              <li><Link href="/track" className="hover:text-[#E11D24] transition">Track Order</Link></li>
            </ul>
          </div>

          {/* Account & CMS */}
          <div className="col-span-2 md:col-span-4 space-y-3">
            <h3 className="text-[10px] font-mono uppercase tracking-[0.2em] text-[var(--fg-muted)]">Customer &amp; Admin</h3>
            <div className="glass-panel rounded-2xl p-4 sm:p-5 space-y-2.5">
              <div className="flex items-center gap-1.5 text-[11px] text-emerald-600 dark:text-emerald-400 font-semibold">
                <ShieldCheck className="w-3.5 h-3.5" />
                Passwordless Email OTP Sign-In
              </div>
              <p className="text-xs text-[var(--fg-muted)] leading-relaxed">
                Track shipments in real time, manage wishlists, and unlock partner coupon codes.
              </p>
              <div className="flex flex-wrap gap-2 pt-1">
                <Link
                  href="/login"
                  className="px-4 py-2 rounded-full bg-[var(--fg)] text-[var(--bg)] text-xs font-semibold hover:bg-[#E11D24] hover:text-white transition inline-flex items-center gap-1"
                >
                  Login
                  <ArrowUpRight className="w-3 h-3" />
                </Link>
                <Link
                  href="/admin"
                  className="px-4 py-2 rounded-full border border-[var(--border-strong)] text-xs font-semibold hover:border-[#E11D24] hover:text-[#E11D24] transition inline-flex items-center gap-1"
                >
                  CMS Console
                  <ArrowUpRight className="w-3 h-3" />
                </Link>
              </div>
            </div>
          </div>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-2 text-[11px] text-[var(--fg-muted)]">
          <p>© {new Date().getFullYear()} RS MOTO LLP. All rights reserved.</p>
          <p className="font-mono tracking-widest uppercase text-[10px]">
            EV SPARE PARTS · +91 9582618173
          </p>
        </div>
      </div>
    </footer>
  );
}
