import Link from 'next/link';
import type { Metadata } from 'next';
import { Suspense } from 'react';
import { value } from '@/lib/db';
import { getCategories, getProducts } from '@/lib/catalog';
import { getWishlistIds } from '@/lib/wishlist';
import { store } from '@/lib/config';
import ProductCard from '@/components/ProductCard';
import { FiltersPanel, SortSelect } from '@/components/ShopControls';
import Icon from '@/components/Icon';

export const metadata: Metadata = { title: 'Tienda' };

type SP = Record<string, string | string[] | undefined>;
const str = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) ?? '';

const ORDERS: Record<string, string> = {
  'precio-asc': 'p.price ASC',
  'precio-desc': 'p.price DESC',
  nuevos: 'p.created_at DESC, p.id DESC',
  valoracion: 'avg_rating DESC, review_count DESC',
  nombre: 'p.name ASC',
  relevancia: 'p.featured DESC, p.id ASC',
};

export default async function ShopPage({ searchParams }: { searchParams: Promise<SP> }) {
  const sp = await searchParams;
  const q = str(sp.q).trim();
  const catSlug = str(sp.categoria);
  const min = str(sp.min);
  const max = str(sp.max);
  const sale = str(sp.oferta) === '1';
  const featured = str(sp.destacados) === '1';
  const inStock = str(sp.stock) === '1';
  const sort = ORDERS[str(sp.orden)] ? str(sp.orden) : 'relevancia';
  const page = Math.max(1, Number(str(sp.pagina)) || 1);

  const cats = await getCategories();
  const category = cats.find((c) => c.slug === catSlug) ?? null;

  const where = ['p.active = 1'];
  const params: unknown[] = [];
  if (category) { where.push('p.category_id = ?'); params.push(category.id); }
  if (q) { where.push('(p.name LIKE ? OR p.short_description LIKE ? OR p.description LIKE ?)'); const l = `%${q}%`; params.push(l, l, l); }
  if (min !== '' && !isNaN(Number(min))) { where.push('p.price >= ?'); params.push(Number(min)); }
  if (max !== '' && !isNaN(Number(max))) { where.push('p.price <= ?'); params.push(Number(max)); }
  if (sale) where.push('p.compare_price > p.price');
  if (featured) where.push('p.featured = 1');
  if (inStock) where.push('p.stock > 0');
  const w = where.join(' AND ');

  const total = Number(await value('SELECT COUNT(*) FROM products p WHERE ' + w, params));
  const offset = (page - 1) * store.perPage;
  const [products, wish] = await Promise.all([
    getProducts(w, params, ORDERS[sort], store.perPage, offset),
    getWishlistIds(),
  ]);
  const pages = Math.ceil(total / store.perPage);
  const title = category?.name ?? (q ? `Resultados para "${q}"` : sale ? 'Ofertas' : 'Todos los productos');

  const pageHref = (n: number) => {
    const u = new URLSearchParams();
    for (const [k, v] of Object.entries(sp)) if (typeof v === 'string' && v !== '' && k !== 'pagina') u.set(k, v);
    u.set('pagina', String(n));
    return '/tienda?' + u.toString();
  };

  // filtros activos que se pueden quitar uno por uno
  const without = (...keys: string[]) => {
    const u = new URLSearchParams();
    for (const [k, v] of Object.entries(sp)) if (typeof v === 'string' && v !== '' && !keys.includes(k) && k !== 'pagina') u.set(k, v);
    const qs = u.toString();
    return '/tienda' + (qs ? '?' + qs : '');
  };
  const chips: [string, string][] = [];
  if (q) chips.push([`Búsqueda: ${q}`, without('q')]);
  if (category) chips.push([category.name, without('categoria')]);
  if (min || max) chips.push([`Precio: ${min ? '$' + Number(min).toLocaleString('es-CL') : '$0'} – ${max ? '$' + Number(max).toLocaleString('es-CL') : 'sin tope'}`, without('min', 'max')]);
  if (sale) chips.push(['Solo ofertas', without('oferta')]);
  if (featured) chips.push(['Más vendidos', without('destacados')]);
  if (inStock) chips.push(['Con stock', without('stock')]);

  return (
    <>
      <section className="container page-head">
        <nav className="breadcrumbs"><Link href="/">Inicio</Link> / <Link href="/tienda">Tienda</Link>{category && <> / <span>{category.name}</span></>}</nav>
        <h1>{title}</h1>
        <p className="muted">{total} producto{total === 1 ? '' : 's'}{category?.description ? ` · ${category.description}` : ''}</p>
      </section>

      <section className="container shop-layout">
        <FiltersPanel>
          <form method="get" action="/tienda">
            {q && <input type="hidden" name="q" value={q} />}
            <div className="filter-group">
              <h4>Categorías</h4>
              <label className="radio"><input type="radio" name="categoria" value="" defaultChecked={!category} /> Todas</label>
              {cats.map((c) => (
                <label key={c.id} className="radio">
                  <input type="radio" name="categoria" value={c.slug} defaultChecked={category?.id === c.id} /> {c.name} <span className="muted small">({c.product_count})</span>
                </label>
              ))}
            </div>
            <div className="filter-group">
              <h4>Precio</h4>
              <div className="price-range">
                <input type="number" name="min" min={0} placeholder="Mín" defaultValue={min} aria-label="Precio mínimo" />
                <span>—</span>
                <input type="number" name="max" min={0} placeholder="Máx" defaultValue={max} aria-label="Precio máximo" />
              </div>
            </div>
            <div className="filter-group">
              <h4>Mostrar</h4>
              <label className="check"><input type="checkbox" name="oferta" value="1" defaultChecked={sale} /> Solo ofertas</label>
              <label className="check"><input type="checkbox" name="destacados" value="1" defaultChecked={featured} /> Más vendidos</label>
              <label className="check"><input type="checkbox" name="stock" value="1" defaultChecked={inStock} /> Con stock</label>
            </div>
            <input type="hidden" name="orden" value={sort} />
            <button className="btn btn-primary btn-block" type="submit">Aplicar filtros</button>
            <Link className="btn btn-ghost btn-block" href="/tienda">Limpiar</Link>
          </form>
        </FiltersPanel>

        <div className="shop-results">
          <div className="toolbar">
            <span className="muted">Mostrando {total ? offset + 1 : 0}–{Math.min(offset + store.perPage, total)} de {total}</span>
            <Suspense><SortSelect value={sort} /></Suspense>
          </div>
          {chips.length > 0 && (
            <div className="active-filters">
              {chips.map(([label, href]) => <Link key={label} className="filter-chip" href={href}>{label} <span aria-hidden="true">×</span></Link>)}
              <Link className="clear-filters" href="/tienda">Limpiar todo</Link>
            </div>
          )}
          {products.length > 0 ? (
            <>
              <div className="product-grid">{products.map((p) => <ProductCard key={p.id} p={p} inWishlist={wish.has(p.id)} />)}</div>
              {pages > 1 && (
                <nav className="pagination">
                  {Array.from({ length: pages }, (_, i) => i + 1).map((n) =>
                    n === page ? <span key={n} className="page current">{n}</span> : <Link key={n} className="page" href={pageHref(n)}>{n}</Link>)}
                </nav>
              )}
            </>
          ) : (
            <div className="empty">
              <div className="empty-icon"><Icon name="search" size={32} /></div>
              <h3>No encontramos productos</h3>
              <p className="muted">Prueba con otros filtros o términos de búsqueda.</p>
              <Link className="btn btn-primary" href="/tienda">Ver todos los productos</Link>
            </div>
          )}
        </div>
      </section>
    </>
  );
}
