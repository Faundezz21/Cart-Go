import Link from 'next/link';
import { store } from '@/lib/config';
import { money } from '@/lib/format';
import Logo from './Logo';
import Icon from './Icon';
import NewsletterForm from './NewsletterForm';

export default function Footer() {
  return (
    <>
      <section className="newsletter-band">
        <div className="container newsletter-inner">
          <div>
            <h3>Recibe ofertas exclusivas antes que nadie</h3>
            <p>Suscríbete y entérate de lanzamientos, cupones y descuentos. Sin spam.</p>
          </div>
          <NewsletterForm />
        </div>
      </section>
      <footer className="site-footer">
        <div className="container footer-perks">
          <div><Icon name="truck" size={22} /><span><b>Despacho a todo Chile</b>Gratis sobre {money(store.freeShippingFrom)}</span></div>
          <div><Icon name="refresh" size={22} /><span><b>30 días para cambios</b>Sin costo adicional</span></div>
          <div><Icon name="shield" size={22} /><span><b>Pago seguro</b>Tus datos siempre protegidos</span></div>
          <div><Icon name="chat" size={22} /><span><b>Atención personalizada</b>{store.phone}</span></div>
        </div>
        <div className="container footer-grid">
          <div>
            <Logo />
            <p className="muted small">Tienda online con despacho a todo Chile. Tecnología, hogar, moda, deportes, belleza y libros.</p>
            <p className="small">{store.email}<br />Lunes a viernes, 9:00 a 18:00</p>
          </div>
          <div>
            <h4>Comprar</h4>
            <Link href="/tienda">Todos los productos</Link>
            <Link href="/tienda?oferta=1">Ofertas</Link>
            <Link href="/tienda?orden=nuevos">Novedades</Link>
            <Link href="/tienda?destacados=1">Más vendidos</Link>
          </div>
          <div>
            <h4>Servicio al cliente</h4>
            <Link href="/cuenta#pedidos">Seguimiento de pedido</Link>
            <Link href="/cuenta">Mi cuenta</Link>
            <Link href="/favoritos">Favoritos</Link>
            <a href={`mailto:${store.email}`}>Cambios y devoluciones</a>
          </div>
          <div>
            <h4>Medios de pago</h4>
            <div className="pay-logos"><span>Transferencia</span><span>Débito</span><span>Crédito</span><span>Efectivo</span></div>
            <h4 className="mt">Compra segura</h4>
            <p className="muted small"><Icon name="shield" size={14} /> Sitio protegido con conexión cifrada y pagos verificados.</p>
          </div>
        </div>
        <div className="container footer-bottom">
          <span>© {new Date().getFullYear()} {store.name} SpA. Todos los derechos reservados.</span>
          <span>Precios válidos solo para compras en línea. Stock sujeto a disponibilidad.</span>
          <span className="dev-credit">
            Desarrollado por <a href="https://github.com/Faundezz21" target="_blank" rel="noopener noreferrer">Faundezz21</a>
          </span>
        </div>
      </footer>
    </>
  );
}
