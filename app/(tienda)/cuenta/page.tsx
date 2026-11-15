import Link from 'next/link';
import type { Metadata } from 'next';
import { all } from '@/lib/db';
import { requireUser } from '@/lib/session';
import { getWishlistIds } from '@/lib/wishlist';
import { orderStatuses } from '@/lib/config';
import { formatDate, money } from '@/lib/format';
import type { Order } from '@/lib/types';
import { PasswordForm, ProfileForm } from '@/components/AuthForms';
import { UrlMessages } from '@/components/Alert';

export const metadata: Metadata = { title: 'Mi cuenta' };

export default async function AccountPage({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const sp = await searchParams;
  const user = await requireUser('/cuenta');
  const [orders, wish] = await Promise.all([
    all<Order & { items: number }>('SELECT o.*, (SELECT SUM(quantity) FROM order_items WHERE order_id = o.id) AS items FROM orders o WHERE o.user_id = ? ORDER BY o.created_at DESC', [user.id]),
    getWishlistIds(),
  ]);
  const spent = orders.filter((o) => o.status !== 'cancelled').reduce((a, o) => a + Number(o.total), 0);

  return (
    <>
      <section className="container page-head">
        <UrlMessages msg={sp.msg} />
        <h1>Hola, {user.name.split(' ')[0]}</h1>
        <p className="muted">Cliente desde {formatDate(user.created_at)}</p>
      </section>
      <section className="container">
        <div className="stat-row">
          <div className="stat"><span className="muted small">Pedidos</span><strong>{orders.length}</strong></div>
          <div className="stat"><span className="muted small">Total comprado</span><strong>{money(spent)}</strong></div>
          <div className="stat"><span className="muted small">Favoritos</span><strong>{wish.size}</strong></div>
        </div>
        <div className="account-layout">
          <div className="panel" id="pedidos">
            <h3>Mis pedidos</h3>
            {orders.length === 0 ? (
              <p className="muted">Aún no tienes pedidos. <Link href="/tienda">¡Empieza a comprar!</Link></p>
            ) : (
              <div className="table-wrap">
                <table className="table">
                  <thead><tr><th>Pedido</th><th>Fecha</th><th>Artículos</th><th>Total</th><th>Estado</th><th /></tr></thead>
                  <tbody>
                    {orders.map((o) => (
                      <tr key={o.id}>
                        <td><strong>{o.order_number}</strong></td>
                        <td>{formatDate(o.created_at)}</td>
                        <td>{Number(o.items)}</td>
                        <td>{money(o.total)}</td>
                        <td><span className={`badge badge-${o.status}`}>{orderStatuses[o.status]}</span></td>
                        <td><Link href={`/pedido/${o.order_number}`}>Ver</Link></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
          <div className="stack">
            <div className="panel"><h3>Mis datos</h3><ProfileForm user={user} /></div>
            <div className="panel"><h3>Cambiar contraseña</h3><PasswordForm /></div>
          </div>
        </div>
      </section>
    </>
  );
}
