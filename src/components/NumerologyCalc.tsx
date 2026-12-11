import { useMemo, useState } from 'react';
import { useAuth } from '../lib/AuthContext';
import { Modal, useUi } from '../lib/ui';
import { addWish, errorText } from '../lib/data';
import { ElfAvatar } from './ElfAvatar';
import { useT } from '../i18n';
import numerology from '../i18n/numerology';

const DAYS_IN = [31, 29, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];

export const YEAR_TEXTS = numerology.lv.years;


function digits(n: number) {
  return String(n).split('').map(Number);
}
const sum = (a: number[]) => a.reduce((x, y) => x + y, 0);

/** Aprēķina personīgo gadu: dienas, mēneša un 2027 cipari; reducē līdz 1–9, apstājoties pie 11 un 22. */
export function personalYear(day: number, month: number) {
  const parts = [digits(day), digits(month), [2, 0, 2, 7]];
  let n = sum(parts.flat());
  const steps: string[] = [`${parts.map((p) => p.join('+')).join(' + ')} = ${n}`];
  while (n > 9 && n !== 11 && n !== 22) {
    const d = digits(n);
    const next = sum(d);
    steps.push(`${d.join('+')} = ${next}`);
    n = next;
  }
  return { result: n, steps, master: n === 11 || n === 22 };
}

export function NumerologyCalc() {
  const { session, account } = useAuth();
  const { toast } = useUi();
  const t = useT(numerology);
  const MONTHS = t.months;
  const [day, setDay] = useState('');
  const [month, setMonth] = useState('');
  const [res, setRes] = useState<{ day: number; month: number; result: number; steps: string[]; master: boolean } | null>(null);
  const [run, setRun] = useState(0);
  const [preview, setPreview] = useState(false);
  const [busy, setBusy] = useState(false);
  const [pinned, setPinned] = useState(false);

  const maxDay = month ? DAYS_IN[Number(month) - 1] : 31;
  const days = useMemo(() => Array.from({ length: maxDay }, (_, i) => i + 1), [maxDay]);

  const calc = () => {
    const d = Number(day);
    const m = Number(month);
    if (!d || !m) return;
    setRes({ day: d, month: m, ...personalYear(d, m) });
    setRun((r) => r + 1);
    setPinned(false);
  };
  const reset = () => {
    setRes(null);
    setDay('');
    setMonth('');
    setPinned(false);
  };

  const info = res ? t.years[res.result] : null;

  const pin = async () => {
    if (!info) return;
    setBusy(true);
    try {
      await addWish(info.text, 'astro');
      setPinned(true);
      setPreview(false);
      toast(t.pinToast);
    } catch (e) {
      toast(errorText(e), 'error');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="numcalc glass-soft">
      <h3 className="numcalc-title">{t.title}</h3>
      {!res ? (
        <form
          className="numcalc-form"
          onSubmit={(e) => {
            e.preventDefault();
            calc();
          }}
        >
          <label className="field">
            <span className="field-label">{t.day}</span>
            <select value={day} onChange={(e) => setDay(e.target.value)} required>
              <option value="">—</option>
              {days.map((d) => (
                <option key={d} value={d}>
                  {t.dayOption(d)}
                </option>
              ))}
            </select>
          </label>
          <label className="field">
            <span className="field-label">{t.month}</span>
            <select
              value={month}
              onChange={(e) => {
                setMonth(e.target.value);
                if (Number(day) > DAYS_IN[Number(e.target.value) - 1]) setDay('');
              }}
              required
            >
              <option value="">—</option>
              {MONTHS.map((m, i) => (
                <option key={m} value={i + 1}>
                  {m}
                </option>
              ))}
            </select>
          </label>
          <button className="btn btn-gold" disabled={!day || !month}>
            {t.calc}
          </button>
        </form>
      ) : (
        <div className="numcalc-result" key={run}>
          <p className="numcalc-steps" aria-label={t.stepsLabel}>
            <span className="step" style={{ animationDelay: '0s' }}>
              {t.dateLabel(res.day, MONTHS[res.month - 1])} →
            </span>{' '}
            {res.steps.map((s, i) => (
              <span key={i} className="step" style={{ animationDelay: `${0.5 + i * 0.6}s` }}>
                {i > 0 && '→ '}
                {i === res.steps.length - 1 ? (
                  <>
                    {s.replace(/= \d+$/, '= ')}
                    <strong className="gold">{res.result}</strong>
                  </>
                ) : (
                  s
                )}{' '}
              </span>
            ))}
          </p>
          <div className="numcalc-out" style={{ animationDelay: `${0.6 + res.steps.length * 0.6}s` }}>
            <div className={'numcalc-big' + (res.master ? ' master' : '')}>{res.result}</div>
            <div>
              <h4 className="numcalc-name">
                {res.result}: {info!.name}
              </h4>
              <p>{info!.text}</p>
              <p className="numcalc-tip">
                <strong>{t.tip}</strong> {info!.tip}
              </p>
            </div>
          </div>
          <div className="numcalc-actions">
            <button className="btn btn-ghost btn-sm" onClick={reset}>
              {t.again}
            </button>
            {session && !pinned && (
              <button className="btn btn-gold btn-sm" onClick={() => setPreview(true)}>
                {t.pin}
              </button>
            )}
            {pinned && (
              <a className="btn btn-ghost btn-sm" href="#/velejumu-siena">
                {t.pinned}
              </a>
            )}
          </div>
        </div>
      )}
      <p className="numcalc-fine">{t.fine}</p>

      <Modal open={preview} onClose={() => setPreview(false)} title={t.pinTitle}>
        <p className="hint">{t.pinHint}</p>
        {info && <AstroCardPreview elfName={account?.elf_name || t.elfFallback} avatar={account?.avatar_url || null} text={info.text} />}
        <div className="modal-actions">
          <button className="btn btn-ghost" onClick={() => setPreview(false)}>
            {t.cancel}
          </button>
          <button className="btn btn-gold" onClick={() => void pin()} disabled={busy}>
            {busy ? t.pinning : t.pinYes}
          </button>
        </div>
      </Modal>
    </div>
  );
}

export function AstroStar() {
  return (
    <svg viewBox="0 0 32 32" width="28" height="28" aria-hidden="true" className="astro-icon">
      <path d="M20 4a12 12 0 1 0 8 19A10 10 0 0 1 20 4z" fill="#f5c451" opacity=".9" />
      <path d="M24 8l1 2.4 2.5.4-1.8 1.7.4 2.5L24 13.8 21.9 15l.4-2.5-1.8-1.7 2.5-.4z" fill="#fff3c4" />
    </svg>
  );
}

/** Astrologa kartītes saturs (vēlējumu sienā un priekšskatījumā). Nerāda datumu, aprēķinu vai skaitli. */
export function AstroNoteBody({ elfName, avatar, text }: { elfName: string; avatar: string | null | undefined; text: string }) {
  const t = useT(numerology);
  return (
    <>
      <div className="astro-head">
        <ElfAvatar url={avatar} name={elfName} size={44} />
        <strong className="astro-title">{t.astroTitle(elfName)}</strong>
        <AstroStar />
      </div>
      <blockquote className="astro-quote pre-wrap">{text}</blockquote>
    </>
  );
}

export function AstroCardPreview({ elfName, avatar, text }: { elfName: string; avatar: string | null; text: string }) {
  return (
    <div className="note note-astro note-preview">
      <span className="pin" aria-hidden="true" />
      <AstroNoteBody elfName={elfName} avatar={avatar} text={text} />
    </div>
  );
}
