import { NextRequest, NextResponse } from 'next/server';
import { execute, query } from '@/lib/db';
import { requireAdmin } from '@/lib/auth';
import { slugify } from '@/lib/format';
import type { RowDataPacket } from 'mysql2/promise';

function handleErr(err: unknown) {
  const msg = err instanceof Error ? err.message : '';
  if (msg === 'UNAUTHORIZED') return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  if (msg === 'FORBIDDEN') return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  console.error('admin blogs error:', err);
  return NextResponse.json({ error: 'Blog operation failed.' }, { status: 400 });
}

export async function GET() {
  try {
    await requireAdmin();
    const rows = await query<RowDataPacket[]>('SELECT * FROM blogs ORDER BY created_at DESC');
    return NextResponse.json({ posts: rows });
  } catch (err) {
    return handleErr(err);
  }
}

export async function POST(req: NextRequest) {
  try {
    await requireAdmin();
    const b = await req.json();
    const title = String(b.title || '').trim();
    if (!title) return NextResponse.json({ error: 'Title is required.' }, { status: 400 });
    const slug = `${slugify(b.slug || title)}-${Date.now().toString().slice(-3)}`;

    const res = await execute(
      `INSERT INTO blogs (slug, title, excerpt, content, cover_image, author, category, read_time, is_published)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        slug,
        title,
        String(b.excerpt || '').trim(),
        String(b.content || '').trim(),
        String(b.cover_image || '/images/hero-scooter-angle.jpg').trim(),
        String(b.author || 'RS Moto Engineering').trim(),
        String(b.category || 'Technical').trim(),
        String(b.read_time || '4 min read').trim(),
        b.is_published === false ? 0 : 1,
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
      `UPDATE blogs SET title=?, excerpt=?, content=?, cover_image=?, author=?, category=?, read_time=?, is_published=? WHERE id=?`,
      [
        String(b.title || '').trim(),
        String(b.excerpt || '').trim(),
        String(b.content || '').trim(),
        String(b.cover_image || '/images/hero-scooter-angle.jpg').trim(),
        String(b.author || 'RS Moto Engineering').trim(),
        String(b.category || 'Technical').trim(),
        String(b.read_time || '4 min read').trim(),
        b.is_published ? 1 : 0,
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
    await execute('DELETE FROM blogs WHERE id = ?', [id]);
    return NextResponse.json({ ok: true });
  } catch (err) {
    return handleErr(err);
  }
}
