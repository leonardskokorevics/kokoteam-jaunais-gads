import { useCallback, useEffect, useMemo, useState } from 'react';
import { HeroScene, SecretElf } from '../components/Art';
import { Photo } from '../components/Photo';
import { Countdown } from '../components/Countdown';
import { ElfAvatar } from '../components/ElfAvatar';
import { useApp } from '../components/Layout';
import { useAuth } from '../lib/AuthContext';
import { LinkOrText, Modal, Spinner, useUi } from '../lib/ui';
import { Claim, Elf, Gift, Profile, claimGift, errorText, fetchBoard, unclaimGift } from '../lib/data';
import { supabase, isConfigured } from '../lib/supabase';

interface Board {
  profiles: Profile[];
  gifts: Gift[];
  elves: Elf[];
  claims: Claim[];
}

/** Datu ielāde + realtime atjaunošana (kopīga sākumlapai) */
export function useBoard() {
  const { session } = useAuth();
  const loggedIn = !!session;
  const [board, setBoard] = useState<Board | null>(null);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    if (!isConfigured) {
      setBoard({ profiles: [], gifts: [], elves: [], claims: [] });
      return;
    }
    try {
      setBoard(await fetchBoard(loggedIn));
      setError('');
    } catch (e) {
      setError(errorText(e));
    }
  }, [loggedIn]);

  useEffect(() => {
    void load();
    if (!isConfigured) return;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const soon = () => {
      clearTimeout(timer);
      timer = setTimeout(() => void load(), 250);
    };
    const ch = supabase
      .channel('board-' + Math.random().toString(36).slice(2))
      .on('postgres_changes', { event: '*', schema: 'public', table: 'gifts' }, soon)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'claims' }, soon)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'profiles' }, soon)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'elves' }, soon)
      .subscribe();
    const onFocus = () => document.visibilityState === 'visible' && soon();
    window.addEventListener('koko-data-changed', soon);
    document.addEventListener('visibilitychange', onFocus);
    // drošības tīkls, ja realtime nav ieslēgts: ik pēc 45 s
    const poll = setInterval(() => document.visibilityState === 'visible' && soon(), 45000);
    return () => {
      clearTimeout(timer);
      clearInterval(poll);
      void supabase.removeChannel(ch);
      window.removeEventListener('koko-data-changed', soon);
      document.removeEventListener('visibilitychange', onFocus);
    };
  }, [load]);

  return { board, error, reload: load };
}

