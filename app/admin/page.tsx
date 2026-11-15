import Link from 'next/link';
import { all, value } from '@/lib/db';
import { productImage } from '@/lib/catalog';
import { orderStatuses } from '@/lib/config';
import { money } from '@/lib/format';
import type { Order } from '@/lib/types';
import Icon from '@/components/Icon';

export const metadata = { title: 'Resumen' };

const DAYS = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'];

export default async function Dashboard() {
  const valid = "status <> 'cancelled'";
  const [revenue, revenue30, ordersN, pendingN, customers, productsN, avg, byDay, latest, top, low] = await Promise.all([
    value<number>(`SELECT COALESCE(SUM(total),0) FROM orders WHERE ${valid}`),
    value<number>(`SELECT COALESCE(SUM(total),0) FROM orders WHERE ${valid} AND created_at >= NOW() - INTERVAL 30 DAY`),
    value<number>('SELECT COUNT(*) FROM orders'),
    value<number>("SELECT COUNT(*) FROM orders WHERE status = 'pending'"),
    value<number>("SELECT COUNT(*) FROM users WHERE role = 'customer'"),
    value<number>('SELECT COUNT(*) FROM products WHERE active = 1'),
    value<number>(`SELECT COALESCE(AVG(total),0) FROM orders WHERE ${valid}`),
    all<{ d: string; t: number }>(`SELECT DATE_FORMAT(created_at, '%Y-%m-%d') d, SUM(total) t FROM orders WHERE ${valid} AND created_at >= CURDATE() - INTERVAL 6 DAY GROUP BY d`),
    all<Order>('SELECT * FROM orders ORDER BY created_at DESC LIMIT 6'),
    all<{ product_id: number; product_name: string; qty: number; total: number; image: string | null }>(
      `SELECT oi.product_id, oi.product_name, SUM(oi.quantity) qty, SUM(oi.quantity * oi.price) total, MAX(p.image) image
       FROM order_items oi JOIN orders o ON o.id = oi.order_id LEFT JOIN products p ON p.id = oi.product_id
       WHERE o.status <> 'cancelled' GROUP BY oi.product_id, oi.product_name ORDER BY qty DESC LIMIT 5`),
    all<{ id: number; name: string; stock: number; image: string | null }>('SELECT id, name, stock, image FROM products WHERE active = 1 AND stock <= 5 ORDER BY stock ASC LIMIT 6'),
  ]);

  const map = new Map(byDay.map((r) => [r.d, Number(r.t)]));
  const days = Array.from({ length: 7 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - (6 - i));
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    return { label: DAYS[d.getDay()], value: map.get(key) ?? 0 };
  });
  const maxDay = Math.max(1, ...days.map((d) => d.value));

  return (
    <>
      <div className="kpis">
        <div className="kpi"><div className="kpi-top">Ingresos totales<span className="kpi-icon"><Icon name="chart" size={18} /></span></div><strong>{money(revenue)}</strong><span className="muted small">{money(revenue30)} en 30 días</span></div>
        <div className="kpi"><div className="kpi-top">Pedidos<span className="kpi-icon"><Icon name="box" size={18} /></span></div><strong>{Number(ordersN)}</strong><span className="muted small">{Number(pendingN)} pendientes</span></div>
        <div className="kpi"><div className="kpi-top">Ticket promedio<span className="kpi-icon"><Icon name="tag" size={18} /></span></div><strong>{money(avg)}</strong><span className="muted small">Pedidos no cancelados</span></div>
        <div className="kpi"><div className="kpi-top">Clientes<span className="kpi-icon"><Icon name="users" size={18} /></span></div><strong>{Number(customers)}</strong><span className="muted small">{Number(productsN)} productos activos</span></div>
      </div>

      <div className="grid-2">
        <div className="panel">
          <div className="panel-head"><h3>Ventas de los últimos 7 días</h3></div>
          <div className="chart">
            {days.map((d, i) => (
              <div className="chart-col" key={i}>
                <div className="chart-bar" style={{ height: `${Math.max(2, Math.round((d.value / maxDay) * 100))}%` }} data-value={money(d.value)} />
                <span className="chart-label">{d.label}</span>
              </div>
            ))}
          </div>
        </div>
        <div className="panel">
          <div className="panel-head"><h3>Más vendidos</h3></div>
          {top.length === 0 && <p className="muted">Aún no hay ventas.</p>}
          <ul className="list-plain">
            {top.map((t) => (
              <li key={`${t.product_id}-${t.product_name}`}><img className="thumb-sm" src={productImage(t)} alt="" /><span className="grow">{t.product_name}<br /><span className="muted small">{Number(t.qty)} vendidos</span></span><strong>{money(t.total)}</strong></li>
            ))}
          </ul>
        </div>
      </div>

      <div className="grid-2">
        <div className="panel">
          <div className="panel-head"><h3>Últimos pedidos</h3><Link href="/admin/pedidos">Ver todos →</Link></div>
          <div className="table-wrap">
            <table className="table">
              <thead><tr><th>Pedido</th><th>Cliente</th><th>Fecha</th><th className="num">Total</th><th>Estado</th></tr></thead>
              <tbody>
                {latest.map((o) => (
                  <tr key={o.id}>
                    <td><Link href={`/admin/pedidos/${o.id}`}>{o.order_number}</Link></td>
                    <td>{o.customer_name}</td>
                    <td>{new Date(o.created_at).toLocaleString('es-CL', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' })}</td>
                    <td className="num">{money(o.total)}</td>
                    <td><span className={`badge badge-${o.status}`}>{orderStatuses[o.status]}</span></td>
                  </tr>
                ))}
                {latest.length === 0 && <tr><td colSpan={5} className="muted">Sin pedidos todavía.</td></tr>}
              </tbody>
            </table>
          </div>
        </div>
        <div className="panel">
          <div className="panel-head"><h3>Stock bajo</h3><Link href="/admin/productos?stock=bajo">Ver →</Link></div>
          {low.length === 0 && <p className="muted">Todo el inventario está en buen nivel.</p>}
          <ul className="list-plain">
            {low.map((p) => (
              <li key={p.id}><img className="thumb-sm" src={productImage(p)} alt="" /><Link className="grow" href={`/admin/productos/${p.id}`}>{p.name}</Link><span className="low-stock">{p.stock} u.</span></li>
            ))}
          </ul>
        </div>
      </div>
    </>
  );
}
