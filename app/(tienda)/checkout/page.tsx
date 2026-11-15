import Link from 'next/link';
import { redirect } from 'next/navigation';
import type { Metadata } from 'next';
import { computeTotals, getCartItems } from '@/lib/cart';
import { productImage } from '@/lib/catalog';
import { getUser } from '@/lib/session';
import { money } from '@/lib/format';
import CheckoutForm from '@/components/CheckoutForm';
import Totals from '@/components/Totals';

export const metadata: Metadata = { title: 'Finalizar compra' };

export default async function CheckoutPage() {
  const items = await getCartItems();
  if (!items.length) redirect('/carro');
  const [t, user] = await Promise.all([computeTotals(items), getUser()]);

  const summary = (
    <>
      <h3>Tu pedido</h3>
      <ul className="mini-items">
        {items.map((it) => (
          <li key={it.id}>
            <span className="mini-thumb"><img src={productImage(it)} alt="" /><b>{it.quantity}</b></span>
            <span className="grow">{it.name}</span>
            <strong>{money(it.line_total)}</strong>
          </li>
        ))}
      </ul>
      <Totals t={{ ...t, couponCode: t.coupon?.code }} />
    </>
  );

  return (
    <>
      <section className="container page-head">
        <nav className="breadcrumbs"><Link href="/carro">Carro</Link> / <span>Checkout</span></nav>
        <h1>Finalizar compra</h1>
        {!user && <p className="muted">¿Ya tienes cuenta? <Link href="/ingresar?next=/checkout">Inicia sesión</Link> para completar tus datos automáticamente.</p>}
      </section>
      <section className="container">
        <CheckoutForm
          defaults={{ name: user?.name ?? '', email: user?.email ?? '', phone: user?.phone ?? '', address: user?.address ?? '', city: user?.city ?? '' }}
          summary={summary}
          totalLabel={money(t.total)}
        />
      </section>
    </>
  );
}
