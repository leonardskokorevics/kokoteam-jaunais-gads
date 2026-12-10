/** Nomināciju ikonas (SVG, zelta līnijas). */
const P = { fill: 'none', stroke: 'currentColor', strokeWidth: 2.4, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const };

const ICONS: Record<number, JSX.Element> = {
  // 1 Gada pavārs: pavāra cepure
  1: (
    <g {...P}>
      <path d="M15 37V28a7.5 7.5 0 0 1 3-14.5 8.5 8.5 0 0 1 16 0 7.5 7.5 0 0 1 3 14.5v9z" />
      <path d="M13 37h26v7H13z" />
      <path d="M20 31v4M26 30v5M32 31v4" />
    </g>
  ),
  // 2 Gada jokdaris: smejoša seja
  2: (
    <g {...P}>
      <circle cx="26" cy="26" r="17" />
      <path d="M17 22c1.5-2 4.5-2 6 0M29 22c1.5-2 4.5-2 6 0" />
      <path d="M16 29h20c-1 6-5 9-10 9s-9-3-10-9z" />
    </g>
  ),
  // 3 Gada kavētājs: pulkstenis
  3: (
    <g {...P}>
      <circle cx="26" cy="28" r="16" />
      <path d="M26 19v9l6 4" />
      <path d="M14 10l-5 5M38 10l5 5M26 8v4" />
    </g>
  ),
  // 4 Gada pārsteigums: dāvana ar zvaigznītēm
  4: (
    <g {...P}>
      <rect x="10" y="22" width="32" height="22" rx="2" />
      <path d="M8 16h36v6H8zM26 16v28" />
      <path d="M26 16c-4-6-11-6-10-1 1 3 6 1 10 1zM26 16c4-6 11-6 10-1-1 3-6 1-10 1z" />
      <path d="M44 6v6M41 9h6M8 4v4M6 6h4" />
    </g>
  ),
  // 5 Gada ceļotājs: koferis ar lidmašīnu
  5: (
    <g {...P}>
      <rect x="10" y="18" width="32" height="24" rx="3" />
      <path d="M20 18v-5h12v5M18 18v24M34 18v24" />
      <path d="M14 46h4M34 46h4" />
      <path d="M38 8l8-3-3 8-3-2-3 3-1-1 3-3z" />
    </g>
  ),
  // 6 Gada stāstnieks: runas burbulis
  6: (
    <g {...P}>
      <path d="M8 12h36v22H24l-9 8v-8H8z" />
      <path d="M15 20h22M15 27h15" />
    </g>
  ),
  // 7 Gada fotogrāfs: fotoaparāts
  7: (
    <g {...P}>
      <path d="M8 18h8l3-5h14l3 5h8v24H8z" />
      <circle cx="26" cy="29" r="8" />
      <circle cx="26" cy="29" r="3" />
      <path d="M38 23h2" />
    </g>
  ),
  // 8 Gada enerģijas bumba: zibens
  8: (
    <g {...P}>
      <path d="M29 6L13 29h11l-3 17 17-24H27z" />
      <path d="M42 10l3-3M44 18h4M8 38l-3 3" />
    </g>
  ),
  // 9 Gada iedvesmotājs: spuldze
  9: (
    <g {...P}>
      <path d="M19 34c-4-3-7-7-7-12a14 14 0 0 1 28 0c0 5-3 9-7 12v4H19z" />
      <path d="M20 42h12M22 46h8" />
      <path d="M26 16v8l-4 4M26 24l4 4" />
    </g>
  ),
  // 10 Gada stila ikona: tauriņš (kaklasaite) ar dzirkstīti
  10: (
    <g {...P}>
      <path d="M26 26L10 16v20zM26 26l16-10v20z" />
      <rect x="22" y="22" width="8" height="8" rx="2" />
      <path d="M40 6v6M37 9h6" />
    </g>
  ),
  // 11 Gada piedzīvojumu meklētājs: kalns ar karogu
  11: (
    <g {...P}>
      <path d="M4 44l14-22 7 10 6-8 13 20z" />
      <path d="M18 22l-3 5 3-1 3 2zM31 24V8l9 4-9 4" />
    </g>
  ),
  // 12 Gada mierīgā osta: enkurs
  12: (
    <g {...P}>
      <circle cx="26" cy="10" r="4" />
      <path d="M26 14v30M18 20h16" />
      <path d="M10 30c0 8 7 14 16 14s16-6 16-14M10 30l-3 3M10 30l3 3M42 30l-3 3M42 30l3 3" />
    </g>
  ),
};

export function AwardIcon({ id, size = 52 }: { id: number; size?: number }) {
  return (
    <svg viewBox="0 0 52 52" width={size} height={size} aria-hidden="true" className="award-icon">
      {ICONS[id]}
    </svg>
  );
}

export function Trophy({ size = 64 }: { size?: number }) {
  return (
    <svg viewBox="0 0 64 64" width={size} height={size} aria-hidden="true" className="trophy">
      <defs>
        <linearGradient id="trophyG" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ffe9a8" />
          <stop offset=".5" stopColor="#f5c451" />
          <stop offset="1" stopColor="#b8862a" />
        </linearGradient>
      </defs>
      <path d="M18 8h28v12c0 10-6 17-14 17S18 30 18 20z" fill="url(#trophyG)" />
      <path d="M18 12H9c0 9 4 14 11 15M46 12h9c0 9-4 14-11 15" fill="none" stroke="#f5c451" strokeWidth="3" strokeLinecap="round" />
      <path d="M28 37h8v9h-8z" fill="#d9a63a" />
      <path d="M20 46h24v6H20zM16 52h32v5H16z" fill="url(#trophyG)" />
      <path d="M32 14l2.4 4.8 5.3.8-3.8 3.7.9 5.3-4.8-2.5-4.8 2.5.9-5.3-3.8-3.7 5.3-.8z" fill="#fff8dd" opacity=".9" />
    </svg>
  );
}
