import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useAuth } from '../lib/AuthContext';
import { useUi } from '../lib/ui';
import { isConfigured } from '../lib/supabase';
import { AwardResult, castVote, errorText, fetchAwardProgress, fetchAwardResults, fetchMyVotes } from '../lib/data';
import { FamilyClaimCard, useFamily } from '../components/FamilyClaim';
import { AwardIcon, Trophy } from '../components/AwardIcons';
import { Confetti } from '../components/Confetti';
import { useApp } from '../components/Layout';

/** Balsošana slēdzas un rezultāti atklājas: 2026-12-31 22:00 pēc Rīgas laika (= 20:00 UTC). */
export const REVEAL_AT = Date.parse('2026-12-31T20:00:00Z');

export const NOMINATIONS: { id: number; title: string; text: string }[] = [
  { id: 1, title: 'Gada pavārs', text: 'Kura ēdieni no šķīvjiem pazūd visātrāk.' },
  { id: 2, title: 'Gada jokdaris', text: 'Kura joki liek smieties visiem, arī tiem, kas negribēja.' },
  { id: 3, title: 'Gada kavētājs', text: '„Būšu pēc 5 minūtēm” čempions.' },
  { id: 4, title: 'Gada pārsteigums', text: 'Kurš šogad izdarīja kaut ko pilnīgi negaidītu.' },
  { id: 5, title: 'Gada ceļotājs', text: 'Kuru visgrūtāk bija noķert mājās.' },
  { id: 6, title: 'Gada stāstnieks', text: 'Kura stāsti pie galda ir vislabākie (un visgarākie).' },
  { id: 7, title: 'Gada fotogrāfs', text: 'Kura bildes ģimenes čatā bija vislabākās.' },
  { id: 8, title: 'Gada enerģijas bumba', text: 'Kurš darbojas bez apstājas, kamēr citi jau guļ.' },
  { id: 9, title: 'Gada iedvesmotājs', text: 'Kura dēļ citi beidzot izdarīja to, ko sen gribēja.' },
  { id: 10, title: 'Gada stila ikona', text: 'Kurš izskatījās vislabāk visos ģimenes pasākumos.' },
  { id: 11, title: 'Gada piedzīvojumu meklētājs', text: 'Kurš šogad uzdrošinājās izmēģināt kaut ko pilnīgi jaunu.' },
  { id: 12, title: 'Gada mierīgā osta', text: 'Kurš saglabāja mieru pat vislielākajā haosā.' },
];

/** 1, 21, 31… → balsojums; pārējie → balsojumi */
export function votesWord(n: number) {
  return n % 10 === 1 && n % 100 !== 11 ? 'balsojums' : 'balsojumi';
}
function joinNames(names: string[]) {
  if (names.length <= 1) return names.join('');
  return names.slice(0, -1).join(', ') + ' un ' + names[names.length - 1];
}
function plural(n: number, one: string, many: string) {
  return n % 10 === 1 && n % 100 !== 11 ? one : many;
}

