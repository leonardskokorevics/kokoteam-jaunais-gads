import { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';

/** Pilnekrāna konfeti (canvas, neuztver klikšķus). */
export function Confetti({ duration = 7000, onDone }: { duration?: number; onDone?: () => void }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
      onDone?.();
      return;
    }
    const canvas = ref.current!;
    const ctx = canvas.getContext('2d')!;
    let w = (canvas.width = window.innerWidth);
    let h = (canvas.height = window.innerHeight);
    const onResize = () => {
      w = canvas.width = window.innerWidth;
      h = canvas.height = window.innerHeight;
    };
    window.addEventListener('resize', onResize);
    const colors = ['#f5c451', '#ffe9a8', '#e5484d', '#7ab8ff', '#5fd3a0', '#ffffff', '#85ced1'];
    const n = Math.min(220, Math.round(w / 4));
    const ps = Array.from({ length: n }, () => ({
      x: Math.random() * w,
      y: -20 - Math.random() * h * 0.8,
      vx: (Math.random() - 0.5) * 2.2,
      vy: 2 + Math.random() * 3.5,
      r: Math.random() * Math.PI,
      vr: (Math.random() - 0.5) * 0.25,
      s: 5 + Math.random() * 7,
      c: colors[(Math.random() * colors.length) | 0],
    }));
    const start = performance.now();
    let raf = 0;
    const tick = (t: number) => {
      const el = t - start;
      ctx.clearRect(0, 0, w, h);
      const fade = el > duration - 1200 ? Math.max(0, (duration - el) / 1200) : 1;
      ctx.globalAlpha = fade;
      for (const p of ps) {
        p.x += p.vx + Math.sin((el + p.s * 100) / 400) * 0.6;
        p.y += p.vy;
        p.r += p.vr;
        if (p.y > h + 20 && el < duration - 2000) {
          p.y = -20;
          p.x = Math.random() * w;
        }
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.r);
        ctx.fillStyle = p.c;
        ctx.fillRect(-p.s / 2, -p.s / 4, p.s, p.s / 2);
        ctx.restore();
      }
      if (el < duration) raf = requestAnimationFrame(tick);
      else onDone?.();
    };
    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', onResize);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return createPortal(<canvas ref={ref} className="confetti-canvas" aria-hidden="true" />, document.body);
}
