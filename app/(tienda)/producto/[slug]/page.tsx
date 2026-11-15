import Link from 'next/link';
import { Fragment } from 'react';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { all, one } from '@/lib/db';
import { PRODUCT_SELECT, getProducts, productImage } from '@/lib/catalog';
import { getUser } from '@/lib/session';
import { getWishlistIds } from '@/lib/wishlist';
import { store } from '@/lib/config';
import { discountPercent, formatDate, installment, money } from '@/lib/format';
import { submitReview } from '@/app/actions/store';
import type { Product } from '@/lib/types';
import ProductCard from '@/components/ProductCard';
import { BuyBox } from '@/components/CartButtons';
import { UrlMessages } from '@/components/Alert';
import Stars from '@/components/Stars';
import Icon from '@/components/Icon';
import ProductTabs from '@/components/ProductTabs';

// suma dias habiles a una fecha para estimar la entrega
function addBusinessDays(d: Date, n: number): Date {
  const r = new Date(d);
  while (n > 0) { r.setDate(r.getDate() + 1); if (r.getDay() !== 0 && r.getDay() !== 6) n--; }
  return r;
}
const dayFmt = (d: Date) => d.toLocaleDateString('es-CL', { weekday: 'short', day: 'numeric', month: 'short' });

type Props = { params: Promise<{ slug: string }>; searchParams: Promise<Record<string, string | undefined>> };

async function load(slug: string) {
  return one<Product>(`${PRODUCT_SELECT} WHERE p.slug = ? AND p.active = 1`, [decodeURIComponent(slug)]);
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const p = await load((await params).slug);
  return p ? { title: p.name, description: p.short_description ?? undefined } : { title: 'Producto no encontrado' };
}

