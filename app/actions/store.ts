'use server';

import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';
import { exec, one, transaction, value } from '@/lib/db';
import { getUser } from '@/lib/session';
import { computeTotals, findCoupon, getCartItems, readCart, writeCart, writeCouponCode } from '@/lib/cart';
import { paymentMethods } from '@/lib/config';
import type { ActionState } from '@/lib/types';

type CartResult = { ok: boolean; message: string; count: number };

const countOf = (c: Record<string, number>) => Object.values(c).reduce((a, b) => a + b, 0);

export async function addToCart(productId: number, qty = 1): Promise<CartResult> {
  const cart = await readCart();
  const p = await one<{ id: number; name: string; stock: number }>('SELECT id, name, stock FROM products WHERE id = ? AND active = 1', [productId]);
  if (!p) return { ok: false, message: 'El producto no existe.', count: countOf(cart) };

  const current = cart[String(p.id)] ?? 0;
  const wanted = current + Math.max(1, Math.floor(qty));
  if (current >= p.stock) return { ok: false, message: `No hay más stock disponible de ${p.name}.`, count: countOf(cart) };

  cart[String(p.id)] = Math.min(wanted, p.stock);
  await writeCart(cart);
  revalidatePath('/', 'layout');
  const msg = wanted > p.stock ? `Se agregó el máximo disponible de ${p.name}.` : `${p.name} se agregó al carro.`;
  return { ok: true, message: msg, count: countOf(cart) };
}

export async function setCartQty(productId: number, qty: number): Promise<void> {
  const cart = await readCart();
  const q = Math.floor(qty);
  if (q <= 0) {
    delete cart[String(productId)];
  } else {
    const stock = (await value<number>('SELECT stock FROM products WHERE id = ? AND active = 1', [productId])) ?? 0;
    if (stock <= 0) delete cart[String(productId)];
    else cart[String(productId)] = Math.min(q, stock);
  }
  await writeCart(cart);
  revalidatePath('/', 'layout');
}

export async function applyCoupon(form: FormData): Promise<void> {
  const code = String(form.get('coupon') ?? '').trim().toUpperCase();
  if (!code) {
    await writeCouponCode(null);
    redirect('/carro?msg=' + encodeURIComponent('Cupón eliminado.'));
  }
  if (!(await findCoupon(code))) redirect('/carro?error=' + encodeURIComponent('El cupón no existe o expiró.'));
  await writeCouponCode(code);
  redirect('/carro?msg=' + encodeURIComponent(`Cupón ${code} aplicado.`));
}

export async function toggleWishlist(productId: number): Promise<{ ok: boolean; active?: boolean; login?: boolean; message: string }> {
  const user = await getUser();
  if (!user) return { ok: false, login: true, message: 'Inicia sesión para guardar favoritos.' };
  if (!(await value('SELECT id FROM products WHERE id = ?', [productId]))) return { ok: false, message: 'Producto no encontrado.' };
  if (await value('SELECT 1 FROM wishlist WHERE user_id = ? AND product_id = ?', [user.id, productId])) {
    await exec('DELETE FROM wishlist WHERE user_id = ? AND product_id = ?', [user.id, productId]);
    revalidatePath('/favoritos');
    return { ok: true, active: false, message: 'Eliminado de favoritos.' };
  }
  await exec('INSERT INTO wishlist (user_id, product_id) VALUES (?, ?)', [user.id, productId]);
  revalidatePath('/favoritos');
  return { ok: true, active: true, message: 'Agregado a favoritos.' };
}

export async function submitReview(form: FormData): Promise<void> {
  const user = await getUser();
  const slug = String(form.get('slug') ?? '');
  const pid = Number(form.get('product_id'));
  if (!user) redirect('/ingresar?next=' + encodeURIComponent('/producto/' + slug));
  const rating = Math.max(1, Math.min(5, Number(form.get('rating') ?? 5)));
  const comment = String(form.get('comment') ?? '').trim().slice(0, 1000);
  await exec(
    `INSERT INTO reviews (product_id, user_id, rating, comment) VALUES (?,?,?,?)
     ON DUPLICATE KEY UPDATE rating = VALUES(rating), comment = VALUES(comment), created_at = CURRENT_TIMESTAMP`,
    [pid, user.id, rating, comment],
  );
  revalidatePath('/producto/' + slug);
  redirect('/producto/' + encodeURIComponent(slug) + '?msg=' + encodeURIComponent('¡Gracias por tu reseña!') + '#resenas');
}

export async function subscribeNewsletter(_: ActionState, form: FormData): Promise<ActionState> {
  const email = String(form.get('email') ?? '').trim().toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return { error: 'Ingresa un correo válido.' };
  await exec('INSERT IGNORE INTO newsletter (email) VALUES (?)', [email]);
  return { ok: true, message: '¡Listo! Te avisaremos de las ofertas.' };
}

