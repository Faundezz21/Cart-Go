import { cache } from 'react';
import { all } from './db';
import type { Category, Product } from './types';

// select base de productos con categoria y valoracion promedio
export const PRODUCT_SELECT = `
  SELECT p.*, c.name AS category_name, c.slug AS category_slug,
         COALESCE(r.avg_rating, 0) AS avg_rating, COALESCE(r.review_count, 0) AS review_count
  FROM products p
  LEFT JOIN categories c ON c.id = p.category_id
  LEFT JOIN (SELECT product_id, AVG(rating) AS avg_rating, COUNT(*) AS review_count FROM reviews GROUP BY product_id) r ON r.product_id = p.id`;

export const getCategories = cache(async (): Promise<Category[]> => {
  return all<Category>(
    `SELECT c.*, (SELECT COUNT(*) FROM products p WHERE p.category_id = c.id AND p.active = 1) AS product_count
     FROM categories c ORDER BY c.name`,
  );
});

export async function getProducts(where: string, params: unknown[] = [], order = 'p.id DESC', limit = 12, offset = 0): Promise<Product[]> {
  const lim = Math.max(1, Math.floor(limit));
  const off = Math.max(0, Math.floor(offset));
  return all<Product>(`${PRODUCT_SELECT} WHERE ${where} ORDER BY ${order} LIMIT ${lim} OFFSET ${off}`, params);
}

// url publica de la imagen de un producto
export function productImage(p: { image?: string | null }): string {
  const img = p.image ? p.image.split(/[\\/]/).pop() : null;
  return img ? `/uploads/products/${encodeURIComponent(img)}` : '/placeholder.svg';
}
