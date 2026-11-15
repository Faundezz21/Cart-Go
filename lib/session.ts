import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { cache } from 'react';
import { SignJWT, jwtVerify } from 'jose';
import { one } from './db';
import type { User } from './types';

const COOKIE = 'cg_session';
const MAX_AGE = 60 * 60 * 24 * 30;

function key(): Uint8Array {
  const secret = process.env.SESSION_SECRET;
  if (!secret || secret.length < 32) throw new Error('Falta SESSION_SECRET en el archivo .env');
  return new TextEncoder().encode(secret);
}

// crea la cookie de sesion firmada para el usuario
export async function createSession(userId: number): Promise<void> {
  const token = await new SignJWT({ uid: userId })
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime(`${MAX_AGE}s`)
    .sign(key());
  (await cookies()).set(COOKIE, token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: MAX_AGE,
  });
}

export async function destroySession(): Promise<void> {
  (await cookies()).delete(COOKIE);
}

// usuario actual, se consulta una sola vez por peticion
export const getUser = cache(async (): Promise<User | null> => {
  const token = (await cookies()).get(COOKIE)?.value;
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, key());
    const uid = Number(payload.uid);
    if (!uid) return null;
    return await one<User>('SELECT id, name, email, role, phone, address, city, created_at FROM users WHERE id = ?', [uid]);
  } catch {
    return null;
  }
});

export async function requireUser(next = '/cuenta'): Promise<User> {
  const user = await getUser();
  if (!user) redirect('/ingresar?next=' + encodeURIComponent(next));
  return user;
}

export async function requireAdmin(): Promise<User> {
  const user = await getUser();
  if (!user) redirect('/ingresar?next=/admin');
  if (user.role !== 'admin') redirect('/');
  return user;
}

// solo permite redirecciones internas
export function safeNext(next: unknown, fallback = '/cuenta'): string {
  const n = typeof next === 'string' ? next : '';
  return n.startsWith('/') && !n.startsWith('//') ? n : fallback;
}
