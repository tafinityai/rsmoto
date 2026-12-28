'use client';

import React, { useState, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { Mail, KeyRound, ShieldCheck, ArrowRight, Lock } from 'lucide-react';
import { useApp } from '@/components/AppProvider';

function LoginInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const nextUrl = searchParams.get('next') || '/account';
  const { refreshUser, toast, theme } = useApp();

  const [mode, setMode] = useState<'otp' | 'admin'>('otp');
  const [step, setStep] = useState<'email' | 'code'>('email');
  const [otpEmail, setOtpEmail] = useState('');
  const [adminEmail, setAdminEmail] = useState('');
  const [code, setCode] = useState('');
  const [password, setPassword] = useState('');
  const [devPreview, setDevPreview] = useState<string | null>(null);
  const [otpDelivered, setOtpDelivered] = useState<boolean | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const requestOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setFormError(null);
    try {
      const res = await fetch('/api/auth/request-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: otpEmail }),
      });
      const data = await res.json();
      if (!res.ok) {
        const msg = data.error || 'Could not send OTP';
        setFormError(msg);
        toast(msg, 'error');
        return;
      }
      setDevPreview(data.devOtpPreview || null);
      setOtpDelivered(Boolean(data.delivered));
      setStep('code');
      if (data.delivered) {
        toast('OTP sent to your email!', 'success');
      } else if (data.devOtpPreview) {
        toast('OTP generated (see preview code below)', 'success');
      } else {
        setFormError('SMTP is not configured and DEV_OTP_PREVIEW is disabled in deployment settings.');
        toast('Enable DEV_OTP_PREVIEW=true or configure SMTP to receive codes', 'info');
      }
    } finally {
      setLoading(false);
    }
  };

  const verifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setFormError(null);
    try {
      const res = await fetch('/api/auth/verify-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: otpEmail, code }),
      });
      const data = await res.json();
      if (!res.ok) {
        const msg = data.error || 'Invalid OTP';
        setFormError(msg);
        toast(msg, 'error');
        return;
      }
      await refreshUser();
      toast('Signed in successfully!', 'success');
      router.push(data.user?.role === 'ADMIN' && nextUrl === '/account' ? '/admin' : nextUrl);
    } finally {
      setLoading(false);
    }
  };

  const adminLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setFormError(null);
    try {
      const res = await fetch('/api/auth/admin-login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: adminEmail, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        const msg = data.error || 'Invalid admin credentials';
        setFormError(msg);
        toast(msg, 'error');
        return;
      }
      await refreshUser();
      toast('Welcome to RS MOTO CMS!', 'success');
      router.push('/admin');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen pt-32 pb-20 px-5 flex items-center justify-center studio-spotlight">
      <div className="w-full max-w-md glass-panel rounded-3xl p-5 md:p-8 md:p-10 space-y-6">
        <div className="text-center space-y-3">
          <img
            src={theme === 'dark' ? '/images/logo-dark.png' : '/images/logo-light.png'}
            alt="RS MOTO LLP"
            className="h-12 mx-auto"
          />
          <h1 className="font-display text-4xl uppercase font-extrabold leading-none">
            {mode === 'otp' ? 'Sign In With Email' : 'Admin CMS Login'}
          </h1>
          <p className="text-xs text-[var(--fg-muted)]">
            {mode === 'otp'
              ? 'Passwordless 6-digit OTP verification. New accounts are created automatically.'
              : 'Authorized RS MOTO LLP administrators only.'}
          </p>
        </div>

        {/* Switcher */}
        <div className="grid grid-cols-2 p-1 rounded-full border border-[var(--border)] bg-[var(--surface-tint)] text-xs font-semibold">
          <button
            type="button"
            onClick={() => {
              setMode('otp');
              setStep('email');
              setFormError(null);
            }}
            className={`py-2 rounded-full transition ${
              mode === 'otp' ? 'bg-[var(--fg)] text-[var(--bg)]' : 'text-[var(--fg-muted)]'
            }`}
          >
            Customer OTP
          </button>
          <button
            type="button"
            onClick={() => {
              setMode('admin');
              setFormError(null);
            }}
            className={`py-2 rounded-full transition ${
              mode === 'admin' ? 'bg-[#E11D24] text-white' : 'text-[var(--fg-muted)]'
            }`}
          >
            Admin CMS
          </button>
        </div>

        {formError && (
          <div className="p-3 rounded-2xl bg-red-500/10 border border-red-500/30 text-xs text-red-700 dark:text-red-300">
            {formError}
          </div>
        )}

        {mode === 'otp' ? (
          step === 'email' ? (
            <form onSubmit={requestOtp} className="space-y-4">
              <div>
                <label className="rs-label">Email Address</label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-[var(--fg-muted)] absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    required
                    type="email"
                    value={otpEmail}
                    onChange={(e) => setOtpEmail(e.target.value)}
                    placeholder="you@workshop.in"
                    className="rs-input pl-10"
                  />
                </div>
              </div>
              <button
                type="submit"
                disabled={loading}
                className="w-full py-3.5 rounded-full bg-[#E11D24] text-white text-sm font-semibold hover:bg-[#b9141a] transition inline-flex items-center justify-center gap-2 disabled:opacity-50"
              >
                {loading ? 'Sending OTP...' : 'Send 6-Digit OTP'}
                <ArrowRight className="w-4 h-4" />
              </button>
              <div className="text-[11px] text-center text-[var(--fg-muted)] pt-1">
                Try demo customer: <button type="button" onClick={() => setOtpEmail('rider@rsmoto.in')} className="text-[var(--fg)] underline font-mono">rider@rsmoto.in</button>
              </div>
            </form>
          ) : (
            <form onSubmit={verifyOtp} className="space-y-4">
              <div className="p-3.5 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 text-xs text-emerald-700 dark:text-emerald-300 flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 shrink-0" />
                <span>Code requested for <strong>{otpEmail}</strong></span>
              </div>

              {devPreview ? (
                <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-500/35 text-center space-y-1">
                  <div className="text-[10px] font-mono uppercase tracking-widest text-amber-600 dark:text-amber-400">
                    Dev Mode OTP Preview (SMTP not set)
                  </div>
                  <button
                    type="button"
                    onClick={() => setCode(devPreview)}
                    className="font-mono text-2xl font-bold tracking-[0.35em] text-amber-700 dark:text-amber-200 hover:underline"
                    title="Click to autofill"
                  >
                    {devPreview}
                  </button>
                  <div className="text-[10px] text-amber-700/80 dark:text-amber-300/70">Click code above to autofill</div>
                </div>
              ) : otpDelivered === false ? (
                <div className="p-3.5 rounded-2xl bg-amber-500/10 border border-amber-500/35 text-xs text-amber-800 dark:text-amber-200 space-y-1">
                  <div className="font-semibold">No code preview available on this deployment</div>
                  <p className="text-[11px] leading-relaxed opacity-90">
                    Set <code className="font-mono">DEV_OTP_PREVIEW=true</code> in Netlify Environment Variables (and trigger a redeploy) or configure SMTP credentials to deliver OTP emails.
                  </p>
                </div>
              ) : null}

              <div>
                <label className="rs-label">6-Digit Verification Code</label>
                <div className="relative">
                  <KeyRound className="w-4 h-4 text-[var(--fg-muted)] absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    required
                    maxLength={6}
                    value={code}
                    onChange={(e) => setCode(e.target.value.replace(/\D/g, ''))}
                    placeholder="••••••"
                    className="rs-input pl-10 font-mono text-lg tracking-[0.3em] text-center"
                  />
                </div>
              </div>
              <button
                type="submit"
                disabled={loading || code.length !== 6}
                className="w-full py-3.5 rounded-full bg-[var(--fg)] text-[var(--bg)] text-sm font-semibold hover:bg-[#E11D24] hover:text-white transition disabled:opacity-50"
              >
                {loading ? 'Verifying...' : 'Verify & Sign In'}
              </button>
              <div className="flex items-center justify-between text-xs text-[var(--fg-muted)]">
                <button type="button" onClick={() => setStep('email')} className="hover:text-[var(--fg)]">
                  ← Change email
                </button>
                <button type="button" onClick={requestOtp} className="hover:text-[#E11D24]">
                  Resend OTP
                </button>
              </div>
            </form>
          )
        ) : (
          <form onSubmit={adminLogin} className="space-y-4">
            <div>
              <label className="rs-label">Admin Email</label>
              <input
                required
                type="email"
                value={adminEmail}
                onChange={(e) => setAdminEmail(e.target.value)}
                placeholder="admin@rsmoto.in"
                className="rs-input"
              />
            </div>
            <div>
              <label className="rs-label">Password</label>
              <div className="relative">
                <Lock className="w-4 h-4 text-[var(--fg-muted)] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  required
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter admin password"
                  className="rs-input pl-10"
                />
              </div>
            </div>
            <button
              type="submit"
              disabled={loading}
              className="w-full py-3.5 rounded-full bg-[#E11D24] text-white text-sm font-semibold hover:bg-[#b9141a] transition disabled:opacity-50"
            >
              {loading ? 'Authenticating...' : 'Enter CMS Console'}
            </button>
            <p className="text-[11px] text-center text-[var(--fg-muted)]">
              Use{' '}
              <button
                type="button"
                onClick={() => setAdminEmail('admin@rsmoto.in')}
                className="font-mono text-[var(--fg)] underline"
              >
                admin@rsmoto.in
              </button>{' '}
              for CMS login (password or Email OTP).
            </p>
          </form>
        )}

        <div className="text-center pt-2 border-t border-[var(--border)]">
          <Link href="/" className="text-xs text-[var(--fg-muted)] hover:text-[var(--fg)]">
            ← Return to Storefront
          </Link>
        </div>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<div className="pt-32 text-center">Loading...</div>}>
      <LoginInner />
    </Suspense>
  );
}
