import { redirect } from 'next/navigation';
import type { Metadata } from 'next';
import { getUser, safeNext } from '@/lib/session';
import { LoginForm } from '@/components/AuthForms';

export const metadata: Metadata = { title: 'Iniciar sesión' };

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const { next } = await searchParams;
  const user = await getUser();
  if (user) redirect(safeNext(next, user.role === 'admin' ? '/admin' : '/cuenta'));
  return (
    <section className="container auth-wrap">
      <div className="auth-card">
        <h1>Iniciar sesión</h1>
        <p className="muted">Accede para ver tus pedidos y comprar más rápido.</p>
        <LoginForm next={next ? safeNext(next) : ''} />
      </div>
    </section>
  );
}
