import React from 'react';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft } from 'lucide-react';
import { query } from '@/lib/db';
import type { RowDataPacket } from 'mysql2/promise';
import type { BlogPost } from '@/lib/types';
import { formatDate } from '@/lib/format';

export const dynamic = 'force-dynamic';

export default async function BlogDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const rows = (await query<RowDataPacket[]>(
    'SELECT * FROM blogs WHERE slug = ? AND is_published = 1 LIMIT 1',
    [slug]
  )) as unknown as BlogPost[];
  if (!rows.length) notFound();
  const post = rows[0];

  const blocks = post.content.split(/\n\n+/);

  return (
    <article className="min-h-screen pt-20 md:pt-28 pb-16 px-4 md:px-10 max-w-4xl mx-auto">
      <Link
        href="/blogs"
        className="inline-flex items-center gap-2 text-xs font-mono uppercase tracking-widest text-[var(--fg-muted)] hover:text-[#E11D24] mb-8 transition"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to Journal
      </Link>

      <div className="space-y-4 mb-10">
        <div className="flex flex-wrap items-center gap-3 text-xs font-mono text-[var(--fg-muted)]">
          <span className="px-3 py-1 rounded-full bg-[#E11D24]/15 border border-[#E11D24]/30 text-[#E11D24] uppercase tracking-widest">
            {post.category}
          </span>
          <span>{formatDate(post.published_at)}</span>
          <span>·</span>
          <span>{post.read_time}</span>
          <span>·</span>
          <span>{post.author}</span>
        </div>
        <h1 className="font-display font-extrabold uppercase metallic-text text-[clamp(2.4rem,5vw,4.4rem)] leading-[0.95]">
          {post.title}
        </h1>
        <p className="text-lg text-[var(--fg-muted)] leading-relaxed">{post.excerpt}</p>
      </div>

      <div className="aspect-[16/9] rounded-[2rem] overflow-hidden border border-[var(--border)] mb-12 bg-[#f5f6f8]">
        <img
          src={post.cover_image || '/images/hero-scooter-angle.jpg'}
          alt={post.title}
          className="w-full h-full object-cover"
        />
      </div>

      <div className="space-y-6 text-[16px] leading-relaxed text-[var(--fg)]/90">
        {blocks.map((block, i) => {
          if (block.startsWith('### ')) {
            return (
              <h2 key={i} className="font-display text-3xl uppercase font-bold pt-4 text-[var(--fg)]">
                {block.replace(/^###\s+/, '')}
              </h2>
            );
          }
          if (block.startsWith('## ')) {
            return (
              <h2 key={i} className="font-display text-3xl uppercase font-bold pt-4 text-[var(--fg)]">
                {block.replace(/^##\s+/, '')}
              </h2>
            );
          }
          return <p key={i}>{block}</p>;
        })}
      </div>
    </article>
  );
}
