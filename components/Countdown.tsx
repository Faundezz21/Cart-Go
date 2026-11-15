'use client';

import { useEffect, useState } from 'react';

// cuenta regresiva hasta la medianoche para las ofertas del dia
export default function Countdown() {
  const [left, setLeft] = useState<number | null>(null);
  useEffect(() => {
    const tick = () => {
      const now = new Date();
      const end = new Date(now);
      end.setHours(24, 0, 0, 0);
      setLeft(Math.max(0, Math.floor((end.getTime() - now.getTime()) / 1000)));
    };
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, []);
  const pad = (n: number) => String(n).padStart(2, '0');
  const s = left ?? 0;
  return (
    <span className="countdown">
      Terminan en <b>{pad(Math.floor(s / 3600))}</b>:<b>{pad(Math.floor((s % 3600) / 60))}</b>:<b>{pad(s % 60)}</b>
    </span>
  );
}
