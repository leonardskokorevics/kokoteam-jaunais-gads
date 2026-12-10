import { useCallback, useEffect, useState } from 'react';
import { useBlocker } from 'react-router-dom';
import { useAuth } from '../lib/AuthContext';
import { LinkOrText, Modal, Spinner, useUi, formatDate } from '../lib/ui';
import { supabase, isConfigured } from '../lib/supabase';
import { authPassword, elfEmail, cleanElfName } from '../lib/auth';
import {
  AdminUser,
  Gift,
  GiftDraft,
  ShoppingItem,
  Wish,
  Elf,
  adminDeleteUser,
  adminListUsers,
  adminResetPassword,
  deleteGift,
  deleteWish,
  errorText,
  fetchMyGifts,
  fetchShoppingList,
  fetchWishes,
  newDraft,
  removeStoredImage,
  saveAvatar,
  saveGiftList,
  setPurchased,
  unclaimGift,
  adminAddMember,
  adminRenameMember,
  adminUnbindMember,
  adminBindMember,
  fetchBoard,
} from '../lib/data';
import { GiftEditor } from '../components/GiftEditor';
import { AvatarPicker, AvatarValue, useTakenAvatars } from '../components/AvatarPicker';
import { ElfAvatar } from '../components/ElfAvatar';
import { SecretElf } from '../components/Art';
import { Photo } from '../components/Photo';
import { useApp } from '../components/Layout';
import { notifyDataChanged } from '../components/Registration';
import { FamilyClaimCard, useFamily } from '../components/FamilyClaim';

export default function ProfilePage() {
  const { session, ready } = useAuth();
  if (!ready) return <div className="container section"><Spinner /></div>;
  return session ? <ProfileTabs /> : <LoginForm />;
}

function LoginForm() {
  const { openRegister } = useApp();
  const { toast } = useUi();
  const [name, setName] = useState('');
  const [pw, setPw] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!cleanElfName(name) || !pw) return setError('Ieraksti rūķa vārdu un paroli.');
    if (!isConfigured) return setError('Supabase vēl nav pieslēgts.');
    setBusy(true);
    try {
      const { error } = await supabase.auth.signInWithPassword({ email: await elfEmail(name), password: authPassword(pw) });
      if (error) throw error;
      toast('Sveiks atpakaļ, rūķi! ✨');
    } catch (err) {
      const msg = errorText(err);
      setError(/Neizdevās sazināties/.test(msg) ? msg : 'Rūķa vārds vai parole nav pareizi. Ja esi aizmirsis, prasi administratoram.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="container section narrow">
      <form className="login-card glass" onSubmit={submit}>
        <div className="login-elf">
          <Photo name="elf.webp" alt="" fallback={<SecretElf />} />
        </div>
        <h1 className="h2 center">
          Mans <span className="gold">profils</span>
        </h1>
        <p className="muted center">Ieej ar savu rūķa vārdu un paroli.</p>
        <label className="field">
          <span className="field-label">Rūķa vārds</span>
          <input value={name} onChange={(e) => setName(e.target.value)} autoComplete="username" maxLength={20} />
        </label>
        <label className="field">
          <span className="field-label">Parole</span>
          <input type="password" value={pw} onChange={(e) => setPw(e.target.value)} autoComplete="current-password" />
        </label>
        {error && (
          <div className="form-error" role="alert">
            {error}
          </div>
        )}
        <button className="btn btn-gold btn-block" disabled={busy}>
          {busy ? 'Ienāk…' : 'Ieiet →'}
        </button>
        <p className="center hint">
          Vēl neesi reģistrējies?{' '}
          <button type="button" className="link-btn" onClick={openRegister}>
            Reģistrēties
          </button>
        </p>
      </form>
    </div>
  );
}

type TabId = 'list' | 'shopping' | 'elf' | 'admin';

