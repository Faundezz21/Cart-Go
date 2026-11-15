import { all } from '@/lib/db';
import { formatDate, money } from '@/lib/format';
import { createCoupon, deleteCoupon, toggleCoupon } from '@/app/actions/admin';
import type { Coupon } from '@/lib/types';
import { UrlMessages } from '@/components/Alert';
import ConfirmButton from '@/components/admin/ConfirmButton';
import Icon from '@/components/Icon';

export const metadata = { title: 'Cupones' };

export default async function CouponsAdmin({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const sp = await searchParams;
  const coupons = await all<Coupon & { uses: number }>('SELECT c.*, (SELECT COUNT(*) FROM orders o WHERE o.coupon_code = c.code) uses FROM coupons c ORDER BY c.created_at DESC');
  const today = new Date(new Date().toDateString());
  return (
    <>
      <UrlMessages msg={sp.msg} error={sp.error} />
      <div className="grid-2">
        <div className="panel">
          <div className="table-wrap">
            <table className="table">
              <thead><tr><th>Código</th><th>Descuento</th><th className="num">Mínimo</th><th>Expira</th><th className="num">Usos</th><th>Estado</th><th /></tr></thead>
              <tbody>
                {coupons.map((c) => {
                  const expired = !!c.expires_at && new Date(c.expires_at) < today;
                  return (
                    <tr key={c.id}>
                      <td><strong>{c.code}</strong></td>
                      <td>{c.type === 'percent' ? `${Number(c.value)}%` : money(c.value)}</td>
                      <td className="num">{Number(c.min_total) > 0 ? money(c.min_total) : '—'}</td>
                      <td>{c.expires_at ? formatDate(c.expires_at) : 'Nunca'}</td>
                      <td className="num">{Number(c.uses)}</td>
                      <td><span className={`badge ${c.active && !expired ? 'badge-on' : 'badge-off'}`}>{expired ? 'Expirado' : c.active ? 'Activo' : 'Inactivo'}</span></td>
                      <td>
                        <div className="row-actions">
                          <form action={toggleCoupon}><input type="hidden" name="id" value={c.id} /><button className="icon-btn" type="submit" title={c.active ? 'Desactivar' : 'Activar'}><Icon name={c.active ? 'x' : 'check'} size={17} /></button></form>
                          <form action={deleteCoupon}><input type="hidden" name="id" value={c.id} /><ConfirmButton className="icon-btn danger" title="Eliminar" message={`¿Eliminar el cupón ${c.code}?`}><Icon name="trash" size={17} /></ConfirmButton></form>
                        </div>
                      </td>
                    </tr>
                  );
                })}
                {coupons.length === 0 && <tr><td colSpan={7} className="muted">No hay cupones.</td></tr>}
              </tbody>
            </table>
          </div>
        </div>
        <div className="panel">
          <h3>Nuevo cupón</h3>
          <form action={createCoupon} className="form">
            <label>Código<input type="text" name="code" required placeholder="VERANO20" style={{ textTransform: 'uppercase' }} maxLength={40} /></label>
            <div className="form-row">
              <label>Tipo<select name="type"><option value="percent">Porcentaje (%)</option><option value="fixed">Monto fijo ($)</option></select></label>
              <label>Valor<input type="number" name="value" min="0" step="0.01" required /></label>
            </div>
            <label>Compra mínima<input type="number" name="min_total" min="0" step="1" defaultValue={0} /></label>
            <label>Fecha de expiración (opcional)<input type="date" name="expires_at" /></label>
            <button className="btn btn-primary" type="submit">Crear cupón</button>
          </form>
        </div>
      </div>
    </>
  );
}
