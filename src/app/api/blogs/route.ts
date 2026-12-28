import { NextRequest, NextResponse } from 'next/server';
import { query } from '@/lib/db';
import type { RowDataPacket } from 'mysql2/promise';

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const slug = searchParams.get('slug');

    if (slug) {
      const rows = await query<RowDataPacket[]>(
        'SELECT * FROM blogs WHERE slug = ? AND is_published = 1 LIMIT 1',
        [slug]
      );
      if (!rows.length) return NextResponse.json({ error: 'Article not found' }, { status: 404 });
      return NextResponse.json({ post: rows[0] });
    }

    const posts = await query<RowDataPacket[]>(
      'SELECT * FROM blogs WHERE is_published = 1 ORDER BY published_at DESC, id DESC'
    );
    return NextResponse.json({ posts });
  } catch (err) {
    console.error('blogs GET error:', err);
    return NextResponse.json({ posts: [] });
  }
}
