import { NextRequest, NextResponse } from 'next/server';
import { query, withTransaction } from '@/lib/db';
import { requireAdmin } from '@/lib/auth';

const VALID_STATUSES = new Set([
  'PENDING',
  'CONFIRMED',
  'PACKED',
  'SHIPPED',
  'OUT_FOR_DELIVERY',
  'DELIVERED',
  'CANCELLED',
]);

function handleErr(err: unknown) {
  const msg = err instanceof Error ? err.message : '';
  if (msg === 'UNAUTHORIZED') return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  if (msg === 'FORBIDDEN') return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  console.error('admin orders error:', err);
  return NextResponse.json({ error: 'Order operation failed.' }, { status: 500 });
}

export async function GET(req: NextRequest) {
  try {
    await requireAdmin();
    const { searchParams } = new URL(req.url);
    const status = (searchParams.get('status') || '').trim().toUpperCase();
    const q = (searchParams.get('q') || '').trim();

    const where: string[] = [];
    const params: unknown[] = [];
    if (status && status !== 'ALL' && VALID_STATUSES.has(status)) {
      params.push(status);
      where.push(`o.status = $${params.length}`);
    }
    if (q) {
      params.push(`%${q}%`);
      const i = params.length;
      where.push(`(o.order_number ILIKE $${i} OR o.shipping_name ILIKE $${i} OR o.shipping_email ILIKE $${i} OR COALESCE(o.tracking_number, '') ILIKE $${i})`);
    }

    const whereSql = where.length ? `WHERE ${where.join(' AND ')}` : '';
    const orders = await query(`SELECT o.* FROM orders o ${whereSql} ORDER BY o.created_at DESC LIMIT 200`, params);
    if (!orders.length) return NextResponse.json({ orders: [] });

    const ids = orders.map((o) => Number(o.id));
    const items = await query(`SELECT * FROM order_items WHERE order_id = ANY($1::int[]) ORDER BY id ASC`, [ids]);
    const history = await query(
      `SELECT * FROM order_status_history WHERE order_id = ANY($1::int[]) ORDER BY created_at ASC, id ASC`,
      [ids]
    );

    const enriched = orders.map((o) => ({
      ...o,
      items: items.filter((it) => Number(it.order_id) === Number(o.id)),
      history: history.filter((h) => Number(h.order_id) === Number(o.id)),
    }));

    return NextResponse.json({ orders: enriched });
  } catch (err) {
    return handleErr(err);
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const admin = await requireAdmin();
    const b = await req.json();
    const id = Number(b.id);
    const status = String(b.status || '').toUpperCase();
    if (!id || !VALID_STATUSES.has(status)) {
      return NextResponse.json({ error: 'Valid order ID and status are required.' }, { status: 400 });
    }

    await withTransaction(async (client) => {
      const paymentStatus = ['PENDING', 'PAID', 'COD', 'REFUNDED'].includes(b.payment_status)
        ? b.payment_status
        : status === 'DELIVERED'
        ? 'PAID'
        : null;

      await client.query(
        `UPDATE orders SET
          status = $1,
          payment_status = COALESCE($2, payment_status),
          tracking_number = $3,
          courier_name = $4,
          estimated_delivery = $5,
          updated_at = NOW()
         WHERE id = $6`,
        [
          status,
          paymentStatus,
          b.tracking_number ? String(b.tracking_number).trim() : null,
          b.courier_name ? String(b.courier_name).trim() : null,
          b.estimated_delivery ? String(b.estimated_delivery).slice(0, 10) : null,
          id,
        ]
      );

      const noteText =
        String(b.note || '').trim() || `Order status updated to ${status.replace(/_/g, ' ')}.`;

      await client.query(
        `INSERT INTO order_status_history (order_id, status, note, location, updated_by)
         VALUES ($1,$2,$3,$4,$5)`,
        [id, status, noteText, b.location ? String(b.location).trim() : null, admin.name || admin.email]
      );
    });

    return NextResponse.json({ ok: true });
  } catch (err) {
    return handleErr(err);
  }
}
