/* 10 jautri, iepriekš uzzīmēti rūķu avatāri + avatāra attēlošana (rūķi ir anonīmi — tikai gatavie avatāri) */

const PRESETS = [
  { bg: '#e5484d', hat: '#2f7d55', skin: '#f8d2b8', beard: '#fff', name: 'Zaļcepure' },
  { bg: '#2f7d55', hat: '#e5484d', skin: '#f3c1a0', beard: '#fff', name: 'Sarkancepure' },
  { bg: '#7ab8ff', hat: '#f5c451', skin: '#f8d2b8', beard: '#f2e3c6', name: 'Zelta rūķis' },
  { bg: '#f5c451', hat: '#5b3fd1', skin: '#d9a07a', beard: '#fff', name: 'Violetais' },
  { bg: '#5b3fd1', hat: '#e5484d', skin: '#f8d2b8', beard: '#e8e8e8', name: 'Brillainais' },
  { bg: '#f08a24', hat: '#142a5c', skin: '#c88b62', beard: '#fff', name: 'Naksnīgais' },
];

export const PRESET_NAMES = [
  ...PRESETS.map((p) => p.name),
  'Ziemeļbriežu rūķis',
  'Rūķe ar bizēm',
  'Mūzikas rūķis',
  'Zvaigžņu rūķis',
];
export const PRESET_IDS = PRESET_NAMES.map((_, i) => `preset:${i + 1}`);

const SKIN = '#f8d2b8';
const EYE = '#2b1d12';

function Face({ skin = SKIN, eyes = true }: { skin?: string; eyes?: boolean }) {
  return (
    <>
      <circle cx="50" cy="58" r="24" fill={skin} />
      <circle cx="26" cy="58" r="6" fill={skin} />
      <circle cx="74" cy="58" r="6" fill={skin} />
      {eyes && (
        <>
          <circle cx="41" cy="56" r="3" fill={EYE} />
          <circle cx="59" cy="56" r="3" fill={EYE} />
        </>
      )}
    </>
  );
}
const smile = <path d="M42 70 q8 7 16 0" stroke="#7a3b2a" strokeWidth="2.5" strokeLinecap="round" fill="none" />;

function star(cx: number, cy: number, r: number) {
  const pts: string[] = [];
  for (let i = 0; i < 10; i++) {
    const a = (Math.PI / 5) * i - Math.PI / 2;
    const rr = i % 2 === 0 ? r : r * 0.45;
    pts.push(`${(cx + Math.cos(a) * rr).toFixed(1)},${(cy + Math.sin(a) * rr).toFixed(1)}`);
  }
  return pts.join(' ');
}

