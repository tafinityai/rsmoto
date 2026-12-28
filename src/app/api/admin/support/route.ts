import { NextRequest, NextResponse } from 'next/server';
import { execute, query } from '@/lib/db';
import { requireAdmin } from '@/lib/auth';
import type { RowDataPacket } from 'mysql2/promise';

function handleErr(err: unknown) {
  const msg = err instanceof Error ? err.message : '';
  if (msg === 'UNAUTHORIZED') return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  if (msg === 'FORBIDDEN') return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  console.error('admin support error:', err);
  return NextResponse.json({ error: 'Support operation failed.' }, { status: 500 });
}

export async function GET(req: NextRequest) {
  try {
    await requireAdmin();
    const { searchParams } = new URL(req.url);
    const status = (searchParams.get('status') || '').trim().toUpperCase();
    const where = status && status !== 'ALL' ? 'WHERE status = ?' : '';
    const params = status && status !== 'ALL' ? [status] : [];
    const rows = await query<RowDataPacket[]>(
      `SELECT * FROM support_queries ${where} ORDER BY created_at DESC`,
      params
    );
    return NextResponse.json({ queries: rows });
  } catch (err) {
    return handleErr(err);
  }
}

export async function PATCH(req: NextRequest) {
  try {
    await requireAdmin();
    const b = await req.json();
    const id = Number(b.id);
    if (!id) return NextResponse.json({ error: 'Query ID required' }, { status: 400 });

    const reply = b.admin_reply !== undefined ? String(b.admin_reply).trim() : null;
    await execute(
      `UPDATE support_queries SET
        status = ?,
        priority = ?,
        admin_reply = ?,
        replied_at = CASE WHEN ? IS NOT NULL AND ? != '' THEN NOW() ELSE replied_at END
       WHERE id = ?`,
      [
        ['OPEN', 'IN_PROGRESS', 'RESOLVED', 'CLOSED'].includes(b.status) ? b.status : 'OPEN',
        ['LOW', 'MEDIUM', 'HIGH'].includes(b.priority) ? b.priority : 'MEDIUM',
        reply,
        reply,
        reply,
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
    await execute('DELETE FROM support_queries WHERE id = ?', [id]);
    return NextResponse.json({ ok: true });
  } catch (err) {
    return handleErr(err);
  }
}
