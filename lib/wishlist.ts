import { cache } from 'react';
import { all } from './db';
import { getUser } from './session';

// ids de productos favoritos del usuario actual
export const getWishlistIds = cache(async (): Promise<Set<number>> => {
  const user = await getUser();
  if (!user) return new Set();
  const rows = await all<{ product_id: number }>('SELECT product_id FROM wishlist WHERE user_id = ?', [user.id]);
  return new Set(rows.map((r) => r.product_id));
});
