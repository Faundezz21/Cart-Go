import Link from 'next/link';
import type { Metadata } from 'next';
import { computeTotals, getCartItems } from '@/lib/cart';
import { productImage } from '@/lib/catalog';
import { store } from '@/lib/config';
import { money } from '@/lib/format';
import { applyCoupon } from '@/app/actions/store';
import { CartQty, RemoveFromCart } from '@/components/CartButtons';
import { UrlMessages } from '@/components/Alert';
import Totals from '@/components/Totals';
import Icon from '@/components/Icon';

export const metadata: Metadata = { title: 'Mi carro' };

export default async function CartPage({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const sp = await searchParams;
  const items = await getCartItems();
  const t = await computeTotals(items);
  const count = items.reduce((a, i) => a + i.quantity, 0);
  const net = t.subtotal - t.discount;
  const missing = Math.max(0, store.freeShippingFrom - net);

  return (
    <>
      <section className="container page-head">
        <h1>Mi carro</h1>
        <p className="muted">{count} artículo{count === 1 ? '' : 's'}</p>
      </section>
      <section className="container">
        <UrlMessages msg={sp.msg} error={sp.error} />
        {items.length === 0 ? (
          <div className="empty">
            <div className="empty-icon"><Icon name="cart" size={32} /></div>
            <h3>Tu carro está vacío</h3>
            <p className="muted">Descubre productos increíbles en nuestra tienda.</p>
            <Link className="btn btn-primary" href="/tienda">Ir a la tienda</Link>
          </div>
        ) : (
          <div className="cart-layout">
            <div>
              {t.shipping > 0 ? (
                <div className="ship-progress">
                  <p>Te faltan <strong>{money(missing)}</strong> para tener envío gratis.</p>
                  <div className="bar"><span style={{ width: `${Math.min(100, Math.round((net / store.freeShippingFrom) * 100))}%` }} /></div>
                </div>
              ) : (
                <div className="ship-progress done"><p>Tu pedido tiene envío gratis.</p></div>
              )}
              <div className="cart-list">
                {items.map((it) => (
                  <div className="cart-item" key={it.id}>
                    <Link href={`/producto/${it.slug}`} className="cart-thumb"><img src={productImage(it)} alt={it.name} /></Link>
                    <div className="cart-item-info">
                      <Link href={`/producto/${it.slug}`} className="cart-item-name">{it.name}</Link>
                      <span className="muted small">{money(it.price)} c/u · {it.stock} disponibles</span>
                    </div>
                    <CartQty productId={it.id} quantity={it.quantity} stock={it.stock} />
                    <strong className="cart-line-total">{money(it.line_total)}</strong>
                    <RemoveFromCart productId={it.id} />
                  </div>
                ))}
              </div>
              <div className="cart-actions">
                <Link className="btn btn-ghost" href="/tienda">← Seguir comprando</Link>
              </div>
            </div>
            <aside className="summary">
              <h3>Resumen del pedido</h3>
              <form action={applyCoupon} className="coupon-form">
                <input type="text" name="coupon" placeholder="Código de descuento" defaultValue={t.coupon?.code ?? ''} aria-label="Cupón" />
                <button className="btn btn-outline" type="submit">{t.coupon ? 'Cambiar' : 'Aplicar'}</button>
              </form>
              {t.couponError && <p className="alert alert-error small">{t.couponError}</p>}
              <Totals t={{ ...t, couponCode: t.coupon?.code }} />
              <Link className="btn btn-primary btn-lg btn-block" href="/checkout">Ir a pagar <Icon name="arrow" size={18} /></Link>
              <p className="muted small center"><Icon name="shield" size={14} /> Compra 100% segura</p>
            </aside>
          </div>
        )}
      </section>
    </>
  );
}
