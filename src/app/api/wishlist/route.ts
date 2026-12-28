import { NextRequest, NextResponse } from 'next/server';
import { execute, query } from '@/lib/db';
import { getSession } from '@/lib/auth';

export async function GET() {
  try {
    const session = await getSession();
    if (!session) return NextResponse.json({ items: [], ids: [] });

    const rows = await query(
      `SELECT p.*, c.slug AS category_slug, c.name AS category_name, w.created_at AS wishlisted_at
       FROM wishlists w
       JOIN products p ON p.id = w.product_id
       JOIN categories c ON c.id = p.category_id
       WHERE w.user_id = $1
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
    if (!session) {
      return NextResponse.json({ error: 'Please sign in to save items to your wishlist.' }, { status: 401 });
    }

    const body = await req.json();
    const productId = Number(body.productId);
    if (!productId) return NextResponse.json({ error: 'Invalid product' }, { status: 400 });

    const exists = await query<{ id: number }>(
      'SELECT id FROM wishlists WHERE user_id = $1 AND product_id = $2 LIMIT 1',
      [session.userId, productId]
    );

    if (exists.length) {
      await execute('DELETE FROM wishlists WHERE id = $1', [exists[0].id]);
      return NextResponse.json({ ok: true, wishlisted: false });
    }

    await execute(
      'INSERT INTO wishlists (user_id, product_id) VALUES ($1, $2) ON CONFLICT (user_id, product_id) DO NOTHING',
      [session.userId, productId]
    );
    return NextResponse.json({ ok: true, wishlisted: true });
  } catch (err) {
    console.error('wishlist POST error:', err);
    return NextResponse.json({ error: 'Unable to update wishlist' }, { status: 500 });
  }
}
