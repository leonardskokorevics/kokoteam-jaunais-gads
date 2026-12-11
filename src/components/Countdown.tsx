import { useEffect, useState } from 'react';
import { Fireworks } from './Fireworks';
import { plural, useLang, useT } from '../i18n';
import cd from '../i18n/countdown';

/** 2027. gada 1. janvāris 00:00 pēc Rīgas laika (ziemā UTC+2) */
export const NEW_YEAR = new Date('2027-01-01T00:00:00+02:00').getTime();

function parts(ms: number) {
  const s = Math.max(0, Math.floor(ms / 1000));
  return { d: Math.floor(s / 86400), h: Math.floor((s % 86400) / 3600), m: Math.floor((s % 3600) / 60), s: s % 60 };
}

export function Countdown() {
  const t = useT(cd);
  const { lang } = useLang();
  const [now, setNow] = useState(Date.now());
  const [show, setShow] = useState(false);
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, []);
  const left = NEW_YEAR - now;
  const done = left <= 0;
  useEffect(() => {
    if (!done) return;
    // salūtu rādām vienreiz (pirmās 24 h pēc pusnakts — katrā apmeklējumā vienreiz)
    if (Date.now() - NEW_YEAR < 24 * 3600 * 1000 && !sessionStorage.getItem('koko-fireworks')) {
      sessionStorage.setItem('koko-fireworks', '1');
      setShow(true);
    }
  }, [done]);

  if (done) {
    return (
      <>
        {show && <Fireworks onDone={() => setShow(false)} />}
        <div className="countdown-done glass">
          <span className="cd-emoji" aria-hidden="true">🎆</span>
          <strong>
            {t.happyBefore}
            <span className="gold">{t.happyYear}</span>
            {t.happyAfter}
          </strong>
        </div>
      </>
    );
  }
  const p = parts(left);
  const cells: [number, string][] = [
    [p.d, plural(lang, p.d, t.days)],
    [p.h, plural(lang, p.h, t.hours)],
    [p.m, plural(lang, p.m, t.minutes)],
    [p.s, plural(lang, p.s, t.seconds)],
  ];
  return (
    <div className="countdown" aria-label={t.aria(p.d, p.h, p.m)}>
      <div className="cd-label">{t.label}</div>
      <div className="cd-cells" aria-hidden="true">
        {cells.map(([n, l], i) => (
          <div className="cd-cell glass" key={i}>
            <span className="cd-num">{String(n).padStart(2, '0')}</span>
            <span className="cd-unit">{l}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
