import { NextResponse } from 'next/server';
import { query } from '@/lib/db';
import { requireAdmin } from '@/lib/auth';
import type { RowDataPacket } from 'mysql2/promise';

export async function GET() {
  try {
    await requireAdmin();

    const [statsRow] = await query<RowDataPacket[]>(`
      SELECT
        (SELECT COUNT(*) FROM products) AS total_products,
        (SELECT COUNT(*) FROM products WHERE is_active = 1) AS active_products,
        (SELECT COUNT(*) FROM products WHERE stock <= 15 AND is_active = 1) AS low_stock_count,
        (SELECT COUNT(*) FROM orders) AS total_orders,
        (SELECT COALESCE(SUM(total_amount), 0) FROM orders WHERE status != 'CANCELLED') AS total_revenue,
        (SELECT COUNT(*) FROM users WHERE role = 'USER') AS total_customers,
        (SELECT COUNT(*) FROM coupons WHERE is_active = 1) AS active_coupons,
        (SELECT COUNT(*) FROM blogs WHERE is_published = 1) AS published_blogs,
        (SELECT COUNT(*) FROM testimonials WHERE is_active = 1) AS active_testimonials,
        (SELECT COUNT(*) FROM support_queries WHERE status IN ('OPEN', 'IN_PROGRESS')) AS open_queries
    `);

    const pipeline = await query<RowDataPacket[]>(`
      SELECT status, COUNT(*) AS count
      FROM orders
      GROUP BY status
    `);

    const recentOrders = await query<RowDataPacket[]>(`
      SELECT id, order_number, shipping_name, shipping_email, status, total_amount, payment_method, created_at
      FROM orders
      ORDER BY created_at DESC
      LIMIT 6
    `);

    const lowStock = await query<RowDataPacket[]>(`
      SELECT id, sku, name, stock, price, image_url
      FROM products
      WHERE is_active = 1 AND stock <= 25
      ORDER BY stock ASC
      LIMIT 8
    `);

    const categoryStats = await query<RowDataPacket[]>(`
      SELECT c.name, c.slug, COUNT(p.id) AS count
      FROM categories c
      LEFT JOIN products p ON p.category_id = c.id
      GROUP BY c.id
      ORDER BY count DESC
    `);

    return NextResponse.json({
      stats: statsRow,
      pipeline,
      recentOrders,
      lowStock,
      categoryStats,
    });
  } catch (err) {
    const msg = err instanceof Error ? err.message : '';
    if (msg === 'UNAUTHORIZED') return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    if (msg === 'FORBIDDEN') return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    console.error('admin overview error:', err);
    return NextResponse.json({ error: 'Failed to load dashboard overview' }, { status: 500 });
  }
}
