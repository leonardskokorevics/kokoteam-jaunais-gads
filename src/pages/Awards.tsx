import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useAuth } from '../lib/AuthContext';
import { useUi } from '../lib/ui';
import { isConfigured } from '../lib/supabase';
import { AwardResult, castVote, errorText, fetchAwardProgress, fetchAwardResults, fetchMyVotes } from '../lib/data';
import { FamilyClaimCard, useFamily } from '../components/FamilyClaim';
import { AwardIcon, Trophy } from '../components/AwardIcons';
import { Confetti } from '../components/Confetti';
import { useApp } from '../components/Layout';
import { Lang, memberName, plural, useLang, useT } from '../i18n';
import awards from '../i18n/awards';
import cdDict from '../i18n/countdown';

/** Balsošana slēdzas un rezultāti atklājas: 2026-12-31 22:00 pēc Rīgas laika (= 20:00 UTC). */
export const REVEAL_AT = Date.parse('2026-12-31T20:00:00Z');

/** Nomināciju saraksts (id, nosaukums un apraksts katrā valodā — src/i18n/awards.ts) */
export const NOMINATIONS = awards.lv.nominations;

/** Balsu skaits ar pareizo locījumu: "3 balsojumi" / "3 голоса" */
export function votesText(n: number, lang: Lang) {
  return `${n} ${plural(lang, n, awards[lang].votes)}`;
}
function joinNames(names: string[], lang: Lang) {
  if (names.length <= 1) return names.join('');
  return names.slice(0, -1).join(', ') + awards[lang].and + names[names.length - 1];
}

export interface NominationResult {
  winners: string[];
  top: number;
  others: { names: string[]; votes: number }[];
}
/** Sagrupē apkopotos rezultātus: uzvarētāji (arī neizšķirts) un pārējie dilstošā secībā. */
export function groupResults(rows: AwardResult[], nominationId: number, lang: Lang = 'lv'): NominationResult | null {
  const name = (r: AwardResult) => memberName(r, lang);
  const list = rows.filter((r) => r.nomination_id === nominationId && r.votes > 0).sort((a, b) => b.votes - a.votes || name(a).localeCompare(name(b), lang));
  if (!list.length) return null;
  const byCount = new Map<number, string[]>();
  for (const r of list) byCount.set(r.votes, [...(byCount.get(r.votes) || []), name(r)]);
  const counts = [...byCount.keys()].sort((a, b) => b - a);
  return {
    top: counts[0],
    winners: byCount.get(counts[0])!,
    others: counts.slice(1).map((c) => ({ votes: c, names: byCount.get(c)! })),
  };
}

function useNow(interval = 1000) {
  const [now, setNow] = useState(Date.now());
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), interval);
    return () => clearInterval(t);
  }, [interval]);
  return now;
}

export default function AwardsPage() {
  const now = useNow();
  const revealed = now >= REVEAL_AT;
  const [wasLive] = useState(() => Date.now() < REVEAL_AT); // lapa bija atvērta pirms atklāšanas
  const t = useT(awards);

  return (
    <div className="container section awards-page">
      <header className="article-head">
        <p className="eyebrow">{t.eyebrow}</p>
        <h1 className="display-sm">
          {t.title1}
          <span className="gold">{t.title2}</span>
          {t.title3}
        </h1>
        <p className="lead">
          {t.leadBefore}
          <strong>{t.leadDate}</strong>
          {t.leadAfter}
        </p>
      </header>
      {revealed ? <Reveal wasLive={wasLive} /> : <Voting now={now} />}
    </div>
  );
}

// ----------------------------------------------------------------------
//  Progress
// ----------------------------------------------------------------------
function useProgress(active: boolean) {
  const [progress, setProgress] = useState<{ voted: number; total: number } | null>(null);
  const load = useCallback(async () => {
    if (!isConfigured) return;
    try {
      setProgress(await fetchAwardProgress());
    } catch {
      /* klusi — progress nav kritisks */
    }
  }, []);
  useEffect(() => {
    void load();
    if (!active) return;
    const t = setInterval(() => void load(), 30000);
    return () => clearInterval(t);
  }, [load, active]);
  return { progress, reload: load };
}

