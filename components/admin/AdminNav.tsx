'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import { logout } from '@/app/actions/auth';
import Logo from '../Logo';
import Icon from '../Icon';

const NAV: [string, string, string][] = [
  ['/admin', 'chart', 'Resumen'],
  ['/admin/pedidos', 'box', 'Pedidos'],
  ['/admin/productos', 'tag', 'Productos'],
  ['/admin/precios', 'dollar', 'Precios'],
  ['/admin/categorias', 'folder', 'Categorías'],
  ['/admin/clientes', 'users', 'Clientes'],
  ['/admin/cupones', 'grid', 'Cupones'],
];

// estructura del panel: barra lateral, barra superior y contenido
export default function AdminShell({ pending, userName, children }: { pending: number; userName: string; children: React.ReactNode }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  useEffect(() => setOpen(false), [pathname]);
  const isActive = (href: string) => (href === '/admin' ? pathname === '/admin' : pathname.startsWith(href));
  const title = NAV.find(([h]) => isActive(h))?.[2] ?? 'Panel';

  return (
    <div className="admin-shell">
      <aside className={`admin-sidebar${open ? ' open' : ''}`}>
        <Logo href="/admin" />
        <nav>
          {NAV.map(([href, icon, label]) => (
            <Link key={href} href={href} className={isActive(href) ? 'active' : ''}>
              <Icon name={icon} size={18} /> {label}
              {href === '/admin/pedidos' && pending > 0 && <span className="pill">{pending}</span>}
            </Link>
          ))}
        </nav>
        <div className="sidebar-bottom">
          <Link href="/" target="_blank"><Icon name="store" size={18} /> Ver tienda</Link>
          <form action={logout}><button type="submit"><Icon name="logout" size={18} /> Cerrar sesión</button></form>
          <p className="sidebar-credit">Desarrollado por <a href="https://github.com/Faundezz21" target="_blank" rel="noopener noreferrer">Faundezz21</a></p>
        </div>
      </aside>
      <div className="admin-main">
        <header className="admin-top">
          <button className="icon-btn admin-menu" type="button" aria-label="Menú" onClick={() => setOpen((o) => !o)}><Icon name="menu" /></button>
          <h1>{title}</h1>
          <div className="admin-user"><span className="avatar">{userName.charAt(0).toUpperCase()}</span><span className="hide-sm">{userName}</span></div>
        </header>
        <div className="admin-content">{children}</div>
      </div>
    </div>
  );
}
