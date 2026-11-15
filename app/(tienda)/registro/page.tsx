import { redirect } from 'next/navigation';
import type { Metadata } from 'next';
import { getUser, safeNext } from '@/lib/session';
import { RegisterForm } from '@/components/AuthForms';

export const metadata: Metadata = { title: 'Crear cuenta' };

export default async function RegisterPage({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const { next } = await searchParams;
  if (await getUser()) redirect('/cuenta');
  return (
    <section className="container auth-wrap">
      <div className="auth-card">
        <h1>Crear cuenta</h1>
        <p className="muted">Regístrate y guarda tus favoritos, direcciones y pedidos.</p>
        <RegisterForm next={next ? safeNext(next) : ''} />
      </div>
    </section>
  );
}
