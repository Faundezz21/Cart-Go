import { store } from './config';

// formatea un monto en pesos chilenos
export function money(n: number | string | null | undefined): string {
  return store.currencySymbol + Math.round(Number(n ?? 0)).toLocaleString(store.locale);
}

// convierte un texto en una url amigable
export function slugify(text: string): string {
  const s = text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  return s || 'item';
}

// porcentaje de descuento entre precio normal y precio actual
export function discountPercent(p: { price: number; compare_price: number | null }): number {
  const cp = Number(p.compare_price ?? 0);
  const pr = Number(p.price);
  return cp > pr && cp > 0 ? Math.round((1 - pr / cp) * 100) : 0;
}

export function installment(price: number): number {
  return Math.ceil(Number(price) / store.installments);
}

export function formatDate(d: Date | string, withTime = false): string {
  const date = typeof d === 'string' ? new Date(d) : d;
  return date.toLocaleString(store.locale, withTime
    ? { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' }
    : { day: '2-digit', month: '2-digit', year: 'numeric' });
}

export function plural(n: number, one: string, many: string): string {
  return `${n} ${n === 1 ? one : many}`;
}
