import Link from 'next/link';
import { store } from '@/lib/config';
import { discountPercent, installment, money } from '@/lib/format';
import { productImage } from '@/lib/catalog';
import type { Product } from '@/lib/types';
import { AddToCartButton, WishButton } from './CartButtons';
import Stars from './Stars';
import Icon from './Icon';

export default function ProductCard({ p, inWishlist = false }: { p: Product; inWishlist?: boolean }) {
  const off = discountPercent(p);
  const href = `/producto/${p.slug}`;
  return (
    <article className="product-card">
      <Link className="product-thumb" href={href}>
        <img src={productImage(p)} alt={p.name} loading="lazy" />
        {off > 0 && <span className="tag tag-sale">-{off}%</span>}
        {p.stock <= 0 ? <span className="tag tag-out">Agotado</span>
          : p.stock <= 5 ? <span className="tag tag-low">Últimas {p.stock} unidades</span> : null}
      </Link>
      <WishButton productId={p.id} active={inWishlist} />
      <div className="product-info">
        {p.category_name && <span className="product-cat">{p.category_name}</span>}
        <h3 className="product-name"><Link href={href}>{p.name}</Link></h3>
        <div className="product-rating">
          {Number(p.review_count) > 0
            ? <><Stars rating={Number(p.avg_rating)} /><span className="muted small">({p.review_count})</span></>
            : <span className="muted small">Sin reseñas aún</span>}
        </div>
        <div className="product-bottom">
          <div>
            <div className="price">
              <strong>{money(p.price)}</strong>
              {off > 0 && <del>{money(p.compare_price)}</del>}
            </div>
            <div className="cuotas">Hasta <b>{store.installments} cuotas de {money(installment(p.price))}</b> sin interés</div>
            {p.price >= store.freeShippingFrom && <div className="ship-free"><Icon name="truck" size={14} /> Despacho gratis</div>}
          </div>
          {p.stock > 0 ? <AddToCartButton productId={p.id} image={productImage(p)} /> : <button className="add-btn" type="button" disabled>Sin stock</button>}
        </div>
      </div>
    </article>
  );
}
