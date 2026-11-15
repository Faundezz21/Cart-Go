'use server';

import { randomBytes } from 'node:crypto';
import { unlink, writeFile, mkdir } from 'node:fs/promises';
import path from 'node:path';
import { redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';
import { all, exec, one, transaction, value } from '@/lib/db';
import { requireAdmin } from '@/lib/session';
import { orderStatuses } from '@/lib/config';
import { slugify } from '@/lib/format';

const UPLOADS = path.join(process.cwd(), 'uploads', 'products');

const go = (to: string, msg?: string, error?: string): never => {
  const q = new URLSearchParams();
  if (msg) q.set('msg', msg);
  if (error) q.set('error', error);
  const sep = to.includes('?') ? '&' : '?';
  redirect(q.toString() ? to + sep + q.toString() : to);
};

const num = (v: FormDataEntryValue | null): number | null => {
  const s = String(v ?? '').trim().replace(',', '.');
  return s !== '' && !isNaN(Number(s)) ? Number(s) : null;
};

const refresh = () => revalidatePath('/', 'layout');

async function uniqueSlug(table: 'products' | 'categories', base: string, ignoreId?: number): Promise<string> {
  const slug = slugify(base);
  let candidate = slug;
  for (let i = 2; ; i++) {
    const found = await value(`SELECT id FROM ${table} WHERE slug = ?${ignoreId ? ' AND id <> ?' : ''}`, ignoreId ? [candidate, ignoreId] : [candidate]);
    if (!found) return candidate;
    candidate = `${slug}-${i}`;
  }
}

// valida la imagen por su contenido real y la guarda con nombre aleatorio
async function saveImage(file: File): Promise<string> {
  if (file.size > 4 * 1024 * 1024) throw new Error('La imagen supera los 4 MB.');
  const buf = Buffer.from(await file.arrayBuffer());
  const h = buf.subarray(0, 12);
  let ext = '';
  if (h[0] === 0xff && h[1] === 0xd8 && h[2] === 0xff) ext = 'jpg';
  else if (h.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) ext = 'png';
  else if (h.subarray(0, 4).toString() === 'RIFF' && h.subarray(8, 12).toString() === 'WEBP') ext = 'webp';
  else if (h.subarray(0, 4).toString() === 'GIF8') ext = 'gif';
  if (!ext) throw new Error('Formato no permitido. Usa JPG, PNG, WEBP o GIF.');
  await mkdir(UPLOADS, { recursive: true });
  const name = `${randomBytes(10).toString('hex')}.${ext}`;
  await writeFile(path.join(UPLOADS, name), buf);
  return name;
}

async function removeImage(name: string | null) {
  if (!name) return;
  try { await unlink(path.join(UPLOADS, path.basename(name))); } catch { /* el archivo ya no existe */ }
}

/* productos */

export async function saveProduct(form: FormData): Promise<void> {
  await requireAdmin();
  const id = Number(form.get('id') ?? 0) || 0;
  const back = id ? `/admin/productos/${id}` : '/admin/productos/nuevo';
  const name = String(form.get('name') ?? '').trim().slice(0, 190);
  const price = num(form.get('price'));
  const compare = num(form.get('compare_price'));
  const stock = num(form.get('stock')) ?? 0;

  if (name.length < 2) go(back, undefined, 'El nombre es obligatorio.');
  if (price === null || price <= 0) go(back, undefined, 'El precio debe ser mayor a 0.');
  if (stock < 0) go(back, undefined, 'El stock no puede ser negativo.');
  if (compare !== null && compare <= (price ?? 0)) go(back, undefined, 'El precio normal debe ser mayor al precio de venta (o déjalo vacío).');

  const current = id ? await one<{ image: string | null }>('SELECT image FROM products WHERE id = ?', [id]) : null;
  if (id && !current) go('/admin/productos', undefined, 'Producto no encontrado.');

  let image = current?.image ?? null;
  const file = form.get('image');
  if (file instanceof File && file.size > 0) {
    try {
      const saved = await saveImage(file);
      await removeImage(image);
      image = saved;
    } catch (e) {
      go(back, undefined, (e as Error).message);
    }
  }

  const slug = await uniqueSlug('products', name, id || undefined);
  const params = [
    Number(form.get('category_id')) || null, name, slug,
    String(form.get('short_description') ?? '').trim().slice(0, 255) || null,
    String(form.get('description') ?? '').trim() || null,
    price, compare, Math.floor(stock),
    String(form.get('sku') ?? '').trim().slice(0, 60) || null,
    image, form.get('featured') ? 1 : 0, form.get('active') ? 1 : 0,
  ];
  if (id) {
    await exec('UPDATE products SET category_id=?, name=?, slug=?, short_description=?, description=?, price=?, compare_price=?, stock=?, sku=?, image=?, featured=?, active=? WHERE id=?', [...params, id]);
  } else {
    await exec('INSERT INTO products (category_id, name, slug, short_description, description, price, compare_price, stock, sku, image, featured, active) VALUES (?,?,?,?,?,?,?,?,?,?,?,?)', params);
  }
  refresh();
  go('/admin/productos', id ? 'Producto actualizado.' : 'Producto creado.');
}

export async function toggleProduct(form: FormData): Promise<void> {
  await requireAdmin();
  await exec('UPDATE products SET active = 1 - active WHERE id = ?', [Number(form.get('id'))]);
  refresh();
  go(String(form.get('back') || '/admin/productos'), 'Visibilidad actualizada.');
}

export async function deleteProduct(form: FormData): Promise<void> {
  await requireAdmin();
  const id = Number(form.get('id'));
  const img = await value<string>('SELECT image FROM products WHERE id = ?', [id]);
  await exec('DELETE FROM products WHERE id = ?', [id]);
  await removeImage(img);
  refresh();
  go('/admin/productos', 'Producto eliminado.');
}

/* precios */

function roundPrice(p: number, mode: string): number {
  const v = Math.max(1, p);
  if (mode === 'ten') return Math.max(10, Math.round(v / 10) * 10);
  if (mode === '990') return Math.max(990, Math.ceil(v / 1000) * 1000 - 10);
  return Math.round(v);
}

export async function savePrices(form: FormData): Promise<void> {
  await requireAdmin();
  const back = String(form.get('back') || '/admin/precios');
  const ids = form.getAll('row').map(Number).filter(Boolean);
  let updated = 0;
  const errors: string[] = [];
  await transaction(async (conn) => {
    for (const id of ids) {
      const row = await one<{ name: string; price: number; compare_price: number | null; stock: number }>('SELECT name, price, compare_price, stock FROM products WHERE id = ?', [id], conn);
      if (!row) continue;
      const price = num(form.get(`price_${id}`));
      let compare = num(form.get(`compare_${id}`));
      const stockIn = num(form.get(`stock_${id}`));
      const stock = stockIn === null ? row.stock : Math.max(0, Math.floor(stockIn));
      if (price === null || price <= 0) { errors.push(row.name); continue; }
      // el precio normal solo sirve si es mayor al de venta
      if (compare !== null && compare <= price) compare = null;
      const changed = Number(row.price) !== price || (row.compare_price === null ? compare !== null : Number(row.compare_price) !== compare) || row.stock !== stock;
      if (changed) {
        await exec('UPDATE products SET price = ?, compare_price = ?, stock = ? WHERE id = ?', [price, compare, stock, id], conn);
        updated++;
      }
    }
  });
  refresh();
  go(back, updated ? `Se actualizaron ${updated} producto(s).` : 'No había cambios para guardar.', errors.length ? `Precio no válido en: ${errors.join(', ')}` : undefined);
}

export async function bulkPrices(form: FormData): Promise<void> {
  await requireAdmin();
  const back = String(form.get('back') || '/admin/precios');
  const scope = String(form.get('scope') ?? 'selected');
  const op = String(form.get('op') ?? '');
  const v = num(form.get('value')) ?? 0;
  const mode = String(form.get('rounding') ?? 'none');

  type Row = { id: number; price: number; compare_price: number | null };
  let rows: Row[] = [];
  if (scope === 'all') rows = await all<Row>('SELECT id, price, compare_price FROM products');
  else if (scope === 'category') rows = await all<Row>('SELECT id, price, compare_price FROM products WHERE category_id = ?', [Number(form.get('bulk_category'))]);
  else {
    const ids = form.getAll('ids').map(Number).filter(Boolean);
    if (ids.length) rows = await all<Row>('SELECT id, price, compare_price FROM products WHERE id IN (?)', [ids]);
  }

  if (!rows.length) go(back, undefined, 'No hay productos seleccionados para el ajuste.');
  if (['inc_pct', 'dec_pct', 'inc_amt', 'dec_amt', 'sale'].includes(op) && v <= 0) go(back, undefined, 'Ingresa un valor mayor a 0.');
  if (['dec_pct', 'sale'].includes(op) && v >= 100) go(back, undefined, 'El porcentaje debe ser menor a 100.');

  let count = 0;
  await transaction(async (conn) => {
    for (const r of rows) {
      let price = Number(r.price);
      let compare = r.compare_price === null ? null : Number(r.compare_price);
      if (op === 'inc_pct' || op === 'dec_pct') {
        const f = op === 'inc_pct' ? 1 + v / 100 : 1 - v / 100;
        price = roundPrice(price * f, mode);
        compare = compare === null ? null : roundPrice(compare * f, mode);
      } else if (op === 'inc_amt' || op === 'dec_amt') {
        const d = op === 'inc_amt' ? v : -v;
        price = roundPrice(price + d, mode);
        compare = compare === null ? null : roundPrice(compare + d, mode);
      } else if (op === 'sale') {
        // la oferta se calcula sobre el precio normal
        const base = compare ?? price;
        compare = base;
        price = roundPrice(base * (1 - v / 100), mode);
      } else if (op === 'end_sale') {
        if (compare !== null) { price = compare; compare = null; }
      } else if (op === 'round') {
        price = roundPrice(price, mode === 'none' ? '990' : mode);
      } else continue;
      if (compare !== null && compare <= price) compare = null;
      await exec('UPDATE products SET price = ?, compare_price = ? WHERE id = ?', [price, compare, r.id], conn);
      count++;
    }
  });
  refresh();
  go(back, `Ajuste aplicado a ${count} producto(s).`);
}

/* categorias */

export async function saveCategory(form: FormData): Promise<void> {
  await requireAdmin();
  const id = Number(form.get('id') ?? 0) || 0;
  const name = String(form.get('name') ?? '').trim().slice(0, 120);
  const desc = String(form.get('description') ?? '').trim().slice(0, 255) || null;
  if (name.length < 2) go('/admin/categorias' + (id ? `?editar=${id}` : ''), undefined, 'El nombre es obligatorio.');
  const slug = await uniqueSlug('categories', name, id || undefined);
  if (id) await exec('UPDATE categories SET name = ?, slug = ?, description = ? WHERE id = ?', [name, slug, desc, id]);
  else await exec('INSERT INTO categories (name, slug, description) VALUES (?,?,?)', [name, slug, desc]);
  refresh();
  go('/admin/categorias', id ? 'Categoría actualizada.' : 'Categoría creada.');
}

export async function deleteCategory(form: FormData): Promise<void> {
  await requireAdmin();
  await exec('DELETE FROM categories WHERE id = ?', [Number(form.get('id'))]);
  refresh();
  go('/admin/categorias', 'Categoría eliminada. Sus productos quedaron sin categoría.');
}

/* pedidos */

export async function setOrderStatus(form: FormData): Promise<void> {
  await requireAdmin();
  const id = Number(form.get('id'));
  const status = String(form.get('status') ?? '');
  const order = await one<{ status: string }>('SELECT status FROM orders WHERE id = ?', [id]);
  if (!order) go('/admin/pedidos', undefined, 'Pedido no encontrado.');
  if (orderStatuses[status] && status !== order!.status) {
    await transaction(async (conn) => {
      // repone el stock al cancelar y lo descuenta al reactivar
      if (status === 'cancelled' || order!.status === 'cancelled') {
        const sign = status === 'cancelled' ? '+' : '-';
        await exec(`UPDATE products p JOIN order_items oi ON oi.product_id = p.id SET p.stock = GREATEST(0, p.stock ${sign} oi.quantity) WHERE oi.order_id = ?`, [id], conn);
      }
      await exec('UPDATE orders SET status = ? WHERE id = ?', [status, id], conn);
    });
    refresh();
    go(`/admin/pedidos/${id}`, `Estado actualizado a «${orderStatuses[status]}».`);
  }
  go(`/admin/pedidos/${id}`);
}

/* clientes */

export async function setUserRole(form: FormData): Promise<void> {
  const admin = await requireAdmin();
  const id = Number(form.get('id'));
  if (id === admin.id) go('/admin/clientes', undefined, 'No puedes cambiar tu propio rol.');
  await exec('UPDATE users SET role = ? WHERE id = ?', [form.get('role') === 'admin' ? 'admin' : 'customer', id]);
  go('/admin/clientes', 'Rol actualizado.');
}

/* cupones */

export async function createCoupon(form: FormData): Promise<void> {
  await requireAdmin();
  const code = String(form.get('code') ?? '').toUpperCase().replace(/[^A-Z0-9_-]/g, '');
  const type = form.get('type') === 'fixed' ? 'fixed' : 'percent';
  const v = num(form.get('value')) ?? 0;
  const min = num(form.get('min_total')) ?? 0;
  const exp = String(form.get('expires_at') ?? '');
  if (code.length < 3) go('/admin/cupones', undefined, 'El código debe tener al menos 3 caracteres (letras y números).');
  if (v <= 0 || (type === 'percent' && v > 100)) go('/admin/cupones', undefined, 'Ingresa un valor de descuento válido.');
  if (exp && !/^\d{4}-\d{2}-\d{2}$/.test(exp)) go('/admin/cupones', undefined, 'Fecha de expiración inválida.');
  if (await value('SELECT id FROM coupons WHERE code = ?', [code])) go('/admin/cupones', undefined, 'Ya existe un cupón con ese código.');
  await exec('INSERT INTO coupons (code, type, value, min_total, expires_at) VALUES (?,?,?,?,?)', [code, type, v, min, exp || null]);
  go('/admin/cupones', `Cupón ${code} creado.`);
}

export async function toggleCoupon(form: FormData): Promise<void> {
  await requireAdmin();
  await exec('UPDATE coupons SET active = 1 - active WHERE id = ?', [Number(form.get('id'))]);
  go('/admin/cupones');
}

export async function deleteCoupon(form: FormData): Promise<void> {
  await requireAdmin();
  await exec('DELETE FROM coupons WHERE id = ?', [Number(form.get('id'))]);
  go('/admin/cupones', 'Cupón eliminado.');
}
