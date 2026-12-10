import { useEffect, useRef, useState } from 'react';
import { useAuth } from '../lib/AuthContext';
import { useUi } from '../lib/ui';
import { addWish, errorText } from '../lib/data';
import { Photo } from '../components/Photo';
import { TinBucket } from '../components/Art';
import { useApp } from '../components/Layout';

const FIGURES: [string, string][] = [
  ['Kuģis', 'gaidāms ceļojums — varbūt tālu, varbūt tikai līdz vecmāmiņai, bet noteikti jauks.'],
  ['Sirds', 'mīlestība un siltums mājās visu gadu.'],
  ['Kaza', 'šogad tev veiksies visā, ko iesāksi ar smaidu.'],
  ['Zirgs', 'enerģijas būs tik daudz, ka pietiks arī kaimiņiem.'],
  ['Koks', 'stipras saknes un jauni zari — ģimene augs un zaļos.'],
  ['Zvaigzne', 'kāds tavs sen lolots sapnis beidzot piepildīsies.'],
  ['Zivs', 'naudiņa makā neizsīks, gluži kā zvīņas.'],
  ['Putns', 'labas ziņas atlidos negaidīti.'],
  ['Māja', 'mājās būs miers, prieks un pilns ledusskapis.'],
  ['Atslēga', 'atvērsies durvis, par kurām tu pat nezināji.'],
  ['Zvans', 'gads būs skaļš no smiekliem un labām ziņām.'],
  ['Kalns', 'tu uzkāpsi virsotnē, no kuras paveras lielisks skats.'],
  ['Saule', 'gaišs, silts gads ar daudzām saulainām dienām.'],
  ['Mēness', 'mierīgas naktis un saldi sapņi.'],
  ['Pankūka', 'pilns galds un treknas, laimīgas brokastis (Koko-pankūka — tradīcija!).'],
  ['Ezis', 'būsi gudrs un piesardzīgs — un tieši tāpēc veiksmīgs.'],
  ['Lācis', 'spēks un veselība — un ilga, laba ziemas guļa brīvdienās.'],
  ['Kaķis', 'mājīgums, siltas zeķes un daudz garšīgas tējas.'],
  ['Suns', 'uzticami draugi būs blakus, kad vajadzēs.'],
  ['Ziedi', 'skaists, ziedošs gads un daudz iemeslu svinēt.'],
  ['Gredzens', 'jauna apņemšanās vai svinīgs notikums ģimenē.'],
  ['Grāmata', 'uzzināsi ko jaunu un aizraujošu — varbūt iemācīsies jaunu prasmi.'],
  ['Mūzikas nots', 'gads būs kā laba dziesma — ar priecīgu piedziedājumu.'],
  ['Vējdzirnavas', 'pārmaiņu vēji nesīs tikai labu.'],
  ['Tauriņš', 'pārvērtības, pēc kurām būsi vēl skaistāks un laimīgāks.'],
  ['Eņģelis', 'kāds vienmēr par tevi rūpēsies.'],
  ['Dāvana', 'gaidāms patīkams pārsteigums — varbūt pat no slepenā rūķa!'],
  ['Laiva', 'mierīgs ceļš pāri visiem viļņiem.'],
  ['Egle', 'svētku sajūta saglabāsies visu gadu.'],
  ['Spārni', 'tu uzdrošināsies to, par ko līdz šim tikai sapņoji.'],
  ['Rats', 'lietas sāks ripot pašas no sevis.'],
  ['Pakavs', 'veiksme būs tavā pusē.'],
  ['Kronis', 'tu būsi gada karalis vai karaliene — vismaz savās mājās.'],
  ['Pūķis', 'drosme un spēks pārvarēt jebkuru grūtību.'],
  ['Sniegavīrs', 'jautrs, rotaļīgs gads un daudz kopīgu pastaigu.'],
  ['Kafijas krūze', 'daudz sirsnīgu sarunu ar mīļiem cilvēkiem.'],
];

