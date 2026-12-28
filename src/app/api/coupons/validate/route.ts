import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { query } from '@/lib/db';
import type { RowDataPacket } from 'mysql2/promise';

const schema = z.object({
  code: z.string().trim().min(2),
  subtotal: z.number().min(0),
});

export async function POST(req: NextRequest) {
  try {
    const parsed = schema.safeParse(await req.json());
    if (!parsed.success) {
      return NextResponse.json({ error: 'Enter a valid coupon code' }, { status: 400 });
    }

    const code = parsed.data.code.toUpperCase();
    const subtotal = parsed.data.subtotal;

    const rows = await query<RowDataPacket[]>(
      'SELECT * FROM coupons WHERE UPPER(code) = ? LIMIT 1',
      [code]
    );
    if (!rows.length) {
      return NextResponse.json({ error: 'Coupon code not found.' }, { status: 404 });
    }

    const c = rows[0];
    if (!c.is_active) {
      return NextResponse.json({ error: 'This coupon is no longer active.' }, { status: 400 });
    }
    if (c.expires_at && new Date(c.expires_at).getTime() < Date.now()) {
      return NextResponse.json({ error: 'This coupon has expired.' }, { status: 400 });
    }
    if (c.usage_limit !== null && Number(c.used_count) >= Number(c.usage_limit)) {
      return NextResponse.json({ error: 'Coupon usage limit reached.' }, { status: 400 });
    }
    if (subtotal < Number(c.min_order_amount)) {
      return NextResponse.json(
        { error: `Minimum order of ₹${Number(c.min_order_amount).toLocaleString('en-IN')} required for ${c.code}.` },
        { status: 400 }
      );
    }

    let discount = 0;
    if (c.discount_type === 'PERCENT') {
      discount = Math.round((subtotal * Number(c.discount_value)) / 100);
      if (c.max_discount !== null && discount > Number(c.max_discount)) {
        discount = Number(c.max_discount);
      }
    } else {
      discount = Math.min(subtotal, Number(c.discount_value));
    }

    return NextResponse.json({
      ok: true,
      coupon: {
        code: c.code,
        description: c.description,
        discount_type: c.discount_type,
        discount_value: Number(c.discount_value),
        discount_amount: discount,
      },
    });
  } catch (err) {
    console.error('coupon validate error:', err);
    return NextResponse.json({ error: 'Failed to validate coupon.' }, { status: 500 });
  }
}
