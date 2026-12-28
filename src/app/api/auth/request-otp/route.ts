import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { execute, query } from '@/lib/db';
import { generateOtpCode, hashOtp } from '@/lib/auth';
import { sendOtpEmail } from '@/lib/email';
import type { RowDataPacket } from 'mysql2/promise';

const schema = z.object({
  email: z.string().trim().email('Please enter a valid email address'),
});

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = schema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.issues[0]?.message || 'Invalid email' }, { status: 400 });
    }

    const email = parsed.data.email.toLowerCase();

    // Check if user exists and is blocked
    const existing = await query<RowDataPacket[]>(
      'SELECT id, is_active FROM users WHERE email = ? LIMIT 1',
      [email]
    );
    if (existing.length && !existing[0].is_active) {
      return NextResponse.json({ error: 'This account has been suspended. Contact support at +91 9582618173.' }, { status: 403 });
    }

    // Invalidate previous unconsumed OTPs for this email
    await execute('UPDATE email_otps SET consumed = 1 WHERE email = ? AND consumed = 0', [email]);

    const code = generateOtpCode();
    const codeHash = hashOtp(email, code);
    const expiresAt = new Date(Date.now() + 10 * 60 * 1000);

    await execute(
      'INSERT INTO email_otps (email, code_hash, expires_at) VALUES (?, ?, ?)',
      [email, codeHash, expiresAt.toISOString().slice(0, 19).replace('T', ' ')]
    );

    const { delivered } = await sendOtpEmail(email, code);
    const showPreview = process.env.DEV_OTP_PREVIEW === 'true' && !delivered;

    return NextResponse.json({
      ok: true,
      delivered,
      message: delivered
        ? `A 6-digit verification code has been sent to ${email}.`
        : `Verification code generated for ${email}. (SMTP not configured — dev preview active.)`,
      ...(showPreview ? { devOtpPreview: code } : {}),
    });
  } catch (err) {
    console.error('request-otp error:', err);
    return NextResponse.json({ error: 'Unable to send OTP right now. Check database connection.' }, { status: 500 });
  }
}