class StockError extends Error {}

export async function placeOrder(_: ActionState, form: FormData): Promise<ActionState> {
  const user = await getUser();
  const f = (k: string, n = 255) => String(form.get(k) ?? '').trim().slice(0, n);
  const data = {
    name: f('customer_name', 120),
    email: f('email', 190).toLowerCase(),
    phone: f('phone', 40),
    address: f('address'),
    city: f('city', 120),
    notes: f('notes', 1000),
    payment: f('payment_method', 40),
  };

  if (data.name.length < 2) return { error: 'Ingresa tu nombre.' };
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) return { error: 'Ingresa un correo válido.' };
  if (data.phone.length < 6) return { error: 'Ingresa un teléfono de contacto.' };
  if (data.address.length < 5) return { error: 'Ingresa tu dirección.' };
  if (data.city.length < 2) return { error: 'Ingresa tu ciudad o comuna.' };
  if (!paymentMethods[data.payment]) return { error: 'Selecciona un método de pago.' };
  if (!form.get('terms')) return { error: 'Debes aceptar los términos y condiciones.' };

  const items = await getCartItems();
  if (!items.length) return { error: 'Tu carro está vacío.' };

  let orderNumber = '';
  try {
    orderNumber = await transaction(async (conn) => {
      // bloquea las filas y valida el stock real antes de descontar
      const lines = [];
      for (const it of items) {
        const p = await one<{ id: number; name: string; price: number; stock: number }>(
          'SELECT id, name, price, stock FROM products WHERE id = ? AND active = 1 FOR UPDATE', [it.id], conn,
        );
        if (!p || p.stock < it.quantity) throw new StockError(`Stock insuficiente para ${it.name}. Revisa tu carro.`);
        lines.push({ id: p.id, name: p.name, price: Number(p.price), quantity: it.quantity, line_total: Number(p.price) * it.quantity });
      }
      const t = await computeTotals(lines);

      const ymd = new Date().toISOString().slice(2, 10).replace(/-/g, '');
      let num = '';
      do {
        num = `CG-${ymd}-${Math.floor(1000 + Math.random() * 9000)}`;
      } while (await value('SELECT 1 FROM orders WHERE order_number = ?', [num], conn));

      const res = await exec(
        `INSERT INTO orders (order_number, user_id, customer_name, email, phone, address, city, notes, subtotal, discount, shipping, total, coupon_code, payment_method, status)
         VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?, 'pending')`,
        [num, user?.id ?? null, data.name, data.email, data.phone, data.address, data.city, data.notes || null,
          t.subtotal, t.discount, t.shipping, t.total, t.coupon?.code ?? null, data.payment],
        conn,
      );
      for (const l of lines) {
        await exec('INSERT INTO order_items (order_id, product_id, product_name, price, quantity) VALUES (?,?,?,?,?)', [res.insertId, l.id, l.name, l.price, l.quantity], conn);
        await exec('UPDATE products SET stock = stock - ? WHERE id = ?', [l.quantity, l.id], conn);
      }
      if (user) {
        await exec('UPDATE users SET phone = COALESCE(phone, ?), address = COALESCE(address, ?), city = COALESCE(city, ?) WHERE id = ?',
          [data.phone, data.address, data.city, user.id], conn);
      }
      return num;
    });
  } catch (e) {
    if (e instanceof StockError) return { error: e.message };
    throw e;
  }

  await writeCart({});
  await writeCouponCode(null);
  // recuerda los pedidos hechos como invitado para mostrar la confirmacion
  const jar = await cookies();
  const placed = (jar.get('cg_orders')?.value ?? '').split(',').filter(Boolean).slice(-9);
  jar.set('cg_orders', [...placed, orderNumber].join(','), { httpOnly: true, sameSite: 'lax', path: '/', maxAge: 60 * 60 * 24 * 30 });
  revalidatePath('/', 'layout');
  redirect('/pedido/' + orderNumber + '?nuevo=1');
}

export async function cancelOrder(form: FormData): Promise<void> {
  const user = await getUser();
  const number = String(form.get('order_number') ?? '');
  if (!user) redirect('/ingresar');
  const order = await one<{ id: number; status: string }>('SELECT id, status FROM orders WHERE order_number = ? AND user_id = ?', [number, user.id]);
  if (order && order.status === 'pending') {
    await transaction(async (conn) => {
      await exec("UPDATE orders SET status = 'cancelled' WHERE id = ? AND status = 'pending'", [order.id], conn);
      await exec(
        'UPDATE products p JOIN order_items oi ON oi.product_id = p.id SET p.stock = p.stock + oi.quantity WHERE oi.order_id = ?',
        [order.id], conn,
      );
    });
  }
  revalidatePath('/pedido/' + number);
  redirect('/pedido/' + number + '?msg=' + encodeURIComponent('Tu pedido fue cancelado.'));
}