function ProfileTabs() {
  const { account } = useAuth();
  const [tab, setTab] = useState<TabId>('list');
  const [dirty, setDirty] = useState(false);
  const { confirm } = useUi();

  const tabs: [TabId, string][] = [
    ['list', 'Mans dāvanu saraksts'],
    ['shopping', 'Pirkšanas saraksts'],
    ['elf', 'Mana rūķa profils'],
  ];
  if (account?.is_admin) tabs.push(['admin', 'Administrators']);

  const switchTab = async (t: TabId) => {
    if (t === tab) return;
    if (dirty) {
      const ok = await confirm({ title: 'Nesaglabātas izmaiņas', text: 'Tev ir nesaglabātas izmaiņas dāvanu sarakstā. Pamest bez saglabāšanas?', confirmText: 'Pamest', danger: true });
      if (!ok) return;
      setDirty(false);
    }
    setTab(t);
  };

  return (
    <div className="container section">
      <div className="profile-head">
        <ElfAvatar url={account?.avatar_url} name={account?.elf_name || ''} size={64} />
        <div>
          <h1 className="h2">
            Sveiks, <span className="gold">{account?.elf_name || 'rūķi'}</span>!
          </h1>
          <p className="muted">{account?.real_name}</p>
        </div>
      </div>
      <div className="tabs" role="tablist" aria-label="Profila sadaļas">
        {tabs.map(([id, label]) => (
          <button key={id} role="tab" aria-selected={tab === id} id={'tab-' + id} aria-controls={'panel-' + id} className={'tab' + (tab === id ? ' active' : '')} onClick={() => void switchTab(id)}>
            {label}
          </button>
        ))}
      </div>
      <div role="tabpanel" id={'panel-' + tab} aria-labelledby={'tab-' + tab} className="tab-panel">
        {tab === 'list' && <MyListTab onDirty={setDirty} />}
        {tab === 'shopping' && <ShoppingTab />}
        {tab === 'elf' && <ElfTab />}
        {tab === 'admin' && account?.is_admin && <AdminTab />}
      </div>
    </div>
  );
}

// ----------------------------------------------------------------------
//  1. Mans dāvanu saraksts
// ----------------------------------------------------------------------
function toDrafts(gifts: Gift[]): GiftDraft[] {
  if (!gifts.length) return [newDraft()];
  return gifts.map((g) => ({ key: g.id, id: g.id, title: g.title, link_or_tip: g.link_or_tip || '', image_url: g.image_url }));
}

function MyListTab({ onDirty }: { onDirty: (d: boolean) => void }) {
  const { session, account, refreshAccount } = useAuth();
  const { toast } = useUi();
  const uid = session!.user.id;
  const [existing, setExisting] = useState<Gift[] | null>(null);
  const [drafts, setDrafts] = useState<GiftDraft[]>([]);
  const { me, reload: reloadFamily } = useFamily();
  const [dirty, setDirty] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    try {
      const g = await fetchMyGifts(uid);
      setExisting(g);
      setDrafts(toDrafts(g));
      setError('');
    } catch (e) {
      setError(errorText(e));
    }
  }, [uid]);
  useEffect(() => {
    void load();
  }, [load]);

  const markDirty = (v: boolean) => {
    setDirty(v);
    onDirty(v);
  };

  // brīdinājums, aizejot no lapas
  const blocker = useBlocker(({ currentLocation, nextLocation }) => dirty && currentLocation.pathname !== nextLocation.pathname);
  useEffect(() => {
    const h = (e: BeforeUnloadEvent) => {
      if (dirty) {
        e.preventDefault();
        e.returnValue = '';
      }
    };
    window.addEventListener('beforeunload', h);
    return () => window.removeEventListener('beforeunload', h);
  }, [dirty]);

  const save = async () => {
    setError('');
    setBusy(true);
    try {
      // drafts tiek papildināti ar id uz vietas — atkārtots mēģinājums nedublēs dāvanas
      await saveGiftList(uid, drafts, existing || []);
      const g = await fetchMyGifts(uid);
      setExisting(g);
      setDrafts(toDrafts(g));
      markDirty(false);
      await refreshAccount();
      notifyDataChanged();
      toast('Saglabāts! Tavs saraksts galvenajā lapā ir atjaunināts. ✨');
    } catch (e) {
      setError(errorText(e));
    } finally {
      setBusy(false);
    }
  };

  if (!existing && !error) return <Spinner />;
  return (
    <>
    {!me && <FamilyClaimCard onDone={() => void reloadFamily()} />}
    <div className="glass panel">
      <p className="my-name">
        Tavs vārds sarakstā: <strong>{me?.display_name || account?.real_name || '—'}</strong>
        {me && <span className="hint"> · vārdu var mainīt tikai administrators</span>}
      </p>
      <GiftEditor
        drafts={drafts}
        reorder
        onChange={(d) => {
          setDrafts(d);
          markDirty(true);
        }}
      />
      {error && (
        <div className="form-error" role="alert">
          {error}
        </div>
      )}
      <div className="save-bar">
        {dirty && <span className="hint">Ir nesaglabātas izmaiņas</span>}
        <button className="btn btn-gold" onClick={save} disabled={busy}>
          {busy ? 'Saglabā…' : 'Saglabāt'}
        </button>
      </div>
      <Modal open={blocker.state === 'blocked'} onClose={() => blocker.reset?.()} title="Nesaglabātas izmaiņas">
        <p>Tev ir nesaglabātas izmaiņas dāvanu sarakstā. Ja aiziesi, tās pazudīs.</p>
        <div className="modal-actions">
          <button className="btn btn-ghost" onClick={() => blocker.reset?.()}>
            Palikt
          </button>
          <button
            className="btn btn-danger"
            onClick={() => {
              markDirty(false);
              blocker.proceed?.();
            }}
          >
            Pamest bez saglabāšanas
          </button>
        </div>
      </Modal>
    </div>
    </>
  );
}

