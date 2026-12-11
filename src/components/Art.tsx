import { useEffect, useState } from 'react';
import { useT } from '../i18n';
import art from '../i18n/art';
/* Oriģinālas SVG ilustrācijas (KokoTeam). Visas ir dekoratīvas. */

export function SnowTree({ x = 0, y = 0, s = 1, dark = false }: { x?: number; y?: number; s?: number; dark?: boolean }) {
  const g1 = dark ? '#123a3a' : '#1f5d4a';
  const g2 = dark ? '#0d2b2e' : '#174a3b';
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <rect x="-5" y="-14" width="10" height="16" fill="#3b2a1f" />
      <path d="M0 -150 L36 -92 H20 L52 -46 H30 L66 -10 H-66 L-30 -46 H-52 L-20 -92 H-36 Z" fill={g1} />
      <path d="M0 -150 L36 -92 H20 L52 -46 H30 L66 -10 H0 Z" fill={g2} opacity=".55" />
      <path d="M0 -150 L18 -121 Q8 -116 0 -124 Q-8 -114 -18 -121 Z" fill="#eef4ff" />
      <path d="M-28 -92 Q-12 -84 0 -92 Q14 -82 28 -92 L20 -92 Q8 -98 0 -96 Q-10 -98 -20 -92 Z" fill="#eef4ff" opacity=".95" />
      <path d="M-44 -46 Q-24 -36 -6 -46 Q14 -34 44 -46 L30 -46 Q10 -52 -6 -50 Q-22 -54 -30 -46Z" fill="#eef4ff" opacity=".95" />
      <path d="M-62 -10 Q-34 0 -8 -10 Q20 2 62 -10 Q30 -18 -6 -16 Q-36 -20 -62 -10Z" fill="#eef4ff" />
    </g>
  );
}

export function Moon({ x, y, r = 46 }: { x: number; y: number; r?: number }) {
  return (
    <g>
      <circle cx={x} cy={y} r={r * 2.4} fill="url(#moonGlow)" />
      <circle cx={x} cy={y} r={r} fill="#fdf1c7" />
      <circle cx={x - r * 0.3} cy={y - r * 0.2} r={r * 0.16} fill="#efdca0" opacity=".7" />
      <circle cx={x + r * 0.35} cy={y + r * 0.25} r={r * 0.22} fill="#efdca0" opacity=".6" />
      <circle cx={x + r * 0.1} cy={y - r * 0.45} r={r * 0.09} fill="#efdca0" opacity=".7" />
    </g>
  );
}

export function Sleigh({ x, y, s = 1 }: { x: number; y: number; s?: number }) {
  const deer = (dx: number) => (
    <g transform={`translate(${dx} 0)`}>
      <path d="M0 0 q8 -6 18 -4 l6 -8 2 1 -4 9 q6 2 6 8 l-3 9 -2 -1 1 -8 -12 0 -4 9 -2 -1 2 -9 q-6 -1 -8 -5z" />
      <path d="M22 -12 l-3 -7 m3 7 l4 -7 m-4 7" stroke="#0b1433" strokeWidth="1.4" fill="none" />
    </g>
  );
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} fill="#0b1433" opacity=".85">
      <path d="M-70 4 q4 14 22 14 h40 q8 0 12 -6 l-4 -1 q-3 4 -9 4 h-38 q-14 0 -18 -12z" />
      <path d="M-66 2 h46 q4 -16 -10 -16 h-10 l-4 -8 h-10 l2 8 h-14z" />
      <path d="M-20 -6 L8 2" stroke="#0b1433" strokeWidth="1.2" />
      {deer(8)}
      {deer(40)}
      {deer(72)}
    </g>
  );
}

