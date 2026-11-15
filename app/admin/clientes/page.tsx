import { all, value } from '@/lib/db';
import { getUser } from '@/lib/session';
import { formatDate, money } from '@/lib/format';
import { setUserRole } from '@/app/actions/admin';
import { UrlMessages } from '@/components/Alert';
import AutoSubmitSelect from '@/components/admin/AutoSubmitSelect';

export const metadata = { title: 'Clientes' };

export default async function CustomersAdmin({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const sp = await searchParams;
  const q = (sp.q ?? '').trim();
  const [me, users, subscribers] = await Promise.all([
    getUser(),
    all<{ id: number; name: string; email: string; city: string | null; role: string; created_at: Date; orders_count: number; spent: number }>(
      `SELECT u.id, u.name, u.email, u.city, u.role, u.created_at, COUNT(o.id) orders_count,
              COALESCE(SUM(CASE WHEN o.status <> 'cancelled' THEN o.total END), 0) spent
       FROM users u LEFT JOIN orders o ON o.user_id = u.id ${q ? 'WHERE u.name LIKE ? OR u.email LIKE ?' : ''}
       GROUP BY u.id ORDER BY u.created_at DESC LIMIT 200`,
      q ? [`%${q}%`, `%${q}%`] : [],
    ),
    value<number>('SELECT COUNT(*) FROM newsletter'),
  ]);

  return (
    <>
      <UrlMessages msg={sp.msg} error={sp.error} />
      <div className="panel">
        <div className="panel-head">
          <form className="filters-bar grow" method="get">
            <input type="search" name="q" defaultValue={q} placeholder="Buscar por nombre o correo" />
            <button className="btn btn-outline" type="submit">Buscar</button>
          </form>
          <span className="muted small">{Number(subscribers)} suscriptores al newsletter</span>
        </div>
        <div className="table-wrap">
          <table className="table">
            <thead><tr><th>Cliente</th><th>Ciudad</th><th>Registro</th><th className="num">Pedidos</th><th className="num">Total gastado</th><th>Rol</th></tr></thead>
            <tbody>
              {users.map((u) => (
                <tr key={u.id}>
                  <td><strong>{u.name}</strong><br /><span className="muted small">{u.email}</span></td>
                  <td>{u.city || '—'}</td>
                  <td>{formatDate(u.created_at)}</td>
                  <td className="num">{Number(u.orders_count)}</td>
                  <td className="num">{money(u.spent)}</td>
                  <td>
                    <form action={setUserRole} className="inline-form">
                      <input type="hidden" name="id" value={u.id} />
                      <AutoSubmitSelect name="role" defaultValue={u.role} disabled={u.id === me?.id}>
                        <option value="customer">Cliente</option>
                        <option value="admin">Administrador</option>
                      </AutoSubmitSelect>
                    </form>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}
