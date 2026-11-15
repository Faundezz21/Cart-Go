import Link from 'next/link';
import { getUser } from '@/lib/session';
import { getCategories } from '@/lib/catalog';
import { cartCount } from '@/lib/cart';
import { store } from '@/lib/config';
import { money } from '@/lib/format';
import Logo from './Logo';
import Icon from './Icon';
import { MenuToggle, UserMenu } from './HeaderParts';

export default async function Header() {
  const [user, cats, count] = await Promise.all([getUser(), getCategories(), cartCount()]);
  return (
    <>
      <div className="topbar">
        <div className="container">
          <span><strong>Despacho gratis</strong> en compras sobre {money(store.freeShippingFrom)}</span>
          <span className="topbar-right">
            <Link href="/cuenta#pedidos">Seguimiento de pedido</Link>
            <a href={`mailto:${store.email}`}>Ayuda</a>
            <span>{store.phone}</span>
          </span>
        </div>
      </div>
      <header className="site-header">
        <div className="header-main">
          <div className="container header-inner">
            <MenuToggle />
            <Logo />
            <form className="search" action="/tienda" method="get" role="search">
              <input type="search" name="q" placeholder="¿Qué estás buscando?" aria-label="Buscar productos" />
              <button type="submit" aria-label="Buscar"><Icon name="search" size={20} /></button>
            </form>
            <nav className="header-actions">
              {user ? (
                <>
                  <UserMenu name={user.name.split(' ')[0]} isAdmin={user.role === 'admin'} />
                  <Link className="icon-btn" href="/favoritos" title="Favoritos"><Icon name="heart" size={22} /><span className="action-label">Mis<b>Favoritos</b></span></Link>
                </>
              ) : (
                <Link className="icon-btn" href="/ingresar"><Icon name="user" size={22} /><span className="action-label">Hola,<b>Inicia sesión</b></span></Link>
              )}
              <Link className="icon-btn cart-btn" href="/carro" title="Carro de compras">
                <Icon name="cart" size={24} />
                {count > 0 && <span className="cart-count">{count}</span>}
                <span className="action-label">Mi<b>Carro</b></span>
              </Link>
            </nav>
          </div>
        </div>
        <nav className="cat-nav" id="mobile-nav">
          <div className="container cat-nav-inner">
            <Link className="nav-all" href="/tienda"><Icon name="menu" size={18} /> Todas las categorías</Link>
            {cats.map((c) => <Link key={c.id} href={`/tienda?categoria=${c.slug}`}>{c.name}</Link>)}
            <Link href="/tienda?oferta=1" className="sale-link">Ofertas</Link>
          </div>
        </nav>
      </header>
    </>
  );
}