export function Snowman({ x, y, s = 1 }: { x: number; y: number; s?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <ellipse cx="0" cy="2" rx="46" ry="8" fill="#0b1433" opacity=".25" />
      <circle cx="0" cy="-30" r="34" fill="#f4f8ff" />
      <circle cx="0" cy="-82" r="25" fill="#f4f8ff" />
      <circle cx="0" cy="-122" r="19" fill="#f4f8ff" />
      <path d="M-30 -24 a34 34 0 0 0 52 22" stroke="#c9d6ef" strokeWidth="6" fill="none" opacity=".6" />
      <path d="M-18 -104 q18 10 36 0 l3 9 q-20 10 -42 0z" fill="#e5484d" />
      <path d="M10 -100 l6 26 -9 2 -4 -26z" fill="#c8373c" />
      <rect x="-17" y="-146" width="34" height="5" rx="2" fill="#141a2e" />
      <rect x="-11" y="-170" width="22" height="25" rx="3" fill="#141a2e" />
      <rect x="-11" y="-150" width="22" height="4" fill="#e5484d" />
      <circle cx="-6" cy="-126" r="2.4" fill="#141a2e" />
      <circle cx="7" cy="-126" r="2.4" fill="#141a2e" />
      <path d="M0 -120 l16 4 -16 2z" fill="#f08a24" />
      <path d="M-7 -113 q7 5 14 0" stroke="#141a2e" strokeWidth="1.6" fill="none" />
      <circle cx="0" cy="-88" r="2.6" fill="#141a2e" />
      <circle cx="0" cy="-76" r="2.6" fill="#141a2e" />
      <circle cx="0" cy="-40" r="2.6" fill="#141a2e" />
      <path d="M-22 -86 l-28 -18 m8 5 l-6 -10 m-2 6 l-8 2" stroke="#5b3d24" strokeWidth="3" strokeLinecap="round" fill="none" />
      <path d="M22 -86 l26 -20 m-8 6 l4 -10 m-2 6 l9 0" stroke="#5b3d24" strokeWidth="3" strokeLinecap="round" fill="none" />
    </g>
  );
}

function Stars({ n = 60, w = 1600, h = 500, seed = 3 }: { n?: number; w?: number; h?: number; seed?: number }) {
  let s = seed;
  const rnd = () => ((s = (s * 9301 + 49297) % 233280) / 233280);
  return (
    <g fill="#fff">
      {Array.from({ length: n }, (_, i) => {
        const r = rnd() * 1.6 + 0.4;
        return <circle key={i} cx={rnd() * w} cy={rnd() * h} r={r} opacity={0.4 + rnd() * 0.6} className={i % 5 === 0 ? 'twinkle' : undefined} />;
      })}
    </g>
  );
}

export function SkyDefs() {
  return (
    <defs>
      <radialGradient id="moonGlow">
        <stop offset="0" stopColor="#fff6d6" stopOpacity=".55" />
        <stop offset=".5" stopColor="#fff6d6" stopOpacity=".12" />
        <stop offset="1" stopColor="#fff6d6" stopOpacity="0" />
      </radialGradient>
      <linearGradient id="skyGrad" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#0b1433" />
        <stop offset="1" stopColor="#1d3a78" />
      </linearGradient>
      <linearGradient id="snowGrad" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#f3f7ff" />
        <stop offset="1" stopColor="#b9c9ea" />
      </linearGradient>
      <radialGradient id="windowGlow">
        <stop offset="0" stopColor="#ffd77a" stopOpacity=".9" />
        <stop offset="1" stopColor="#ffd77a" stopOpacity="0" />
      </radialGradient>
    </defs>
  );
}

