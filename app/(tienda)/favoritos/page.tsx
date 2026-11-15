import Link from 'next/link';
import type { Metadata } from 'next';
import { requireUser } from '@/lib/session';
import { getProducts } from '@/lib/catalog';
import ProductCard from '@/components/ProductCard';
import Icon from '@/components/Icon';

export const metadata: Metadata = { title: 'Mis favoritos' };

export default async function WishlistPage() {
  const user = await requireUser('/favoritos');
  const products = await getProducts('p.active = 1 AND p.id IN (SELECT product_id FROM wishlist WHERE user_id = ?)', [user.id], 'p.name', 100);
  return (
    <>
      <section className="container page-head">
        <h1>Mis favoritos</h1>
        <p className="muted">{products.length} producto{products.length === 1 ? '' : 's'} guardado{products.length === 1 ? '' : 's'}</p>
      </section>
      <section className="container">
        {products.length ? (
          <div className="product-grid">{products.map((p) => <ProductCard key={p.id} p={p} inWishlist />)}</div>
        ) : (
          <div className="empty">
            <div className="empty-icon"><Icon name="heart" size={32} /></div>
            <h3>Aún no tienes favoritos</h3>
            <p className="muted">Toca el corazón en cualquier producto para guardarlo aquí.</p>
            <Link className="btn btn-primary" href="/tienda">Explorar productos</Link>
          </div>
        )}
      </section>
    </>
  );
}
