'use client';

import { useActionState } from 'react';
import { placeOrder } from '@/app/actions/store';
import { paymentMethods } from '@/lib/config';
import Alert from './Alert';

type Defaults = { name: string; email: string; phone: string; address: string; city: string };

// formulario de datos de envio y pago
export default function CheckoutForm({ defaults, summary, totalLabel }: { defaults: Defaults; summary: React.ReactNode; totalLabel: string }) {
  const [state, action, pending] = useActionState(placeOrder, null);
  return (
    <form action={action} className="checkout-layout">
      <div className="checkout-main">
        {state?.error && <Alert type="error">{state.error}</Alert>}
        <div className="panel">
          <h3><span className="step">1</span> Datos de contacto</h3>
          <div className="form">
            <label>Nombre completo<input type="text" name="customer_name" defaultValue={defaults.name} required autoComplete="name" /></label>
            <div className="form-row">
              <label>Correo electrónico<input type="email" name="email" defaultValue={defaults.email} required autoComplete="email" /></label>
              <label>Teléfono<input type="tel" name="phone" defaultValue={defaults.phone} required autoComplete="tel" /></label>
            </div>
          </div>
        </div>
        <div className="panel">
          <h3><span className="step">2</span> Dirección de envío</h3>
          <div className="form">
            <label>Dirección<input type="text" name="address" defaultValue={defaults.address} placeholder="Calle, número, depto." required autoComplete="street-address" /></label>
            <label>Ciudad / Comuna<input type="text" name="city" defaultValue={defaults.city} required autoComplete="address-level2" /></label>
            <label>Notas del pedido (opcional)<textarea name="notes" rows={2} placeholder="Indicaciones para la entrega" /></label>
          </div>
        </div>
        <div className="panel">
          <h3><span className="step">3</span> Método de pago</h3>
          <div className="pay-options">
            {Object.entries(paymentMethods).map(([k, m], i) => (
              <label className="pay-option" key={k}>
                <input type="radio" name="payment_method" value={k} defaultChecked={i === 0} />
                <span><strong>{m.label}</strong><span className="muted small">{m.help}</span></span>
              </label>
            ))}
          </div>
        </div>
      </div>
      <aside className="summary">
        {summary}
        <label className="check small"><input type="checkbox" name="terms" value="1" required /> Acepto los términos y condiciones y la política de privacidad.</label>
        <button className="btn btn-primary btn-lg btn-block" type="submit" disabled={pending}>
          {pending ? 'Procesando…' : `Confirmar pedido · ${totalLabel}`}
        </button>
      </aside>
    </form>
  );
}
