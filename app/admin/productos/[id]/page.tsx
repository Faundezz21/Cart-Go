import { notFound } from 'next/navigation';
import { one } from '@/lib/db';
import type { Product } from '@/lib/types';
import { UrlMessages } from '@/components/Alert';
import ProductForm from '@/components/admin/ProductForm';

export const metadata = { title: 'Editar producto' };

export default async function EditProduct({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<Record<string, string | undefined>> }) {
  const [{ id }, sp] = await Promise.all([params, searchParams]);
  const product = await one<Product>('SELECT * FROM products WHERE id = ?', [Number(id)]);
  if (!product) notFound();
  return (
    <>
      <UrlMessages error={sp.error} />
      <ProductForm product={product} />
    </>
  );
}