/** Galvenā nakts ainava: māja, egle, sniegavīrs, mēness, kamanas */
export function HeroScene() {
  const t = useT(art);
  const [narrow, setNarrow] = useState(() => typeof window !== 'undefined' && window.innerWidth < 900);
  useEffect(() => {
    const mq = window.matchMedia('(max-width: 899px)');
    const on = () => setNarrow(mq.matches);
    mq.addEventListener('change', on);
    return () => mq.removeEventListener('change', on);
  }, []);
  return (
    <svg viewBox={narrow ? '520 320 880 470' : '0 0 1600 760'} preserveAspectRatio="xMidYMax slice" className="scene">
      <SkyDefs />
      <rect width="1600" height="760" fill="url(#skyGrad)" opacity=".0" />
      <Stars n={90} h={420} />
      <Moon x={1290} y={130} r={58} />
      <g className="sleigh-fly">
        <Sleigh x={980} y={210} s={1.1} />
      </g>
      {/* tālie kalni */}
      <path d="M0 520 Q200 420 380 500 T760 470 T1140 480 T1600 450 V760 H0Z" fill="#20407f" opacity=".7" />
      <path d="M0 560 Q260 480 520 545 T1040 520 T1600 520 V760 H0Z" fill="#2a4f94" opacity=".55" />
      {/* tālās eglītes */}
      {[60, 150, 240, 1380, 1470, 1550].map((x, i) => (
        <SnowTree key={x} x={x} y={560 + (i % 2) * 10} s={0.55} dark />
      ))}
      {/* sniega kalni */}
      <path d="M0 600 Q300 540 640 600 T1260 590 T1600 580 V760 H0Z" fill="url(#snowGrad)" />
      {/* māja */}
      <g transform="translate(1030 470)">
        <ellipse cx="110" cy="138" rx="190" ry="20" fill="#7f95c4" opacity=".35" />
        <rect x="0" y="40" width="220" height="100" fill="#7a4b2a" />
        <g stroke="#5e3920" strokeWidth="2">
          {[55, 70, 85, 100, 115, 130].map((yy) => (
            <line key={yy} x1="0" y1={yy} x2="220" y2={yy} />
          ))}
        </g>
        <path d="M-24 46 L110 -40 L244 46 Z" fill="#3a2418" />
        <path d="M-30 50 L110 -46 L250 50 L238 56 L110 -30 L-18 56Z" fill="#f4f8ff" />
        <path d="M-30 50 Q-20 64 -8 52 Q4 66 18 52 Q30 64 44 50" fill="#f4f8ff" />
        <rect x="160" y="-36" width="22" height="40" fill="#5e3920" />
        <rect x="156" y="-42" width="30" height="10" rx="4" fill="#f4f8ff" />
        <circle cx="60" cy="88" r="70" fill="url(#windowGlow)" opacity=".7" />
        <circle cx="170" cy="88" r="60" fill="url(#windowGlow)" opacity=".6" />
        <rect x="34" y="66" width="48" height="44" rx="4" fill="#ffd77a" stroke="#5e3920" strokeWidth="5" />
        <path d="M58 66 v44 M34 88 h48" stroke="#5e3920" strokeWidth="4" />
        <rect x="132" y="70" width="44" height="70" rx="4" fill="#5e3920" />
        <rect x="138" y="76" width="32" height="26" rx="3" fill="#ffd77a" />
        <circle cx="166" cy="112" r="3" fill="#f5c451" />
        <circle cx="154" cy="60" r="12" fill="none" stroke="#2f7d55" strokeWidth="6" />
        <path d="M150 70 l4 6 4 -6" fill="#e5484d" />
        {/* virtene */}
        <path d="M-10 48 Q20 64 50 50 T110 50 T170 50 T232 48" stroke="#22314f" strokeWidth="1.5" fill="none" />
        {[0, 30, 60, 90, 120, 150, 180, 210].map((xx, i) => (
          <circle key={xx} cx={xx} cy={54 + (i % 2) * 3} r="3.6" fill={['#f5c451', '#e5484d', '#5fd3a0', '#7ab8ff'][i % 4]} className="bulb" />
        ))}
      </g>
      {/* lielā egle */}
      <g transform="translate(860 640)">
        <SnowTree s={1.65} />
        <g>
          {[
            [-40, -60, '#e5484d'],
            [30, -40, '#f5c451'],
            [-10, -120, '#7ab8ff'],
            [44, -110, '#e5484d'],
            [-60, -30, '#f5c451'],
            [6, -180, '#f5c451'],
            [-30, -160, '#e5484d'],
            [62, -60, '#7ab8ff'],
          ].map(([x, y, c], i) => (
            <circle key={i} cx={x as number} cy={y as number} r="7" fill={c as string} className="bulb" />
          ))}
        </g>
        <path d="M0 -268 l7 14 15 2 -11 10 3 15 -14 -7 -14 7 3 -15 -11 -10 15 -2z" fill="#f5c451" className="star-glow" />
        {/* dāvanas */}
        <g transform="translate(-80 -10)">
          <rect x="0" y="-30" width="40" height="32" rx="3" fill="#e5484d" />
          <rect x="16" y="-30" width="8" height="32" fill="#f5c451" />
          <rect x="0" y="-36" width="40" height="8" rx="2" fill="#c8373c" />
        </g>
        <g transform="translate(46 -6)">
          <rect x="0" y="-26" width="34" height="28" rx="3" fill="#2f7d55" />
          <rect x="13" y="-26" width="8" height="28" fill="#f4f8ff" />
        </g>
        <g transform="translate(-30 -4)">
          <rect x="0" y="-20" width="30" height="22" rx="3" fill="#f5c451" />
          <rect x="11" y="-20" width="7" height="22" fill="#e5484d" />
        </g>
      </g>
      <Snowman x={1350} y={690} s={0.95} />
      {/* priekšplāna eglītes malās */}
      <SnowTree x={70} y={760} s={1.5} />
      <SnowTree x={200} y={770} s={1.05} />
      <SnowTree x={1540} y={765} s={1.4} />
      <path d="M0 700 Q400 660 800 700 T1600 690 V760 H0Z" fill="#eef4ff" />
      {/* zīmīte */}
      <g transform="translate(600 690) rotate(-4)">
        <rect x="-5" y="-6" width="8" height="70" fill="#5e3920" />
        <rect x="-110" y="-60" width="210" height="58" rx="8" fill="#7a4b2a" stroke="#5e3920" strokeWidth="4" />
        <path d="M-114 -58 q20 -14 50 -4 q30 -12 60 -2 q30 -12 66 2 l0 6 h-176z" fill="#f4f8ff" />
        <text x="-5" y="-22" textAnchor="middle" fontFamily="'Playfair Display', Georgia, serif" fontWeight="700" fontSize="21" fill="#ffe7a8">
          {t.sign}
        </text>
      </g>
    </svg>
  );
}