// ----------------------------------------------------------------------
//  2. Pirkšanas saraksts
// ----------------------------------------------------------------------
function ShoppingTab() {
  const { toast, confirm } = useUi();
  const [items, setItems] = useState<ShoppingItem[] | null>(null);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    try {
      setItems(await fetchShoppingList());
      setError('');
    } catch (e) {
      setError(errorText(e));
    }
  }, []);
  useEffect(() => {
    void load();
  }, [load]);

  const toggle = async (it: ShoppingItem) => {
    setItems((list) => list!.map((x) => (x.gift_id === it.gift_id ? { ...x, purchased: !x.purchased } : x)));
    try {
      await setPurchased(it.gift_id, !it.purchased);
    } catch (e) {
      toast(errorText(e), 'error');
      void load();
    }
  };
  const drop = async (it: ShoppingItem) => {
    const ok = await confirm({ title: 'Atteikties no dāvanas?', text: <>„{it.title}” ({it.owner_name}) atkal būs brīva visiem rūķiem.</>, confirmText: 'Atteikties', danger: true });
    if (!ok) return;
    try {
      await unclaimGift(it.gift_id);
      toast('Tu vairs neesi šīs dāvanas rūķis.', 'info');
      notifyDataChanged();
    } catch (e) {
      toast(errorText(e), 'error');
    }
    void load();
  };

  if (error) return <div className="form-error">{error}</div>;
  if (!items) return <Spinner />;
  if (!items.length)
    return (
      <div className="empty glass">
        <p className="empty-big">Tu vēl neesi kļuvis par rūķi nevienai dāvanai.</p>
        <a className="btn btn-gold" href="#/">
          Ej uz Dāvanu sarakstu →
        </a>
      </div>
    );
  const bought = items.filter((i) => i.purchased).length;
  return (
    <div className="glass panel">
      <p className="stats">
        Tev jāsagādā <strong className="gold">{items.length}</strong> {items.length === 1 ? 'dāvana' : 'dāvanas'}, <strong className="gold">{bought}</strong> jau nopirkta{bought === 1 ? '' : 's'}.
      </p>
      <ul className="shop-list">
        {items.map((it) => (
          <li key={it.gift_id} className={'shop-item glass-soft' + (it.purchased ? ' bought' : '')}>
            <div className="shop-img">{it.image_url ? <img src={it.image_url} alt={it.title} loading="lazy" /> : <span aria-hidden="true">🎁</span>}</div>
            <div className="shop-body">
              <div className="shop-for">
                Kam: <strong>{it.owner_name}</strong>
              </div>
              <div className="shop-title pre-wrap">{it.title}</div>
              <div className="shop-link">
                <LinkOrText value={it.link_or_tip} />
              </div>
            </div>
            <div className="shop-actions">
              <button className={'btn btn-sm ' + (it.purchased ? 'btn-green' : 'btn-ghost')} aria-pressed={it.purchased} onClick={() => void toggle(it)}>
                ✓ Nopirkts
              </button>
              <button className="btn btn-ghost btn-xs" onClick={() => void drop(it)}>
                Atteikties
              </button>
            </div>
          </li>
        ))}
      </ul>
      <p className="hint">Atzīmi „Nopirkts” redzi tikai tu.</p>
    </div>
  );
}

