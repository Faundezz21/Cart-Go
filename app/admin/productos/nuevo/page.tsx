import { UrlMessages } from '@/components/Alert';
import ProductForm from '@/components/admin/ProductForm';

export const metadata = { title: 'Nuevo producto' };

export default async function NewProduct({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const sp = await searchParams;
  return (
    <>
      <UrlMessages error={sp.error} />
      <ProductForm />
    </>
  );
}