/** Mazā sniega ainava lapu virsrakstiem un kājenei */
export function TreeRow() {
  return (
    <svg viewBox="0 0 1600 120" preserveAspectRatio="xMidYMax slice" className="tree-row" aria-hidden="true">
      <path d="M0 90 Q400 60 800 90 T1600 85 V120 H0Z" fill="#eef4ff" opacity=".95" />
      {[40, 120, 190, 1420, 1500, 1570].map((x, i) => (
        <SnowTree key={x} x={x} y={110} s={0.5 + (i % 3) * 0.12} />
      ))}
    </svg>
  );
}

export function FireHorse() {
  return (
    <svg viewBox="0 0 600 420" className="art">
      <SkyDefs />
      <defs>
        <linearGradient id="horseBody" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#ff8a3d" />
          <stop offset="1" stopColor="#c2291f" />
        </linearGradient>
        <linearGradient id="flame" x1="0" y1="1" x2="0" y2="0">
          <stop offset="0" stopColor="#e5484d" />
          <stop offset=".5" stopColor="#f08a24" />
          <stop offset="1" stopColor="#f5c451" />
        </linearGradient>
      </defs>
      <Stars n={40} w={600} h={260} seed={11} />
      <Moon x={500} y={70} r={30} />
      <path d="M0 340 Q150 300 300 330 T600 320 V420 H0Z" fill="url(#snowGrad)" />
      <g transform="translate(110 70)">
        {/* aste */}
        <path d="M70 140 C20 130 0 180 10 230 C30 200 40 190 70 175 C40 210 50 240 80 250 C70 210 90 180 100 160Z" fill="url(#flame)" className="flicker" />
        {/* ķermenis */}
        <path d="M80 140 C120 120 200 120 250 135 C270 100 290 70 300 40 L330 30 C350 40 370 60 380 80 L370 92 C350 85 340 90 330 100 C320 130 300 160 290 175 C285 200 270 215 250 220 L262 290 L246 292 L228 225 C200 228 160 228 135 222 L110 285 L94 283 L108 215 C90 205 76 180 80 140Z" fill="url(#horseBody)" />
        <path d="M250 220 L285 268 L272 276 L238 228Z" fill="#b8241c" />
        <path d="M108 215 L70 250 L62 240 L98 205Z" fill="#b8241c" />
        {/* krēpes */}
        <path d="M300 40 C270 50 260 80 250 110 C240 80 230 70 220 66 C236 60 250 40 270 30 C260 20 270 6 290 4 C286 16 296 26 310 28Z" fill="url(#flame)" className="flicker" />
        <path d="M290 60 C270 80 268 100 262 130 C280 110 290 90 300 70Z" fill="#f5c451" opacity=".85" />
        <circle cx="342" cy="58" r="4" fill="#2a0d0a" />
        <circle cx="343" cy="57" r="1.3" fill="#fff" />
        <path d="M368 80 q6 4 2 10" stroke="#2a0d0a" strokeWidth="2" fill="none" />
      </g>
      {[...Array(14)].map((_, i) => (
        <circle key={i} cx={120 + ((i * 47) % 380)} cy={90 + ((i * 71) % 200)} r={1.5 + (i % 3)} fill={i % 2 ? '#f5c451' : '#ff8a3d'} className="twinkle" />
      ))}
    </svg>
  );
}

