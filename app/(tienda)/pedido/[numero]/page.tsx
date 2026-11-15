import Link from 'next/link';
import { cookies } from 'next/headers';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { all, one } from '@/lib/db';
import { getUser } from '@/lib/session';
import { productImage } from '@/lib/catalog';
import { orderStatuses, paymentMethods, store } from '@/lib/config';
import { formatDate, money } from '@/lib/format';
import { cancelOrder } from '@/app/actions/store';
import type { Order, OrderItem } from '@/lib/types';
import { UrlMessages } from '@/components/Alert';
import Totals from '@/components/Totals';
import Icon from '@/components/Icon';

export const metadata: Metadata = { title: 'Pedido' };

const STEPS: [string, string][] = [['pending', 'Recibido'], ['paid', 'Pagado'], ['shipped', 'Enviado'], ['delivered', 'Entregado']];

export default async function OrderPage({ params, searchParams }: { params: Promise<{ numero: string }>; searchParams: Promise<Record<string, string | undefined>> }) {
  const [{ numero }, sp] = await Promise.all([params, searchParams]);
  const order = await one<Order>('SELECT * FROM orders WHERE order_number = ?', [decodeURIComponent(numero)]);
  const user = await getUser();
  const placed = ((await cookies()).get('cg_orders')?.value ?? '').split(',');
  // solo lo ve quien hizo el pedido o su duenio
  if (!order || !(placed.includes(order.order_number) || (user && order.user_id === user.id))) notFound();

  const items = await all<OrderItem>('SELECT oi.*, p.slug, p.image FROM order_items oi LEFT JOIN products p ON p.id = oi.product_id WHERE oi.order_id = ?', [order.id]);
  const current = STEPS.findIndex(([k]) => k === order.status);
  const isNew = sp.nuevo === '1';
  const isOwner = user && order.user_id === user.id;

  return (
    <>
      <section className="container page-head">
        {isOwner && <nav className="breadcrumbs"><Link href="/cuenta">Mi cuenta</Link> / <span>{order.order_number}</span></nav>}
        <UrlMessages msg={sp.msg} />
        {isNew ? (
          <div className="success-card" style={{ maxWidth: 'none', marginBottom: 16 }}>
            <div className="success-icon"><Icon name="check" size={36} /></div>
            <h1 style={{ justifyContent: 'center' }}>¡Gracias por tu compra!</h1>
            <p className="muted">Tu pedido <strong>{order.order_number}</strong> fue recibido. Te enviamos el detalle a <strong>{order.email}</strong>.</p>
            {order.payment_method === 'transfer' && (
              <div className="bank-box">
                <h4>Datos para transferencia</h4>
                <p>Banco Cartgo · Cuenta corriente 00-123-45678-9<br />RUT 76.123.456-7 · {store.email}<br />Monto: <strong>{money(order.total)}</strong> · Asunto: {order.order_number}</p>
              </div>
            )}
          </div>
        ) : (
          <h1>Pedido {order.order_number} <span className={`badge badge-${order.status}`}>{orderStatuses[order.status]}</span></h1>
        )}
        <p className="muted">Realizado el {formatDate(order.created_at, true)}</p>
      </section>

      <section className="container">
        {order.status !== 'cancelled' && (
          <ol className="tracker">
            {STEPS.map(([k, label], i) => <li key={k} className={current >= 0 && i <= current ? 'done' : ''}><span>{i + 1}</span>{label}</li>)}
          </ol>
        )}
        <div className="cart-layout">
          <div className="panel">
            <h3>Productos</h3>
            <div className="cart-list">
              {items.map((it) => (
                <div className="cart-item compact" key={it.id}>
                  <span className="cart-thumb"><img src={productImage(it)} alt="" /></span>
                  <div className="cart-item-info">
                    {it.slug ? <Link className="cart-item-name" href={`/producto/${it.slug}`}>{it.product_name}</Link> : <span className="cart-item-name">{it.product_name}</span>}
                    <span className="muted small">{it.quantity} × {money(it.price)}</span>
                  </div>
                  <strong>{money(it.price * it.quantity)}</strong>
                </div>
              ))}
            </div>
          </div>
          <aside className="summary">
            <h3>Resumen</h3>
            <Totals t={{ subtotal: order.subtotal, discount: order.discount, shipping: order.shipping, total: order.total, couponCode: order.coupon_code }} />
            <h4>Envío</h4>
            <p className="muted small">{order.customer_name}<br />{order.address}, {order.city}<br />{order.phone}</p>
            <h4>Pago</h4>
            <p className="muted small">{paymentMethods[order.payment_method]?.label ?? order.payment_method}</p>
            {isOwner && order.status === 'pending' && (
              <form action={cancelOrder}>
                <input type="hidden" name="order_number" value={order.order_number} />
                <button className="btn btn-outline btn-block danger-text" type="submit">Cancelar pedido</button>
              </form>
            )}
            <Link className="btn btn-primary btn-block" href="/tienda">Seguir comprando</Link>
          </aside>
        </div>
      </section>
    </>
  );
}
