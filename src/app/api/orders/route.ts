import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { query, withTransaction } from '@/lib/db';
import { getSession } from '@/lib/auth';
import type { RowDataPacket, ResultSetHeader } from 'mysql2/promise';

export async function GET() {
  try {
    const session = await getSession();
    if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const orders = await query<RowDataPacket[]>(
      `SELECT * FROM orders WHERE user_id = ? ORDER BY created_at DESC`,
      [session.userId]
    );

    if (!orders.length) {
      return NextResponse.json({ orders: [] });
    }

    const ids = orders.map((o) => Number(o.id));
    const placeholders = ids.map(() => '?').join(',');
    const items = await query<RowDataPacket[]>(
      `SELECT * FROM order_items WHERE order_id IN (${placeholders}) ORDER BY id ASC`,
      ids
    );
    const history = await query<RowDataPacket[]>(
      `SELECT * FROM order_status_history WHERE order_id IN (${placeholders}) ORDER BY created_at ASC, id ASC`,
      ids
    );

    const enriched = orders.map((o) => ({
      ...o,
      items: items.filter((it) => Number(it.order_id) === Number(o.id)),
      history: history.filter((h) => Number(h.order_id) === Number(o.id)),
    }));

    return NextResponse.json({ orders: enriched });
  } catch (err) {
    console.error('orders GET error:', err);
    return NextResponse.json({ error: 'Failed to load orders' }, { status: 500 });
  }
}

const createOrderSchema = z.object({
  items: z
    .array(
      z.object({
        productId: z.number().int().positive(),
        quantity: z.number().int().min(1).max(500),
      })
    )
    .min(1, 'Your cart is empty'),
  couponCode: z.string().trim().optional().nullable(),
  paymentMethod: z.enum(['COD', 'UPI / Online', 'Bank Transfer']).default('COD'),
  shipping: z.object({
    name: z.string().trim().min(2),
    phone: z.string().trim().min(7),
    email: z.string().trim().email(),
    address: z.string().trim().min(5),
    city: z.string().trim().min(2),
    state: z.string().trim().min(2),
    pincode: z.string().trim().min(4),
  }),
  notes: z.string().trim().max(500).optional().default(''),
});

