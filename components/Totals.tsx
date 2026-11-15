import { store } from '@/lib/config';
import { money } from '@/lib/format';

type T = { subtotal: number; discount: number; shipping: number; total: number; tax?: number; couponCode?: string | null };

// resumen de montos del pedido
export default function Totals({ t }: { t: T }) {
  return (
    <dl className="totals">
      <div><dt>Subtotal</dt><dd>{money(t.subtotal)}</dd></div>
      {t.discount > 0 && <div className="discount"><dt>Descuento{t.couponCode ? ` (${t.couponCode})` : ''}</dt><dd>−{money(t.discount)}</dd></div>}
      <div><dt>Envío</dt><dd>{t.shipping > 0 ? money(t.shipping) : <span className="text-success">Gratis</span>}</dd></div>
      <div className="grand"><dt>Total</dt><dd>{money(t.total)}</dd></div>
      {t.tax !== undefined && <div className="muted small"><dt>{store.taxLabel} incluido</dt><dd>{money(t.tax)}</dd></div>}
    </dl>
  );
}