/** 7–10: jaunie rūķi */
function ExtraElf({ n }: { n: number }) {
  if (n === 7)
    return (
      // Ziemeļbriežu rūķis
      <svg viewBox="0 0 100 100" aria-hidden="true">
        <circle cx="50" cy="50" r="50" fill="#85ced1" />
        <g stroke="#7a4a22" strokeWidth="4.5" strokeLinecap="round" fill="none">
          <path d="M31 30 L19 10 M24 19 L11 17 M21 14 L26 4" />
          <path d="M69 30 L81 10 M76 19 L89 17 M79 14 L74 4" />
        </g>
        <Face />
        {smile}
        <circle cx="50" cy="63" r="6.5" fill="#e5484d" />
        <circle cx="48" cy="61" r="2" fill="#ffb3b5" />
        <path d="M24 44 Q25 12 50 12 Q75 12 76 44Z" fill="#8a5a2b" />
        <g stroke="#6e4520" strokeWidth="2" strokeLinecap="round">
          <path d="M36 20 v22 M44 15 v27 M52 14 v28 M60 16 v26 M68 22 v20" opacity=".7" />
        </g>
        <rect x="22" y="40" width="56" height="10" rx="5" fill="#6e4520" />
        <path d="M27 45 h46" stroke="#a0703c" strokeWidth="2" strokeDasharray="3 3" />
        <circle cx="50" cy="10" r="7" fill="#f4e3c8" />
      </svg>
    );
  if (n === 8)
    return (
      // Rūķe ar bizēm
      <svg viewBox="0 0 100 100" aria-hidden="true">
        <circle cx="50" cy="50" r="50" fill="#f4a6c0" />
        {[24, 76].map((x) => (
          <g key={x} fill="#e8a83a">
            <circle cx={x} cy="66" r="6" />
            <circle cx={x} cy="75" r="5.5" />
            <circle cx={x} cy="83" r="5" />
            <rect x={x - 5} y="88" width="10" height="5" rx="2" fill="#e5484d" />
          </g>
        ))}
        <Face />
        <g fill="#c97b5a">
          <circle cx="35" cy="63" r="1.4" />
          <circle cx="39" cy="66" r="1.4" />
          <circle cx="34" cy="67" r="1.4" />
          <circle cx="65" cy="63" r="1.4" />
          <circle cx="61" cy="66" r="1.4" />
          <circle cx="66" cy="67" r="1.4" />
        </g>
        <path d="M37 52 l-3 -3 M63 52 l3 -3" stroke={EYE} strokeWidth="1.8" strokeLinecap="round" />
        <circle cx="50" cy="63" r="3.5" fill="#f59aa0" />
        {smile}
        <path d="M24 46 Q25 12 50 12 Q75 12 76 46Z" fill="#e5484d" />
        <path d="M23 44 L21 62 Q26 67 31 61 L31 46Z M77 44 L79 62 Q74 67 69 61 L69 46Z" fill="#e5484d" />
        <path d="M27 32 l6 -5 6 5 6 -5 5 5 5 -5 6 5 6 -5 6 5" stroke="#fff" strokeWidth="3" fill="none" strokeLinejoin="round" />
        <g fill="#fff">
          <circle cx="40" cy="21" r="2" />
          <circle cx="50" cy="19" r="2" />
          <circle cx="60" cy="21" r="2" />
        </g>
        <rect x="23" y="40" width="54" height="8" rx="4" fill="#fff" />
        <circle cx="50" cy="10" r="7" fill="#fff" />
      </svg>
    );
  if (n === 9)
    return (
      // Mūzikas rūķis
      <svg viewBox="0 0 100 100" aria-hidden="true">
        <circle cx="50" cy="50" r="50" fill="#8fe3c0" />
        <Face eyes={false} />
        <path d="M40 69 q10 9 20 0" stroke="#7a3b2a" strokeWidth="2.5" strokeLinecap="round" fill="none" />
        <circle cx="50" cy="63" r="3.5" fill="#f59aa0" />
        <path d="M24 44 Q40 6 70 10 Q84 28 76 44Z" fill="#2f6fd6" />
        <g fill="#ffe27a">
          <polygon points={star(42, 30, 4)} />
          <polygon points={star(58, 22, 3.5)} />
          <polygon points={star(64, 35, 3)} />
        </g>
        <rect x="22" y="40" width="56" height="10" rx="5" fill="#f4f8ff" />
        <circle cx="72" cy="10" r="6" fill="#f4f8ff" />
        <path d="M21 58 Q19 22 50 22 Q81 22 79 58" stroke="#1d1d26" strokeWidth="5" fill="none" />
        <rect x="13" y="49" width="15" height="20" rx="6" fill="#1d1d26" />
        <rect x="72" y="49" width="15" height="20" rx="6" fill="#1d1d26" />
        <rect x="16" y="53" width="7" height="12" rx="3" fill="#e5484d" />
        <rect x="77" y="53" width="7" height="12" rx="3" fill="#e5484d" />
        <rect x="33" y="51" width="15" height="10" rx="4" fill="#111" />
        <rect x="52" y="51" width="15" height="10" rx="4" fill="#111" />
        <path d="M48 55 h4" stroke="#111" strokeWidth="2.5" />
        <path d="M36 54 l4 0" stroke="#fff" strokeWidth="1.5" opacity=".6" />
      </svg>
    );
  // 10: Zvaigžņu rūķis
  return (
    <svg viewBox="0 0 100 100" aria-hidden="true">
      <circle cx="50" cy="50" r="50" fill="#142350" />
      <g fill="#fff">
        {[
          [14, 30, 1.3],
          [20, 70, 1],
          [86, 44, 1.2],
          [80, 78, 1],
          [12, 50, 0.9],
          [30, 88, 1],
          [70, 92, 0.9],
          [90, 62, 0.8],
        ].map(([x, y, r], i) => (
          <circle key={i} cx={x} cy={y} r={r} />
        ))}
      </g>
      <Face />
      <circle cx="50" cy="63" r="4" fill="#f59aa0" />
      <path d="M50 67 C42 63 34 67 28 61 C24 57 27 51 31 54 C33 60 42 61 50 64 C58 61 67 60 69 54 C73 51 76 57 72 61 C66 67 58 63 50 67Z" fill="#f4f4f4" />
      <path d="M45 74 q5 3 10 0" stroke="#7a3b2a" strokeWidth="2" strokeLinecap="round" fill="none" />
      <path d="M24 44 Q36 6 70 13 Q64 28 76 44Z" fill="#3a55c9" />
      <path d="M30 34 Q44 22 64 24" stroke="#5d78e0" strokeWidth="2" fill="none" />
      <rect x="22" y="40" width="56" height="10" rx="5" fill="#f4f8ff" />
      <polygon points={star(70, 14, 9)} fill="#f5c451" stroke="#fff3c4" strokeWidth="1" />
    </svg>
  );
}

