import { NextRequest, NextResponse } from 'next/server';
import { query } from '@/lib/db';

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const slug = searchParams.get('slug');

    if (slug) {
      const rows = await query('SELECT * FROM blogs WHERE slug = $1 AND is_published = TRUE LIMIT 1', [slug]);
      if (!rows.length) return NextResponse.json({ error: 'Article not found' }, { status: 404 });
      return NextResponse.json({ post: rows[0] });
    }

    const posts = await query('SELECT * FROM blogs WHERE is_published = TRUE ORDER BY published_at DESC, id DESC');
    return NextResponse.json({ posts });
  } catch (err) {
    console.error('blogs GET error:', err);
    return NextResponse.json({ posts: [] });
  }
}