export default async function ProductPage({ params, searchParams }: Props) {
  const [{ slug }, sp] = await Promise.all([params, searchParams]);
  const product = await load(slug);
  if (!product) notFound();

  const [reviews, related, user, wish] = await Promise.all([
    all<{ id: number; name: string; rating: number; comment: string | null; created_at: Date; user_id: number }>(
      'SELECT r.*, u.name FROM reviews r JOIN users u ON u.id = r.user_id WHERE r.product_id = ? ORDER BY r.created_at DESC', [product.id]),
    getProducts('p.active = 1 AND p.category_id <=> ? AND p.id <> ?', [product.category_id, product.id], 'RAND()', 5),
    getUser(),
    getWishlistIds(),
  ]);
  const mine = user ? reviews.find((r) => r.user_id === user.id) : undefined;
  const off = discountPercent(product);
  const stock = product.stock;
  const avg = Number(product.avg_rating);

  return (
    <section className="container">
      <UrlMessages msg={sp.msg} error={sp.error} />
      <nav className="breadcrumbs">
        <Link href="/">Inicio</Link> / <Link href="/tienda">Tienda</Link>
        {product.category_slug && <> / <Link href={`/tienda?categoria=${product.category_slug}`}>{product.category_name}</Link></>}
        {' '}/ <span>{product.name}</span>
      </nav>

      <div className="product-detail">
        <div className="product-gallery">
          <img src={productImage(product)} alt={product.name} />
          {off > 0 && <span className="tag tag-sale tag-lg">-{off}%</span>}
        </div>
        <div className="product-summary">
          {product.category_name && <span className="product-cat">{product.category_name}</span>}
          <h1>{product.name}</h1>
          <div className="product-rating">
            <Stars rating={avg} />
            <a href="#resenas" className="muted small">{reviews.length} reseña{reviews.length === 1 ? '' : 's'}</a>
            {product.sku && <span className="muted small">· SKU {product.sku}</span>}
          </div>
          <div className="price price-lg">
            <strong>{money(product.price)}</strong>
            {off > 0 && <><del>{money(product.compare_price)}</del><span className="save">Ahorras {money(Number(product.compare_price) - product.price)}</span></>}
          </div>
          <p className="cuotas">Hasta <b>{store.installments} cuotas sin interés de {money(installment(product.price))}</b></p>
          {product.price >= store.freeShippingFrom && <p className="ship-free"><Icon name="truck" size={16} /> Despacho gratis a todo Chile</p>}
          <p className="lead">{product.short_description}</p>
          <div className="stock-line">
            {stock > 5 ? <><span className="dot dot-ok" /> En stock ({stock} disponibles)</>
              : stock > 0 ? <><span className="dot dot-low" /> ¡Quedan solo {stock}!</>
              : <><span className="dot dot-out" /> Agotado</>}
          </div>
          {stock > 0 && (
            <div className="delivery-box">
              <Icon name="truck" size={20} />
              <span>Llega entre el <b>{dayFmt(addBusinessDays(new Date(), 2))}</b> y el <b>{dayFmt(addBusinessDays(new Date(), 4))}</b> a todo Chile.<br />
                <span className="muted small">{product.price >= store.freeShippingFrom ? 'Despacho gratis en este producto.' : `Despacho ${money(store.shippingCost)} · gratis sobre ${money(store.freeShippingFrom)}.`}</span></span>
            </div>
          )}
          {stock > 0 && <BuyBox productId={product.id} stock={stock} inWishlist={wish.has(product.id)} image={productImage(product)} />}
          <ul className="perks">
            <li><Icon name="truck" size={18} /> Envío gratis sobre {money(store.freeShippingFrom)} · despacho en 24–72 h</li>
            <li><Icon name="refresh" size={18} /> Devoluciones gratis dentro de 30 días</li>
            <li><Icon name="shield" size={18} /> Garantía de 6 meses</li>
          </ul>
        </div>
      </div>

      <ProductTabs tabs={[
        { id: 'desc', label: 'Descripción', content: <div className="prose" style={{ whiteSpace: 'pre-line' }}>{product.description}</div> },
        { id: 'spec', label: 'Especificaciones', content: (
          <table className="spec-table"><tbody>
            <tr><th>SKU</th><td>{product.sku ?? '—'}</td></tr>
            <tr><th>Categoría</th><td>{product.category_name ?? '—'}</td></tr>
            <tr><th>Disponibilidad</th><td>{stock > 0 ? `${stock} unidades` : 'Agotado'}</td></tr>
            <tr><th>Garantía</th><td>6 meses con el vendedor</td></tr>
            <tr><th>Condición</th><td>Nuevo</td></tr>
          </tbody></table>
        ) },
        { id: 'ship', label: 'Despacho y devoluciones', content: (
          <ul className="check-list">
            <li>Despacho a todo Chile en 24 a 72 horas hábiles.</li>
            <li>Envío gratis en compras sobre {money(store.freeShippingFrom)}; bajo ese monto cuesta {money(store.shippingCost)}.</li>
            <li>Retiro gratis en tienda eligiendo esa opción al pagar.</li>
            <li>Tienes 30 días para cambios o devoluciones sin costo.</li>
          </ul>
        ) },
      ]} />

      <div className="tabs-panel" id="resenas">
        <h2>Reseñas <span className="muted">({reviews.length})</span></h2>
        <div className="reviews-layout">
          <div className="review-summary">
            <div className="big-rating">{avg.toFixed(1).replace('.', ',')}</div>
            <Stars rating={avg} />
            <p className="muted small">Basado en {reviews.length} reseña{reviews.length === 1 ? '' : 's'}</p>
            {user ? (
              <form action={submitReview} className="form review-form">
                <input type="hidden" name="product_id" value={product.id} />
                <input type="hidden" name="slug" value={product.slug} />
                <div>
                  <span className="small"><b>Tu valoración</b></span><br />
                  <div className="star-input">
                    {[5, 4, 3, 2, 1].map((i) => (
                      <Fragment key={i}>
                        <input type="radio" id={`star${i}`} name="rating" value={i} defaultChecked={(mine?.rating ?? 5) === i} />
                        <label htmlFor={`star${i}`} title={`${i} estrellas`}>★</label>
                      </Fragment>
                    ))}
                  </div>
                </div>
                <label>Comentario<textarea name="comment" rows={3} maxLength={1000} placeholder="¿Qué te pareció?" defaultValue={mine?.comment ?? ''} /></label>
                <button className="btn btn-primary btn-block" type="submit">{mine ? 'Actualizar reseña' : 'Publicar reseña'}</button>
              </form>
            ) : (
              <Link className="btn btn-outline btn-block" href={`/ingresar?next=/producto/${product.slug}`}>Inicia sesión para opinar</Link>
            )}
          </div>
          <div className="review-list">
            {reviews.length === 0 && <p className="muted">Aún no hay reseñas. ¡Sé el primero en opinar!</p>}
            {reviews.map((r) => (
              <div className="review" key={r.id}>
                <div className="review-head">
                  <span className="avatar">{r.name.charAt(0).toUpperCase()}</span>
                  <div><strong>{r.name}</strong><div className="muted small">{formatDate(r.created_at)}</div></div>
                  <Stars rating={r.rating} />
                </div>
                {r.comment && <p>{r.comment}</p>}
              </div>
            ))}
          </div>
        </div>
      </div>

      {related.length > 0 && (
        <section className="section">
          <div className="section-head"><h2>También te puede gustar</h2></div>
          <div className="product-grid">{related.map((p) => <ProductCard key={p.id} p={p} inWishlist={wish.has(p.id)} />)}</div>
        </section>
      )}
    </section>
  );
}
