import { NextRequest, NextResponse } from 'next/server';
import { execute, query } from '@/lib/db';
import { requireAdmin } from '@/lib/auth';
import { slugify } from '@/lib/format';

function handleErr(err: unknown) {
  const msg = err instanceof Error ? err.message : '';
  if (msg === 'UNAUTHORIZED') return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  if (msg === 'FORBIDDEN') return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  console.error('admin categories error:', err);
  return NextResponse.json({ error: 'Operation failed (ensure category has no linked products before deleting).' }, { status: 400 });
}

export async function GET() {
  try {
    await requireAdmin();
    const rows = await query(`
      SELECT c.*, COUNT(p.id) AS product_count
      FROM categories c
      LEFT JOIN products p ON p.category_id = c.id
      GROUP BY c.id
      ORDER BY c.sort_order ASC, c.name ASC
    `);
    return NextResponse.json({ categories: rows });
  } catch (err) {
    return handleErr(err);
  }
}

export async function POST(req: NextRequest) {
  try {
    await requireAdmin();
    const b = await req.json();
    const name = String(b.name || '').trim();
    if (!name) return NextResponse.json({ error: 'Category name is required' }, { status: 400 });
    const slug = slugify(b.slug || name);
    const rows = await query<{ id: number }>(
      'INSERT INTO categories (slug, name, description, icon_name, sort_order) VALUES ($1,$2,$3,$4,$5) RETURNING id',
      [slug, name, String(b.description || '').trim(), String(b.icon_name || 'Package'), Number(b.sort_order || 20)]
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
      'UPDATE categories SET name=$1, description=$2, icon_name=$3, sort_order=$4 WHERE id=$5',
      [String(b.name || '').trim(), String(b.description || '').trim(), String(b.icon_name || 'Package'), Number(b.sort_order || 0), id]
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
    await execute('DELETE FROM categories WHERE id = $1', [id]);
    return NextResponse.json({ ok: true });
  } catch (err) {
    return handleErr(err);
  }
}
