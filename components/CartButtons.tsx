'use client';

import { useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { addToCart, setCartQty, toggleWishlist } from '@/app/actions/store';
import { useToast } from './Toast';
import Icon from './Icon';

// boton agregar al carro de las tarjetas
export function AddToCartButton({ productId, label = 'Agregar al carro', className = 'add-btn', qty = 1, image }: { productId: number; label?: string; className?: string; qty?: number; image?: string }) {
  const toast = useToast();
  const [pending, start] = useTransition();
  return (
    <button
      className={className}
      type="button"
      disabled={pending}
      onClick={() => start(async () => {
        const r = await addToCart(productId, qty);
        toast(r.message, { error: !r.ok, image: r.ok ? image : undefined, link: r.ok ? { href: '/carro', label: 'Ver carro' } : undefined });
      })}
    >
      <Icon name="cart" size={16} /> {pending ? 'Agregando…' : label}
    </button>
  );
}

// selector de cantidad y compra en la ficha de producto
export function BuyBox({ productId, stock, inWishlist, image }: { productId: number; stock: number; inWishlist: boolean; image?: string }) {
  const [qty, setQty] = useState(1);
  const toast = useToast();
  const [pending, start] = useTransition();
  return (
    <div className="buy-box">
      <div className="qty">
        <button type="button" aria-label="Menos" onClick={() => setQty((q) => Math.max(1, q - 1))}>−</button>
        <input type="number" min={1} max={stock} value={qty} aria-label="Cantidad"
          onChange={(e) => setQty(Math.max(1, Math.min(stock, Number(e.target.value) || 1)))} />
        <button type="button" aria-label="Más" onClick={() => setQty((q) => Math.min(stock, q + 1))}>+</button>
      </div>
      <button className="btn btn-primary btn-lg grow" type="button" disabled={pending}
        onClick={() => start(async () => {
          const r = await addToCart(productId, qty);
          toast(r.message, { error: !r.ok, image: r.ok ? image : undefined, link: r.ok ? { href: '/carro', label: 'Ver carro' } : undefined });
        })}>
        <Icon name="cart" size={18} /> {pending ? 'Agregando…' : 'Agregar al carro'}
      </button>
      <WishButton productId={productId} active={inWishlist} className="btn btn-outline btn-lg wish-inline" />
    </div>
  );
}

// corazon de favoritos
export function WishButton({ productId, active, className = 'wish-btn' }: { productId: number; active: boolean; className?: string }) {
  const [on, setOn] = useState(active);
  const toast = useToast();
  const router = useRouter();
  const [pending, start] = useTransition();
  return (
    <button
      className={`${className}${on ? ' active' : ''}`}
      type="button"
      aria-label={on ? 'Quitar de favoritos' : 'Agregar a favoritos'}
      disabled={pending}
      onClick={() => start(async () => {
        const r = await toggleWishlist(productId);
        if (r.login) {
          router.push('/ingresar?next=' + encodeURIComponent(location.pathname + location.search));
          return;
        }
        toast(r.message, !r.ok);
        if (r.ok && r.active !== undefined) setOn(r.active);
      })}
    >
      <Icon name="heart" size={16} />
    </button>
  );
}

// cantidad editable en el carro
export function CartQty({ productId, quantity, stock }: { productId: number; quantity: number; stock: number }) {
  const [pending, start] = useTransition();
  const set = (q: number) => start(async () => { await setCartQty(productId, q); });
  return (
    <div className="qty" style={{ opacity: pending ? 0.6 : 1 }}>
      <button type="button" aria-label="Menos" disabled={pending} onClick={() => set(quantity - 1)}>−</button>
      <input type="number" min={0} max={stock} defaultValue={quantity} key={quantity} aria-label="Cantidad"
        onBlur={(e) => { const v = Number(e.target.value); if (v !== quantity) set(v); }} />
      <button type="button" aria-label="Más" disabled={pending || quantity >= stock} onClick={() => set(quantity + 1)}>+</button>
    </div>
  );
}

export function RemoveFromCart({ productId }: { productId: number }) {
  const [pending, start] = useTransition();
  return (
    <button className="icon-btn danger" type="button" aria-label="Eliminar" disabled={pending}
      onClick={() => start(async () => { await setCartQty(productId, 0); })}>
      <Icon name="trash" size={18} />
    </button>
  );
}
