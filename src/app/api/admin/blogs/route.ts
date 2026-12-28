import { NextRequest, NextResponse } from 'next/server';
import { execute, query } from '@/lib/db';
import { requireAdmin } from '@/lib/auth';
import { slugify } from '@/lib/format';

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
    const rows = await query('SELECT * FROM blogs ORDER BY created_at DESC');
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

    const rows = await query<{ id: number }>(
      `INSERT INTO blogs (slug, title, excerpt, content, cover_image, author, category, read_time, is_published)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9)
       RETURNING id`,
      [
        slug,
        title,
        String(b.excerpt || '').trim(),
        String(b.content || '').trim(),
        String(b.cover_image || '/images/hero-scooter-angle.png').trim(),
        String(b.author || 'RS Moto Engineering').trim(),
        String(b.category || 'Technical').trim(),
        String(b.read_time || '4 min read').trim(),
        b.is_published !== false,
      ]
    );
    return NextResponse.json({ ok: true, id: rows[0]?.id }, { status: 201 });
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
      `UPDATE blogs SET title=$1, excerpt=$2, content=$3, cover_image=$4, author=$5, category=$6, read_time=$7, is_published=$8, updated_at=NOW() WHERE id=$9`,
      [
        String(b.title || '').trim(),
        String(b.excerpt || '').trim(),
        String(b.content || '').trim(),
        String(b.cover_image || '/images/hero-scooter-angle.png').trim(),
        String(b.author || 'RS Moto Engineering').trim(),
        String(b.category || 'Technical').trim(),
        String(b.read_time || '4 min read').trim(),
        Boolean(b.is_published),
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
    await execute('DELETE FROM blogs WHERE id = $1', [id]);
    return NextResponse.json({ ok: true });
  } catch (err) {
    return handleErr(err);
  }
}
