import { NextRequest, NextResponse } from 'next/server';
import { query } from '@/lib/db';
import type { RowDataPacket } from 'mysql2/promise';

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const q = (searchParams.get('q') || '').trim();
    const category = (searchParams.get('category') || '').trim();
    const featured = searchParams.get('featured');
    const inStock = searchParams.get('inStock');
    const sort = searchParams.get('sort') || 'catalogue';
    const page = Math.max(1, Number(searchParams.get('page') || 1));
    const limit = Math.min(100, Math.max(1, Number(searchParams.get('limit') || 24)));
    const offset = (page - 1) * limit;

    const where: string[] = ['p.is_active = 1'];
    const params: unknown[] = [];

    if (q) {
      where.push('(p.name LIKE ? OR p.sku LIKE ? OR p.description LIKE ?)');
      const like = `%${q}%`;
      params.push(like, like, like);
    }

    if (category && category !== 'all') {
      where.push('c.slug = ?');
      params.push(category);
    }

    if (featured === '1' || featured === 'true') {
      where.push('p.is_featured = 1');
    }

    if (inStock === '1' || inStock === 'true') {
      where.push('p.stock > 0');
    }

    const whereSql = where.length ? `WHERE ${where.join(' AND ')}` : '';

    let orderSql = 'ORDER BY p.pdf_page ASC, p.id ASC';
    switch (sort) {
      case 'price_asc':
        orderSql = 'ORDER BY p.price ASC, p.id ASC';
        break;
      case 'price_desc':
        orderSql = 'ORDER BY p.price DESC, p.id ASC';
        break;
      case 'name_asc':
        orderSql = 'ORDER BY p.name ASC';
        break;
      case 'newest':
        orderSql = 'ORDER BY p.created_at DESC, p.id DESC';
        break;
      default:
        orderSql = 'ORDER BY COALESCE(p.pdf_page, 9999) ASC, p.id ASC';
    }

    const countRows = await query<RowDataPacket[]>(
      `SELECT COUNT(*) AS total FROM products p JOIN categories c ON c.id = p.category_id ${whereSql}`,
      params
    );
    const total = Number(countRows[0]?.total || 0);

    const rows = await query<RowDataPacket[]>(
      `SELECT p.*, c.slug AS category_slug, c.name AS category_name
       FROM products p
       JOIN categories c ON c.id = p.category_id
       ${whereSql}
       ${orderSql}
       LIMIT ? OFFSET ?`,
      [...params, limit, offset]
    );

    const categories = await query<RowDataPacket[]>(
      `SELECT c.*, COUNT(CASE WHEN p.is_active = 1 THEN 1 END) AS product_count
       FROM categories c
       LEFT JOIN products p ON p.category_id = c.id
       GROUP BY c.id
       ORDER BY c.sort_order ASC, c.name ASC`
    );

    return NextResponse.json({
      items: rows,
      total,
      page,
      limit,
      totalPages: Math.max(1, Math.ceil(total / limit)),
      categories,
    });
  } catch (err) {
    console.error('products GET error:', err);
    return NextResponse.json({ error: 'Database unavailable. Make sure MySQL is running and seeded.' }, { status: 500 });
  }
}