export function FireGoat() {
  return (
    <svg viewBox="0 0 600 420" className="art">
      <SkyDefs />
      <defs>
        <radialGradient id="goatHalo">
          <stop offset="0" stopColor="#ff9a4a" stopOpacity=".55" />
          <stop offset="1" stopColor="#ff9a4a" stopOpacity="0" />
        </radialGradient>
      </defs>
      <Stars n={50} w={600} h={260} seed={21} />
      <path d="M0 330 L170 170 L250 240 L330 150 L600 330 V420 H0Z" fill="#2a4f94" />
      <path d="M170 170 L200 198 L186 196 L176 210 L160 190Z M330 150 L362 180 L344 176 L330 192 L314 170Z" fill="#eef4ff" />
      <path d="M0 360 Q200 320 300 340 T600 340 V420 H0Z" fill="url(#snowGrad)" />
      <circle cx="300" cy="220" r="150" fill="url(#goatHalo)" />
      <g transform="translate(300 240)">
        {/* astīte */}
        <path d="M-86 14 C-104 4 -110 -10 -102 -16 C-98 -6 -90 2 -80 6Z" fill="#e7dccb" />
        {/* ķermenis */}
        <ellipse cx="0" cy="40" rx="92" ry="56" fill="#f6efe4" />
        <ellipse cx="-20" cy="60" rx="70" ry="30" fill="#e7dccb" opacity=".6" />
        <rect x="-70" y="70" width="16" height="50" rx="7" fill="#e7dccb" />
        <rect x="-36" y="74" width="16" height="48" rx="7" fill="#f6efe4" />
        <rect x="34" y="74" width="16" height="48" rx="7" fill="#e7dccb" />
        <rect x="62" y="70" width="16" height="50" rx="7" fill="#f6efe4" />
        {[-70, -36, 34, 62].map((x) => (
          <rect key={x} x={x} y="112" width="16" height="10" rx="3" fill="#5b3d24" />
        ))}
        {/* kakls */}
        <path d="M44 6 C54 -24 66 -44 80 -50 L118 -50 C124 -30 122 -8 112 12 Z" fill="#f6efe4" />
        {/* galva */}
        <g transform="translate(82 -96)">
          <path d="M-10 -20 C-30 -60 -10 -80 10 -70 C-6 -64 -10 -46 4 -24Z" fill="#c9a26b" />
          <path d="M14 -20 C10 -64 40 -78 52 -60 C36 -60 30 -44 28 -22Z" fill="#b48a52" />
          <ellipse cx="18" cy="6" rx="34" ry="40" fill="#f6efe4" />
          <ellipse cx="-16" cy="-8" rx="16" ry="7" fill="#efe3d0" transform="rotate(-25 -16 -8)" />
          <ellipse cx="52" cy="-8" rx="16" ry="7" fill="#efe3d0" transform="rotate(25 52 -8)" />
          <ellipse cx="18" cy="28" rx="20" ry="16" fill="#f3c9b8" />
          <ellipse cx="12" cy="24" rx="2.4" ry="1.8" fill="#9a5b45" />
          <ellipse cx="24" cy="24" rx="2.4" ry="1.8" fill="#9a5b45" />
          <circle cx="6" cy="0" r="5" fill="#2b1d12" />
          <circle cx="30" cy="0" r="5" fill="#2b1d12" />
          <circle cx="7.5" cy="-1.5" r="1.6" fill="#fff" />
          <circle cx="31.5" cy="-1.5" r="1.6" fill="#fff" />
          <path d="M11 33 q7 7 14 0" stroke="#7a4b2a" strokeWidth="2" fill="none" strokeLinecap="round" />
          {/* bārdiņa */}
          <path d="M11 42 C12 54 15 62 18 66 C21 62 24 54 25 42 C21 45 15 45 11 42Z" fill="#d6c3a2" stroke="#bfa984" strokeWidth="1" />
        </g>
        {/* šalle ap kaklu */}
        <defs>
          <clipPath id="scarfBand">
            <path d="M58 -40 C78 -30 106 -30 122 -40 L124 -24 C106 -12 76 -12 56 -22Z" />
          </clipPath>
        </defs>
        <path d="M56 -20 C76 -8 106 -8 124 -20 L124 -14 C106 -2 76 -2 56 -14Z" fill="#000" opacity=".16" />
        <g clipPath="url(#scarfBand)">
          <rect x="50" y="-46" width="80" height="40" fill="#e5484d" />
          {[58, 74, 90, 106, 122].map((x) => (
            <path key={x} d={`M${x} -46 l-8 40 h5 l8 -40z`} fill="#fff" opacity=".85" />
          ))}
          <path d="M50 -24 C76 -14 106 -14 130 -26 L130 -22 C106 -10 76 -10 50 -20Z" fill="#f5c451" />
        </g>
        {/* nokarenie gali ar bārkstīm */}
        <path d="M92 -22 C86 -4 80 14 70 30 L84 34 C92 18 98 0 100 -20Z" fill="#c8373c" />
        <path d="M88 -10 l10 3 M84 4 l10 4 M78 18 l10 4" stroke="#fff" strokeWidth="3" opacity=".85" />
        <path d="M100 -20 C106 -2 112 10 118 24 L106 28 C102 14 98 0 94 -18Z" fill="#e5484d" />
        <path d="M100 -6 l9 -3 M105 8 l9 -3" stroke="#f5c451" strokeWidth="3" />
        <path d="M71 31 l-3 9 M75 32 l-2 9 M79 33 l-1 9 M83 34 l0 9" stroke="#f5c451" strokeWidth="2" strokeLinecap="round" />
        <path d="M107 29 l-1 9 M111 28 l0 9 M115 26 l1 9" stroke="#f5c451" strokeWidth="2" strokeLinecap="round" />
        {/* mezgls */}
        <ellipse cx="96" cy="-22" rx="9" ry="8" fill="#c8373c" />
        <path d="M90 -25 q6 -3 12 0" stroke="#f5c451" strokeWidth="2" fill="none" />
      </g>
    </svg>
  );
}

