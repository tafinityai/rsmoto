import React, { Suspense } from 'react';
import { query } from '@/lib/db';
import type { Product, Category } from '@/lib/types';
import { ProductsClient } from '@/components/ProductsClient';

export const dynamic = 'force-dynamic';

export default async function ProductsPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; category?: string; sort?: string; inStock?: string; page?: string }>;
}) {
  const sp = await searchParams;
  const q = (sp.q || '').trim();
  const category = (sp.category || 'all').trim();
  const sort = sp.sort || 'catalogue';
  const inStock = sp.inStock === '1';
  const page = Math.max(1, Number(sp.page || 1));
  const limit = 24;
  const offset = (page - 1) * limit;

  let items: Product[] = [];
  let categories: Category[] = [];
  let total = 0;

  try {
    const where: string[] = ['p.is_active = TRUE'];
    const params: unknown[] = [];

    if (q) {
      params.push(`%${q}%`);
      const i = params.length;
      where.push(`(p.name ILIKE $${i} OR p.sku ILIKE $${i} OR p.description ILIKE $${i})`);
    }
    if (category && category !== 'all') {
      params.push(category);
      where.push(`c.slug = $${params.length}`);
    }
    if (inStock) {
      where.push('p.stock > 0');
    }
    const whereSql = `WHERE ${where.join(' AND ')}`;

    let orderSql = 'ORDER BY COALESCE(p.pdf_page, 9999) ASC, p.id ASC';
    if (sort === 'price_asc') orderSql = 'ORDER BY p.price ASC';
    else if (sort === 'price_desc') orderSql = 'ORDER BY p.price DESC';
    else if (sort === 'name_asc') orderSql = 'ORDER BY p.name ASC';
    else if (sort === 'newest') orderSql = 'ORDER BY p.created_at DESC';

    const [countRow] = await query<{ total: number }>(
      `SELECT COUNT(*) AS total FROM products p JOIN categories c ON c.id = p.category_id ${whereSql}`,
      params
    );
    total = Number(countRow?.total || 0);

    items = (await query(
      `SELECT p.*, c.slug AS category_slug, c.name AS category_name
       FROM products p JOIN categories c ON c.id = p.category_id
       ${whereSql} ${orderSql} LIMIT $${params.length + 1} OFFSET $${params.length + 2}`,
      [...params, limit, offset]
    )) as unknown as Product[];

    categories = (await query(
      `SELECT c.*, COUNT(CASE WHEN p.is_active = TRUE THEN 1 END) AS product_count
       FROM categories c LEFT JOIN products p ON p.category_id = c.id
       GROUP BY c.id ORDER BY c.sort_order ASC`
    )) as unknown as Category[];
  } catch (err) {
    console.error('ProductsPage DB error:', err);
  }

  return (
    <Suspense fallback={<div className="pt-32 px-12 text-center">Loading catalogue...</div>}>
      <ProductsClient
        initialProducts={items}
        initialCategories={categories}
        initialTotal={total}
        initialTotalPages={Math.max(1, Math.ceil(total / limit))}
      />
    </Suspense>
  );
}
