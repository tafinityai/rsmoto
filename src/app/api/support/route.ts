import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { execute, query } from '@/lib/db';
import { getSession } from '@/lib/auth';
import type { RowDataPacket } from 'mysql2/promise';

export async function GET() {
  try {
    const session = await getSession();
    if (!session) return NextResponse.json({ queries: [] });
    const rows = await query<RowDataPacket[]>(
      'SELECT * FROM support_queries WHERE user_id = ? OR LOWER(email) = ? ORDER BY created_at DESC',
      [session.userId, session.email.toLowerCase()]
    );
    return NextResponse.json({ queries: rows });
  } catch (err) {
    console.error('support GET error:', err);
    return NextResponse.json({ queries: [] });
  }
}

const schema = z.object({
  name: z.string().trim().min(2, 'Please enter your name'),
  email: z.string().trim().email('Please enter a valid email'),
  phone: z.string().trim().max(40).optional().default(''),
  subject: z.string().trim().min(3, 'Please enter a subject').max(220),
  message: z.string().trim().min(8, 'Please share a bit more detail').max(3000),
});

export async function POST(req: NextRequest) {
  try {
    const parsed = schema.safeParse(await req.json());
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.issues[0]?.message || 'Invalid submission' }, { status: 400 });
    }
    const session = await getSession();
    const d = parsed.data;
    const ticket = `TKT-${new Date().getFullYear()}-${String(Math.floor(100 + Math.random() * 900))}${String(Date.now()).slice(-2)}`;

    const res = await execute(
      `INSERT INTO support_queries (ticket_number, user_id, name, email, phone, subject, message, status, priority)
       VALUES (?, ?, ?, ?, ?, ?, ?, 'OPEN', 'MEDIUM')`,
      [ticket, session ? session.userId : null, d.name, d.email.toLowerCase(), d.phone, d.subject, d.message]
    );

    return NextResponse.json(
      { ok: true, id: res.insertId, ticket_number: ticket, message: 'Support query submitted successfully.' },
      { status: 201 }
    );
  } catch (err) {
    console.error('support POST error:', err);
    return NextResponse.json({ error: 'Unable to submit query right now.' }, { status: 500 });
  }
}
