import { NextRequest, NextResponse } from 'next/server';
import { execute, query } from '@/lib/db';
import { requireAdmin } from '@/lib/auth';
import type { RowDataPacket } from 'mysql2/promise';

function handleErr(err: unknown) {
  const msg = err instanceof Error ? err.message : '';
  if (msg === 'UNAUTHORIZED') return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  if (msg === 'FORBIDDEN') return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  console.error('admin coupons error:', err);
  return NextResponse.json({ error: 'Coupon operation failed (code may already exist).' }, { status: 400 });
}

export async function GET() {
  try {
    await requireAdmin();
    const rows = await query<RowDataPacket[]>('SELECT * FROM coupons ORDER BY created_at DESC');
    return NextResponse.json({ coupons: rows });
  } catch (err) {
    return handleErr(err);
  }
}

export async function POST(req: NextRequest) {
  try {
    await requireAdmin();
    const b = await req.json();
    const code = String(b.code || '').trim().toUpperCase();
    if (!code) return NextResponse.json({ error: 'Coupon code is required.' }, { status: 400 });

    const res = await execute(
      `INSERT INTO coupons (code, description, discount_type, discount_value, min_order_amount, max_discount, usage_limit, is_active, expires_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        code,
        String(b.description || '').trim(),
        b.discount_type === 'FLAT' ? 'FLAT' : 'PERCENT',
        Number(b.discount_value || 0),
        Number(b.min_order_amount || 0),
        b.max_discount ? Number(b.max_discount) : null,
        b.usage_limit ? Number(b.usage_limit) : null,
        b.is_active === false ? 0 : 1,
        b.expires_at ? `${String(b.expires_at).slice(0, 10)} 23:59:59` : null,
      ]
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
      `UPDATE coupons SET code=?, description=?, discount_type=?, discount_value=?, min_order_amount=?, max_discount=?, usage_limit=?, is_active=?, expires_at=? WHERE id=?`,
      [
        String(b.code || '').trim().toUpperCase(),
        String(b.description || '').trim(),
        b.discount_type === 'FLAT' ? 'FLAT' : 'PERCENT',
        Number(b.discount_value || 0),
        Number(b.min_order_amount || 0),
        b.max_discount !== '' && b.max_discount !== null && b.max_discount !== undefined ? Number(b.max_discount) : null,
        b.usage_limit !== '' && b.usage_limit !== null && b.usage_limit !== undefined ? Number(b.usage_limit) : null,
        b.is_active ? 1 : 0,
        b.expires_at ? `${String(b.expires_at).slice(0, 10)} 23:59:59` : null,
        id,
      ]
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
    await execute('DELETE FROM coupons WHERE id = ?', [id]);
    return NextResponse.json({ ok: true });
  } catch (err) {
    return handleErr(err);
  }
}
