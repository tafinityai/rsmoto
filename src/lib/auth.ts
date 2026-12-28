import { SignJWT, jwtVerify } from 'jose';
import crypto from 'crypto';
import { cookies } from 'next/headers';
import { NextResponse } from 'next/server';
import { query } from './db';

export const SESSION_COOKIE = 'rs_moto_session';

export function isEnvTrue(value: string | undefined): boolean {
  return (value || '').trim().replace(/^['"]|['"]$/g, '').toLowerCase() === 'true';
}

function getSecretKey(): Uint8Array {
  const secret = process.env.SESSION_SECRET || 'rs-moto-llp-dev-session-secret-change-in-production-9582618173';
  return new TextEncoder().encode(secret);
}

export interface SessionPayload {
  userId: number;
  email: string;
  role: 'USER' | 'ADMIN';
  name: string;
}

export async function createSessionToken(payload: SessionPayload): Promise<string> {
  return new SignJWT({ ...payload })
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime('14d')
    .sign(getSecretKey());
}

export async function verifySessionToken(token: string): Promise<SessionPayload | null> {
  try {
    const { payload } = await jwtVerify(token, getSecretKey());
    if (!payload.userId || !payload.email || !payload.role) return null;
    return {
      userId: Number(payload.userId),
      email: String(payload.email),
      role: payload.role === 'ADMIN' ? 'ADMIN' : 'USER',
      name: String(payload.name || ''),
    };
  } catch {
    return null;
  }
}

export async function getSession(): Promise<SessionPayload | null> {
  const store = await cookies();
  const token = store.get(SESSION_COOKIE)?.value;
  if (!token) return null;
  const payload = await verifySessionToken(token);
  if (!payload) return null;

  try {
    const rows = await query<{
      id: number;
      email: string;
      name: string;
      role: string;
      is_active: boolean;
    }>('SELECT id, email, name, role, is_active FROM users WHERE id = $1 LIMIT 1', [payload.userId]);
    if (!rows.length || !rows[0].is_active) return null;
    return {
      userId: Number(rows[0].id),
      email: String(rows[0].email),
      role: rows[0].role === 'ADMIN' ? 'ADMIN' : 'USER',
      name: String(rows[0].name || ''),
    };
  } catch {
    return payload;
  }
}

export function setSessionCookie(res: NextResponse, token: string): void {
  res.cookies.set(SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: isEnvTrue(process.env.COOKIE_SECURE),
    path: '/',
    maxAge: 60 * 60 * 24 * 14,
  });
}

export function clearSessionCookie(res: NextResponse): void {
  res.cookies.set(SESSION_COOKIE, '', {
    httpOnly: true,
    sameSite: 'lax',
    secure: isEnvTrue(process.env.COOKIE_SECURE),
    path: '/',
    maxAge: 0,
  });
}

export function generateOtpCode(): string {
  const n = crypto.randomInt(100000, 1000000);
  return String(n);
}

export function hashOtp(email: string, code: string): string {
  const secret = process.env.SESSION_SECRET || 'rs-moto-otp-salt';
  return crypto
    .createHmac('sha256', secret)
    .update(`${email.trim().toLowerCase()}:${code.trim()}`)
    .digest('hex');
}

export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

export function verifyPassword(password: string, stored: string): boolean {
  if (!stored || !stored.includes(':')) return false;
  const [salt, hex] = stored.split(':');
  const derived = crypto.scryptSync(password, salt, 64);
  const target = Buffer.from(hex, 'hex');
  if (derived.length !== target.length) return false;
  return crypto.timingSafeEqual(derived, target);
}

export async function requireUser(): Promise<SessionPayload> {
  const session = await getSession();
  if (!session) throw new Error('UNAUTHORIZED');
  return session;
}

export async function requireAdmin(): Promise<SessionPayload> {
  const session = await getSession();
  if (!session) throw new Error('UNAUTHORIZED');
  if (session.role !== 'ADMIN') throw new Error('FORBIDDEN');
  return session;
}