export interface NominationResult {
  winners: string[];
  top: number;
  others: { names: string[]; votes: number }[];
}
/** Sagrupē apkopotos rezultātus: uzvarētāji (arī neizšķirts) un pārējie dilstošā secībā. */
export function groupResults(rows: AwardResult[], nominationId: number): NominationResult | null {
  const list = rows.filter((r) => r.nomination_id === nominationId && r.votes > 0).sort((a, b) => b.votes - a.votes || a.display_name.localeCompare(b.display_name, 'lv'));
  if (!list.length) return null;
  const byCount = new Map<number, string[]>();
  for (const r of list) byCount.set(r.votes, [...(byCount.get(r.votes) || []), r.display_name]);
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

  return (
    <div className="container section awards-page">
      <header className="article-head">
        <p className="eyebrow">✦ KokoTeam · 2026 ✦</p>
        <h1 className="display-sm">
          KokoTeam <span className="gold">gada balvas</span> 2026
        </h1>
        <p className="lead">
          Divpadsmit nominācijas, astoņi kandidāti un neviena sarkanā paklāja — tikai ģimenes balsis. Balso par to, kurš šogad tiešām bija
          labākais! Balsojums ir anonīms, un balsi var mainīt līdz <strong>31. decembra plkst. 22:00</strong>.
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
  if (!progress) return null;
  const pct = progress.total ? Math.round((progress.voted / progress.total) * 100) : 0;
  return (
    <div className="aw-progress" role="status">
      <div className="aw-progress-text">
        Nobalsojuši <strong>{progress.voted}</strong> no <strong>{progress.total}</strong>
      </div>
      <div className="aw-progress-bar" aria-hidden="true">
        <span style={{ width: pct + '%' }} />
      </div>
    </div>
  );
}

function RevealCountdown({ now }: { now: number }) {
  const s = Math.max(0, Math.floor((REVEAL_AT - now) / 1000));
  const d = Math.floor(s / 86400);
  const h = Math.floor((s % 86400) / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = s % 60;
  const cells: [number, string][] = [
    [d, plural(d, 'diena', 'dienas')],
    [h, plural(h, 'stunda', 'stundas')],
    [m, plural(m, 'minūte', 'minūtes')],
    [sec, plural(sec, 'sekunde', 'sekundes')],
  ];
  return (
    <div className="countdown aw-countdown" aria-label={`Līdz rezultātu atklāšanai: ${d} dienas, ${h} stundas, ${m} minūtes`}>
      <div className="cd-label">Līdz rezultātu atklāšanai (31.12. plkst. 22:00)</div>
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

      {!isConfigured && <div className="form-error">Supabase vēl nav pieslēgts.</div>}
      {famError && <div className="form-error">{famError}</div>}
      {loadError && <div className="form-error">{loadError}</div>}

      {!session && (
        <div className="aw-invite glass">
          <strong>Gribi balsot?</strong> Balsot var ģimenes locekļi, kas ir pieslēgušies.{' '}
          <a href="#/profils" className="btn btn-gold btn-sm">
            Pieslēgties
          </a>{' '}
          <button className="btn btn-ghost btn-sm" onClick={openRegister}>
            Reģistrēties
          </button>
        </div>
      )}
      {session && family && !me && (
        <FamilyClaimCard intro="Lai balsotu, tavam kontam jābūt piesaistītam vārdam ģimenes sarakstā. Izvēlies sevi — to var izdarīt vienu reizi." />
      )}
      {canVote && (
        <p className="aw-hint">
          Sveiks, <strong>{me!.display_name}</strong>! Tu esi nobalsojis {doneCount} no 12 nominācijām. Par sevi balsot nevar — tavs vārds ir
          neaktīvs.
        </p>
      )}

      <div className="aw-grid">
        {NOMINATIONS.map((n) => (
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
                <div className="aw-cands" role="radiogroup" aria-label={`Balsot: ${n.title}`}>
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
                        title={self ? 'Par sevi balsot nevar' : undefined}
                        onClick={() => void vote(n.id, f.id)}
                      >
                        {f.display_name}
                      </button>
                    );
                  })}
                </div>
                <div className="aw-status" aria-live="polite">
                  {saving[n.id] ? <span className="muted">Saglabā…</span> : saved[n.id] && votes[n.id] ? <span className="aw-saved">✓ Tava balss saglabāta</span> : null}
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

  const grouped = useMemo(() => NOMINATIONS.map((n) => ({ n, r: rows ? groupResults(rows, n.id) : null })), [rows]);

  // secība: bungas → kartītes viena pēc otras
  useEffect(() => {
    if (!rows || stage !== 'drum') return;
    const t = setTimeout(() => {
      setStage('cards');
      setConfetti(true);
    }, 2600);
    return () => clearTimeout(t);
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
          <strong className="aw-reveal-title">Rezultāti ir atklāti!</strong>
          {progress && (
            <div className="muted">
              Balsoja {progress.voted} no {progress.total} ģimenes locekļiem
            </div>
          )}
        </div>
        {stage === 'cards' && (
          <button className="btn btn-ghost btn-sm" onClick={skip}>
            Rādīt visus uzreiz
          </button>
        )}
        {stage === 'done' && rows && (
          <button className="btn btn-ghost btn-sm" onClick={replay}>
            Atkārtot atklāšanu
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
          <p className="drum-text">Bungu rīboņa…</p>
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
                          {joinNames(r.winners)}{' '}
                          <span className="aw-count">
                            ({r.top} {votesWord(r.top)})
                          </span>
                        </div>
                        {r.others.length > 0 && (
                          <div className="aw-others">
                            {r.others.map((o) => `${joinNames(o.names)} (${o.votes} ${votesWord(o.votes)})`).join(', ')}
                          </div>
                        )}
                      </div>
                    </div>
                  ) : (
                    <p className="aw-none">Šajā nominācijā neviens nenobalsoja</p>
                  )
                ) : isCurrent ? (
                  <p className={'aw-suspense' + (opening ? '' : ' pulse')}>Un {n.title} ir…</p>
                ) : (
                  <p className="aw-sealed" aria-label="Vēl aizzīmogots">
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
