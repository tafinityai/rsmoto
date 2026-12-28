import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { execute, query } from '@/lib/db';
import { getSession } from '@/lib/auth';
import type { RowDataPacket } from 'mysql2/promise';

export async function GET() {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ user: null });
    }
    const rows = await query<RowDataPacket[]>(
      `SELECT id, email, name, phone, role, address_line1, address_line2, city, state, pincode, last_login_at, created_at
       FROM users WHERE id = ? LIMIT 1`,
      [session.userId]
    );
    if (!rows.length) return NextResponse.json({ user: null });
    return NextResponse.json({ user: rows[0] });
  } catch (err) {
    console.error('auth/me GET error:', err);
    return NextResponse.json({ user: null });
  }
}

const updateSchema = z.object({
  name: z.string().trim().min(1).max(150),
  phone: z.string().trim().max(40).optional().default(''),
  address_line1: z.string().trim().max(255).optional().default(''),
  address_line2: z.string().trim().max(255).optional().default(''),
  city: z.string().trim().max(100).optional().default(''),
  state: z.string().trim().max(100).optional().default(''),
  pincode: z.string().trim().max(20).optional().default(''),
});

export async function PATCH(req: NextRequest) {
  try {
    const session = await getSession();
    if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    const parsed = updateSchema.safeParse(await req.json());
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.issues[0]?.message || 'Invalid input' }, { status: 400 });
    }
    const d = parsed.data;
    await execute(
      `UPDATE users SET name=?, phone=?, address_line1=?, address_line2=?, city=?, state=?, pincode=? WHERE id=?`,
      [d.name, d.phone, d.address_line1, d.address_line2, d.city, d.state, d.pincode, session.userId]
    );
    const rows = await query<RowDataPacket[]>(
      `SELECT id, email, name, phone, role, address_line1, address_line2, city, state, pincode FROM users WHERE id=? LIMIT 1`,
      [session.userId]
    );
    return NextResponse.json({ ok: true, user: rows[0] });
  } catch (err) {
    console.error('auth/me PATCH error:', err);
    return NextResponse.json({ error: 'Failed to update profile' }, { status: 500 });
  }
}
