import Link from 'next/link';
import { all, value } from '@/lib/db';
import { getProducts, productImage } from '@/lib/catalog';
import { getWishlistIds } from '@/lib/wishlist';
import { store } from '@/lib/config';
import { money } from '@/lib/format';
import ProductCard from '@/components/ProductCard';
import Countdown from '@/components/Countdown';
import HeroCarousel, { type Slide } from '@/components/HeroCarousel';
import Stars from '@/components/Stars';
import Icon from '@/components/Icon';

export const dynamic = 'force-dynamic';

export default async function HomePage() {
  const [featured, newest, deals, cats, maxOff, wish] = await Promise.all([
    getProducts('p.active = 1 AND p.featured = 1', [], 'p.created_at DESC, p.id ASC', 10),
    getProducts('p.active = 1', [], 'p.created_at DESC, p.id DESC', 5),
    getProducts('p.active = 1 AND p.compare_price > p.price', [], '(p.compare_price - p.price) / p.compare_price DESC', 5),
    all<{ name: string; slug: string; image: string | null }>(
      `SELECT c.name, c.slug, (SELECT image FROM products p WHERE p.category_id = c.id AND p.active = 1 ORDER BY p.featured DESC, p.id LIMIT 1) AS image
       FROM categories c ORDER BY c.name`,
    ),
    value<number>('SELECT COALESCE(MAX(ROUND((1 - price / compare_price) * 100)), 0) FROM products WHERE active = 1 AND compare_price > price'),
    getWishlistIds(),
  ]);
  const reviews = await all<{ id: number; rating: number; comment: string; name: string; product: string; slug: string }>(
    `SELECT r.id, r.rating, r.comment, u.name, p.name AS product, p.slug FROM reviews r
     JOIN users u ON u.id = r.user_id JOIN products p ON p.id = r.product_id
     WHERE r.comment IS NOT NULL AND r.comment <> '' ORDER BY r.created_at DESC LIMIT 3`,
  );
  const hero = featured[0] ?? newest[0];
  const side = deals[0];
  const catImg = (slug: string) => productImage(cats.find((c) => c.slug === slug) ?? {});
  const slides: Slide[] = [
    { kicker: 'Solo esta semana', title: 'Semana Cartgo', highlight: `hasta ${Math.max(Number(maxOff ?? 0), 10)}% dcto.`, text: `En tecnología, hogar, moda y más. Despacho gratis sobre ${money(store.freeShippingFrom)}.`, cta: 'Ver ofertas', href: '/tienda?oferta=1', image: hero ? productImage(hero) : '/placeholder.svg', tone: 'navy' },
    { kicker: 'Tecnología', title: 'Lo nuevo en tech', highlight: 'en 6 cuotas', text: 'Audífonos, relojes inteligentes, cámaras y accesorios con garantía de 6 meses.', cta: 'Ver tecnología', href: '/tienda?categoria=tecnologia', image: (() => { const w = [...featured, ...newest].find((x) => x.category_slug === 'tecnologia' && x.id !== hero?.id); return w ? productImage(w) : catImg('tecnologia'); })(), tone: 'dark' },
    { kicker: 'Hogar', title: 'Renueva tu casa', highlight: 'desde $12.990', text: 'Plantas, lámparas, velas y cocina para hacer de tu casa un lugar más cómodo.', cta: 'Ver hogar', href: '/tienda?categoria=hogar', image: catImg('hogar'), tone: 'blue' },
  ];

  return (
    <>
      <section className="container banners">
        <HeroCarousel slides={slides} />
        <Link className="banner banner-red" href={side ? `/producto/${side.slug}` : '/tienda?oferta=1'}>
          <div className="banner-text">
            <span className="banner-kicker">Oferta del día</span>
            <h2>{side ? side.name : 'Ofertas'}</h2>
            {side && <p>{money(side.price)} <s>{money(side.compare_price)}</s></p>}
          </div>
          {side && <img className="banner-img" src={productImage(side)} alt="" />}
        </Link>
        <Link className="banner banner-yellow" href="/registro">
          <div className="banner-text">
            <span className="banner-kicker">Primera compra</span>
            <h2>10% dcto. extra</h2>
            <p>Regístrate y usa el código <b>BIENVENIDA10</b></p>
          </div>
        </Link>
      </section>

      <section className="container">
        <div className="cat-circles">
          {cats.map((c) => (
            <Link key={c.slug} className="cat-circle" href={`/tienda?categoria=${c.slug}`}>
              <img src={productImage(c)} alt="" loading="lazy" />
              <span>{c.name}</span>
            </Link>
          ))}
        </div>
      </section>

      <section className="container features">
        <div className="feature"><Icon name="truck" size={26} /><div><strong>Despacho gratis</strong><span>Sobre {money(store.freeShippingFrom)} a todo Chile</span></div></div>
        <div className="feature"><Icon name="tag" size={26} /><div><strong>{store.installments} cuotas sin interés</strong><span>Con tarjetas de crédito</span></div></div>
        <div className="feature"><Icon name="refresh" size={26} /><div><strong>Cambios gratis</strong><span>Hasta 30 días después</span></div></div>
        <div className="feature"><Icon name="shield" size={26} /><div><strong>Compra protegida</strong><span>Garantía de 6 meses</span></div></div>
      </section>

      {deals.length > 0 && (
        <section className="container">
          <div className="section">
            <div className="section-head">
              <div className="deal-head"><h2>Ofertas del día</h2><Countdown /></div>
              <Link href="/tienda?oferta=1">Ver todas las ofertas</Link>
            </div>
            <div className="product-grid">{deals.map((p) => <ProductCard key={p.id} p={p} inWishlist={wish.has(p.id)} />)}</div>
          </div>
        </section>
      )}

      {featured.length > 0 && (
        <section className="container">
          <div className="section">
            <div className="section-head"><h2>Los más vendidos</h2><Link href="/tienda?destacados=1">Ver más</Link></div>
            <div className="product-grid">{featured.map((p) => <ProductCard key={p.id} p={p} inWishlist={wish.has(p.id)} />)}</div>
          </div>
        </section>
      )}

      <section className="container">
        <div className="promo">
          <div>
            <span className="label-caps">Cupón de bienvenida</span>
            <h2>10% de descuento en tu primera compra</h2>
            <p>Copia el código <span className="code-pill">BIENVENIDA10</span> y pégalo en tu carro.</p>
          </div>
          <Link className="btn btn-dark btn-lg" href="/tienda">Comprar ahora</Link>
        </div>
      </section>

      {reviews.length > 0 && (
        <section className="container">
          <div className="section">
            <div className="section-head"><h2>Lo que dicen nuestros clientes</h2></div>
            <div className="testimonials">
              {reviews.map((r) => (
                <figure className="testimonial" key={r.id}>
                  <Stars rating={r.rating} />
                  <blockquote>“{r.comment}”</blockquote>
                  <figcaption>
                    <span className="avatar">{r.name.charAt(0).toUpperCase()}</span>
                    <span><strong>{r.name.split(' ')[0]}</strong><br /><Link href={`/producto/${r.slug}`} className="muted small">Compró {r.product}</Link></span>
                  </figcaption>
                </figure>
              ))}
            </div>
          </div>
        </section>
      )}

      <section className="container">
        <div className="section">
          <div className="section-head"><h2>Recién llegados</h2><Link href="/tienda?orden=nuevos">Ver novedades</Link></div>
          <div className="product-grid">{newest.map((p) => <ProductCard key={p.id} p={p} inWishlist={wish.has(p.id)} />)}</div>
        </div>
      </section>
    </>
  );
}
