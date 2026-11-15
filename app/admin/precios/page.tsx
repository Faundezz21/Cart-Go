import { all } from '@/lib/db';
import { getCategories, productImage } from '@/lib/catalog';
import { UrlMessages } from '@/components/Alert';
import PricesEditor from '@/components/admin/PricesEditor';

export const metadata = { title: 'Precios' };

export default async function PricesPage({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const sp = await searchParams;
  const cat = Number(sp.categoria) || 0;
  const [rows, cats] = await Promise.all([
    all<{ id: number; name: string; sku: string | null; price: number; compare_price: number | null; stock: number; active: number; image: string | null; category_name: string | null }>(
      `SELECT p.id, p.name, p.sku, p.price, p.compare_price, p.stock, p.active, p.image, c.name category_name
       FROM products p LEFT JOIN categories c ON c.id = p.category_id ${cat ? 'WHERE p.category_id = ?' : ''} ORDER BY c.name, p.name LIMIT 500`,
      cat ? [cat] : [],
    ),
    getCategories(),
  ]);
  return (
    <>
      <UrlMessages msg={sp.msg} error={sp.error} />
      <PricesEditor
        key={JSON.stringify(rows.map((r) => [r.id, r.price, r.compare_price, r.stock]))}
        rows={rows.map(({ image, ...r }) => ({ ...r, img: productImage({ image }) }))}
        cats={cats.map((c) => ({ id: c.id, name: c.name }))}
        back={cat ? `/admin/precios?categoria=${cat}` : '/admin/precios'}
      />
    </>
  );
}