function ProgressBar({ progress }: { progress: { voted: number; total: number } | null }) {
  const { lang } = useLang();
  const t = awards[lang];
  if (!progress) return null;
  const pct = progress.total ? Math.round((progress.voted / progress.total) * 100) : 0;
  return (
    <div className="aw-progress" role="status">
      <div className="aw-progress-text">
        {plural(lang, progress.voted, t.progressVoted)} <strong>{progress.voted}</strong>
        {t.of}
        <strong>{progress.total}</strong>
      </div>
      <div className="aw-progress-bar" aria-hidden="true">
        <span style={{ width: pct + '%' }} />
      </div>
    </div>
  );
}

function RevealCountdown({ now }: { now: number }) {
  const { lang } = useLang();
  const t = awards[lang];
  const c = cdDict[lang];
  const s = Math.max(0, Math.floor((REVEAL_AT - now) / 1000));
  const d = Math.floor(s / 86400);
  const h = Math.floor((s % 86400) / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = s % 60;
  const cells: [number, string][] = [
    [d, plural(lang, d, c.days)],
    [h, plural(lang, h, c.hours)],
    [m, plural(lang, m, c.minutes)],
    [sec, plural(lang, sec, c.seconds)],
  ];
  return (
    <div className="countdown aw-countdown" aria-label={t.revealAria(`${d} ${cells[0][1]}`, `${h} ${cells[1][1]}`, `${m} ${cells[2][1]}`)}>
      <div className="cd-label">{t.revealLabel}</div>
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

// ----------------------------------------------------------------------
//  Balsošana
// ----------------------------------------------------------------------
function Voting({ now }: { now: number }) {
  const { session } = useAuth();
  const { openRegister } = useApp();
  const { toast } = useUi();
  const { family, me, error: famError } = useFamily();
  const { lang } = useLang();
  const t = awards[lang];
  const { progress, reload: reloadProgress } = useProgress(true);
  const [votes, setVotes] = useState<Record<number, string>>({});
  const [saved, setSaved] = useState<Record<number, boolean>>({});
  const [saving, setSaving] = useState<Record<number, boolean>>({});
  const [loadError, setLoadError] = useState('');
  const canVote = !!session && !!me;

  useEffect(() => {
    if (!canVote) return;
    let alive = true;
    fetchMyVotes()
      .then((v) => {
        if (!alive) return;
        const map: Record<number, string> = {};
        const sv: Record<number, boolean> = {};
        for (const x of v) {
          map[x.nomination_id] = x.candidate_member_id;
          sv[x.nomination_id] = true;
        }
        setVotes(map);
        setSaved(sv);
        setLoadError('');
      })
      .catch((e) => alive && setLoadError(errorText(e)));
    return () => {
      alive = false;
    };
  }, [canVote, me?.id]);

  const vote = async (nom: number, candidate: string) => {
    if (!canVote || Date.now() >= REVEAL_AT) return;
    if (candidate === me!.id) return;
    const prev = votes[nom];
    const prevSaved = saved[nom];
    setVotes((v) => ({ ...v, [nom]: candidate }));
    setSaved((s) => ({ ...s, [nom]: false }));
    setSaving((s) => ({ ...s, [nom]: true }));
    try {
      await castVote(nom, candidate);
      setSaved((s) => ({ ...s, [nom]: true }));
      void reloadProgress();
    } catch (e) {
      setVotes((v) => {
        const n = { ...v };
        if (prev) n[nom] = prev;
        else delete n[nom];
        return n;
      });
      setSaved((s) => ({ ...s, [nom]: !!prevSaved }));
      toast(errorText(e), 'error');
    } finally {
      setSaving((s) => ({ ...s, [nom]: false }));
    }
  };

  const doneCount = Object.keys(votes).length;

  return (
    <>
      <div className="aw-top glass">
        <RevealCountdown now={now} />
        <ProgressBar progress={progress} />
      </div>

      {!isConfigured && <div className="form-error">{t.notConfigured}</div>}
      {famError && <div className="form-error">{famError}</div>}
      {loadError && <div className="form-error">{loadError}</div>}

      {!session && (
        <div className="aw-invite glass">
          <strong>{t.wantVote}</strong>
          {t.wantVoteText}{' '}
          <a href="#/profils" className="btn btn-gold btn-sm">
            {t.login}
          </a>{' '}
          <button className="btn btn-ghost btn-sm" onClick={openRegister}>
            {t.register}
          </button>
        </div>
      )}
      {session && family && !me && (
        <FamilyClaimCard intro={t.claimIntro} />
      )}
      {canVote && (
        <p className="aw-hint">
          {t.hello}
          <strong>{memberName(me, lang)}</strong>
          {t.hint(doneCount)}
        </p>
      )}

      <div className="aw-grid">
        {t.nominations.map((n) => (
          <section key={n.id} className={'aw-card glass' + (votes[n.id] ? ' voted' : '')} aria-labelledby={`nom-${n.id}`}>
            <div className="aw-card-head">
              <AwardIcon id={n.id} />
              <div>
                <h2 id={`nom-${n.id}`} className="aw-title">
                  {n.title}
                </h2>
                <p className="aw-text">{n.text}</p>
              </div>
            </div>
            {canVote && family && (
              <>
                <div className="aw-cands" role="radiogroup" aria-label={t.voteAria(n.title)}>
                  {family.map((f) => {
                    const self = f.id === me!.id;
                    const sel = votes[n.id] === f.id;
                    return (
                      <button
                        key={f.id}
                        type="button"
                        role="radio"
                        aria-checked={sel}
                        disabled={self || saving[n.id]}
                        className={'aw-cand' + (sel ? ' selected' : '') + (self ? ' self' : '')}
                        title={self ? t.noSelf : undefined}
                        onClick={() => void vote(n.id, f.id)}
                      >
                        {memberName(f, lang)}
                      </button>
                    );
                  })}
                </div>
                <div className="aw-status" aria-live="polite">
                  {saving[n.id] ? <span className="muted">{t.saving}</span> : saved[n.id] && votes[n.id] ? <span className="aw-saved">{t.saved}</span> : null}
                </div>
              </>
            )}
          </section>
        ))}
      </div>
    </>
  );
}

// ----------------------------------------------------------------------
//  Rezultātu atklāšana
// ----------------------------------------------------------------------
const SHOWN_KEY = 'koko-awards-revealed';

function Reveal({ wasLive }: { wasLive: boolean }) {
  const [rows, setRows] = useState<AwardResult[] | null>(null);
  const [error, setError] = useState('');
  const { progress } = useProgress(false);
  const { lang } = useLang();
  const t = awards[lang];
  const retry = useRef<number>();

  const load = useCallback(async () => {
    try {
      const r = await fetchAwardResults();
      // servera pulkstenis var nedaudz atpalikt — pirmo minūti tukšu atbildi mēģinām vēlreiz
      if (!r.length && Date.now() < REVEAL_AT + 60000) {
        retry.current = window.setTimeout(() => void load(), 4000);
        if (rows === null) return;
      }
      setRows(r);
      setError('');
    } catch (e) {
      setError(errorText(e));
      retry.current = window.setTimeout(() => void load(), 8000);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  useEffect(() => {
    void load();
    return () => window.clearTimeout(retry.current);
  }, [load]);

  const [animate] = useState(() => {
    if (wasLive) return true;
    try {
      return !sessionStorage.getItem(SHOWN_KEY);
    } catch {
      return true;
    }
  });
  const [stage, setStage] = useState<'drum' | 'cards' | 'done'>(animate ? 'drum' : 'done');
  const [shown, setShown] = useState(animate ? 0 : NOMINATIONS.length); // cik kartītes atvērtas
  const [opening, setOpening] = useState(false); // "Un … ir…" fāze
  const [confetti, setConfetti] = useState(false);

  const grouped = useMemo(() => t.nominations.map((n) => ({ n, r: rows ? groupResults(rows, n.id, lang) : null })), [rows, t, lang]);

  // secība: bungas → kartītes viena pēc otras
  useEffect(() => {
    if (!rows || stage !== 'drum') return;
    const tm = setTimeout(() => {
      setStage('cards');
      setConfetti(true);
    }, 2600);
    return () => clearTimeout(tm);
  }, [rows, stage]);
  useEffect(() => {
    if (stage !== 'cards') return;
    if (shown >= NOMINATIONS.length) {
      setStage('done');
      try {
        sessionStorage.setItem(SHOWN_KEY, '1');
      } catch {
        /* ignore */
      }
      return;
    }
    setOpening(true);
    const t1 = setTimeout(() => setOpening(false), 1400);
    const t2 = setTimeout(() => setShown((s) => s + 1), 2600);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
    };
  }, [stage, shown]);
  useEffect(() => {
    if (stage !== 'cards' || shown >= NOMINATIONS.length) return;
    document.getElementById(`res-${shown + 1}`)?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }, [shown, stage]);

  const skip = () => {
    setStage('done');
    setShown(NOMINATIONS.length);
    setOpening(false);
    try {
      sessionStorage.setItem(SHOWN_KEY, '1');
    } catch {
      /* ignore */
    }
  };
  const replay = () => {
    setShown(0);
    setStage('drum');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <>
      {confetti && <Confetti duration={8000} onDone={() => setConfetti(false)} />}
      <div className="aw-top glass aw-reveal-top">
        <Trophy size={56} />
        <div>
          <strong className="aw-reveal-title">{t.revealed}</strong>
          {progress && (
            <div className="muted">{t.votedOf(progress.voted, progress.total)}</div>
          )}
        </div>
        {stage === 'cards' && (
          <button className="btn btn-ghost btn-sm" onClick={skip}>
            {t.showAll}
          </button>
        )}
        {stage === 'done' && rows && (
          <button className="btn btn-ghost btn-sm" onClick={replay}>
            {t.replay}
          </button>
        )}
      </div>
      {error && <div className="form-error">{error}</div>}

      {(!rows || stage === 'drum') && (
        <div className="drumroll glass" role="status">
          <div className="drums" aria-hidden="true">
            <Drum />
            <Drum delay />
          </div>
          <p className="drum-text">{t.drum}</p>
        </div>
      )}

      {rows && stage !== 'drum' && (
        <div className="aw-grid">
          {grouped.map(({ n, r }, i) => {
            const isOpen = i < shown;
            const isCurrent = i === shown && stage === 'cards';
            return (
              <section key={n.id} id={`res-${n.id}`} className={'aw-card aw-result glass' + (isOpen ? ' open' : '') + (isCurrent ? ' current' : '')}>
                <div className="aw-card-head">
                  <AwardIcon id={n.id} />
                  <div>
                    <h2 className="aw-title">{n.title}</h2>
                    <p className="aw-text">{n.text}</p>
                  </div>
                </div>
                {isOpen ? (
                  r ? (
                    <div className="aw-winner-box">
                      <Trophy size={48} />
                      <div>
                        <div className="aw-winner">
                          {joinNames(r.winners, lang)}{' '}
                          <span className="aw-count">({votesText(r.top, lang)})</span>
                        </div>
                        {r.others.length > 0 && (
                          <div className="aw-others">
                            {r.others.map((o) => `${joinNames(o.names, lang)} (${votesText(o.votes, lang)})`).join(', ')}
                          </div>
                        )}
                      </div>
                    </div>
                  ) : (
                    <p className="aw-none">{t.none}</p>
                  )
                ) : isCurrent ? (
                  <p className={'aw-suspense' + (opening ? '' : ' pulse')}>{t.suspense(n.title)}</p>
                ) : (
                  <p className="aw-sealed" aria-label={t.sealed}>
                    <span aria-hidden="true">✦ ✦ ✦</span>
                  </p>
                )}
              </section>
            );
          })}
        </div>
      )}
    </>
  );
}

function Drum({ delay }: { delay?: boolean }) {
  return (
    <svg viewBox="0 0 80 80" width="80" height="80" className={'drum' + (delay ? ' d2' : '')}>
      <ellipse cx="40" cy="34" rx="28" ry="9" fill="#f5c451" />
      <path d="M12 34v22c0 5 12.5 9 28 9s28-4 28-9V34" fill="#c0392b" stroke="#f5c451" strokeWidth="2" />
      <path d="M12 40l14 20M26 42l14 22M40 43l14 21M54 42l14 18" stroke="#ffe9a8" strokeWidth="1.6" opacity=".7" />
      <ellipse cx="40" cy="34" rx="28" ry="9" fill="none" stroke="#fff3c4" strokeWidth="2" />
      <g className="stick">
        <path d="M58 6L42 30" stroke="#e9d3a5" strokeWidth="4" strokeLinecap="round" />
        <circle cx="42" cy="30" r="3.5" fill="#fff" />
      </g>
    </svg>
  );
}
