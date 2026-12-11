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
import { useMemberNameOf } from '../components/FamilyClaim';
import { useT } from '../i18n';
import home from '../i18n/home';
import errors from '../i18n/errors';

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
  const t = useT(home);
  const nameOf = useMemberNameOf();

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
          <p className="eyebrow">{t.eyebrow}</p>
          <h1 className="display">
            {t.titleBefore}
            <span className="gold">KokoTeam</span>
            {t.titleAfter}
          </h1>
          <Countdown />
          <ol className="steps-3">
            <li className="glass">
              <span className="step-n">1</span>
              <span>{t.step1}</span>
            </li>
            <li className="glass">
              <span className="step-n">2</span>
              <span>{t.step2}</span>
            </li>
            <li className="glass">
              <span className="step-n">3</span>
              <span>{t.step3}</span>
            </li>
          </ol>
          <div className="hero-buttons">
            {session ? (
              <a className="btn btn-gold btn-lg" href="#/profils">
                {t.editWishes} <span aria-hidden="true">→</span>
              </a>
            ) : (
              <button className="btn btn-gold btn-lg" onClick={openRegister}>
                {t.addWishes} <span aria-hidden="true">→</span>
              </button>
            )}
            <button
              className="btn btn-ghost btn-lg"
              onClick={() => document.getElementById('saraksti')?.scrollIntoView({ behavior: 'smooth' })}
            >
              {t.viewLists} <span aria-hidden="true">↓</span>
            </button>
          </div>
        </div>
      </section>

      <section id="saraksti" className="container section lists-section">
        <div className="section-head">
          <div className="elf-badge">
            <Photo name="elf.webp" alt={t.elfAlt} fallback={<SecretElf />} />
          </div>
          <div>
            <h2 className="h2">
              {t.listsTitle1}
              <span className="gold">{t.listsTitle2}</span>
            </h2>
            <p className="muted">
              {session
                ? t.introIn
                : t.introOut}
            </p>
          </div>
        </div>

        {error && (
          <div className="form-error" role="alert">
            {error}{' '}
            <button className="btn btn-ghost btn-sm" onClick={() => void reload()}>
              {t.retry}
            </button>
          </div>
        )}
        {!board && !error && <ListSkeleton />}
        {board && lists.length === 0 && (
          <div className="empty glass">
            <p className="empty-big">{t.empty}</p>
            {!session && (
              <button className="btn btn-gold" onClick={openRegister}>
                {t.addWishesArrow}
              </button>
            )}
          </div>
        )}
        {lists.map(({ profile, gifts }) => (
          <GiftList
            key={profile.id}
            profile={profile}
            ownerName={nameOf(profile.id, profile.real_name || t.noName)}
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
      <Spinner label={useT(home).loadingLists} />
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
  ownerName,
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
  ownerName: string;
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
  const t = useT(home);
  return (
    <article className={'gift-list glass' + (mine ? ' mine' : '')} id={mine ? 'my-list' : undefined} aria-labelledby={'list-' + profile.id}>
      <header className="gift-list-head">
        {mine && <span className="tag-mine">{t.yourList}</span>}
        <h3 id={'list-' + profile.id}>
          <span className="gold">{ownerName}</span> <span className="dreams">{t.dreams}</span>
        </h3>
      </header>
      <table className={'gift-table' + (showElves ? ' with-elves' : '')}>
        <thead>
          <tr>
            <th scope="col">{t.colGift}</th>
            <th scope="col">{t.colImage}</th>
            <th scope="col">{t.colWhere}</th>
            {showElves && <th scope="col">{t.colElf}</th>}
          </tr>
        </thead>
        <tbody>
          {gifts.map((g) => (
            <tr key={g.id}>
              <td data-label={t.colGift} className="gift-title">
                <span className="pre-wrap">{g.title}</span>
              </td>
              <td data-label={t.colImage} className="gift-img">
                {g.image_url ? (
                  <button className="thumb-btn" onClick={() => onImage({ src: g.image_url!, alt: g.title })} aria-label={t.enlarge(g.title)}>
                    <img src={g.image_url} alt={g.title} loading="lazy" />
                  </button>
                ) : (
                  <span className="muted no-img" aria-label={t.noImage}>
                    🎁
                  </span>
                )}
              </td>
              <td data-label={t.colWhereShort} className="gift-link">
                <LinkOrText value={g.link_or_tip} />
              </td>
              {showElves && (
                <td data-label={t.colElf} className="gift-elf">
                  <ElfCell gift={g} ownerName={ownerName} claim={claimByGift.get(g.id)} elfById={elfById} myElfId={myElfId} reload={reload} />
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
  ownerName,
  claim,
  elfById,
  myElfId,
  reload,
}: {
  gift: Gift;
  ownerName: string;
  claim: Claim | undefined;
  elfById: Map<string, Elf>;
  myElfId: string | null;
  reload: () => Promise<void>;
}) {
  const { confirm, toast } = useUi();
  const [busy, setBusy] = useState(false);
  const t = useT(home);
  const te = useT(errors);

  const doClaim = async () => {
    const ok = await confirm({
      title: t.claimTitle,
      text: t.claimText(ownerName, gift.title),
      confirmText: t.claimConfirm,
    });
    if (!ok) return;
    setBusy(true);
    try {
      await claimGift(gift.id);
      toast(t.claimed);
    } catch (e) {
      const msg = errorText(e);
      toast(msg === te.duplicate ? t.faster : msg, 'error');
    } finally {
      setBusy(false);
      await reload();
    }
  };

  const doUnclaim = async () => {
    const ok = await confirm({
      title: t.unclaimTitle,
      text: t.unclaimText(gift.title),
      confirmText: t.unclaim,
      danger: true,
    });
    if (!ok) return;
    setBusy(true);
    try {
      await unclaimGift(gift.id);
      toast(t.unclaimed, 'info');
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
        {busy ? '…' : t.claimBtn}
      </button>
    );
  }
  const elf = elfById.get(claim.elf_id);
  const isMe = claim.elf_id === myElfId;
  return (
    <div className={'elf-taken' + (isMe ? ' me' : '')}>
      <ElfAvatar url={elf?.avatar_url} name={elf?.elf_name} size={36} />
      <span className="elf-name">
        {elf?.elf_name || t.elf}
        {isMe && <small>{t.you}</small>}
      </span>
      {isMe && (
        <button className="btn btn-ghost btn-xs" onClick={doUnclaim} disabled={busy}>
          {t.unclaim}
        </button>
      )}
    </div>
  );
}
