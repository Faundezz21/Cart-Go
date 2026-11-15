'use client';

import { useState } from 'react';

// mensaje de exito o error que se puede cerrar
export default function Alert({ type = 'info', children }: { type?: 'success' | 'error' | 'info'; children: React.ReactNode }) {
  const [open, setOpen] = useState(true);
  if (!open || !children) return null;
  return (
    <div className={`alert alert-${type}`}>
      {children}
      <button className="alert-close" type="button" aria-label="Cerrar" onClick={() => setOpen(false)}>&times;</button>
    </div>
  );
}

// muestra los mensajes que llegan por la url (?msg= o ?error=)
export function UrlMessages({ msg, error }: { msg?: string | string[]; error?: string | string[] }) {
  const m = Array.isArray(msg) ? msg[0] : msg;
  const e = Array.isArray(error) ? error[0] : error;
  if (!m && !e) return null;
  return (
    <div className="flashes">
      {m && <Alert type="success">{m === 'bienvenida' ? '¡Bienvenido a Cartgo! Tu cuenta fue creada.' : m}</Alert>}
      {e && <Alert type="error">{e}</Alert>}
    </div>
  );
}