export async function POST(req: NextRequest) {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ error: 'Please sign in with Email OTP to place your order.' }, { status: 401 });
    }

    const parsed = createOrderSchema.safeParse(await req.json());
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.issues[0]?.message || 'Invalid order details' }, { status: 400 });
    }

    const { items: reqItems, couponCode, paymentMethod, shipping, notes } = parsed.data;

    const result = await withTransaction(async (conn) => {
      const productIds = reqItems.map((i) => i.productId);
      const placeholders = productIds.map(() => '?').join(',');
      const [dbProducts] = await conn.query<RowDataPacket[]>(
        `SELECT id, sku, name, price, stock, image_url FROM products WHERE id IN (${placeholders}) AND is_active = 1 FOR UPDATE`,
        productIds
      );
      const productMap = new Map(dbProducts.map((p) => [Number(p.id), p]));

      let subtotal = 0;
      const lineItems: Array<{
        product_id: number;
        sku: string;
        product_name: string;
        image_url: string;
        unit_price: number;
        quantity: number;
        line_total: number;
      }> = [];

      for (const reqItem of reqItems) {
        const p = productMap.get(reqItem.productId);
        if (!p) throw new Error(`Product ID ${reqItem.productId} is unavailable.`);
        if (Number(p.stock) < reqItem.quantity) {
          throw new Error(`Insufficient stock for ${p.name} (Available: ${p.stock}).`);
        }
        const unitPrice = Number(p.price);
        const lineTotal = unitPrice * reqItem.quantity;
        subtotal += lineTotal;
        lineItems.push({
          product_id: Number(p.id),
          sku: String(p.sku),
          product_name: String(p.name),
          image_url: String(p.image_url),
          unit_price: unitPrice,
          quantity: reqItem.quantity,
          line_total: lineTotal,
        });
      }

      // Coupon validation inside transaction
      let appliedCode: string | null = null;
      let discountAmount = 0;
      if (couponCode) {
        const codeUpper = couponCode.toUpperCase();
        const [cRows] = await conn.query<RowDataPacket[]>(
          `SELECT * FROM coupons WHERE UPPER(code) = ? FOR UPDATE`,
          [codeUpper]
        );
        if (cRows.length) {
          const c = cRows[0];
          const validActive = Boolean(c.is_active);
          const notExpired = !c.expires_at || new Date(c.expires_at).getTime() >= Date.now();
          const withinLimit = c.usage_limit === null || Number(c.used_count) < Number(c.usage_limit);
          const meetsMin = subtotal >= Number(c.min_order_amount);
          if (validActive && notExpired && withinLimit && meetsMin) {
            if (c.discount_type === 'PERCENT') {
              discountAmount = Math.round((subtotal * Number(c.discount_value)) / 100);
              if (c.max_discount !== null && discountAmount > Number(c.max_discount)) {
                discountAmount = Number(c.max_discount);
              }
            } else {
              discountAmount = Math.min(subtotal, Number(c.discount_value));
            }
            appliedCode = String(c.code);
            await conn.execute('UPDATE coupons SET used_count = used_count + 1 WHERE id = ?', [c.id]);
          }
        }
      }

      const shippingAmount = subtotal >= 2500 ? 0 : 120;
      const totalAmount = Math.max(0, subtotal - discountAmount + shippingAmount);
      const orderNumber = `RSM-${new Date().getFullYear()}-${String(Math.floor(1000 + Math.random() * 9000))}${String(Date.now()).slice(-2)}`;
      const eta = new Date(Date.now() + 5 * 86400000).toISOString().slice(0, 10);

      const [orderRes] = await conn.execute<ResultSetHeader>(
        `INSERT INTO orders
          (order_number, user_id, status, payment_status, payment_method, subtotal, discount_amount, shipping_amount, total_amount, coupon_code,
           shipping_name, shipping_phone, shipping_email, shipping_address, shipping_city, shipping_state, shipping_pincode, estimated_delivery, notes)
         VALUES (?, ?, 'PENDING', ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          orderNumber,
          session.userId,
          paymentMethod === 'COD' ? 'COD' : 'PENDING',
          paymentMethod,
          subtotal,
          discountAmount,
          shippingAmount,
          totalAmount,
          appliedCode,
          shipping.name,
          shipping.phone,
          shipping.email,
          shipping.address,
          shipping.city,
          shipping.state,
          shipping.pincode,
          eta,
          notes || null,
        ]
      );

      const orderId = orderRes.insertId;

      for (const li of lineItems) {
        await conn.execute(
          `INSERT INTO order_items (order_id, product_id, sku, product_name, image_url, unit_price, quantity, line_total)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
          [orderId, li.product_id, li.sku, li.product_name, li.image_url, li.unit_price, li.quantity, li.line_total]
        );
        await conn.execute('UPDATE products SET stock = stock - ? WHERE id = ?', [li.quantity, li.product_id]);
      }

      await conn.execute(
        `INSERT INTO order_status_history (order_id, status, note, location, updated_by)
         VALUES (?, 'PENDING', ?, 'Online Store', ?)`,
        [
          orderId,
          `Order placed${appliedCode ? ` with coupon ${appliedCode}` : ''}. Awaiting confirmation.`,
          shipping.name,
        ]
      );

      // Update user's default contact info
      await conn.execute(
        `UPDATE users SET name = COALESCE(NULLIF(name, ''), ?), phone = COALESCE(NULLIF(phone, ''), ?),
         address_line1 = ?, city = ?, state = ?, pincode = ? WHERE id = ?`,
        [shipping.name, shipping.phone, shipping.address, shipping.city, shipping.state, shipping.pincode, session.userId]
      );

      return { id: orderId, order_number: orderNumber, total_amount: totalAmount, status: 'PENDING' };
    });

    return NextResponse.json({ ok: true, order: result }, { status: 201 });
  } catch (err) {
    console.error('orders POST error:', err);
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Unable to place order' },
      { status: 400 }
    );
  }
}
