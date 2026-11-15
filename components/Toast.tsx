'use client';

import Link from 'next/link';
import { createContext, useCallback, useContext, useRef, useState } from 'react';

type ToastOptions = { error?: boolean; image?: string; link?: { href: string; label: string } };
type ToastFn = (message: string, opts?: boolean | ToastOptions) => void;

const ToastContext = createContext<ToastFn>(() => {});

export function useToast(): ToastFn {
  return useContext(ToastContext);
}

// aviso flotante que se muestra unos segundos
export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<{ message: string; show: boolean } & ToastOptions>({ message: '', show: false });
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const toast = useCallback<ToastFn>((message, opts) => {
    const o: ToastOptions = typeof opts === 'boolean' ? { error: opts } : opts ?? {};
    setState({ message, show: true, ...o });
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => setState((s) => ({ ...s, show: false })), 3500);
  }, []);

  return (
    <ToastContext.Provider value={toast}>
      {children}
      <div className={`toast${state.show ? ' show' : ''}${state.error ? ' error' : ''}`} role="status" aria-live="polite">
        {state.image && <img className="toast-img" src={state.image} alt="" />}
        <div className="toast-body">
          <span>{state.message}</span>
          {state.link && <Link className="toast-link" href={state.link.href}>{state.link.label} →</Link>}
        </div>
        <button className="toast-close" type="button" aria-label="Cerrar" onClick={() => setState((s) => ({ ...s, show: false }))}>&times;</button>
      </div>
    </ToastContext.Provider>
  );
}
