'use client';

import { useRouter, useSearchParams } from 'next/navigation';
import { useState } from 'react';
import Icon from './Icon';

const options: [string, string][] = [
  ['relevancia', 'Relevancia'],
  ['nuevos', 'Novedades'],
  ['precio-asc', 'Precio: menor a mayor'],
  ['precio-desc', 'Precio: mayor a menor'],
  ['valoracion', 'Mejor valorados'],
  ['nombre', 'Nombre A-Z'],
];

// selector de orden que actualiza la url
export function SortSelect({ value }: { value: string }) {
  const router = useRouter();
  const params = useSearchParams();
  return (
    <label className="sort">Ordenar por
      <select value={value} onChange={(e) => {
        const q = new URLSearchParams(params.toString());
        q.set('orden', e.target.value);
        q.delete('pagina');
        router.push('/tienda?' + q.toString());
      }}>
        {options.map(([k, l]) => <option key={k} value={k}>{l}</option>)}
      </select>
    </label>
  );
}

// panel de filtros que se colapsa en celular
export function FiltersPanel({ children }: { children: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  return (
    <aside className={`filters${open ? ' open' : ''}`}>
      <button className="btn btn-outline btn-block filters-toggle" type="button" onClick={() => setOpen((o) => !o)}>
        <Icon name="grid" size={18} /> Filtros
      </button>
      {children}
    </aside>
  );
}
