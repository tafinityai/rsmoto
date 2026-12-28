import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { execute, query } from '@/lib/db';
import { generateOtpCode, hashOtp, isEnvTrue } from '@/lib/auth';
import { sendOtpEmail } from '@/lib/email';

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

    const existing = await query<{ id: number; is_active: boolean }>(
      'SELECT id, is_active FROM users WHERE LOWER(email) = $1 LIMIT 1',
      [email]
    );
    if (existing.length && !existing[0].is_active) {
      return NextResponse.json(
        { error: 'This account has been suspended. Contact support at +91 9582618173.' },
        { status: 403 }
      );
    }

    await execute('UPDATE email_otps SET consumed = TRUE WHERE LOWER(email) = $1 AND consumed = FALSE', [email]);

    const code = generateOtpCode();
    const codeHash = hashOtp(email, code);
    const expiresAt = new Date(Date.now() + 10 * 60 * 1000).toISOString();

    await execute(
      'INSERT INTO email_otps (email, code_hash, expires_at) VALUES ($1, $2, $3)',
      [email, codeHash, expiresAt]
    );

    const { delivered } = await sendOtpEmail(email, code);
    const showPreview = isEnvTrue(process.env.DEV_OTP_PREVIEW) && !delivered;

    return NextResponse.json({
      ok: true,
      delivered,
      message: delivered
        ? `A 6-digit verification code has been sent to ${email}.`
        : showPreview
        ? `Verification code generated for ${email}. (SMTP not configured — dev preview active.)`
        : `Code generated for ${email}, but SMTP is not configured and DEV_OTP_PREVIEW is not enabled on this deployment.`,
      ...(showPreview ? { devOtpPreview: code } : {}),
    });
  } catch (err) {
    console.error('request-otp error:', err);
    return NextResponse.json({ error: 'Unable to send OTP right now. Check database connection.' }, { status: 500 });
  }
}
