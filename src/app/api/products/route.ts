import { NextRequest, NextResponse } from 'next/server';
import { query } from '@/lib/db';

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

    const where: string[] = ['p.is_active = TRUE'];
    const params: unknown[] = [];

    if (q) {
      params.push(`%${q}%`);
      const i = params.length;
      where.push(`(p.name ILIKE $${i} OR p.sku ILIKE $${i} OR p.description ILIKE $${i})`);
    }
    if (category && category !== 'all') {
      params.push(category);
      where.push(`c.slug = $${params.length}`);
    }
    if (featured === '1' || featured === 'true') where.push('p.is_featured = TRUE');
    if (inStock === '1' || inStock === 'true') where.push('p.stock > 0');

    const whereSql = `WHERE ${where.join(' AND ')}`;

    let orderSql = 'ORDER BY COALESCE(p.pdf_page, 9999) ASC, p.id ASC';
    if (sort === 'price_asc') orderSql = 'ORDER BY p.price ASC, p.id ASC';
    else if (sort === 'price_desc') orderSql = 'ORDER BY p.price DESC, p.id ASC';
    else if (sort === 'name_asc') orderSql = 'ORDER BY p.name ASC';
    else if (sort === 'newest') orderSql = 'ORDER BY p.created_at DESC, p.id DESC';

    const countRows = await query<{ total: number }>(
      `SELECT COUNT(*) AS total FROM products p JOIN categories c ON c.id = p.category_id ${whereSql}`,
      params
    );
    const total = Number(countRows[0]?.total || 0);

    const rows = await query(
      `SELECT p.*, c.slug AS category_slug, c.name AS category_name
       FROM products p
       JOIN categories c ON c.id = p.category_id
       ${whereSql}
       ${orderSql}
       LIMIT $${params.length + 1} OFFSET $${params.length + 2}`,
      [...params, limit, offset]
    );

    const categories = await query(
      `SELECT c.*, COUNT(CASE WHEN p.is_active = TRUE THEN 1 END) AS product_count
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
    return NextResponse.json(
      { error: 'Database unavailable. Configure DATABASE_URL for Supabase PostgreSQL.' },
      { status: 500 }
    );
  }
}