export default function Home() {
  const { session, account } = useAuth();
  const { openRegister } = useApp();
  const { board, error, reload } = useBoard();
  const [lightbox, setLightbox] = useState<{ src: string; alt: string } | null>(null);
  const uid = session?.user?.id;

  const lists = useMemo(() => {
    if (!board) return [];
    const byOwner = new Map<string, Gift[]>();
    for (const g of board.gifts) {
      if (!byOwner.has(g.owner_id)) byOwner.set(g.owner_id, []);
      byOwner.get(g.owner_id)!.push(g);
    }
    const res = board.profiles
      .filter((p) => byOwner.has(p.id))
      .map((p) => ({ profile: p, gifts: byOwner.get(p.id)! }));
    // mans saraksts pirmais
    res.sort((a, b) => (a.profile.id === uid ? -1 : b.profile.id === uid ? 1 : 0));
    return res;
  }, [board, uid]);

  const elfById = useMemo(() => new Map((board?.elves || []).map((e) => [e.id, e])), [board]);
  const claimByGift = useMemo(() => new Map((board?.claims || []).map((c) => [c.gift_id, c])), [board]);

  return (
    <>
      <section className="hero">
        <div className="hero-art" aria-hidden="true">
          <Photo name="hero.webp" alt="" fallback={<HeroScene />} className="hero-photo" />
        </div>
        <div className="hero-content container">
          <p className="eyebrow">✦ Ģimenes vēlmju saraksti · 2027 ✦</p>
          <h1 className="display">
            Jaunais gads ar <span className="gold">KokoTeam</span>
          </h1>
          <Countdown />
          <ol className="steps-3">
            <li className="glass">
              <span className="step-n">1</span>
              <span>
                <strong>Ieraksti vēlmes</strong> — ko tu šogad sapņo saņemt
              </span>
            </li>
            <li className="glass">
              <span className="step-n">2</span>
              <span>
                <strong>Izvēlies</strong>, kam būsi slepenais rūķis
              </span>
            </li>
            <li className="glass">
              <span className="step-n">3</span>
              <span>
                <strong>Klusē kā rūķis</strong> līdz Jaunajam gadam 🤫
              </span>
            </li>
          </ol>
          <div className="hero-buttons">
            {session ? (
              <a className="btn btn-gold btn-lg" href="#/profils">
                Labot savas vēlmes <span aria-hidden="true">→</span>
              </a>
            ) : (
              <button className="btn btn-gold btn-lg" onClick={openRegister}>
                Pievieno savas vēlmes <span aria-hidden="true">→</span>
              </button>
            )}
            <button
              className="btn btn-ghost btn-lg"
              onClick={() => document.getElementById('saraksti')?.scrollIntoView({ behavior: 'smooth' })}
            >
              Skatīt sarakstus <span aria-hidden="true">↓</span>
            </button>
          </div>
        </div>
      </section>

      <section id="saraksti" className="container section lists-section">
        <div className="section-head">
          <div className="elf-badge">
            <Photo name="elf.webp" alt="Slepenais rūķis ar pirkstu pie lūpām" fallback={<SecretElf />} />
          </div>
          <div>
            <h2 className="h2">
              Dāvanu <span className="gold">saraksti</span>
            </h2>
            <p className="muted">
              {session
                ? 'Pie citu vēlmēm vari kļūt par slepeno rūķi. Pie savām rūķus neredzēsi — lai paliek pārsteigums!'
                : 'Lai kļūtu par slepeno rūķi, reģistrējies vai ieej savā profilā.'}
            </p>
          </div>
        </div>

        {error && (
          <div className="form-error" role="alert">
            {error}{' '}
            <button className="btn btn-ghost btn-sm" onClick={() => void reload()}>
              Mēģināt vēlreiz
            </button>
          </div>
        )}
        {!board && !error && <ListSkeleton />}
        {board && lists.length === 0 && (
          <div className="empty glass">
            <p className="empty-big">Vēl neviens nav ierakstījis savas vēlmes. Esi pirmais!</p>
            {!session && (
              <button className="btn btn-gold" onClick={openRegister}>
                Pievieno savas vēlmes →
              </button>
            )}
          </div>
        )}
        {lists.map(({ profile, gifts }) => (
          <GiftList
            key={profile.id}
            profile={profile}
            gifts={gifts}
            mine={profile.id === uid}
            loggedIn={!!session}
            myElfId={account?.elf_id || null}
            elfById={elfById}
            claimByGift={claimByGift}
            onImage={setLightbox}
            reload={reload}
          />
        ))}
      </section>

      <Modal open={!!lightbox} onClose={() => setLightbox(null)} title={lightbox?.alt} wide>
        {lightbox && <img src={lightbox.src} alt={lightbox.alt} className="lightbox-img" />}
      </Modal>
    </>
  );
}

function ListSkeleton() {
  return (
    <div className="gift-list glass" aria-busy="true">
      <Spinner label="Ielādē dāvanu sarakstus…" />
      {[0, 1, 2].map((i) => (
        <div key={i} className="skeleton-row">
          <span className="sk sk-text" />
          <span className="sk sk-img" />
          <span className="sk sk-text short" />
        </div>
      ))}
    </div>
  );
}