export function SecretElf() {
  return (
    <svg viewBox="0 0 300 300" className="art">
      <circle cx="150" cy="150" r="140" fill="#142a5c" />
      <circle cx="150" cy="150" r="140" fill="none" stroke="#f5c451" strokeOpacity=".4" strokeWidth="3" />
      <path d="M86 300 q0 -90 64 -90 q64 0 64 90z" fill="#2f7d55" />
      <path d="M126 214 l24 30 24 -30z" fill="#f4f8ff" />
      <circle cx="150" cy="150" r="56" fill="#f8d2b8" />
      <circle cx="94" cy="150" r="14" fill="#f8d2b8" />
      <circle cx="206" cy="150" r="14" fill="#f8d2b8" />
      <path d="M88 142 l-20 -26 30 14z M212 142 l20 -26 -30 14z" fill="#f8d2b8" />
      <circle cx="128" cy="172" r="10" fill="#f59aa0" opacity=".5" />
      <circle cx="172" cy="172" r="10" fill="#f59aa0" opacity=".5" />
      <path d="M124 146 q8 -8 16 0 M160 146 q8 -8 16 0" stroke="#3b2a1f" strokeWidth="4" strokeLinecap="round" fill="none" />
      <path d="M140 178 q10 6 20 0" stroke="#7a3b2a" strokeWidth="4" strokeLinecap="round" fill="none" />
      <rect x="144" y="160" width="12" height="40" rx="6" fill="#f3c1a0" />
      <path d="M92 118 Q120 30 214 40 Q190 70 206 118 Z" fill="#e5484d" />
      <rect x="88" y="108" width="124" height="22" rx="11" fill="#f4f8ff" />
      <circle cx="218" cy="40" r="14" fill="#f4f8ff" />
      <g transform="translate(196 210) rotate(12)">
        <rect x="0" y="0" width="54" height="46" rx="5" fill="#f5c451" />
        <rect x="22" y="0" width="10" height="46" fill="#e5484d" />
        <path d="M27 0 q-18 -18 -22 -4 q4 8 22 4 q18 4 22 -4 q-4 -14 -22 4z" fill="#e5484d" />
      </g>
    </svg>
  );
}

