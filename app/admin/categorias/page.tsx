import Link from 'next/link';
import { getCategories } from '@/lib/catalog';
import { deleteCategory, saveCategory } from '@/app/actions/admin';
import { UrlMessages } from '@/components/Alert';
import ConfirmButton from '@/components/admin/ConfirmButton';
import Icon from '@/components/Icon';

export const metadata = { title: 'Categorías' };

export default async function CategoriesAdmin({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const sp = await searchParams;
  const cats = await getCategories();
  const editing = cats.find((c) => c.id === Number(sp.editar)) ?? null;
  return (
    <>
      <UrlMessages msg={sp.msg} error={sp.error} />
      <div className="grid-2">
        <div className="panel">
          <div className="table-wrap">
            <table className="table">
              <thead><tr><th>Nombre</th><th>Descripción</th><th className="num">Productos</th><th /></tr></thead>
              <tbody>
                {cats.map((c) => (
                  <tr key={c.id}>
                    <td><strong>{c.name}</strong><br /><span className="muted small">/{c.slug}</span></td>
                    <td className="muted small">{c.description}</td>
                    <td className="num">{c.product_count}</td>
                    <td>
                      <div className="row-actions">
                        <Link className="icon-btn" href={`/admin/categorias?editar=${c.id}`} title="Editar"><Icon name="edit" size={17} /></Link>
                        <form action={deleteCategory}>
                          <input type="hidden" name="id" value={c.id} />
                          <ConfirmButton className="icon-btn danger" title="Eliminar" message={`¿Eliminar la categoría «${c.name}»?`}><Icon name="trash" size={17} /></ConfirmButton>
                        </form>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
        <div className="panel">
          <h3>{editing ? 'Editar categoría' : 'Nueva categoría'}</h3>
          <form action={saveCategory} className="form" key={editing?.id ?? 'nueva'}>
            <input type="hidden" name="id" value={editing?.id ?? ''} />
            <label>Nombre<input type="text" name="name" defaultValue={editing?.name ?? ''} required /></label>
            <label>Descripción<input type="text" name="description" defaultValue={editing?.description ?? ''} maxLength={255} /></label>
            <button className="btn btn-primary" type="submit">{editing ? 'Guardar cambios' : 'Crear categoría'}</button>
            {editing && <Link className="btn btn-ghost" href="/admin/categorias">Cancelar</Link>}
          </form>
        </div>
      </div>
    </>
  );
}
