import Link from 'next/link';
import Header from '@/components/Header';
import Footer from '@/components/Footer';

export default function NotFound() {
  return (
    <>
      <Header />
      <main className="site-main">
        <section className="container" style={{ paddingTop: 32 }}>
          <div className="empty">
            <h3>No encontramos esta página</h3>
            <p className="muted">Puede que el producto ya no esté disponible o que el enlace esté mal escrito.</p>
            <Link className="btn btn-primary" href="/tienda">Ir a la tienda</Link>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
