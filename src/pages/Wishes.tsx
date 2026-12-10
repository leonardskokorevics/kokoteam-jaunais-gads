import { useCallback, useEffect, useMemo, useState } from 'react';
import { useAuth } from '../lib/AuthContext';
import { AutoTextarea, Spinner, useUi, formatDate } from '../lib/ui';
import { Elf, Wish, addWish, deleteWish, errorText, fetchWishes } from '../lib/data';
import { supabase, MAX_WISH, isConfigured } from '../lib/supabase';
import { ElfAvatar } from '../components/ElfAvatar';
import { Photo } from '../components/Photo';
import { WishWallArt } from '../components/Art';
import { useApp } from '../components/Layout';
import { AstroNoteBody } from '../components/NumerologyCalc';

const COLORS = ['note-yellow', 'note-pink', 'note-blue', 'note-green', 'note-cream'];

export default function Wishes() {
  const { session, account } = useAuth();
  const { openRegister } = useApp();
  const { toast, confirm } = useUi();
  const [wishes, setWishes] = useState<Wish[] | null>(null);
  const [elves, setElves] = useState<Elf[]>([]);
  const [text, setText] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    if (!isConfigured) {
      setWishes([]);
      return;
    }
    try {
      const r = await fetchWishes();
      setWishes(r.wishes);
      setElves(r.elves);
      setError('');
    } catch (e) {
      setError(errorText(e));
    }
  }, []);

  useEffect(() => {
    void load();
    if (!isConfigured) return;
    const ch = supabase
      .channel('wishes-' + Math.random().toString(36).slice(2))
      .on('postgres_changes', { event: '*', schema: 'public', table: 'wishes' }, () => void load())
      .subscribe();
    return () => void supabase.removeChannel(ch);
  }, [load]);

  const elfById = useMemo(() => new Map(elves.map((e) => [e.id, e])), [elves]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const t = text.trim();
    if (!t) return;
    setBusy(true);
    try {
      await addWish(t);
      setText('');
      toast('Vēlējums piesprausts pie sienas! 💌');
      await load();
    } catch (err) {
      toast(errorText(err), 'error');
    } finally {
      setBusy(false);
    }
  };

  const remove = async (w: Wish) => {
    const ok = await confirm({ title: 'Dzēst vēlējumu?', confirmText: 'Dzēst', danger: true });
    if (!ok) return;
    try {
      await deleteWish(w.id);
      await load();
    } catch (err) {
      toast(errorText(err), 'error');
    }
  };

  return (
    <div className="container section">
      <header className="page-head">
        <p className="eyebrow">✦ Visai ģimenei ✦</p>
        <h1 className="display-sm">
          Vēlējumu <span className="gold">siena</span>
        </h1>
        <p className="lead">Uzraksti siltu vēlējumu visai KokoTeam ģimenei Jaunajam 2027. gadam.</p>
        <div className="wall-art">
          <Photo name="wishes.webp" alt="Koka siena ar virtenēm un piespraustām kartītēm" fallback={<WishWallArt />} />
        </div>
      </header>

      {session ? (
        <form className="wish-form glass" onSubmit={submit}>
          <div className="wish-form-who">
            <ElfAvatar url={account?.avatar_url} name={account?.elf_name || ''} size={44} />
            <span>
              Raksta <strong>{account?.elf_name}</strong>
            </span>
          </div>
          <label className="sr-only" htmlFor="wish-text">
            Tavs vēlējums
          </label>
          <AutoTextarea id="wish-text" value={text} maxLength={MAX_WISH} onChange={(e) => setText(e.target.value.slice(0, MAX_WISH))} placeholder="Lai 2027. gadā…" />
          <div className="field-row">
            <span className="counter">
              {text.length}/{MAX_WISH}
            </span>
            <button className="btn btn-gold" disabled={busy || !text.trim()}>
              {busy ? 'Piesprauž…' : 'Piespraust vēlējumu →'}
            </button>
          </div>
        </form>
      ) : (
        <div className="glass wish-login">
          <p>Lai uzrakstītu vēlējumu, ieej savā profilā vai reģistrējies.</p>
          <div className="row-actions">
            <a className="btn btn-ghost" href="#/profils">
              Ieiet
            </a>
            <button className="btn btn-gold" onClick={openRegister}>
              Reģistrēties
            </button>
          </div>
        </div>
      )}

      {error && <div className="form-error">{error}</div>}
      {!wishes && !error && <Spinner />}
      {wishes && wishes.length === 0 && (
        <div className="empty glass">
          <p className="empty-big">Siena vēl ir tukša. Uzraksti pirmo vēlējumu!</p>
        </div>
      )}
      <div className="wall">
        <svg className="wall-garland" viewBox="0 0 1200 60" preserveAspectRatio="none" aria-hidden="true">
          <path d="M0 10 Q150 60 300 15 T600 15 T900 15 T1200 10" stroke="#2a3b28" strokeWidth="3" fill="none" />
          {[...Array(24)].map((_, i) => (
            <circle key={i} cx={25 + i * 48} cy={22 + Math.abs(Math.sin(i * 1.3)) * 14} r="6" fill={['#f5c451', '#e5484d', '#5fd3a0', '#7ab8ff'][i % 4]} className="bulb" />
          ))}
        </svg>
        <ul className="notes">
          {(wishes || []).map((w, i) => {
            const elf = elfById.get(w.elf_id);
            const mine = !!account?.elf_id && w.elf_id === account.elf_id;
            const del = (mine || account?.is_admin) && (
              <button className="note-del" onClick={() => void remove(w)} aria-label="Dzēst vēlējumu" title="Dzēst">
                ×
              </button>
            );
            if (w.kind === 'astro') {
              return (
                <li key={w.id} className="note note-astro" style={{ ['--rot' as string]: `${((i * 37) % 5) - 2}deg` }}>
                  <span className="pin" aria-hidden="true" />
                  <AstroNoteBody elfName={elf?.elf_name || 'rūķa'} avatar={elf?.avatar_url} text={w.text} />
                  <div className="note-foot astro-foot">
                    <small>{formatDate(w.created_at)}</small>
                    {del}
                  </div>
                </li>
              );
            }
            return (
              <li key={w.id} className={'note ' + COLORS[i % COLORS.length]} style={{ ['--rot' as string]: `${((i * 37) % 7) - 3}deg` }}>
                <span className="pin" aria-hidden="true" />
                <p className="note-text pre-wrap">{w.text}</p>
                <div className="note-foot">
                  <ElfAvatar url={elf?.avatar_url} name={elf?.elf_name} size={32} />
                  <span>
                    <strong>{elf?.elf_name || 'Rūķis'}</strong>
                    <small>{formatDate(w.created_at)}</small>
                  </span>
                  {del}
                </div>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}
