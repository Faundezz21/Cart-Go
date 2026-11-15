'use server';

import bcrypt from 'bcryptjs';
import { redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';
import { headers } from 'next/headers';
import { exec, one, value } from '@/lib/db';
import { createSession, destroySession, getUser, safeNext } from '@/lib/session';
import type { ActionState } from '@/lib/types';

// limite simple de intentos de login por ip
const attempts = new Map<string, { n: number; until: number }>();

async function clientKey(email: string): Promise<string> {
  const h = await headers();
  return (h.get('x-forwarded-for') ?? 'local').split(',')[0].trim() + '|' + email;
}

// php guarda los hash con prefijo 2y, bcryptjs usa 2a/2b
function checkPassword(plain: string, hash: string): Promise<boolean> {
  return bcrypt.compare(plain, hash.replace(/^\$2y\$/, '$2a$'));
}

export async function login(_: ActionState, form: FormData): Promise<ActionState> {
  const email = String(form.get('email') ?? '').trim().toLowerCase();
  const password = String(form.get('password') ?? '');
  const next = String(form.get('next') ?? '');

  const k = await clientKey(email);
  const a = attempts.get(k);
  if (a && a.n >= 8 && a.until > Date.now()) {
    return { error: 'Demasiados intentos. Espera unos minutos e inténtalo de nuevo.' };
  }

  const user = await one<{ id: number; name: string; role: string; password_hash: string }>(
    'SELECT id, name, role, password_hash FROM users WHERE email = ?',
    [email],
  );
  if (!user || !(await checkPassword(password, user.password_hash))) {
    attempts.set(k, { n: (a?.n ?? 0) + 1, until: Date.now() + 10 * 60 * 1000 });
    return { error: 'Correo o contraseña incorrectos.' };
  }

  attempts.delete(k);
  await createSession(user.id);
  revalidatePath('/', 'layout');
  redirect(next ? safeNext(next) : user.role === 'admin' ? '/admin' : '/cuenta');
}

export async function register(_: ActionState, form: FormData): Promise<ActionState> {
  const name = String(form.get('name') ?? '').trim();
  const email = String(form.get('email') ?? '').trim().toLowerCase();
  const password = String(form.get('password') ?? '');
  const confirm = String(form.get('password_confirm') ?? '');
  const next = String(form.get('next') ?? '');

  if (name.length < 2) return { error: 'Ingresa tu nombre.' };
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return { error: 'Ingresa un correo válido.' };
  if (password.length < 8) return { error: 'La contraseña debe tener al menos 8 caracteres.' };
  if (password !== confirm) return { error: 'Las contraseñas no coinciden.' };
  if (await value('SELECT id FROM users WHERE email = ?', [email])) return { error: 'Ya existe una cuenta con ese correo.' };

  const hash = await bcrypt.hash(password, 10);
  const res = await exec('INSERT INTO users (name, email, password_hash) VALUES (?,?,?)', [name.slice(0, 120), email, hash]);
  await createSession(res.insertId);
  revalidatePath('/', 'layout');
  redirect(safeNext(next, '/cuenta?msg=bienvenida'));
}

export async function logout(): Promise<void> {
  await destroySession();
  revalidatePath('/', 'layout');
  redirect('/');
}

export async function updateProfile(_: ActionState, form: FormData): Promise<ActionState> {
  const user = await getUser();
  if (!user) return { error: 'Tu sesión expiró.' };
  const name = String(form.get('name') ?? '').trim();
  if (name.length < 2) return { error: 'Ingresa tu nombre.' };
  const clip = (k: string, n: number) => String(form.get(k) ?? '').trim().slice(0, n) || null;
  await exec('UPDATE users SET name = ?, phone = ?, address = ?, city = ? WHERE id = ?', [
    name.slice(0, 120), clip('phone', 40), clip('address', 255), clip('city', 120), user.id,
  ]);
  revalidatePath('/cuenta');
  return { ok: true, message: 'Datos actualizados.' };
}

export async function changePassword(_: ActionState, form: FormData): Promise<ActionState> {
  const user = await getUser();
  if (!user) return { error: 'Tu sesión expiró.' };
  const hash = await value<string>('SELECT password_hash FROM users WHERE id = ?', [user.id]);
  const current = String(form.get('current_password') ?? '');
  const next = String(form.get('new_password') ?? '');
  if (!hash || !(await checkPassword(current, hash))) return { error: 'La contraseña actual es incorrecta.' };
  if (next.length < 8) return { error: 'La nueva contraseña debe tener al menos 8 caracteres.' };
  if (next !== String(form.get('new_password_confirm') ?? '')) return { error: 'Las contraseñas no coinciden.' };
  await exec('UPDATE users SET password_hash = ? WHERE id = ?', [await bcrypt.hash(next, 10), user.id]);
  return { ok: true, message: 'Contraseña actualizada.' };
}
