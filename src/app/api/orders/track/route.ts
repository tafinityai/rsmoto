import { NextRequest, NextResponse } from 'next/server';
import { query } from '@/lib/db';
import { getSession } from '@/lib/auth';
import type { RowDataPacket } from 'mysql2/promise';

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const orderNumber = (searchParams.get('orderNumber') || '').trim().toUpperCase();
    const email = (searchParams.get('email') || '').trim().toLowerCase();

    if (!orderNumber) {
      return NextResponse.json({ error: 'Order number is required.' }, { status: 400 });
    }

    const session = await getSession();
    const rows = await query<RowDataPacket[]>(
      'SELECT * FROM orders WHERE UPPER(order_number) = ? LIMIT 1',
      [orderNumber]
    );
    if (!rows.length) {
      return NextResponse.json({ error: 'Order not found. Double-check your order number.' }, { status: 404 });
    }

    const order = rows[0];
    const isOwner = session && Number(order.user_id) === session.userId;
    const isAdmin = session && session.role === 'ADMIN';
    const emailMatches = email && String(order.shipping_email).toLowerCase() === email;

    if (!isOwner && !isAdmin && !emailMatches) {
      return NextResponse.json({ error: 'Provide the matching order email to view tracking details.' }, { status: 403 });
    }

    const items = await query<RowDataPacket[]>('SELECT * FROM order_items WHERE order_id = ?', [order.id]);
    const history = await query<RowDataPacket[]>(
      'SELECT * FROM order_status_history WHERE order_id = ? ORDER BY created_at ASC, id ASC',
      [order.id]
    );

    return NextResponse.json({ order: { ...order, items, history } });
  } catch (err) {
    console.error('order track GET error:', err);
    return NextResponse.json({ error: 'Unable to track order' }, { status: 500 });
  }
}
