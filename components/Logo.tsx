import Link from 'next/link';

// logo de la marca: simbolo de carro en forma de c y texto cartgo
export default function Logo({ href = '/' }: { href?: string }) {
  return (
    <Link className="logo" href={href} aria-label="Cartgo, ir al inicio">
      <svg className="logo-mark" viewBox="0 0 44 40" aria-hidden="true">
        <path d="M37 5.5 L33 10.5 H14.5 a9 9 0 0 0 0 18 H34" fill="none" stroke="currentColor" strokeWidth="5.4" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M21 16.8 h9.5 M18.5 22.4 h8.5" stroke="currentColor" strokeWidth="3" strokeLinecap="round" opacity=".5" />
        <circle className="logo-wheel" cx="16" cy="35" r="3.5" />
        <circle className="logo-wheel" cx="30" cy="35" r="3.5" />
      </svg>
      <span className="logo-word">cart<b>go</b></span>
    </Link>
  );
}
