import { NextRequest, NextResponse } from 'next/server';
import { execute, query } from '@/lib/db';
import { requireAdmin } from '@/lib/auth';
import { slugify } from '@/lib/format';
import type { RowDataPacket } from 'mysql2/promise';

function handleAuthError(err: unknown) {
  const msg = err instanceof Error ? err.message : '';
  if (msg === 'UNAUTHORIZED') return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  if (msg === 'FORBIDDEN') return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  console.error('admin products error:', err);
  return NextResponse.json({ error: 'Database operation failed' }, { status: 500 });
}

export async function GET(req: NextRequest) {
  try {
    await requireAdmin();
    const { searchParams } = new URL(req.url);
    const q = (searchParams.get('q') || '').trim();
    const category = (searchParams.get('category') || '').trim();
    const status = (searchParams.get('status') || 'all').trim();
    const page = Math.max(1, Number(searchParams.get('page') || 1));
    const limit = Math.min(100, Math.max(1, Number(searchParams.get('limit') || 30)));
    const offset = (page - 1) * limit;

    const where: string[] = [];
    const params: unknown[] = [];

    if (q) {
      where.push('(p.name LIKE ? OR p.sku LIKE ?)');
      params.push(`%${q}%`, `%${q}%`);
    }
    if (category && category !== 'all') {
      where.push('c.slug = ?');
      params.push(category);
    }
    if (status === 'active') where.push('p.is_active = 1');
    if (status === 'inactive') where.push('p.is_active = 0');
    if (status === 'low') where.push('p.stock <= 20');
    if (status === 'featured') where.push('p.is_featured = 1');

    const whereSql = where.length ? `WHERE ${where.join(' AND ')}` : '';
    const countRows = await query<RowDataPacket[]>(
      `SELECT COUNT(*) AS total FROM products p JOIN categories c ON c.id = p.category_id ${whereSql}`,
      params
    );
    const rows = await query<RowDataPacket[]>(
      `SELECT p.*, c.name AS category_name, c.slug AS category_slug
       FROM products p
       JOIN categories c ON c.id = p.category_id
       ${whereSql}
       ORDER BY COALESCE(p.pdf_page, 9999) ASC, p.id DESC
       LIMIT ? OFFSET ?`,
      [...params, limit, offset]
    );
    const categories = await query<RowDataPacket[]>('SELECT * FROM categories ORDER BY sort_order ASC, name ASC');

    return NextResponse.json({
      items: rows,
      total: Number(countRows[0]?.total || 0),
      page,
      limit,
      totalPages: Math.max(1, Math.ceil(Number(countRows[0]?.total || 0) / limit)),
      categories,
    });
  } catch (err) {
    return handleAuthError(err);
  }
}

export async function POST(req: NextRequest) {
  try {
    await requireAdmin();
    const body = await req.json();
    const name = String(body.name || '').trim();
    const sku = String(body.sku || `RSM-${Date.now().toString().slice(-4)}`).trim().toUpperCase();
    const categoryId = Number(body.category_id);
    if (!name || !categoryId) {
      return NextResponse.json({ error: 'Name and category are required.' }, { status: 400 });
    }
    const slug = `${slugify(name)}-${Date.now().toString().slice(-4)}`;
    const price = Number(body.price || 0);
    const comparePrice = body.compare_price ? Number(body.compare_price) : null;
    const stock = Number(body.stock ?? 25);
    const imageUrl = String(body.image_url || '/images/hero-scooter-angle.jpg').trim();
    const catalogueImageUrl = body.catalogue_image_url ? String(body.catalogue_image_url).trim() : null;
    const description = String(body.description || `${name} — OEM-grade EV spare part from RS MOTO LLP.`).trim();
    const isFeatured = body.is_featured ? 1 : 0;
    const isActive = body.is_active === false ? 0 : 1;

    const res = await execute(
      `INSERT INTO products (sku, slug, name, category_id, description, specs_json, price, compare_price, stock, moq, image_url, catalogue_image_url, is_featured, is_active, price_verified)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1)`,
      [
        sku,
        slug,
        name,
        categoryId,
        description,
        JSON.stringify({ Brand: 'RS MOTO LLP', SKU: sku, 'Quality Grade': 'OEM Replacement' }),
        price,
        comparePrice,
        stock,
        Number(body.moq || 1),
        imageUrl,
        catalogueImageUrl,
        isFeatured,
        isActive,
      ]
    );
    return NextResponse.json({ ok: true, id: res.insertId }, { status: 201 });
  } catch (err) {
    return handleAuthError(err);
  }
}

export async function PATCH(req: NextRequest) {
  try {
    await requireAdmin();
    const body = await req.json();
    const id = Number(body.id);
    if (!id) return NextResponse.json({ error: 'Product ID required' }, { status: 400 });

    await execute(
      `UPDATE products SET
        sku = ?, name = ?, category_id = ?, description = ?,
        price = ?, compare_price = ?, stock = ?, moq = ?,
        image_url = ?, is_featured = ?, is_active = ?, price_verified = 1
       WHERE id = ?`,
      [
        String(body.sku || '').trim().toUpperCase(),
        String(body.name || '').trim(),
        Number(body.category_id),
        String(body.description || '').trim(),
        Number(body.price || 0),
        body.compare_price !== '' && body.compare_price !== null && body.compare_price !== undefined ? Number(body.compare_price) : null,
        Number(body.stock ?? 0),
        Number(body.moq ?? 1),
        String(body.image_url || '').trim(),
        body.is_featured ? 1 : 0,
        body.is_active ? 1 : 0,
        id,
      ]
    );
    return NextResponse.json({ ok: true });
  } catch (err) {
    return handleAuthError(err);
  }
}

export async function DELETE(req: NextRequest) {
  try {
    await requireAdmin();
    const { searchParams } = new URL(req.url);
    const id = Number(searchParams.get('id'));
    if (!id) return NextResponse.json({ error: 'Product ID required' }, { status: 400 });
    await execute('DELETE FROM products WHERE id = ?', [id]);
    return NextResponse.json({ ok: true });
  } catch (err) {
    return handleAuthError(err);
  }
}
