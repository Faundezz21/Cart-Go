'use client';

import { useActionState } from 'react';
import { subscribeNewsletter } from '@/app/actions/store';

export default function NewsletterForm() {
  const [state, action, pending] = useActionState(subscribeNewsletter, null);
  return (
    <>
      <form className="newsletter" action={action}>
        <input type="email" name="email" placeholder="Ingresa tu correo" required aria-label="Correo" />
        <button type="submit" className="btn btn-primary" disabled={pending}>Suscribirme</button>
      </form>
      {state?.message && <p className="small text-success">{state.message}</p>}
      {state?.error && <p className="small danger-text">{state.error}</p>}
    </>
  );
}