/** Pseido-nejaušs ģenerators */
function rng(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Uzzīmē procedurālu, metāliski spīdīgu "alvas" figūru. */
function drawTin(canvas: HTMLCanvasElement, seed: number, progress: number) {
  const ctx = canvas.getContext('2d')!;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const size = canvas.clientWidth;
  canvas.width = size * dpr;
  canvas.height = size * dpr;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, size, size);
  const r = rng(seed);
  const cx = size / 2;
  const cy = size / 2;
  const base = size * 0.2;

  // Galvenais "blobs" + vairāki piedēkļi + šļakatas
  const blobs: { x: number; y: number; rad: number; harm: number[]; ph: number[] }[] = [];
  const mk = (x: number, y: number, rad: number) => ({
    x,
    y,
    rad,
    harm: Array.from({ length: 6 }, (_, k) => (r() * 0.5) / (k + 1)),
    ph: Array.from({ length: 6 }, () => r() * Math.PI * 2),
  });
  blobs.push(mk(cx, cy, base));
  const n = 3 + Math.floor(r() * 5);
  for (let i = 0; i < n; i++) {
    const a = r() * Math.PI * 2;
    const d = base * (0.7 + r() * 0.8);
    blobs.push(mk(cx + Math.cos(a) * d, cy + Math.sin(a) * d, base * (0.25 + r() * 0.45)));
  }
  const drops = Array.from({ length: 4 + Math.floor(r() * 8) }, () => {
    const a = r() * Math.PI * 2;
    const d = base * (1.4 + r() * 0.9);
    return { x: cx + Math.cos(a) * d, y: cy + Math.sin(a) * d, rad: 2 + r() * 7 };
  });

  const blobPath = (b: (typeof blobs)[0], scale: number) => {
    const p = new Path2D();
    const steps = 90;
    for (let i = 0; i <= steps; i++) {
      const t = (i / steps) * Math.PI * 2;
      let rr = 1;
      b.harm.forEach((h, k) => (rr += h * Math.sin(t * (k + 2) + b.ph[k])));
      const R = b.rad * rr * scale;
      const x = b.x + Math.cos(t) * R;
      const y = b.y + Math.sin(t) * R;
      if (i === 0) p.moveTo(x, y);
      else p.lineTo(x, y);
    }
    p.closePath();
    return p;
  };

  const shape = new Path2D();
  const pr = Math.min(1, progress);
  blobs.forEach((b) => shape.addPath(blobPath(b, pr)));
  // savienojošās "tiltiņu" līnijas starp centru un piedēkļiem
  const bridges = new Path2D();
  blobs.slice(1).forEach((b) => {
    bridges.moveTo(cx, cy);
    bridges.quadraticCurveTo((cx + b.x) / 2 + (r() - 0.5) * base * 0.6, (cy + b.y) / 2 + (r() - 0.5) * base * 0.6, b.x, b.y);
  });

  // ēna
  ctx.save();
  ctx.translate(6, 10);
  ctx.globalAlpha = 0.35 * pr;
  ctx.fillStyle = '#000';
  ctx.filter = 'blur(8px)';
  ctx.fill(shape, 'nonzero');
  ctx.restore();
  ctx.filter = 'none';

  // metāla pildījums
  const grad = ctx.createLinearGradient(cx - base * 2, cy - base * 2, cx + base * 2, cy + base * 2);
  grad.addColorStop(0, '#f5f8ff');
  grad.addColorStop(0.25, '#9aa6bf');
  grad.addColorStop(0.45, '#e9eef8');
  grad.addColorStop(0.6, '#6f7b96');
  grad.addColorStop(0.8, '#d4dbea');
  grad.addColorStop(1, '#58637d');
  ctx.globalAlpha = pr;
  ctx.fillStyle = grad;
  ctx.fill(shape, 'nonzero');
  ctx.lineWidth = base * 0.22 * pr;
  ctx.lineCap = 'round';
  ctx.strokeStyle = grad;
  ctx.stroke(bridges);
  drops.forEach((d) => {
    ctx.beginPath();
    ctx.arc(d.x, d.y, d.rad * pr, 0, Math.PI * 2);
    ctx.fill();
  });

  // spīdumi
  ctx.save();
  ctx.clip(shape);
  const shine = ctx.createRadialGradient(cx - base * 0.6, cy - base * 0.7, 0, cx - base * 0.6, cy - base * 0.7, base * 1.6);
  shine.addColorStop(0, 'rgba(255,255,255,.85)');
  shine.addColorStop(0.35, 'rgba(255,255,255,.15)');
  shine.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = shine;
  ctx.fillRect(0, 0, size, size);
  ctx.globalCompositeOperation = 'multiply';
  ctx.strokeStyle = 'rgba(40,50,80,.16)';
  ctx.lineWidth = 5;
  blobs.forEach((b) => ctx.stroke(blobPath(b, pr * 0.82)));
  ctx.restore();
  ctx.globalCompositeOperation = 'source-over';
  ctx.strokeStyle = 'rgba(255,255,255,.55)';
  ctx.lineWidth = 1.5;
  ctx.stroke(shape);
  // zelta atspīdums no sveces
  ctx.save();
  ctx.clip(shape);
  ctx.fillStyle = 'rgba(245,196,81,.12)';
  ctx.fillRect(0, 0, size, size);
  ctx.restore();
  ctx.globalAlpha = 1;
}

