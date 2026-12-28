import { NextRequest, NextResponse } from 'next/server';
import { execute, query } from '@/lib/db';
import { requireAdmin } from '@/lib/auth';

function handleErr(err: unknown) {
  const msg = err instanceof Error ? err.message : '';
  if (msg === 'UNAUTHORIZED') return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  if (msg === 'FORBIDDEN') return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  console.error('admin users error:', err);
  return NextResponse.json({ error: 'User operation failed.' }, { status: 400 });
}

export async function GET(req: NextRequest) {
  try {
    await requireAdmin();
    const q = (new URL(req.url).searchParams.get('q') || '').trim();
    const where = q ? 'WHERE u.email ILIKE $1 OR u.name ILIKE $1 OR u.phone ILIKE $1' : '';
    const params = q ? [`%${q}%`] : [];

    const users = await query(
      `SELECT u.id, u.email, u.name, u.phone, u.role, u.is_active, u.city, u.state, u.last_login_at, u.created_at,
        (SELECT COUNT(*) FROM orders o WHERE o.user_id = u.id) AS order_count,
        (SELECT COALESCE(SUM(o.total_amount), 0) FROM orders o WHERE o.user_id = u.id AND o.status != 'CANCELLED') AS total_spent,
        (SELECT COUNT(*) FROM wishlists w WHERE w.user_id = u.id) AS wishlist_count
       FROM users u
       ${where}
       ORDER BY u.created_at DESC`,
      params
    );

    return NextResponse.json({ users });
  } catch (err) {
    return handleErr(err);
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const admin = await requireAdmin();
    const b = await req.json();
    const id = Number(b.id);
    if (!id) return NextResponse.json({ error: 'User ID required' }, { status: 400 });

    if (id === admin.userId && b.is_active === false) {
      return NextResponse.json({ error: 'You cannot suspend your own admin account.' }, { status: 400 });
    }

    await execute(
      `UPDATE users SET name=$1, phone=$2, role=$3, is_active=$4, updated_at=NOW() WHERE id=$5`,
      [String(b.name || '').trim(), String(b.phone || '').trim(), b.role === 'ADMIN' ? 'ADMIN' : 'USER', Boolean(b.is_active), id]
    );
    return NextResponse.json({ ok: true });
  } catch (err) {
    return handleErr(err);
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const admin = await requireAdmin();
    const id = Number(new URL(req.url).searchParams.get('id'));
    if (!id) return NextResponse.json({ error: 'User ID required' }, { status: 400 });
    if (id === admin.userId) {
      return NextResponse.json({ error: 'Cannot delete the active admin account.' }, { status: 400 });
    }
    await execute('DELETE FROM users WHERE id = $1', [id]);
    return NextResponse.json({ ok: true });
  } catch (err) {
    return handleErr(err);
  }
}
