'use client';

import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { usePathname } from 'next/navigation';
import { logout } from '@/app/actions/auth';
import Icon from './Icon';

// boton que abre el menu de categorias en celular
export function MenuToggle() {
  const pathname = usePathname();
  useEffect(() => { document.getElementById('mobile-nav')?.classList.remove('open'); }, [pathname]);
  return (
    <button className="icon-btn menu-toggle" type="button" aria-label="Abrir menú"
      onClick={() => document.getElementById('mobile-nav')?.classList.toggle('open')}>
      <Icon name="menu" />
    </button>
  );
}

// menu desplegable de la cuenta del usuario
export function UserMenu({ name, isAdmin }: { name: string; isAdmin: boolean }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const pathname = usePathname();
  useEffect(() => setOpen(false), [pathname]);
  useEffect(() => {
    const close = (e: MouseEvent) => { if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false); };
    document.addEventListener('click', close);
    return () => document.removeEventListener('click', close);
  }, []);
  return (
    <div className={`dropdown${open ? ' open' : ''}`} ref={ref}>
      <button className="icon-btn" type="button" onClick={() => setOpen((o) => !o)}>
        <Icon name="user" size={22} /><span className="action-label">Hola, {name}<b>Mi cuenta</b></span>
      </button>
      <div className="dropdown-menu">
        <Link href="/cuenta">Mi cuenta</Link>
        <Link href="/cuenta#pedidos">Mis pedidos</Link>
        <Link href="/favoritos">Favoritos</Link>
        {isAdmin && <Link href="/admin">Panel de administración</Link>}
        <form action={logout}><button type="submit">Cerrar sesión</button></form>
      </div>
    </div>
  );
}
