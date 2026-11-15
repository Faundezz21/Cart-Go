import { cookies } from 'next/headers';
import { all, one } from './db';
import { store } from './config';
import type { Coupon } from './types';

const CART = 'cg_cart';
const COUPON = 'cg_coupon';

export type CartMap = Record<string, number>;

export type CartItem = {
  id: number;
  name: string;
  slug: string;
  price: number;
  stock: number;
  image: string | null;
  quantity: number;
  line_total: number;
};

export type Totals = {
  subtotal: number;
  discount: number;
  shipping: number;
  total: number;
  tax: number;
  coupon: Coupon | null;
  couponError: string | null;
};

// lee el carro guardado en la cookie
export async function readCart(): Promise<CartMap> {
  try {
    const raw = (await cookies()).get(CART)?.value;
    const data = raw ? JSON.parse(raw) : {};
    const clean: CartMap = {};
    for (const [k, v] of Object.entries(data)) {
      const id = Number(k);
      const q = Math.floor(Number(v));
      if (id > 0 && q > 0) clean[String(id)] = Math.min(q, 999);
    }
    return clean;
  } catch {
    return {};
  }
}

// guarda el carro, solo se puede llamar desde acciones del servidor
export async function writeCart(cart: CartMap): Promise<void> {
  (await cookies()).set(CART, JSON.stringify(cart), { httpOnly: true, sameSite: 'lax', path: '/', maxAge: 60 * 60 * 24 * 30 });
}

export async function readCouponCode(): Promise<string | null> {
  return (await cookies()).get(COUPON)?.value ?? null;
}

export async function writeCouponCode(code: string | null): Promise<void> {
  const jar = await cookies();
  if (code) jar.set(COUPON, code, { httpOnly: true, sameSite: 'lax', path: '/', maxAge: 60 * 60 * 24 * 7 });
  else jar.delete(COUPON);
}

export async function cartCount(): Promise<number> {
  return Object.values(await readCart()).reduce((a, b) => a + b, 0);
}

// productos del carro con datos actuales, limitados al stock disponible
export async function getCartItems(cart?: CartMap): Promise<CartItem[]> {
  const map = cart ?? (await readCart());
  const ids = Object.keys(map).map(Number);
  if (!ids.length) return [];
  const rows = await all<Omit<CartItem, 'quantity' | 'line_total'>>(
    'SELECT id, name, slug, price, stock, image FROM products WHERE active = 1 AND id IN (?)',
    [ids],
  );
  return rows
    .map((p) => {
      const quantity = Math.min(map[String(p.id)] ?? 0, p.stock);
      return { ...p, quantity, line_total: quantity * Number(p.price) };
    })
    .filter((i) => i.quantity > 0);
}

export async function findCoupon(code: string): Promise<Coupon | null> {
  return one<Coupon>(
    'SELECT * FROM coupons WHERE code = ? AND active = 1 AND (expires_at IS NULL OR expires_at >= CURDATE())',
    [code.trim().toUpperCase()],
  );
}

// calcula subtotal, descuento, envio, total e impuesto incluido
export async function computeTotals(items: { line_total: number }[], couponCode?: string | null): Promise<Totals> {
  const subtotal = items.reduce((a, i) => a + i.line_total, 0);
  let discount = 0;
  let coupon: Coupon | null = null;
  let couponError: string | null = null;
  const code = couponCode === undefined ? await readCouponCode() : couponCode;

  if (code) {
    coupon = await findCoupon(code);
    if (!coupon) {
      couponError = 'El cupón ya no es válido.';
    } else if (subtotal < Number(coupon.min_total)) {
      couponError = `El cupón ${coupon.code} requiere una compra mínima de $${Math.round(coupon.min_total).toLocaleString(store.locale)}.`;
      coupon = null;
    } else {
      discount = coupon.type === 'percent'
        ? Math.round((subtotal * Number(coupon.value)) / 100)
        : Math.min(Number(coupon.value), subtotal);
    }
  }

  const afterDiscount = subtotal - discount;
  const shipping = subtotal <= 0 || afterDiscount >= store.freeShippingFrom ? 0 : store.shippingCost;
  const total = afterDiscount + shipping;
  return {
    subtotal,
    discount,
    shipping,
    total,
    tax: Math.round(total - total / (1 + store.taxRate)),
    coupon,
    couponError,
  };
}
