import { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { useLang, useT } from '../i18n';
import art from '../i18n/art';

/** Pilnekrāna salūts (canvas). onDone izsauc pēc ~14 s vai klikšķa. */
export function Fireworks({ onDone, duration = 14000 }: { onDone: () => void; duration?: number }) {
  const t = useT(art);
  const { lang } = useLang();
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current!;
    const ctx = canvas.getContext('2d')!;
    let w = (canvas.width = window.innerWidth);
    let h = (canvas.height = window.innerHeight);
    const onResize = () => {
      w = canvas.width = window.innerWidth;
      h = canvas.height = window.innerHeight;
    };
    window.addEventListener('resize', onResize);
    const colors = ['#f5c451', '#e5484d', '#7ab8ff', '#5fd3a0', '#ffffff', '#ff8a3d', '#d38cff'];
    type P = { x: number; y: number; vx: number; vy: number; life: number; c: string; rocket?: boolean; ty?: number };
    let ps: P[] = [];
    const launch = () => {
      ps.push({ x: w * (0.15 + Math.random() * 0.7), y: h, vx: (Math.random() - 0.5) * 2, vy: -(9 + Math.random() * 4), life: 1, c: '#fff', rocket: true, ty: h * (0.15 + Math.random() * 0.35) });
    };
    const explode = (x: number, y: number) => {
      const c = colors[(Math.random() * colors.length) | 0];
      const n = 70 + ((Math.random() * 50) | 0);
      for (let i = 0; i < n; i++) {
        const a = (Math.PI * 2 * i) / n;
        const sp = 2 + Math.random() * 4.5;
        ps.push({ x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, life: 1, c: Math.random() < 0.2 ? '#fff' : c });
      }
    };
    const start = performance.now();
    let raf = 0;
    let lastLaunch = 0;
    const tick = (t: number) => {
      const el = t - start;
      ctx.fillStyle = 'rgba(8,14,38,0.22)';
      ctx.fillRect(0, 0, w, h);
      if (el < duration - 2500 && t - lastLaunch > 350 + Math.random() * 400) {
        launch();
        if (Math.random() < 0.4) launch();
        lastLaunch = t;
      }
      ps = ps.filter((p) => p.life > 0);
      for (const p of ps) {
        if (p.rocket) {
          p.x += p.vx;
          p.y += p.vy;
          p.vy += 0.12;
          if (p.y <= p.ty! || p.vy >= 0) {
            p.life = 0;
            explode(p.x, p.y);
          }
        } else {
          p.x += p.vx;
          p.y += p.vy;
          p.vx *= 0.985;
          p.vy = p.vy * 0.985 + 0.05;
          p.life -= 0.011;
        }
        ctx.globalAlpha = Math.max(0, p.life);
        ctx.fillStyle = p.c;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.rocket ? 2.4 : 2, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
      if (el < duration) raf = requestAnimationFrame(tick);
      else onDone();
    };
    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', onResize);
    };
  }, [onDone, duration]);
  return createPortal(
    <div className="fireworks" onClick={onDone} role="dialog" aria-label={t.fireworks}>
      <canvas ref={ref} />
      <div className="fireworks-text">
        {t.fwBefore}
        <span className="gold">2027</span>
        {lang === 'lv' ? '.' : ''}
        {t.fwAfter}
        <small>{t.fwClose}</small>
      </div>
    </div>,
    document.body,
  );
}

/** Īsa konfeti/zvaigznīšu animācija pēc reģistrācijas */
export function Confetti({ onDone }: { onDone: () => void }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      onDone();
      return;
    }
    const canvas = ref.current!;
    const ctx = canvas.getContext('2d')!;
    const w = (canvas.width = window.innerWidth);
    const h = (canvas.height = window.innerHeight);
    const colors = ['#f5c451', '#e5484d', '#5fd3a0', '#7ab8ff', '#fff'];
    const ps = Array.from({ length: 160 }, () => ({
      x: w / 2 + (Math.random() - 0.5) * 80,
      y: h * 0.45,
      vx: (Math.random() - 0.5) * 16,
      vy: -6 - Math.random() * 12,
      r: Math.random() * Math.PI,
      vr: (Math.random() - 0.5) * 0.3,
      c: colors[(Math.random() * colors.length) | 0],
      s: 5 + Math.random() * 6,
      star: Math.random() < 0.3,
    }));
    const start = performance.now();
    let raf = 0;
    const tick = (t: number) => {
      ctx.clearRect(0, 0, w, h);
      for (const p of ps) {
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.35;
        p.vx *= 0.99;
        p.r += p.vr;
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.r);
        ctx.fillStyle = p.c;
        if (p.star) {
          ctx.beginPath();
          for (let i = 0; i < 10; i++) {
            const rr = i % 2 ? p.s / 2.4 : p.s;
            ctx.lineTo(Math.cos((i * Math.PI) / 5) * rr, Math.sin((i * Math.PI) / 5) * rr);
          }
          ctx.fill();
        } else ctx.fillRect(-p.s / 2, -p.s / 4, p.s, p.s / 2);
        ctx.restore();
      }
      if (t - start < 3200) raf = requestAnimationFrame(tick);
      else onDone();
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [onDone]);
  return createPortal(<canvas ref={ref} className="confetti" aria-hidden="true" />, document.body);
}
