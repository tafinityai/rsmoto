import React from 'react';
import { notFound } from 'next/navigation';
import { query } from '@/lib/db';
import type { Product } from '@/lib/types';
import { ProductDetailClient } from '@/components/ProductDetailClient';

export const dynamic = 'force-dynamic';

export default async function ProductDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  const rows = (await query(
    `SELECT p.*, c.slug AS category_slug, c.name AS category_name
     FROM products p JOIN categories c ON c.id = p.category_id
     WHERE (p.slug = $1 OR UPPER(p.sku) = $2) AND p.is_active = TRUE
     LIMIT 1`,
    [slug, slug.toUpperCase()]
  )) as unknown as Product[];

  if (!rows.length) notFound();

  const product = rows[0];
  const related = (await query(
    `SELECT p.*, c.slug AS category_slug, c.name AS category_name
     FROM products p JOIN categories c ON c.id = p.category_id
     WHERE p.category_id = $1 AND p.id != $2 AND p.is_active = TRUE
     ORDER BY p.is_featured DESC
     LIMIT 4`,
    [product.category_id, product.id]
  )) as unknown as Product[];

  return <ProductDetailClient product={product} related={related} />;
}
