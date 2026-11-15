import type { Metadata } from 'next';
import { Lato } from 'next/font/google';
import { ToastProvider } from '@/components/Toast';
import { store } from '@/lib/config';
import './styles/store.css';
import './styles/polish.css';

const lato = Lato({ subsets: ['latin'], weight: ['400', '700', '900'], style: ['normal', 'italic'], variable: '--font-lato', display: 'swap' });

export const metadata: Metadata = {
  title: { default: `${store.name} | Tecnología, hogar, moda y más`, template: `%s | ${store.name}` },
  description: store.tagline,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es" className={lato.variable}>
      <body>
        <ToastProvider>{children}</ToastProvider>
      </body>
    </html>
  );
}