export function TinBucket() {
  return (
    <svg viewBox="0 0 400 300" className="art">
      <defs>
        <linearGradient id="bucket" x1="0" x2="1">
          <stop offset="0" stopColor="#5b6f96" />
          <stop offset=".5" stopColor="#a8b8d8" />
          <stop offset="1" stopColor="#4a5c80" />
        </linearGradient>
      </defs>
      <ellipse cx="200" cy="270" rx="130" ry="16" fill="#000" opacity=".25" />
      <path d="M90 140 L110 268 H290 L310 140Z" fill="url(#bucket)" />
      <ellipse cx="200" cy="140" rx="110" ry="24" fill="#1d3a78" />
      <ellipse cx="200" cy="140" rx="100" ry="19" fill="#2c5aa8" />
      <ellipse cx="210" cy="140" rx="30" ry="6" fill="#bcd5ff" opacity=".7" />
      <path d="M200 30 q-30 40 -6 104" stroke="#d9e2f5" strokeWidth="6" fill="none" opacity=".9" />
      <path d="M150 100 q-10 -30 10 -50 M250 104 q14 -30 -6 -54" stroke="#fff" strokeWidth="3" fill="none" opacity=".25" />
      <g transform="translate(150 6) rotate(20)">
        <rect x="-90" y="16" width="100" height="10" rx="5" fill="#7a4b2a" />
        <ellipse cx="22" cy="20" rx="24" ry="14" fill="#8a96b0" />
        <ellipse cx="22" cy="16" rx="18" ry="8" fill="#ffd77a" />
      </g>
      {[...Array(8)].map((_, i) => (
        <circle key={i} cx={170 + i * 9} cy={118 - (i % 3) * 8} r="2.5" fill="#f5c451" className="twinkle" />
      ))}
    </svg>
  );
}

