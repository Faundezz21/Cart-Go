import type { Metadata } from 'next';
import { requireAdmin } from '@/lib/session';
import { value } from '@/lib/db';
import AdminShell from '@/components/admin/AdminNav';
import '../styles/admin.css';

export const metadata: Metadata = { title: { default: 'Panel', template: '%s | Cartgo Admin' }, robots: { index: false } };

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const user = await requireAdmin();
  const pending = Number(await value("SELECT COUNT(*) FROM orders WHERE status = 'pending'"));
  return <AdminShell pending={pending} userName={user.name}>{children}</AdminShell>;
}
