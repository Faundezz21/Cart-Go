import Link from 'next/link';
import { all, value } from '@/lib/db';
import { getCategories, productImage } from '@/lib/catalog';
import { money } from '@/lib/format';
import { deleteProduct, toggleProduct } from '@/app/actions/admin';
import type { Product } from '@/lib/types';
import { UrlMessages } from '@/components/Alert';
import ConfirmButton from '@/components/admin/ConfirmButton';
import Icon from '@/components/Icon';

export const metadata = { title: 'Productos' };

type SP = Record<string, string | undefined>;

export default async function ProductsAdmin({ searchParams }: { searchParams: Promise<SP> }) {
  const sp = await searchParams;
  const q = (sp.q ?? '').trim();
  const cat = Number(sp.categoria) || 0;
  const stock = sp.stock ?? '';
  const page = Math.max(1, Number(sp.pagina) || 1);
  const per = 15;

  const where = ['1=1'];
  const params: unknown[] = [];
  if (q) { where.push('(p.name LIKE ? OR p.sku LIKE ?)'); params.push(`%${q}%`, `%${q}%`); }
  if (cat) { where.push('p.category_id = ?'); params.push(cat); }
  if (stock === 'bajo') where.push('p.stock <= 5');
  if (stock === 'agotado') where.push('p.stock <= 0');
  const w = where.join(' AND ');

  const [total, products, cats] = await Promise.all([
    value<number>('SELECT COUNT(*) FROM products p WHERE ' + w, params),
    all<Product>(`SELECT p.*, c.name category_name FROM products p LEFT JOIN categories c ON c.id = p.category_id WHERE ${w} ORDER BY p.id DESC LIMIT ${per} OFFSET ${(page - 1) * per}`, params),
    getCategories(),
  ]);
  const pages = Math.ceil(Number(total) / per);
  const qs = new URLSearchParams(Object.entries(sp).filter(([k, v]) => v && k !== 'msg' && k !== 'error') as [string, string][]).toString();
  const back = '/admin/productos' + (qs ? '?' + qs : '');

  return (
    <>
      <UrlMessages msg={sp.msg} error={sp.error} />
      <div className="panel">
        <div className="panel-head">
          <form className="filters-bar grow" method="get">
            <input type="search" name="q" defaultValue={q} placeholder="Buscar por nombre o SKU" />
            <select name="categoria" defaultValue={cat || ''}>
              <option value="">Todas las categorías</option>
              {cats.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
            <select name="stock" defaultValue={stock}>
              <option value="">Todo el stock</option>
              <option value="bajo">Stock bajo (≤5)</option>
              <option value="agotado">Agotados</option>
            </select>
            <button className="btn btn-outline" type="submit">Filtrar</button>
          </form>
          <Link className="btn btn-primary" href="/admin/productos/nuevo"><Icon name="plus" size={18} /> Nuevo producto</Link>
        </div>
        <div className="table-wrap">
          <table className="table">
            <thead><tr><th /><th>Producto</th><th>Categoría</th><th className="num">Precio</th><th className="num">Stock</th><th>Estado</th><th /></tr></thead>
            <tbody>
              {products.map((p) => (
                <tr key={p.id}>
                  <td><img className="thumb-sm" src={productImage(p)} alt="" /></td>
                  <td><strong>{p.name}</strong>{p.featured ? ' ★' : ''}<br /><span className="muted small">{p.sku || '—'}</span></td>
                  <td>{p.category_name ?? 'Sin categoría'}</td>
                  <td className="num">{money(p.price)}{Number(p.compare_price) > p.price && <><br /><del className="muted small">{money(p.compare_price)}</del></>}</td>
                  <td className={`num${p.stock <= 5 ? ' low-stock' : ''}`}>{p.stock}</td>
                  <td><span className={`badge ${p.active ? 'badge-on' : 'badge-off'}`}>{p.active ? 'Visible' : 'Oculto'}</span></td>
                  <td>
                    <div className="row-actions">
                      <Link className="icon-btn" href={`/admin/productos/${p.id}`} title="Editar"><Icon name="edit" size={17} /></Link>
                      <form action={toggleProduct}>
                        <input type="hidden" name="id" value={p.id} /><input type="hidden" name="back" value={back} />
                        <button className="icon-btn" type="submit" title={p.active ? 'Ocultar' : 'Publicar'}><Icon name={p.active ? 'x' : 'check'} size={17} /></button>
                      </form>
                      <form action={deleteProduct}>
                        <input type="hidden" name="id" value={p.id} />
                        <ConfirmButton className="icon-btn danger" title="Eliminar" message={`¿Eliminar «${p.name}»? Esta acción no se puede deshacer.`}><Icon name="trash" size={17} /></ConfirmButton>
                      </form>
                    </div>
                  </td>
                </tr>
              ))}
              {products.length === 0 && <tr><td colSpan={7} className="muted">No se encontraron productos.</td></tr>}
            </tbody>
          </table>
        </div>
        {pages > 1 && (
          <nav className="pagination">
            {Array.from({ length: pages }, (_, i) => i + 1).map((n) => {
              const u = new URLSearchParams(qs); u.set('pagina', String(n));
              return n === page ? <span key={n} className="page current">{n}</span> : <Link key={n} className="page" href={'/admin/productos?' + u.toString()}>{n}</Link>;
            })}
          </nav>
        )}
      </div>
    </>
  );
}
