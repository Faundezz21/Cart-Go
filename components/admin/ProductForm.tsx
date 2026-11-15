import Link from 'next/link';
import { getCategories, productImage } from '@/lib/catalog';
import { saveProduct } from '@/app/actions/admin';
import type { Product } from '@/lib/types';
import ImageInput from './ImageInput';

// formulario para crear o editar un producto
export default async function ProductForm({ product }: { product?: Product | null }) {
  const cats = await getCategories();
  const p = product;
  return (
    <form action={saveProduct} className="form-grid">
      <input type="hidden" name="id" value={p?.id ?? ''} />
      <div className="stack">
        <div className="panel form">
          <label>Nombre<input type="text" name="name" defaultValue={p?.name ?? ''} required maxLength={190} /></label>
          <label>Descripción corta<input type="text" name="short_description" defaultValue={p?.short_description ?? ''} maxLength={255} /></label>
          <label>Descripción completa<textarea name="description" rows={8} defaultValue={p?.description ?? ''} /></label>
        </div>
        <div className="panel form">
          <h3>Precio e inventario</h3>
          <div className="form-row-3">
            <label>Precio de venta<input type="number" name="price" step="1" min="1" defaultValue={p?.price ?? ''} required /></label>
            <label>Precio normal<input type="number" name="compare_price" step="1" min="0" defaultValue={p?.compare_price ?? ''} placeholder="Opcional" /></label>
            <label>Stock<input type="number" name="stock" min="0" defaultValue={p?.stock ?? 0} required /></label>
          </div>
          <label>SKU<input type="text" name="sku" defaultValue={p?.sku ?? ''} maxLength={60} /></label>
        </div>
      </div>
      <div className="stack">
        <div className="panel form">
          <h3>Organización</h3>
          <label>Categoría
            <select name="category_id" defaultValue={p?.category_id ?? ''}>
              <option value="">Sin categoría</option>
              {cats.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </label>
          <label className="check switch"><input type="checkbox" name="active" value="1" defaultChecked={p ? !!p.active : true} /> Visible en la tienda</label>
          <label className="check switch"><input type="checkbox" name="featured" value="1" defaultChecked={!!p?.featured} /> Producto destacado</label>
        </div>
        <div className="panel form">
          <h3>Imagen</h3>
          <ImageInput current={productImage(p ?? {})} />
        </div>
        <button className="btn btn-primary btn-lg btn-block" type="submit">{p ? 'Guardar cambios' : 'Crear producto'}</button>
        <Link className="btn btn-ghost btn-block" href="/admin/productos">Cancelar</Link>
      </div>
    </form>
  );
}
