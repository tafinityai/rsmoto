import { NextResponse } from 'next/server';
import { query } from '@/lib/db';
import type { RowDataPacket } from 'mysql2/promise';

export async function GET() {
  try {
    const rows = await query<RowDataPacket[]>(
      'SELECT * FROM testimonials WHERE is_active = 1 ORDER BY is_featured DESC, sort_order ASC, id DESC'
    );
    return NextResponse.json({ testimonials: rows });
  } catch (err) {
    console.error('testimonials GET error:', err);
    return NextResponse.json({ testimonials: [] });
  }
}
