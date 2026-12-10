/* 6 jautri, iepriekš uzzīmēti rūķu avatāri + avatāra attēlošana */

const PRESETS = [
  { bg: '#e5484d', hat: '#2f7d55', skin: '#f8d2b8', beard: '#fff', name: 'Zaļcepure' },
  { bg: '#2f7d55', hat: '#e5484d', skin: '#f3c1a0', beard: '#fff', name: 'Sarkancepure' },
  { bg: '#7ab8ff', hat: '#f5c451', skin: '#f8d2b8', beard: '#f2e3c6', name: 'Zelta rūķis' },
  { bg: '#f5c451', hat: '#5b3fd1', skin: '#d9a07a', beard: '#fff', name: 'Violetais' },
  { bg: '#5b3fd1', hat: '#e5484d', skin: '#f8d2b8', beard: '#e8e8e8', name: 'Brillainais' },
  { bg: '#f08a24', hat: '#142a5c', skin: '#c88b62', beard: '#fff', name: 'Naksnīgais' },
];

export const PRESET_IDS = PRESETS.map((_, i) => `preset:${i + 1}`);

export function PresetElf({ n }: { n: number }) {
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

/** Rūķa avatārs — vienmēr apaļš. url var būt "preset:N" vai bildes URL. */
export function ElfAvatar({ url, name, size = 40 }: { url: string | null | undefined; name?: string; size?: number }) {
  const style = { width: size, height: size };
  if (url && url.startsWith('preset:')) {
    return (
      <span className="avatar" style={style} role="img" aria-label={name ? `Rūķa ${name} bilde` : 'Rūķa bilde'}>
        <PresetElf n={Number(url.split(':')[1]) || 1} />
      </span>
    );
  }
  if (url) {
    return (
      <span className="avatar" style={style}>
        <img src={url} alt={name ? `Rūķa ${name} bilde` : 'Rūķa bilde'} loading="lazy" />
      </span>
    );
  }
  return (
    <span className="avatar avatar-empty" style={style} aria-hidden="true">
      🎅
    </span>
  );
}