function GiftList({
  profile,
  gifts,
  mine,
  loggedIn,
  myElfId,
  elfById,
  claimByGift,
  onImage,
  reload,
}: {
  profile: Profile;
  gifts: Gift[];
  mine: boolean;
  loggedIn: boolean;
  myElfId: string | null;
  elfById: Map<string, Elf>;
  claimByGift: Map<string, Claim>;
  onImage: (x: { src: string; alt: string }) => void;
  reload: () => Promise<void>;
}) {
  const showElves = loggedIn && !mine;
  return (
    <article className={'gift-list glass' + (mine ? ' mine' : '')} id={mine ? 'my-list' : undefined} aria-labelledby={'list-' + profile.id}>
      <header className="gift-list-head">
        {mine && <span className="tag-mine">Tavs saraksts</span>}
        <h3 id={'list-' + profile.id}>
          <span className="gold">{profile.real_name || 'Bez vārda'}</span> <span className="dreams">šajā gadā sapņo Jaunajā gadā saņemt:</span>
        </h3>
      </header>
      <table className={'gift-table' + (showElves ? ' with-elves' : '')}>
        <thead>
          <tr>
            <th scope="col">Dāvana</th>
            <th scope="col">Bilde</th>
            <th scope="col">Kur iegādāties / padoms</th>
            {showElves && <th scope="col">Slepenais rūķis</th>}
          </tr>
        </thead>
        <tbody>
          {gifts.map((g) => (
            <tr key={g.id}>
              <td data-label="Dāvana" className="gift-title">
                <span className="pre-wrap">{g.title}</span>
              </td>
              <td data-label="Bilde" className="gift-img">
                {g.image_url ? (
                  <button className="thumb-btn" onClick={() => onImage({ src: g.image_url!, alt: g.title })} aria-label={`Palielināt bildi: ${g.title}`}>
                    <img src={g.image_url} alt={g.title} loading="lazy" />
                  </button>
                ) : (
                  <span className="muted no-img" aria-label="Nav bildes">
                    🎁
                  </span>
                )}
              </td>
              <td data-label="Kur iegādāties" className="gift-link">
                <LinkOrText value={g.link_or_tip} />
              </td>
              {showElves && (
                <td data-label="Slepenais rūķis" className="gift-elf">
                  <ElfCell gift={g} owner={profile} claim={claimByGift.get(g.id)} elfById={elfById} myElfId={myElfId} reload={reload} />
                </td>
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </article>
  );
}

function ElfCell({
  gift,
  owner,
  claim,
  elfById,
  myElfId,
  reload,
}: {
  gift: Gift;
  owner: Profile;
  claim: Claim | undefined;
  elfById: Map<string, Elf>;
  myElfId: string | null;
  reload: () => Promise<void>;
}) {
  const { confirm, toast } = useUi();
  const [busy, setBusy] = useState(false);

  const doClaim = async () => {
    const ok = await confirm({
      title: 'Kļūt par slepeno rūķi?',
      text: (
        <>
          Tu apņemies sagādāt <strong>{owner.real_name}</strong> dāvanu „{gift.title}”. Pārējie redzēs tavu rūķa vārdu, bet {owner.real_name} — ne. 🤫
        </>
      ),
      confirmText: 'Jā, es būšu rūķis!',
    });
    if (!ok) return;
    setBusy(true);
    try {
      await claimGift(gift.id);
      toast('Lieliski! Dāvana ir tavā pirkšanas sarakstā. 🎁');
    } catch (e) {
      const msg = errorText(e);
      toast(msg === 'Kāds rūķis bija ātrāks!' ? 'Kāds rūķis bija ātrāks! 🏃' : msg, 'error');
    } finally {
      setBusy(false);
      await reload();
    }
  };

  const doUnclaim = async () => {
    const ok = await confirm({
      title: 'Atteikties no dāvanas?',
      text: <>Dāvana „{gift.title}” atkal būs brīva visiem rūķiem.</>,
      confirmText: 'Atteikties',
      danger: true,
    });
    if (!ok) return;
    setBusy(true);
    try {
      await unclaimGift(gift.id);
      toast('Tu vairs neesi šīs dāvanas rūķis.', 'info');
    } catch (e) {
      toast(errorText(e), 'error');
    } finally {
      setBusy(false);
      await reload();
    }
  };

  if (!claim) {
    return (
      <button className="btn btn-gold btn-sm claim-btn" onClick={doClaim} disabled={busy || !myElfId}>
        {busy ? '…' : 'Kļūt par slepeno rūķi'}
      </button>
    );
  }
  const elf = elfById.get(claim.elf_id);
  const isMe = claim.elf_id === myElfId;
  return (
    <div className={'elf-taken' + (isMe ? ' me' : '')}>
      <ElfAvatar url={elf?.avatar_url} name={elf?.elf_name} size={36} />
      <span className="elf-name">
        {elf?.elf_name || 'Rūķis'}
        {isMe && <small> (tu)</small>}
      </span>
      {isMe && (
        <button className="btn btn-ghost btn-xs" onClick={doUnclaim} disabled={busy}>
          Atteikties
        </button>
      )}
    </div>
  );
}
