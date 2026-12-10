import { ReactNode, useEffect, useState } from 'react';

const cache = new Map<string, boolean>();

/**
 * Ja public/img/<name> eksistē — rāda bildi, citādi SVG ilustrāciju.
 * Tā savas AI bildes var ielikt, vienkārši pievienojot failu ar tādu pašu nosaukumu.
 */
export function Photo({ name, alt, fallback, className }: { name: string; alt: string; fallback: ReactNode; className?: string }) {
  const src = import.meta.env.BASE_URL + 'img/' + name;
  const [ok, setOk] = useState<boolean | undefined>(cache.get(src));
  useEffect(() => {
    if (cache.has(src)) return;
    const img = new Image();
    img.onload = () => {
      cache.set(src, true);
      setOk(true);
    };
    img.onerror = () => {
      cache.set(src, false);
      setOk(false);
    };
    img.src = src;
  }, [src]);
  if (ok) return <img src={src} alt={alt} className={'photo ' + (className || '')} loading="lazy" decoding="async" />;
  return (
    <div className={'photo-svg ' + (className || '')} role="img" aria-label={alt}>
      {fallback}
    </div>
  );
}
