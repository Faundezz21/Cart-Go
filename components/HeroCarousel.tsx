'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';

export type Slide = { kicker: string; title: string; highlight: string; text: string; cta: string; href: string; image: string; tone: 'navy' | 'blue' | 'dark' };

// banner principal con varias diapositivas que rotan solas
export default function HeroCarousel({ slides }: { slides: Slide[] }) {
  const [i, setI] = useState(0);
  const [paused, setPaused] = useState(false);
  useEffect(() => {
    if (paused || slides.length < 2) return;
    const id = setInterval(() => setI((n) => (n + 1) % slides.length), 6000);
    return () => clearInterval(id);
  }, [paused, slides.length]);

  const go = (n: number) => setI((n + slides.length) % slides.length);

  return (
    <div className="hero-carousel" onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)}>
      {slides.map((s, n) => (
        <Link key={n} href={s.href} className={`banner banner-main tone-${s.tone}${n === i ? ' is-active' : ''}`} aria-hidden={n !== i} tabIndex={n === i ? 0 : -1}>
          <div className="banner-text">
            <span className="banner-kicker">{s.kicker}</span>
            <h2>{s.title}<br /><span>{s.highlight}</span></h2>
            <p>{s.text}</p>
            <span className="btn btn-yellow btn-lg">{s.cta}</span>
          </div>
          <img className="banner-img" src={s.image} alt="" />
        </Link>
      ))}
      {slides.length > 1 && (
        <>
          <button className="hero-arrow prev" type="button" aria-label="Anterior" onClick={() => go(i - 1)}>‹</button>
          <button className="hero-arrow next" type="button" aria-label="Siguiente" onClick={() => go(i + 1)}>›</button>
          <div className="hero-dots">
            {slides.map((_, n) => (
              <button key={n} type="button" aria-label={`Ir a la diapositiva ${n + 1}`} className={n === i ? 'active' : ''} onClick={() => go(n)} />
            ))}
          </div>
        </>
      )}
    </div>
  );
}