type Phase = 'idle' | 'pouring' | 'splash' | 'done';

/** Tulkojumi neatkārtojas, kamēr nav parādīti visi: sajaukta secība sesijā (sessionStorage). */
const ORDER_KEY = 'koko-tin-order';
let memoryOrder: { order: number[]; pos: number } | null = null;
function shuffled(n: number) {
  const a = Array.from({ length: n }, (_, i) => i);
  for (let i = n - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
export function nextFigureIndex(n: number): number {
  let st: { order: number[]; pos: number } | null = memoryOrder;
  try {
    const raw = sessionStorage.getItem(ORDER_KEY);
    if (raw) st = JSON.parse(raw);
  } catch {
    /* sessionStorage nav pieejams — izmantojam atmiņu */
  }
  const valid = st && Array.isArray(st.order) && st.order.length === n && typeof st.pos === 'number' && st.order.every((x) => Number.isInteger(x) && x >= 0 && x < n);
  if (!valid || st!.pos >= n) {
    const last = valid ? st!.order[n - 1] : -1;
    const order = shuffled(n);
    // lai jaunā cikla pirmais nesakristu ar iepriekšējā pēdējo
    if (n > 1 && order[0] === last) [order[0], order[1]] = [order[1], order[0]];
    st = { order, pos: 0 };
  }
  const idx = st!.order[st!.pos];
  st = { order: st!.order, pos: st!.pos + 1 };
  memoryOrder = st;
  try {
    sessionStorage.setItem(ORDER_KEY, JSON.stringify(st));
  } catch {
    /* ignore */
  }
  return idx;
}

export default function TinPouring() {
  const { session } = useAuth();
  const { openRegister } = useApp();
  const { toast } = useUi();
  const canvas = useRef<HTMLCanvasElement>(null);
  const [phase, setPhase] = useState<Phase>('idle');
  const [seed, setSeed] = useState(0);
  const [fig, setFig] = useState<[string, string] | null>(null);
  const [shared, setShared] = useState(false);
  const reduced = typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const pour = () => {
    const s = (Math.random() * 2 ** 31) | 0;
    setSeed(s);
    setFig(FIGURES[nextFigureIndex(FIGURES.length)]);
    setShared(false);
    if (reduced) {
      setPhase('done');
      return;
    }
    setPhase('pouring');
    setTimeout(() => setPhase('splash'), 1300);
    setTimeout(() => setPhase('done'), 2300);
  };

  useEffect(() => {
    if (phase !== 'done' || !canvas.current) return;
    if (reduced) {
      drawTin(canvas.current, seed, 1);
      return;
    }
    let raf = 0;
    const start = performance.now();
    const step = (t: number) => {
      const p = Math.min(1, (t - start) / 900);
      drawTin(canvas.current!, seed, 0.3 + 0.7 * (1 - Math.pow(1 - p, 3)));
      if (p < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [phase, seed, reduced]);

  const share = async () => {
    if (!fig) return;
    try {
      await addWish(`🔮 Laimes liešanā man iznāca „${fig[0]}”: ${fig[1]}`);
      setShared(true);
      toast('Rezultāts ierakstīts vēlējumu sienā! 💌');
    } catch (e) {
      toast(errorText(e), 'error');
    }
  };

  return (
    <div className="container section">
      <header className="page-head">
        <p className="eyebrow">✦ Vecgada vakara tradīcija ✦</p>
        <h1 className="display-sm">
          Laimes <span className="gold">liešana</span>
        </h1>
        <p className="lead">
          Vecgada vakarā latvieši tradicionāli lej laimi: karotē izkausē alvu (mūsdienās biežāk vasku), strauji ielej aukstā ūdenī un tad pēta, kas
          iznācis. Sacietējušo figūru pagriež pret sveces gaismu, un pēc tās ēnas uz sienas mēģina uzminēt, ko nesīs nākamais gads. Tulkot drīkst
          ar fantāziju — un vislabāk to darīt visiem kopā.
        </p>
      </header>

      <div className="tin-stage glass">
        <div className={'tin-scene phase-' + phase} aria-hidden={phase !== 'done'}>
          {phase !== 'done' && (
            <div className="tin-anim">
              <div className="tin-bucket-art">
                <Photo name="tin.webp" alt="Spainis ar ūdeni un karote ar izkusušu alvu" fallback={<TinBucket />} />
              </div>
              {phase === 'pouring' && (
                <div className="spoon" aria-hidden="true">
                  <svg viewBox="0 0 160 60">
                    <rect x="0" y="24" width="96" height="10" rx="5" fill="#7a4b2a" />
                    <ellipse cx="122" cy="28" rx="34" ry="20" fill="#8a96b0" />
                    <ellipse cx="122" cy="24" rx="26" ry="11" fill="#ffd77a" />
                  </svg>
                  <span className="drop d1" />
                  <span className="drop d2" />
                  <span className="drop d3" />
                </div>
              )}
              {phase === 'splash' && (
                <div className="splash">
                  <span className="ring r1" />
                  <span className="ring r2" />
                  <span className="ring r3" />
                  <span className="steam">♨</span>
                </div>
              )}
            </div>
          )}
          {phase === 'done' && <canvas ref={canvas} className="tin-canvas" role="img" aria-label={`Izlietā figūra: ${fig?.[0]}`} />}
        </div>

        {phase === 'done' && fig && (
          <div className="tin-result" aria-live="polite">
            <h2>
              Tev iznāca: <span className="gold">{fig[0]}</span>
            </h2>
            <p>{fig[1]}</p>
          </div>
        )}

        <div className="row-actions center">
          {phase === 'idle' && (
            <button className="btn btn-gold btn-xl" onClick={pour}>
              Liet laimi! ✨
            </button>
          )}
          {phase === 'done' && (
            <>
              <button className="btn btn-gold" onClick={pour}>
                Liet vēlreiz ↻
              </button>
              {session ? (
                <button className="btn btn-ghost" onClick={() => void share()} disabled={shared}>
                  {shared ? '✓ Ierakstīts sienā' : 'Dalīties vēlējumu sienā 💌'}
                </button>
              ) : (
                <button className="btn btn-ghost" onClick={openRegister}>
                  Reģistrējies, lai dalītos
                </button>
              )}
            </>
          )}
          {(phase === 'pouring' || phase === 'splash') && <p className="hint">Šššš… alva krīt ūdenī…</p>}
        </div>
      </div>
      <p className="fine center">Tikai izklaidei. Īstā laime ir pie svētku galda ar ģimeni.</p>
    </div>
  );
}