export function RootsTree() {
  return (
    <svg viewBox="0 0 600 400" className="art">
      <SkyDefs />
      <Stars n={40} w={600} h={200} seed={5} />
      <Moon x={90} y={70} r={28} />
      <path d="M0 230 Q300 210 600 230 V260 H0Z" fill="#20407f" />
      <g transform="translate(470 214)" fill="#0b1433" opacity=".8">
        <path d="M-40 0 h80 l-12 12 h-56z" />
        <path d="M0 -50 v50 M0 -46 l26 30 h-26z M0 -40 l-22 26 h22z" stroke="#0b1433" strokeWidth="2" />
      </g>
      <path d="M0 250 Q300 236 600 250 V400 H0Z" fill="#3b2a1f" />
      <path d="M0 250 Q300 236 600 250 V262 Q300 250 0 262Z" fill="#eef4ff" />
      <g transform="translate(300 250)">
        <path d="M-26 0 C-30 -60 -24 -110 -10 -150 L10 -150 C24 -110 30 -60 26 0Z" fill="#6b4428" />
        <g stroke="#6b4428" strokeWidth="14" strokeLinecap="round" fill="none">
          <path d="M-16 0 C-50 30 -110 40 -170 90" />
          <path d="M-8 4 C-30 50 -60 90 -70 140" />
          <path d="M8 4 C20 50 50 100 40 150" />
          <path d="M16 0 C60 30 120 40 180 100" />
        </g>
        <g stroke="#7d5232" strokeWidth="6" strokeLinecap="round" fill="none">
          <path d="M-100 52 C-120 80 -150 100 -150 130" />
          <path d="M100 52 C130 70 140 100 160 120" />
          <path d="M-40 70 C-20 100 -10 120 -20 140" />
        </g>
        <g fill="#1f5d4a">
          <circle cx="0" cy="-200" r="80" />
          <circle cx="-70" cy="-170" r="56" />
          <circle cx="70" cy="-170" r="56" />
          <circle cx="0" cy="-260" r="50" />
        </g>
        <g fill="#eef4ff" opacity=".9">
          <path d="M-60 -262 q60 -40 120 0 q-60 -20 -120 0z" />
          <path d="M-120 -186 q30 -24 60 -6 q-30 -8 -60 6z" />
          <path d="M60 -190 q36 -20 64 4 q-34 -10 -64 -4z" />
        </g>
      </g>
    </svg>
  );
}

export function WishWallArt() {
  return (
    <svg viewBox="0 0 600 200" className="art">
      <rect width="600" height="200" rx="18" fill="#5e3920" />
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <rect key={i} x="0" y={i * 34} width="600" height="2" fill="#4a2c18" />
      ))}
      <path d="M10 20 Q150 70 300 24 T590 22" stroke="#2a3b28" strokeWidth="3" fill="none" />
      {[...Array(14)].map((_, i) => (
        <circle key={i} cx={20 + i * 42} cy={30 + Math.sin(i) * 12} r="6" fill={['#f5c451', '#e5484d', '#5fd3a0', '#7ab8ff'][i % 4]} className="bulb" />
      ))}
      {[
        [60, 70, -6, '#fff6d6'],
        [170, 90, 4, '#ffe0e0'],
        [290, 72, -3, '#e3f4ff'],
        [400, 94, 6, '#fff6d6'],
        [500, 70, -4, '#e6ffe9'],
      ].map(([x, y, r, c], i) => (
        <g key={i} transform={`translate(${x} ${y}) rotate(${r})`}>
          <rect x="0" y="0" width="80" height="64" rx="4" fill={c as string} />
          <circle cx="40" cy="6" r="4" fill="#e5484d" />
          <rect x="12" y="20" width="56" height="4" rx="2" fill="#c9b9a0" />
          <rect x="12" y="32" width="44" height="4" rx="2" fill="#c9b9a0" />
          <rect x="12" y="44" width="50" height="4" rx="2" fill="#c9b9a0" />
        </g>
      ))}
    </svg>
  );
}
