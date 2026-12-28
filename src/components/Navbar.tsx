'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Heart, ShoppingBag, User, Menu, X, LayoutDashboard, Sun, Moon } from 'lucide-react';
import { useApp } from './AppProvider';

const NAV_LINKS = [
  { href: '/products', label: 'Products' },
  { href: '/about', label: 'About' },
  { href: '/blogs', label: 'Journal' },
  { href: '/contact', label: 'Contact' },
];

export function Navbar() {
  const pathname = usePathname();
  const { user, cartCount, setCartOpen, wishlistIds, theme, toggleTheme } = useApp();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  const isAdminRoute = pathname?.startsWith('/admin');

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  if (isAdminRoute) return null;

  return (
    <>
      <header
        className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
          scrolled
            ? 'bg-[var(--bg)]/92 backdrop-blur-xl border-b border-[var(--border)] py-2.5 shadow-sm'
            : 'bg-[var(--bg)]/75 md:bg-transparent backdrop-blur-md md:backdrop-blur-none py-3 md:py-4'
        }`}
      >
        <div className="w-full mx-auto px-4 md:px-10 grid grid-cols-3 items-center">
          {/* Left: Hamburger (mobile) / Primary Links (desktop) */}
          <div className="flex items-center gap-6">
            <button
              onClick={() => setMobileOpen(true)}
              className="md:hidden p-1.5 -ml-1 rounded-full hover:bg-black/5 dark:hover:bg-white/10 transition"
              aria-label="Open menu"
            >
              <Menu className="w-5 h-5" />
            </button>
            <nav className="hidden md:flex items-center gap-6">
              {NAV_LINKS.map((link) => {
                const active = pathname === link.href || (link.href !== '/' && pathname?.startsWith(link.href));
                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    className={`font-display text-[10.5px] uppercase tracking-[0.06em] transition-colors relative py-1 whitespace-nowrap ${
                      active
                        ? 'text-[var(--fg)]'
                        : 'text-[var(--fg-muted)] hover:text-[var(--fg)]'
                    }`}
                  >
                    {link.label}
                    {active && (
                      <span className="absolute left-0 right-0 -bottom-0.5 h-[1.5px] bg-[#E11D24] rounded-full" />
                    )}
                  </Link>
                );
              })}
            </nav>
          </div>

          {/* Center: RS MOTO LLP Brand Logo */}
          <div className="flex justify-center">
            <Link href="/" className="flex items-center transition-transform hover:scale-105" aria-label="RS MOTO LLP Home">
              <img
                src={theme === 'dark' ? '/images/logo-dark.png' : '/images/logo-light.png'}
                alt="RS MOTO LLP"
                className="h-8 md:h-10 w-auto object-contain select-none"
              />
            </Link>
          </div>

          {/* Right: Compact Utility Icons + Theme Switch */}
          <div className="flex items-center justify-end gap-1.5 sm:gap-3">
            <Link
              href={user ? '/account?tab=wishlist' : '/login'}
              className="hidden sm:flex relative p-2 rounded-full text-[var(--fg-muted)] hover:text-[var(--fg)] hover:bg-black/5 dark:hover:bg-white/10 transition"
              title="Wishlist"
            >
              <Heart className="w-4 h-4" />
              {wishlistIds.length > 0 && (
                <span className="absolute top-0.5 right-0.5 w-3.5 h-3.5 rounded-full bg-[#E11D24] text-white text-[9px] font-bold flex items-center justify-center">
                  {wishlistIds.length}
                </span>
              )}
            </Link>

            {user?.role === 'ADMIN' && (
              <Link
                href="/admin"
                className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[11px] font-semibold uppercase tracking-wider bg-[#E11D24]/10 text-[#E11D24] border border-[#E11D24]/30 hover:bg-[#E11D24] hover:text-white transition"
              >
                <LayoutDashboard className="w-3.5 h-3.5" />
                CMS
              </Link>
            )}

            <Link
              href={user ? '/account' : '/login'}
              className="p-2 rounded-full text-[var(--fg-muted)] hover:text-[var(--fg)] hover:bg-black/5 dark:hover:bg-white/10 transition flex items-center gap-1.5"
              title={user ? user.email : 'Sign In'}
            >
              <User className="w-4 h-4" />
              <span className="hidden lg:inline font-display text-[10px] uppercase tracking-[0.06em] whitespace-nowrap">
                {user ? (user.name.split(' ')[0] || 'Account') : 'Login'}
              </span>
            </Link>

            <button
              onClick={() => setCartOpen(true)}
              className="relative p-2 rounded-full text-[var(--fg)] hover:bg-black/5 dark:hover:bg-white/10 transition"
              aria-label="Open cart"
            >
              <ShoppingBag className="w-4 h-4" />
              {cartCount > 0 && (
                <span className="absolute -top-0.5 -right-0.5 min-w-[17px] h-[17px] px-1 rounded-full bg-[#E11D24] text-white text-[10px] font-bold flex items-center justify-center tabular-nums">
                  {cartCount}
                </span>
              )}
            </button>

            <div className="hidden sm:block h-4 w-px bg-[var(--border)]" />

            {/* Typeone-style Pill Theme Switch */}
            <button
              onClick={toggleTheme}
              aria-label="Toggle light/dark theme"
              className={`hidden sm:flex relative w-11 h-6 rounded-full border transition-colors items-center px-0.5 ${
                theme === 'dark'
                  ? 'bg-white/15 border-white/25'
                  : 'bg-zinc-200 border-zinc-300'
              }`}
            >
              <span
                className={`w-4.5 h-4.5 w-[18px] h-[18px] rounded-full flex items-center justify-center transition-transform duration-300 ${
                  theme === 'dark'
                    ? 'translate-x-5 bg-white text-zinc-900'
                    : 'translate-x-0 bg-zinc-900 text-white'
                }`}
              >
                {theme === 'dark' ? <Moon className="w-2.5 h-2.5" /> : <Sun className="w-2.5 h-2.5" />}
              </span>
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-[70] md:hidden">
          <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={() => setMobileOpen(false)} />
          <div className="relative w-72 max-w-[82vw] h-full bg-[var(--bg)] border-r border-[var(--border)] p-5 flex flex-col shadow-2xl">
            <div className="flex items-center justify-between mb-6 pb-4 border-b border-[var(--border)]">
              <img
                src={theme === 'dark' ? '/images/logo-dark.png' : '/images/logo-light.png'}
                alt="RS MOTO LLP"
                className="h-8 w-auto"
              />
              <button onClick={() => setMobileOpen(false)} className="p-1.5 rounded-full hover:bg-black/5 dark:hover:bg-white/10">
                <X className="w-5 h-5" />
              </button>
            </div>
            <nav className="flex flex-col gap-0.5">
              {[{ href: '/', label: 'Home' }, ...NAV_LINKS, { href: '/track', label: 'Track Order' }].map((l) => (
                <Link
                  key={l.href}
                  href={l.href}
                  className={`font-display text-[11px] uppercase tracking-[0.06em] px-3 py-2.5 rounded-xl transition ${
                    pathname === l.href ? 'bg-[#E11D24]/10 text-[#E11D24]' : 'hover:bg-black/5 dark:hover:bg-white/5'
                  }`}
                >
                  {l.label}
                </Link>
              ))}
              <div className="h-px bg-[var(--border)] my-3" />
              <Link href={user ? '/account' : '/login'} className="px-3 py-2.5 rounded-xl text-sm font-medium hover:bg-black/5 dark:hover:bg-white/5">
                {user ? 'My Account & Wishlist' : 'Login with Email OTP'}
              </Link>
              <Link href="/admin" className="px-3 py-2.5 rounded-xl text-sm font-semibold text-[#E11D24] hover:bg-[#E11D24]/10">
                Admin CMS Portal
              </Link>
              <button
                onClick={toggleTheme}
                className="mt-2 px-3 py-2.5 rounded-xl text-sm font-medium text-left flex items-center justify-between border border-[var(--border)]"
              >
                <span>{theme === 'dark' ? 'Switch to White' : 'Switch to Dark'}</span>
                {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
              </button>
            </nav>
            <div className="mt-auto pt-5 border-t border-[var(--border)] text-xs text-[var(--fg-muted)]">
              <p className="font-semibold text-[var(--fg)] mb-0.5">Direct Support</p>
              <a href="tel:+919582618173" className="hover:text-[#E11D24]">+91 9582618173</a>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
