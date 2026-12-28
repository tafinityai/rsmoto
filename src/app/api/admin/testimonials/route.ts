import { NextRequest, NextResponse } from 'next/server';
import { execute, query } from '@/lib/db';
import { requireAdmin } from '@/lib/auth';
import type { RowDataPacket } from 'mysql2/promise';

function handleErr(err: unknown) {
  const msg = err instanceof Error ? err.message : '';
  if (msg === 'UNAUTHORIZED') return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  if (msg === 'FORBIDDEN') return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  console.error('admin testimonials error:', err);
  return NextResponse.json({ error: 'Testimonial operation failed.' }, { status: 400 });
}

export async function GET() {
  try {
    await requireAdmin();
    const rows = await query<RowDataPacket[]>(
      'SELECT * FROM testimonials ORDER BY sort_order ASC, created_at DESC'
    );
    return NextResponse.json({ testimonials: rows });
  } catch (err) {
    return handleErr(err);
  }
}

export async function POST(req: NextRequest) {
  try {
    await requireAdmin();
    const b = await req.json();
    const author = String(b.author_name || '').trim();
    const quote = String(b.quote || '').trim();
    if (!author || !quote) return NextResponse.json({ error: 'Author and quote are required.' }, { status: 400 });

    const res = await execute(
      `INSERT INTO testimonials (author_name, author_role, location, rating, quote, is_featured, is_active, sort_order)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        author,
        String(b.author_role || 'EV Workshop Partner').trim(),
        String(b.location || 'India').trim(),
        Math.min(5, Math.max(1, Number(b.rating || 5))),
        quote,
        b.is_featured === false ? 0 : 1,
        b.is_active === false ? 0 : 1,
        Number(b.sort_order || 10),
      ]
    );
    return NextResponse.json({ ok: true, id: res.insertId }, { status: 201 });
  } catch (err) {
    return handleErr(err);
  }
}

export async function PATCH(req: NextRequest) {
  try {
    await requireAdmin();
    const b = await req.json();
    const id = Number(b.id);
    if (!id) return NextResponse.json({ error: 'ID required' }, { status: 400 });

    await execute(
      `UPDATE testimonials SET author_name=?, author_role=?, location=?, rating=?, quote=?, is_featured=?, is_active=?, sort_order=? WHERE id=?`,
      [
        String(b.author_name || '').trim(),
        String(b.author_role || '').trim(),
        String(b.location || '').trim(),
        Math.min(5, Math.max(1, Number(b.rating || 5))),
        String(b.quote || '').trim(),
        b.is_featured ? 1 : 0,
        b.is_active ? 1 : 0,
        Number(b.sort_order || 0),
        id,
      ]
    );
    return NextResponse.json({ ok: true });
  } catch (err) {
    return handleErr(err);
  }
}

export async function DELETE(req: NextRequest) {
  try {
    await requireAdmin();
    const id = Number(new URL(req.url).searchParams.get('id'));
    if (!id) return NextResponse.json({ error: 'ID required' }, { status: 400 });
    await execute('DELETE FROM testimonials WHERE id = ?', [id]);
    return NextResponse.json({ ok: true });
  } catch (err) {
    return handleErr(err);
  }
}
