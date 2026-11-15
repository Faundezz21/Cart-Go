'use client';

import { useRef, useState } from 'react';
import Link from 'next/link';
import { bulkPrices, savePrices } from '@/app/actions/admin';

type Row = { id: number; name: string; sku: string | null; price: number; compare_price: number | null; stock: number; active: number; category_name: string | null; img: string };
type Cat = { id: number; name: string };

const offOf = (price: number, compare: number) => (compare > price && price > 0 ? Math.round((1 - price / compare) * 100) : 0);

// tabla editable de precios con ajuste masivo
export default function PricesEditor({ rows, cats, back }: { rows: Row[]; cats: Cat[]; back: string }) {
  const [scope, setScope] = useState('selected');
  const [op, setOp] = useState('inc_pct');
  const [values, setValues] = useState(() => Object.fromEntries(rows.map((r) => [r.id, { price: String(r.price), compare: r.compare_price === null ? '' : String(r.compare_price), stock: String(r.stock) }])));
  const formRef = useRef<HTMLFormElement>(null);

  const dirty = rows.filter((r) => {
    const v = values[r.id];
    return v.price !== String(r.price) || v.compare !== (r.compare_price === null ? '' : String(r.compare_price)) || v.stock !== String(r.stock);
  }).map((r) => r.id);

  const set = (id: number, k: 'price' | 'compare' | 'stock', v: string) => setValues((s) => ({ ...s, [id]: { ...s[id], [k]: v } }));

  const confirmBulk = (e: React.MouseEvent) => {
    const marked = formRef.current?.querySelectorAll('input[name="ids"]:checked').length ?? 0;
    if (scope === 'selected' && !marked) { e.preventDefault(); alert('Marca al menos un producto en la tabla.'); return; }
    const target = scope === 'all' ? 'todo el catálogo' : scope === 'category' ? 'la categoría elegida' : `${marked} producto(s) marcado(s)`;
    if (!confirm(`¿Aplicar el ajuste a ${target}?`)) e.preventDefault();
  };

  const avg = rows.length ? rows.reduce((a, r) => a + r.price, 0) / rows.length : 0;
  const onSale = rows.filter((r) => offOf(r.price, Number(r.compare_price ?? 0)) > 0).length;
  const stockValue = rows.reduce((a, r) => a + r.price * r.stock, 0);
  const fmt = (n: number) => '$' + Math.round(n).toLocaleString('es-CL');

  return (
    <form ref={formRef} className="stack">
      <input type="hidden" name="back" value={back} />
      <div className="kpis">
        <div className="kpi"><span className="kpi-label">Productos listados</span><strong>{rows.length}</strong></div>
        <div className="kpi"><span className="kpi-label">En oferta</span><strong>{onSale}</strong></div>
        <div className="kpi"><span className="kpi-label">Precio promedio</span><strong>{fmt(avg)}</strong></div>
        <div className="kpi"><span className="kpi-label">Valor del inventario</span><strong>{fmt(stockValue)}</strong></div>
      </div>

      <div className="panel">
        <div className="panel-head">
          <h3>Ajuste masivo</h3>
          <span className="muted small">Se aplica sobre los productos marcados, una categoría o todo el catálogo.</span>
        </div>
        <div className="bulk-grid">
          <label>Aplicar a
            <select name="scope" value={scope} onChange={(e) => setScope(e.target.value)}>
              <option value="selected">Productos marcados</option>
              <option value="category">Una categoría</option>
              <option value="all">Todo el catálogo</option>
            </select>
          </label>
          {scope === 'category' && (
            <label>Categoría
              <select name="bulk_category">{cats.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select>
            </label>
          )}
          <label>Acción
            <select name="op" value={op} onChange={(e) => setOp(e.target.value)}>
              <option value="inc_pct">Subir precio en %</option>
              <option value="dec_pct">Bajar precio en %</option>
              <option value="inc_amt">Subir precio en monto fijo</option>
              <option value="dec_amt">Bajar precio en monto fijo</option>
              <option value="sale">Poner en oferta (% de descuento)</option>
              <option value="end_sale">Quitar oferta (volver al precio normal)</option>
              <option value="round">Solo redondear precios</option>
            </select>
          </label>
          {!['end_sale', 'round'].includes(op) && (
            <label>Valor<input type="number" name="value" min="0" step="0.01" placeholder="10" /></label>
          )}
          <label>Redondeo
            <select name="rounding" defaultValue="990">
              <option value="none">Sin redondeo</option>
              <option value="ten">A la decena ($12.340)</option>
              <option value="990">Terminado en 990 ($12.990)</option>
            </select>
          </label>
          <button className="btn btn-dark" type="submit" formAction={bulkPrices} onClick={confirmBulk}>Aplicar ajuste</button>
        </div>
      </div>

      <div className="panel">
        <div className="panel-head">
          <div className="filters-bar grow">
            <Link className="chip" href="/admin/precios">Todas</Link>
            {cats.map((c) => <Link key={c.id} className={`chip${back.endsWith(`categoria=${c.id}`) ? ' active' : ''}`} href={`/admin/precios?categoria=${c.id}`}>{c.name}</Link>)}
          </div>
          <button className="btn btn-primary" type="submit" formAction={savePrices}>
            Guardar cambios {dirty.length > 0 && <span className="changed-count">{dirty.length}</span>}
          </button>
        </div>
        <div className="table-wrap">
          <table className="table price-table">
            <thead>
              <tr>
                <th><input type="checkbox" aria-label="Marcar todos" onChange={(e) => formRef.current?.querySelectorAll<HTMLInputElement>('input[name="ids"]').forEach((c) => { c.checked = e.target.checked; })} /></th>
                <th>Producto</th><th>Categoría</th><th className="num">Precio</th><th className="num">Precio normal</th><th className="num">Dcto.</th><th className="num">Stock</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => {
                const v = values[r.id];
                const off = offOf(Number(v.price) || 0, Number(v.compare) || 0);
                return (
                  <tr key={r.id} className={dirty.includes(r.id) ? 'dirty' : ''}>
                    <td><input type="checkbox" name="ids" value={r.id} aria-label={`Marcar ${r.name}`} /><input type="hidden" name="row" value={r.id} /></td>
                    <td>
                      <div className="cell-product">
                        <img className="thumb-sm" src={r.img} alt="" />
                        <div><Link href={`/admin/productos/${r.id}`}>{r.name}</Link><br /><span className="muted small">{r.sku || 'sin sku'}{r.active ? '' : ' · oculto'}</span></div>
                      </div>
                    </td>
                    <td className="muted small">{r.category_name ?? '—'}</td>
                    <td className="num"><input className="price-input" type="number" min="1" step="1" name={`price_${r.id}`} value={v.price} onChange={(e) => set(r.id, 'price', e.target.value)} required /></td>
                    <td className="num"><input className="price-input" type="number" min="0" step="1" name={`compare_${r.id}`} value={v.compare} placeholder="—" onChange={(e) => set(r.id, 'compare', e.target.value)} /></td>
                    <td className="num"><span className={`off-pill${off ? '' : ' is-none'}`}>{off ? `-${off}%` : '—'}</span></td>
                    <td className="num"><input className="stock-input" type="number" min="0" step="1" name={`stock_${r.id}`} value={v.stock} onChange={(e) => set(r.id, 'stock', e.target.value)} /></td>
                  </tr>
                );
              })}
              {rows.length === 0 && <tr><td colSpan={7} className="muted">No hay productos con esos filtros.</td></tr>}
            </tbody>
          </table>
        </div>
        <p className="muted small">Si el precio normal queda igual o menor al precio de venta, la oferta se elimina automáticamente.</p>
      </div>
    </form>
  );
}
