import Link from 'next/link';
import { all, value } from '@/lib/db';
import { orderStatuses, paymentMethods } from '@/lib/config';
import { formatDate, money } from '@/lib/format';
import type { Order } from '@/lib/types';

export const metadata = { title: 'Pedidos' };

export default async function OrdersAdmin({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const sp = await searchParams;
  const status = orderStatuses[sp.estado ?? ''] ? sp.estado! : '';
  const q = (sp.q ?? '').trim();
  const page = Math.max(1, Number(sp.pagina) || 1);
  const per = 20;

  const where = ['1=1'];
  const params: unknown[] = [];
  if (status) { where.push('status = ?'); params.push(status); }
  if (q) { where.push('(order_number LIKE ? OR customer_name LIKE ? OR email LIKE ?)'); params.push(`%${q}%`, `%${q}%`, `%${q}%`); }
  const w = where.join(' AND ');

  const [total, orders, counts] = await Promise.all([
    value<number>('SELECT COUNT(*) FROM orders WHERE ' + w, params),
    all<Order & { items: number }>(`SELECT o.*, (SELECT SUM(quantity) FROM order_items WHERE order_id = o.id) items FROM orders o WHERE ${w} ORDER BY created_at DESC LIMIT ${per} OFFSET ${(page - 1) * per}`, params),
    all<{ status: string; n: number }>('SELECT status, COUNT(*) n FROM orders GROUP BY status'),
  ]);
  const countOf = (s: string) => Number(counts.find((c) => c.status === s)?.n ?? 0);
  const all_ = counts.reduce((a, c) => a + Number(c.n), 0);
  const pages = Math.ceil(Number(total) / per);

  return (
    <div className="panel">
      <div className="panel-head">
        <div className="chips">
          <Link className={`chip${!status ? ' active' : ''}`} href="/admin/pedidos">Todos ({all_})</Link>
          {Object.entries(orderStatuses).map(([k, l]) => (
            <Link key={k} className={`chip${status === k ? ' active' : ''}`} href={`/admin/pedidos?estado=${k}`}>{l} ({countOf(k)})</Link>
          ))}
        </div>
        <form className="filters-bar" method="get">
          {status && <input type="hidden" name="estado" value={status} />}
          <input type="search" name="q" defaultValue={q} placeholder="N° pedido, cliente o correo" />
          <button className="btn btn-outline" type="submit">Buscar</button>
        </form>
      </div>
      <div className="table-wrap">
        <table className="table">
          <thead><tr><th>Pedido</th><th>Cliente</th><th>Fecha</th><th>Artículos</th><th>Pago</th><th className="num">Total</th><th>Estado</th></tr></thead>
          <tbody>
            {orders.map((o) => (
              <tr key={o.id}>
                <td><Link href={`/admin/pedidos/${o.id}`}>{o.order_number}</Link></td>
                <td>{o.customer_name}<br /><span className="muted small">{o.email}</span></td>
                <td>{formatDate(o.created_at, true)}</td>
                <td>{Number(o.items)}</td>
                <td className="small">{paymentMethods[o.payment_method]?.label ?? o.payment_method}</td>
                <td className="num"><strong>{money(o.total)}</strong></td>
                <td><span className={`badge badge-${o.status}`}>{orderStatuses[o.status]}</span></td>
              </tr>
            ))}
            {orders.length === 0 && <tr><td colSpan={7} className="muted">No hay pedidos.</td></tr>}
          </tbody>
        </table>
      </div>
      {pages > 1 && (
        <nav className="pagination">
          {Array.from({ length: pages }, (_, i) => i + 1).map((n) => {
            const u = new URLSearchParams({ ...(status ? { estado: status } : {}), ...(q ? { q } : {}), pagina: String(n) });
            return n === page ? <span key={n} className="page current">{n}</span> : <Link key={n} className="page" href={'/admin/pedidos?' + u.toString()}>{n}</Link>;
          })}
        </nav>
      )}
    </div>
  );
}
