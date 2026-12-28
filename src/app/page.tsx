import React from 'react';
import { query } from '@/lib/db';
import type { RowDataPacket } from 'mysql2/promise';
import type { Product, Category, BlogPost, Testimonial, Coupon } from '@/lib/types';
import { LandingClient } from '@/components/LandingClient';

export const dynamic = 'force-dynamic';

export default async function HomePage() {
  let featuredProducts: Product[] = [];
  let categories: Category[] = [];
  let testimonials: Testimonial[] = [];
  let blogs: BlogPost[] = [];
  let activeCoupon: Coupon | null = null;
  let totalProducts = 493;

  try {
    const [countRow] = await query<RowDataPacket[]>('SELECT COUNT(*) AS cnt FROM products WHERE is_active = 1');
    totalProducts = Number(countRow?.cnt || 0);

    featuredProducts = (await query<RowDataPacket[]>(
      `SELECT p.*, c.slug AS category_slug, c.name AS category_name
       FROM products p JOIN categories c ON c.id = p.category_id
       WHERE p.is_active = 1
       ORDER BY p.is_featured DESC, COALESCE(p.pdf_page, 9999) ASC
       LIMIT 8`
    )) as unknown as Product[];

    categories = (await query<RowDataPacket[]>(
      `SELECT * FROM categories ORDER BY sort_order ASC`
    )) as unknown as Category[];

    testimonials = (await query<RowDataPacket[]>(
      `SELECT * FROM testimonials WHERE is_active = 1 ORDER BY is_featured DESC, sort_order ASC LIMIT 4`
    )) as unknown as Testimonial[];

    blogs = (await query<RowDataPacket[]>(
      `SELECT * FROM blogs WHERE is_published = 1 ORDER BY published_at DESC LIMIT 3`
    )) as unknown as BlogPost[];

    const couponRows = await query<RowDataPacket[]>(
      `SELECT * FROM coupons WHERE is_active = 1 AND (expires_at IS NULL OR expires_at > NOW()) ORDER BY discount_value DESC LIMIT 1`
    );
    activeCoupon = (couponRows[0] as unknown as Coupon) || null;
  } catch (err) {
    console.error('HomePage DB load fallback:', err);
  }

  return (
    <LandingClient
      featuredProducts={featuredProducts}
      categories={categories}
      testimonials={testimonials}
      blogs={blogs}
      activeCoupon={activeCoupon}
      totalProducts={totalProducts}
    />
  );
}
