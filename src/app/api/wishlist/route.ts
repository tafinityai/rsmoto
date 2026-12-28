import { NextRequest, NextResponse } from 'next/server';
import { execute, query } from '@/lib/db';
import { getSession } from '@/lib/auth';
import type { RowDataPacket } from 'mysql2/promise';

export async function GET() {
  try {
    const session = await getSession();
    if (!session) return NextResponse.json({ items: [] });

    const rows = await query<RowDataPacket[]>(
      `SELECT p.*, c.slug AS category_slug, c.name AS category_name, w.created_at AS wishlisted_at
       FROM wishlists w
       JOIN products p ON p.id = w.product_id
       JOIN categories c ON c.id = p.category_id
       WHERE w.user_id = ?
       ORDER BY w.created_at DESC`,
      [session.userId]
    );
    return NextResponse.json({ items: rows, ids: rows.map((r) => Number(r.id)) });
  } catch (err) {
    console.error('wishlist GET error:', err);
    return NextResponse.json({ items: [], ids: [] });
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await getSession();
    if (!session) return NextResponse.json({ error: 'Please sign in to save items to your wishlist.' }, { status: 401 });

    const body = await req.json();
    const productId = Number(body.productId);
    if (!productId) return NextResponse.json({ error: 'Invalid product' }, { status: 400 });

    const exists = await query<RowDataPacket[]>(
      'SELECT id FROM wishlists WHERE user_id = ? AND product_id = ? LIMIT 1',
      [session.userId, productId]
    );

    if (exists.length) {
      await execute('DELETE FROM wishlists WHERE id = ?', [exists[0].id]);
      return NextResponse.json({ ok: true, wishlisted: false });
    }

    await execute('INSERT IGNORE INTO wishlists (user_id, product_id) VALUES (?, ?)', [
      session.userId,
      productId,
    ]);
    return NextResponse.json({ ok: true, wishlisted: true });
  } catch (err) {
    console.error('wishlist POST error:', err);
    return NextResponse.json({ error: 'Unable to update wishlist' }, { status: 500 });
  }
}
