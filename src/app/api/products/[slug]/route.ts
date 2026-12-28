import { NextRequest, NextResponse } from 'next/server';
import { query } from '@/lib/db';
import type { RowDataPacket } from 'mysql2/promise';

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ slug: string }> }
) {
  try {
    const { slug } = await context.params;
    const rows = await query<RowDataPacket[]>(
      `SELECT p.*, c.slug AS category_slug, c.name AS category_name
       FROM products p
       JOIN categories c ON c.id = p.category_id
       WHERE (p.slug = ? OR p.sku = ?) AND p.is_active = 1
       LIMIT 1`,
      [slug, slug.toUpperCase()]
    );

    if (!rows.length) {
      return NextResponse.json({ error: 'Product not found' }, { status: 404 });
    }

    const product = rows[0];
    const related = await query<RowDataPacket[]>(
      `SELECT p.*, c.slug AS category_slug, c.name AS category_name
       FROM products p
       JOIN categories c ON c.id = p.category_id
       WHERE p.category_id = ? AND p.id != ? AND p.is_active = 1
       ORDER BY p.is_featured DESC, RAND()
       LIMIT 4`,
      [product.category_id, product.id]
    );

    return NextResponse.json({ product, related });
  } catch (err) {
    console.error('product detail GET error:', err);
    return NextResponse.json({ error: 'Failed to load product' }, { status: 500 });
  }
}
