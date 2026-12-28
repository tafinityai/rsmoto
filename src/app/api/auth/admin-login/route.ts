import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { execute, query } from '@/lib/db';
import { createSessionToken, setSessionCookie, verifyPassword } from '@/lib/auth';

const schema = z.object({
  email: z.string().trim().email(),
  password: z.string().min(4),
});

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = schema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: 'Valid email and password are required.' }, { status: 400 });
    }

    const email = parsed.data.email.toLowerCase();
    const rows = await query<{
      id: number;
      email: string;
      name: string;
      phone: string;
      role: string;
      password_hash: string | null;
      is_active: boolean;
    }>(
      'SELECT id, email, name, phone, role, password_hash, is_active FROM users WHERE LOWER(email) = $1 LIMIT 1',
      [email]
    );

    if (!rows.length || rows[0].role !== 'ADMIN' || !rows[0].password_hash) {
      return NextResponse.json(
        { error: 'Invalid admin credentials. Make sure you are using admin@rsmoto.in.' },
        { status: 401 }
      );
    }

    if (!rows[0].is_active) {
      return NextResponse.json({ error: 'Admin account is disabled.' }, { status: 403 });
    }

    if (!verifyPassword(parsed.data.password, String(rows[0].password_hash))) {
      return NextResponse.json(
        { error: 'Invalid admin credentials. Make sure you are using admin@rsmoto.in.' },
        { status: 401 }
      );
    }

    await execute('UPDATE users SET last_login_at = NOW() WHERE id = $1', [rows[0].id]);

    const token = await createSessionToken({
      userId: Number(rows[0].id),
      email: String(rows[0].email),
      role: 'ADMIN',
      name: String(rows[0].name || 'RS Moto Admin'),
    });

    const response = NextResponse.json({
      ok: true,
      user: {
        id: Number(rows[0].id),
        email: String(rows[0].email),
        name: String(rows[0].name || 'RS Moto Admin'),
        role: 'ADMIN',
      },
    });
    setSessionCookie(response, token);
    return response;
  } catch (err) {
    console.error('admin-login error:', err);
    return NextResponse.json({ error: 'Login failed.' }, { status: 500 });
  }
}