export function PresetElf({ n }: { n: number }) {
  if (n >= 7 && n <= 10) return <ExtraElf n={n} />;
  const p = PRESETS[(n - 1 + PRESETS.length) % PRESETS.length];
  const variant = (n - 1) % 6;
  return (
    <svg viewBox="0 0 100 100" aria-hidden="true">
      <circle cx="50" cy="50" r="50" fill={p.bg} />
      <circle cx="50" cy="58" r="24" fill={p.skin} />
      <circle cx="26" cy="58" r="6" fill={p.skin} />
      <circle cx="74" cy="58" r="6" fill={p.skin} />
      {variant % 2 === 0 && <path d="M30 66 Q50 100 70 66 Q60 74 50 72 Q40 74 30 66Z" fill={p.beard} />}
      <circle cx="41" cy="56" r="3" fill="#2b1d12" />
      <circle cx="59" cy="56" r="3" fill="#2b1d12" />
      {variant === 4 && (
        <g stroke="#2b1d12" strokeWidth="2" fill="none">
          <circle cx="41" cy="56" r="7" />
          <circle cx="59" cy="56" r="7" />
          <path d="M48 56 h4" />
        </g>
      )}
      <circle cx="50" cy="63" r="4" fill="#f59aa0" />
      {variant % 2 === 1 && <path d="M42 70 q8 7 16 0" stroke="#7a3b2a" strokeWidth="2.5" strokeLinecap="round" fill="none" />}
      {variant === 3 && <path d="M38 48 l6 -2 M62 48 l-6 -2" stroke="#2b1d12" strokeWidth="2" strokeLinecap="round" />}
      <path d={variant === 2 ? 'M24 44 Q34 4 82 14 Q66 26 76 44Z' : 'M24 44 Q40 6 70 10 Q84 28 76 44Z'} fill={p.hat} />
      <rect x="22" y="40" width="56" height="10" rx="5" fill="#f4f8ff" />
      <circle cx={variant === 2 ? 84 : 72} cy={variant === 2 ? 14 : 10} r="6" fill="#f4f8ff" />
    </svg>
  );
}

/** Rūķa avatārs — vienmēr apaļš. url ir "preset:N"; citas vērtības (vecs foto) netiek rādītas. */
export function ElfAvatar({ url, name, size = 40 }: { url: string | null | undefined; name?: string; size?: number }) {
  const style = { width: size, height: size };
  if (url && url.startsWith('preset:')) {
    return (
      <span className="avatar" style={style} role="img" aria-label={name ? `Rūķa ${name} bilde` : 'Rūķa bilde'}>
        <PresetElf n={Number(url.split(':')[1]) || 1} />
      </span>
    );
  }
  return (
    <span className="avatar avatar-empty" style={style} aria-hidden="true">
      🎅
    </span>
  );
}
