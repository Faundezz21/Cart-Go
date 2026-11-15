'use client';

import Link from 'next/link';
import { useActionState } from 'react';
import { changePassword, login, register, updateProfile } from '@/app/actions/auth';
import type { User } from '@/lib/types';
import Alert from './Alert';

export function LoginForm({ next }: { next: string }) {
  const [state, action, pending] = useActionState(login, null);
  return (
    <>
      {state?.error && <Alert type="error">{state.error}</Alert>}
      <form action={action} className="form">
        <input type="hidden" name="next" value={next} />
        <label>Correo electrónico<input type="email" name="email" required autoFocus autoComplete="email" /></label>
        <label>Contraseña<input type="password" name="password" required autoComplete="current-password" /></label>
        <button className="btn btn-primary btn-block" type="submit" disabled={pending}>{pending ? 'Ingresando…' : 'Ingresar'}</button>
      </form>
      <p className="center muted">¿No tienes cuenta? <Link href={'/registro' + (next ? '?next=' + encodeURIComponent(next) : '')}>Regístrate gratis</Link></p>
    </>
  );
}

export function RegisterForm({ next }: { next: string }) {
  const [state, action, pending] = useActionState(register, null);
  return (
    <>
      {state?.error && <Alert type="error">{state.error}</Alert>}
      <form action={action} className="form">
        <input type="hidden" name="next" value={next} />
        <label>Nombre completo<input type="text" name="name" required autoComplete="name" /></label>
        <label>Correo electrónico<input type="email" name="email" required autoComplete="email" /></label>
        <div className="form-row">
          <label>Contraseña<input type="password" name="password" minLength={8} required autoComplete="new-password" /></label>
          <label>Repetir contraseña<input type="password" name="password_confirm" minLength={8} required autoComplete="new-password" /></label>
        </div>
        <button className="btn btn-primary btn-block" type="submit" disabled={pending}>{pending ? 'Creando cuenta…' : 'Crear cuenta'}</button>
      </form>
      <p className="center muted">¿Ya tienes cuenta? <Link href="/ingresar">Inicia sesión</Link></p>
    </>
  );
}

export function ProfileForm({ user }: { user: User }) {
  const [state, action, pending] = useActionState(updateProfile, null);
  return (
    <form action={action} className="form">
      {state?.error && <Alert type="error">{state.error}</Alert>}
      {state?.message && <Alert type="success">{state.message}</Alert>}
      <label>Nombre<input type="text" name="name" defaultValue={user.name} required /></label>
      <label>Correo<input type="email" value={user.email} disabled /></label>
      <label>Teléfono<input type="tel" name="phone" defaultValue={user.phone ?? ''} /></label>
      <label>Dirección<input type="text" name="address" defaultValue={user.address ?? ''} /></label>
      <label>Ciudad / Comuna<input type="text" name="city" defaultValue={user.city ?? ''} /></label>
      <button className="btn btn-primary" type="submit" disabled={pending}>Guardar cambios</button>
    </form>
  );
}

export function PasswordForm() {
  const [state, action, pending] = useActionState(changePassword, null);
  return (
    <form action={action} className="form">
      {state?.error && <Alert type="error">{state.error}</Alert>}
      {state?.message && <Alert type="success">{state.message}</Alert>}
      <label>Contraseña actual<input type="password" name="current_password" required autoComplete="current-password" /></label>
      <label>Nueva contraseña<input type="password" name="new_password" minLength={8} required autoComplete="new-password" /></label>
      <label>Repetir nueva contraseña<input type="password" name="new_password_confirm" minLength={8} required autoComplete="new-password" /></label>
      <button className="btn btn-outline" type="submit" disabled={pending}>Actualizar contraseña</button>
    </form>
  );
}