// ----------------------------------------------------------------------
//  3. Mana rūķa profils
// ----------------------------------------------------------------------
function ElfTab() {
  const { account, refreshAccount } = useAuth();
  const { toast } = useUi();
  const [avatar, setAvatar] = useState<AvatarValue>(null);
  const [busy, setBusy] = useState(false);
  const [showPw, setShowPw] = useState(false);
  const { taken, reload: reloadTaken } = useTakenAvatars();

  const save = async () => {
    if (!avatar || !account?.elf_id || avatar === account.avatar_url) return;
    setBusy(true);
    try {
      await saveAvatar(account.elf_id, avatar);
      setAvatar(null);
      await refreshAccount();
      notifyDataChanged();
      void reloadTaken();
      toast('Rūķa avatārs nomainīts! 🧝');
    } catch (e) {
      toast(errorText(e), 'error');
      setAvatar(null);
      void reloadTaken();
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="glass panel elf-tab">
      <div className="field">
        <span className="field-label">Rūķa avatārs</span>
        <AvatarPicker value={avatar} onChange={setAvatar} current={account?.avatar_url} taken={taken} />
        {avatar && avatar !== account?.avatar_url && (
          <div className="row-actions">
            <button className="btn btn-ghost" onClick={() => setAvatar(null)}>
              Atcelt
            </button>
            <button className="btn btn-gold" onClick={save} disabled={busy}>
              {busy ? 'Saglabā…' : 'Saglabāt jauno avatāru'}
            </button>
          </div>
        )}
      </div>
      <label className="field">
        <span className="field-label">Lietotājvārds (rūķa vārds)</span>
        <input value={account?.elf_name || ''} readOnly />
      </label>
      <label className="field">
        <span className="field-label">Parole</span>
        <span className="pw-row">
          <input type={showPw ? 'text' : 'password'} value={account?.password_plain || ''} readOnly placeholder={account?.password_plain ? '' : 'nav saglabāta'} />
          <button type="button" className="btn btn-ghost btn-sm" onClick={() => setShowPw((s) => !s)}>
            {showPw ? 'Slēpt' : 'Rādīt'}
          </button>
        </span>
      </label>
      <p className="hint">Ja vajag mainīt paroli, prasi administratoram.</p>
    </div>
  );
}

// ----------------------------------------------------------------------
//  Administrators
// ----------------------------------------------------------------------
function AdminTab() {
  const { session } = useAuth();
  const { confirm, toast } = useUi();
  const [users, setUsers] = useState<AdminUser[] | null>(null);
  const [gifts, setGifts] = useState<Gift[]>([]);
  const [wishes, setWishes] = useState<Wish[]>([]);
  const [elves, setElves] = useState<Elf[]>([]);
  const [resetFor, setResetFor] = useState<AdminUser | null>(null);
  const [newPw, setNewPw] = useState('');
  const [error, setError] = useState('');
  const uid = session!.user.id;

  const load = useCallback(async () => {
    try {
      const [u, b, w] = await Promise.all([adminListUsers(), fetchBoard(false), fetchWishes()]);
      setUsers(u);
      setGifts(b.gifts);
      setWishes(w.wishes);
      setElves(w.elves);
      setError('');
    } catch (e) {
      setError(errorText(e));
    }
  }, []);
  useEffect(() => {
    void load();
  }, [load]);

  const doReset = async () => {
    if (!resetFor || !newPw) return;
    try {
      await adminResetPassword(resetFor.user_id, newPw);
      toast(`Parole lietotājam ${resetFor.real_name} nomainīta uz: ${newPw}`);
      setResetFor(null);
      setNewPw('');
    } catch (e) {
      toast(errorText(e), 'error');
    }
  };
  const doDeleteUser = async (u: AdminUser) => {
    const ok = await confirm({
      title: `Dzēst lietotāju ${u.real_name}?`,
      text: 'Tiks dzēsts konts, visas viņa dāvanas, rūķa profils un vēlējumi. To nevar atsaukt!',
      confirmText: 'Dzēst',
      danger: true,
    });
    if (!ok) return;
    try {
      await adminDeleteUser(u.user_id);
      toast('Lietotājs dzēsts.', 'info');
      notifyDataChanged();
      void load();
    } catch (e) {
      toast(errorText(e), 'error');
    }
  };
  const doDeleteGift = async (g: Gift) => {
    const ok = await confirm({ title: 'Dzēst dāvanu?', text: `„${g.title}”`, confirmText: 'Dzēst', danger: true });
    if (!ok) return;
    try {
      await deleteGift(g.id);
      void removeStoredImage(g.image_url);
      notifyDataChanged();
      void load();
    } catch (e) {
      toast(errorText(e), 'error');
    }
  };
  const doDeleteWish = async (w: Wish) => {
    const ok = await confirm({ title: 'Dzēst vēlējumu?', text: `„${w.text.slice(0, 120)}”`, confirmText: 'Dzēst', danger: true });
    if (!ok) return;
    try {
      await deleteWish(w.id);
      void load();
    } catch (e) {
      toast(errorText(e), 'error');
    }
  };

  if (error) return <div className="form-error">{error}</div>;
  if (!users) return <Spinner />;
  const elfName = (id: string) => elves.find((e) => e.id === id)?.elf_name || '?';

  return (
    <div className="admin">
      <FamilyAdmin users={users} onChanged={() => void load()} />
      <div className="glass panel">
        <h3>Lietotāji ({users.length})</h3>
        <p className="hint">Administrators arī šeit neredz rūķus pie savām dāvanām.</p>
        <ul className="admin-users">
          {users.map((u) => (
            <li key={u.user_id} className="glass-soft admin-user">
              <ElfAvatar url={u.avatar_url} name={u.elf_name || ''} size={40} />
              <div className="au-body">
                <strong>{u.member_name || u.real_name || '—'}</strong> <span className="muted">· rūķis „{u.elf_name}”</span>
                {!u.member_id && <span className="tag-warn">nav piesaistīts</span>}
                {u.is_admin && <span className="tag-mine">admin</span>}
                <div className="hint">
                  {u.gift_count} dāvanas · kopš {formatDate(u.created_at)}
                </div>
              </div>
              <div className="au-actions">
                <button className="btn btn-ghost btn-xs" onClick={() => { setResetFor(u); setNewPw(''); }}>
                  Atiestatīt paroli
                </button>
                {u.user_id !== uid && (
                  <button className="btn btn-danger btn-xs" onClick={() => void doDeleteUser(u)}>
                    Dzēst
                  </button>
                )}
              </div>
              {u.gift_count > 0 && (
                <details className="au-gifts">
                  <summary>Dāvanas</summary>
                  <ul>
                    {gifts
                      .filter((g) => g.owner_id === u.user_id)
                      .map((g) => (
                        <li key={g.id}>
                          <span className="pre-wrap">{g.title}</span>
                          <button className="btn btn-danger btn-xs" onClick={() => void doDeleteGift(g)}>
                            Dzēst
                          </button>
                        </li>
                      ))}
                  </ul>
                </details>
              )}
            </li>
          ))}
        </ul>
      </div>
      <div className="glass panel">
        <h3>Vēlējumi ({wishes.length})</h3>
        <ul className="admin-wishes">
          {wishes.map((w) => (
            <li key={w.id} className="glass-soft">
              <span className="pre-wrap">
                <strong>{elfName(w.elf_id)}:</strong> {w.text}
              </span>
              <button className="btn btn-danger btn-xs" onClick={() => void doDeleteWish(w)}>
                Dzēst
              </button>
            </li>
          ))}
          {!wishes.length && <li className="muted">Vēlējumu vēl nav.</li>}
        </ul>
      </div>
      <Modal open={!!resetFor} onClose={() => setResetFor(null)} title={`Jauna parole: ${resetFor?.real_name || ''}`}>
        <label className="field">
          <span className="field-label">Jaunā parole</span>
          <input value={newPw} onChange={(e) => setNewPw(e.target.value)} data-autofocus onKeyDown={(e) => e.key === 'Enter' && void doReset()} />
          <span className="hint">Pasaki šo paroli lietotājam. Viņš to redzēs arī savā profilā.</span>
        </label>
        <div className="modal-actions">
          <button className="btn btn-ghost" onClick={() => setResetFor(null)}>
            Atcelt
          </button>
          <button className="btn btn-gold" onClick={() => void doReset()} disabled={!newPw}>
            Saglabāt paroli
          </button>
        </div>
      </Modal>
    </div>
  );
}

// ----------------------------------------------------------------------
//  Ģimenes saraksts (administrators)
// ----------------------------------------------------------------------
function FamilyAdmin({ users, onChanged }: { users: AdminUser[]; onChanged: () => void }) {
  const { family, reload } = useFamily();
  const { confirm, toast } = useUi();
  const [newName, setNewName] = useState('');
  const [editing, setEditing] = useState<{ id: string; name: string } | null>(null);
  const [bindSel, setBindSel] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);

  const run = async (fn: () => Promise<void>, ok: string) => {
    setBusy(true);
    try {
      await fn();
      toast(ok);
      await reload();
      notifyDataChanged();
      onChanged();
    } catch (e) {
      toast(errorText(e), 'error');
    } finally {
      setBusy(false);
    }
  };

  const unbound = users.filter((u) => !u.member_id);
  const userOf = (id: string | null) => users.find((u) => u.user_id === id);
  const freeMembers = (family || []).filter((f) => !f.user_id);

  if (!family) return <Spinner />;
  return (
    <div className="glass panel">
      <h3>Ģimenes saraksts ({family.length})</h3>
      <p className="hint">Šie vārdi redzami reģistrācijā, dāvanu sarakstos un Gada balvās.</p>
      <ul className="admin-family">
        {family.map((f) => {
          const u = userOf(f.user_id);
          return (
            <li key={f.id} className="glass-soft">
              {editing?.id === f.id ? (
                <form
                  className="inline-form"
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (!editing.name.trim()) return;
                    void run(() => adminRenameMember(f.id, editing.name), 'Vārds nomainīts.').then(() => setEditing(null));
                  }}
                >
                  <input value={editing.name} maxLength={60} onChange={(e) => setEditing({ id: f.id, name: e.target.value })} data-autofocus aria-label="Jaunais vārds" />
                  <button className="btn btn-gold btn-xs" disabled={busy}>
                    Saglabāt
                  </button>
                  <button type="button" className="btn btn-ghost btn-xs" onClick={() => setEditing(null)}>
                    Atcelt
                  </button>
                </form>
              ) : (
                <>
                  <span className="fam-name">
                    <strong>{f.display_name}</strong>
                    {u ? <span className="muted"> · rūķis „{u.elf_name}”</span> : f.user_id ? <span className="muted"> · piesaistīts</span> : <span className="muted"> · brīvs</span>}
                  </span>
                  <span className="au-actions">
                    <button className="btn btn-ghost btn-xs" onClick={() => setEditing({ id: f.id, name: f.display_name })}>
                      Pārdēvēt
                    </button>
                    {f.user_id && (
                      <button
                        className="btn btn-danger btn-xs"
                        disabled={busy}
                        onClick={async () => {
                          const ok = await confirm({
                            title: `Atsaistīt „${f.display_name}”?`,
                            text: 'Konts paliks, bet vārds kļūs brīvs. Šī cilvēka Gada balvu balsis tiks dzēstas.',
                            confirmText: 'Atsaistīt',
                            danger: true,
                          });
                          if (ok) void run(() => adminUnbindMember(f.id), 'Atsaistīts.');
                        }}
                      >
                        Atsaistīt
                      </button>
                    )}
                  </span>
                </>
              )}
            </li>
          );
        })}
      </ul>
      <form
        className="inline-form"
        onSubmit={(e) => {
          e.preventDefault();
          if (!newName.trim()) return;
          void run(() => adminAddMember(newName), 'Pievienots.').then(() => setNewName(''));
        }}
      >
        <input value={newName} maxLength={60} placeholder="Jauns ģimenes loceklis" onChange={(e) => setNewName(e.target.value)} aria-label="Jauna vārds" />
        <button className="btn btn-gold btn-xs" disabled={busy || !newName.trim()}>
          Pievienot
        </button>
      </form>

      {unbound.length > 0 && (
        <>
          <h4 className="admin-sub">Nepiesaistītie konti ({unbound.length})</h4>
          <ul className="admin-family">
            {unbound.map((u) => (
              <li key={u.user_id} className="glass-soft">
                <span className="fam-name">
                  <strong>{u.real_name || '—'}</strong> <span className="muted">· rūķis „{u.elf_name}”</span>
                </span>
                <span className="au-actions">
                  <select
                    value={bindSel[u.user_id] || ''}
                    onChange={(e) => setBindSel({ ...bindSel, [u.user_id]: e.target.value })}
                    aria-label={`Piesaistīt ${u.elf_name}`}
                  >
                    <option value="">— izvēlies vārdu —</option>
                    {freeMembers.map((f) => (
                      <option key={f.id} value={f.id}>
                        {f.display_name}
                      </option>
                    ))}
                  </select>
                  <button
                    className="btn btn-gold btn-xs"
                    disabled={busy || !bindSel[u.user_id]}
                    onClick={() => void run(() => adminBindMember(bindSel[u.user_id], u.user_id), 'Piesaistīts.')}
                  >
                    Piesaistīt
                  </button>
                </span>
              </li>
            ))}
          </ul>
        </>
      )}
    </div>
  );
}
