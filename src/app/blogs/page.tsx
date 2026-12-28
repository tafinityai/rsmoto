import React from 'react';
import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import { query } from '@/lib/db';
import type { BlogPost } from '@/lib/types';
import { formatDate } from '@/lib/format';

export const dynamic = 'force-dynamic';

export default async function BlogsPage() {
  let posts: BlogPost[] = [];
  try {
    posts = (await query(
      'SELECT * FROM blogs WHERE is_published = TRUE ORDER BY published_at DESC, id DESC'
    )) as unknown as BlogPost[];
  } catch (err) {
    console.error('BlogsPage DB error:', err);
  }

  return (
    <div className="min-h-screen pt-20 md:pt-28 pb-16 px-4 md:px-10 w-full mx-auto">
      <div className="max-w-2xl mb-14">
        <p className="text-[11px] font-mono uppercase tracking-[0.26em] text-[#E11D24] mb-2">
          RS Moto Technical Journal
        </p>
        <h1 className="font-display uppercase metallic-text text-[clamp(2rem,4vw,3.6rem)] leading-[1.06]">
          Workshop Guides
        </h1>
        <p className="text-[var(--fg-muted)] text-base mt-4">
          Diagnostics, fitment comparisons, wiring safety, and maintenance insights straight from our EV engineering desk.
        </p>
      </div>

      {posts.length === 0 ? (
        <div className="glass-panel rounded-3xl p-14 text-center text-[var(--fg-muted)]">
          No articles published yet. Create posts inside the CMS Console.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {posts.map((post) => (
            <Link
              key={post.id}
              href={`/blogs/${post.slug}`}
              className="group rounded-3xl border border-[var(--border)] bg-[var(--bg-card)] overflow-hidden flex flex-col hover:border-[var(--border-strong)] hover:shadow-md transition"
            >
              <div className="aspect-[16/10] bg-[#f5f6f8] dark:bg-[#0d0d10] dark:bg-[#0d0d10] overflow-hidden relative">
                <img
                  src={post.cover_image || '/images/hero-scooter-angle.png'}
                  alt={post.title}
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
                <span className="absolute top-3 left-3 px-3 py-1 rounded-full bg-white/95 text-zinc-900 border border-black/10 text-[10px] font-mono uppercase tracking-widest">
                  {post.category}
                </span>
              </div>
              <div className="p-6 flex-1 flex flex-col">
                <div className="text-[11px] font-mono text-[var(--fg-muted)] mb-2">
                  {formatDate(post.published_at)} · {post.read_time}
                </div>
                <h2 className="font-display text-sm md:text-base uppercase leading-[1.35] group-hover:text-[#E11D24] transition mb-3">
                  {post.title}
                </h2>
                <p className="text-sm text-[var(--fg-muted)] line-clamp-3 mb-5">{post.excerpt}</p>
                <span className="mt-auto inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider group-hover:text-[#E11D24] transition">
                  Read Full Article
                  <ArrowUpRight className="w-4 h-4" />
                </span>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
