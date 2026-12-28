import { NextRequest, NextResponse } from 'next/server';
import { execute, query } from '@/lib/db';
import { requireAdmin } from '@/lib/auth';
import { slugify } from '@/lib/format';
import type { RowDataPacket } from 'mysql2/promise';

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
    const rows = await query<RowDataPacket[]>(`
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
    const res = await execute(
      'INSERT INTO categories (slug, name, description, icon_name, sort_order) VALUES (?, ?, ?, ?, ?)',
      [slug, name, String(b.description || '').trim(), String(b.icon_name || 'Package'), Number(b.sort_order || 20)]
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
      'UPDATE categories SET name=?, description=?, icon_name=?, sort_order=? WHERE id=?',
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
    await execute('DELETE FROM categories WHERE id = ?', [id]);
    return NextResponse.json({ ok: true });
  } catch (err) {
    return handleErr(err);
  }
}
