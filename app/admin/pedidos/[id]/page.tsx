import Link from 'next/link';
import { notFound } from 'next/navigation';
import { all, one, value } from '@/lib/db';
import { productImage } from '@/lib/catalog';
import { orderStatuses, paymentMethods } from '@/lib/config';
import { formatDate, money } from '@/lib/format';
import { setOrderStatus } from '@/app/actions/admin';
import type { Order, OrderItem } from '@/lib/types';
import { UrlMessages } from '@/components/Alert';
import Totals from '@/components/Totals';

export const metadata = { title: 'Pedido' };

export default async function OrderAdmin({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<Record<string, string | undefined>> }) {
  const [{ id }, sp] = await Promise.all([params, searchParams]);
  const order = await one<Order>('SELECT * FROM orders WHERE id = ?', [Number(id)]);
  if (!order) notFound();
  const [items, customerOrders] = await Promise.all([
    all<OrderItem>('SELECT oi.*, p.image, p.slug FROM order_items oi LEFT JOIN products p ON p.id = oi.product_id WHERE oi.order_id = ?', [order.id]),
    order.user_id ? value<number>('SELECT COUNT(*) FROM orders WHERE user_id = ?', [order.user_id]) : Promise.resolve(1),
  ]);

  return (
    <>
      <UrlMessages msg={sp.msg} error={sp.error} />
      <div><Link href="/admin/pedidos" className="muted">← Volver a pedidos</Link></div>
      <div className="grid-2">
        <div className="stack">
          <div className="panel">
            <div className="panel-head"><h3>Pedido {order.order_number}</h3><span className={`badge badge-${order.status}`}>{orderStatuses[order.status]}</span></div>
            <div className="table-wrap">
              <table className="table">
                <thead><tr><th /><th>Producto</th><th className="num">Precio</th><th className="num">Cant.</th><th className="num">Total</th></tr></thead>
                <tbody>
                  {items.map((it) => (
                    <tr key={it.id}>
                      <td><img className="thumb-sm" src={productImage(it)} alt="" /></td>
                      <td>{it.product_name}</td>
                      <td className="num">{money(it.price)}</td>
                      <td className="num">{it.quantity}</td>
                      <td className="num"><strong>{money(it.price * it.quantity)}</strong></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <Totals t={{ subtotal: order.subtotal, discount: order.discount, shipping: order.shipping, total: order.total, couponCode: order.coupon_code }} />
          </div>
          {order.notes && <div className="panel"><h3>Notas del cliente</h3><p className="muted" style={{ whiteSpace: 'pre-line' }}>{order.notes}</p></div>}
        </div>
        <div className="stack">
          <div className="panel">
            <h3>Estado del pedido</h3>
            <form action={setOrderStatus} className="inline-form">
              <input type="hidden" name="id" value={order.id} />
              <select name="status" defaultValue={order.status}>
                {Object.entries(orderStatuses).map(([k, l]) => <option key={k} value={k}>{l}</option>)}
              </select>
              <button className="btn btn-primary" type="submit">Actualizar</button>
            </form>
            <p className="muted small" style={{ marginTop: 10 }}>Al cancelar, el stock se repone automáticamente.</p>
          </div>
          <div className="panel">
            <h3>Cliente</h3>
            <p><strong>{order.customer_name}</strong><br /><a href={`mailto:${order.email}`}>{order.email}</a><br />{order.phone}</p>
            <p className="muted small">{order.user_id ? `Cliente registrado · ${Number(customerOrders)} pedido(s)` : 'Compra como invitado'}</p>
            <h4>Dirección de envío</h4>
            <p className="muted">{order.address}<br />{order.city}</p>
            <h4>Pago</h4>
            <p className="muted">{paymentMethods[order.payment_method]?.label ?? order.payment_method}</p>
            <p className="muted small">Creado: {formatDate(order.created_at, true)}<br />Actualizado: {formatDate(order.updated_at, true)}</p>
          </div>
        </div>
      </div>
    </>
  );
}
