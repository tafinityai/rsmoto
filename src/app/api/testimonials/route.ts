import { NextResponse } from 'next/server';
import { query } from '@/lib/db';

export async function GET() {
  try {
    const rows = await query(
      'SELECT * FROM testimonials WHERE is_active = TRUE ORDER BY is_featured DESC, sort_order ASC, id DESC'
    );
    return NextResponse.json({ testimonials: rows });
  } catch (err) {
    console.error('testimonials GET error:', err);
    return NextResponse.json({ testimonials: [] });
  }
}
