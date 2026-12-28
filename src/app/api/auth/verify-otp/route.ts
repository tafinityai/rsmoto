import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { execute, query } from '@/lib/db';
import { createSessionToken, hashOtp, setSessionCookie } from '@/lib/auth';

const schema = z.object({
  email: z.string().trim().email(),
  code: z.string().trim().regex(/^\d{6}$/, 'Enter the 6-digit code'),
  name: z.string().trim().max(150).optional(),
});

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = schema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.issues[0]?.message || 'Invalid code' }, { status: 400 });
    }

    const email = parsed.data.email.toLowerCase();
    const code = parsed.data.code;

    const otpRows = await query<{
      id: number;
      code_hash: string;
      attempts: number;
      expires_at: string;
    }>(
      `SELECT id, code_hash, attempts, expires_at
       FROM email_otps
       WHERE LOWER(email) = $1 AND consumed = FALSE
       ORDER BY id DESC LIMIT 1`,
      [email]
    );

    if (!otpRows.length) {
      return NextResponse.json({ error: 'No active OTP found. Please request a new code.' }, { status: 400 });
    }

    const otp = otpRows[0];
    if (new Date(otp.expires_at).getTime() < Date.now()) {
      await execute('UPDATE email_otps SET consumed = TRUE WHERE id = $1', [otp.id]);
      return NextResponse.json({ error: 'This code has expired. Please request a new one.' }, { status: 400 });
    }

    if (Number(otp.attempts) >= 5) {
      await execute('UPDATE email_otps SET consumed = TRUE WHERE id = $1', [otp.id]);
      return NextResponse.json({ error: 'Too many invalid attempts. Request a new code.' }, { status: 429 });
    }

    const expected = hashOtp(email, code);
    if (expected !== otp.code_hash) {
      await execute('UPDATE email_otps SET attempts = attempts + 1 WHERE id = $1', [otp.id]);
      return NextResponse.json({ error: 'Incorrect verification code.' }, { status: 400 });
    }

    await execute('UPDATE email_otps SET consumed = TRUE WHERE id = $1', [otp.id]);

    let userRows = await query<{
      id: number;
      email: string;
      name: string;
      phone: string;
      role: string;
      is_active: boolean;
    }>('SELECT id, email, name, phone, role, is_active FROM users WHERE LOWER(email) = $1 LIMIT 1', [email]);

    if (!userRows.length) {
      const displayName =
        parsed.data.name?.trim() ||
        email
          .split('@')[0]
          .replace(/[._-]+/g, ' ')
          .replace(/\b\w/g, (c) => c.toUpperCase());
      const inserted = await query<{
        id: number;
        email: string;
        name: string;
        phone: string;
        role: string;
        is_active: boolean;
      }>(
        `INSERT INTO users (email, name, role, is_active, last_login_at)
         VALUES ($1, $2, 'USER', TRUE, NOW())
         RETURNING id, email, name, phone, role, is_active`,
        [email, displayName]
      );
      userRows = inserted;
    } else {
      if (!userRows[0].is_active) {
        return NextResponse.json({ error: 'Account suspended. Contact support.' }, { status: 403 });
      }
      await execute('UPDATE users SET last_login_at = NOW() WHERE id = $1', [userRows[0].id]);
    }

    const user = userRows[0];
    const token = await createSessionToken({
      userId: Number(user.id),
      email: String(user.email),
      role: user.role === 'ADMIN' ? 'ADMIN' : 'USER',
      name: String(user.name || ''),
    });

    const response = NextResponse.json({
      ok: true,
      user: {
        id: Number(user.id),
        email: String(user.email),
        name: String(user.name || ''),
        phone: String(user.phone || ''),
        role: user.role === 'ADMIN' ? 'ADMIN' : 'USER',
      },
    });
    setSessionCookie(response, token);
    return response;
  } catch (err) {
    console.error('verify-otp error:', err);
    return NextResponse.json({ error: 'Verification failed. Please try again.' }, { status: 500 });
  }
}
