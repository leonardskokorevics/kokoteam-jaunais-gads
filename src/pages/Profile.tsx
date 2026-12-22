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
  adminSetMemberRu,
  fetchBoard,
  fetchFamily,
  changeMyElfName,
  adminSetElfName,
} from '../lib/data';
import { GiftEditor } from '../components/GiftEditor';
import { AvatarPicker, AvatarValue, useTakenAvatars } from '../components/AvatarPicker';
import { ElfAvatar } from '../components/ElfAvatar';
import { SecretElf } from '../components/Art';
import { Photo } from '../components/Photo';
import { useApp } from '../components/Layout';
import { notifyDataChanged } from '../components/Registration';
import { FamilyClaimCard, useFamily, useMemberNameOf } from '../components/FamilyClaim';
import { memberName, useLang, useT } from '../i18n';
import prof from '../i18n/profile';
import errors from '../i18n/errors';
import reg from '../i18n/registration';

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
  const t = useT(prof);
  const te = useT(errors);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!cleanElfName(name) || !pw) return setError(t.errLoginEmpty);
    if (!isConfigured) return setError(t.errConfig);
    setBusy(true);
    try {
      const { error } = await supabase.auth.signInWithPassword({ email: await elfEmail(name), password: authPassword(pw) });
      if (error) throw error;
      toast(t.welcomeBack);
    } catch (err) {
      const msg = errorText(err);
      setError(msg === te.network ? msg : t.badLogin);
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
          {t.title1}
          <span className="gold">{t.title2}</span>
        </h1>
        <p className="muted center">{t.loginLead}</p>
        <label className="field">
          <span className="field-label">{t.elfName}</span>
          <input value={name} onChange={(e) => setName(e.target.value)} autoComplete="username" maxLength={20} />
        </label>
        <label className="field">
          <span className="field-label">{t.password}</span>
          <input type="password" value={pw} onChange={(e) => setPw(e.target.value)} autoComplete="current-password" />
        </label>
        {error && (
          <div className="form-error" role="alert">
            {error}
          </div>
        )}
        <button className="btn btn-gold btn-block" disabled={busy}>
          {busy ? t.loggingIn : t.login}
        </button>
        <p className="center hint">
          {t.notRegistered}{' '}
          <button type="button" className="link-btn" onClick={openRegister}>
            {t.register}
          </button>
        </p>
      </form>
    </div>
  );
}

type TabId = 'list' | 'shopping' | 'elf' | 'admin';

function ProfileTabs() {
  const { account, session } = useAuth();
  const t = useT(prof);
  const nameOf = useMemberNameOf();
  const [tab, setTab] = useState<TabId>('list');
  const [dirty, setDirty] = useState(false);
  const { confirm } = useUi();

  const tabs: [TabId, string][] = [
    ['list', t.tabList],
    ['shopping', t.tabShopping],
    ['elf', t.tabElf],
  ];
  if (account?.is_admin) tabs.push(['admin', t.tabAdmin]);

  const switchTab = async (next: TabId) => {
    if (next === tab) return;
    if (dirty) {
      const ok = await confirm({ title: t.unsavedTitle, text: t.unsavedText, confirmText: t.leave, danger: true });
      if (!ok) return;
      setDirty(false);
    }
    setTab(next);
  };

  return (
    <div className="container section">
      <div className="profile-head">
        <ElfAvatar url={account?.avatar_url} name={account?.elf_name || ''} size={64} />
        <div>
          <h1 className="h2">
            {t.hello}
            <span className="gold">{account?.elf_name || t.elfFallback}</span>
            {t.helloEnd}
          </h1>
          <p className="muted">{nameOf(session?.user?.id, account?.real_name || '')}</p>
        </div>
      </div>
      <div className="tabs" role="tablist" aria-label={t.tabsAria}>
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
  const t = useT(prof);
  const { lang } = useLang();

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
      toast(t.saved);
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
        {t.yourName}
        <strong>{(me && memberName(me, lang)) || account?.real_name || '—'}</strong>
        {me && <span className="hint">{t.onlyAdmin}</span>}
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
        {dirty && <span className="hint">{t.unsaved}</span>}
        <button className="btn btn-gold" onClick={save} disabled={busy}>
          {busy ? t.saving : t.save}
        </button>
      </div>
      <Modal open={blocker.state === 'blocked'} onClose={() => blocker.reset?.()} title={t.unsavedTitle}>
        <p>{t.unsavedLeave}</p>
        <div className="modal-actions">
          <button className="btn btn-ghost" onClick={() => blocker.reset?.()}>
            {t.stay}
          </button>
          <button
            className="btn btn-danger"
            onClick={() => {
              markDirty(false);
              blocker.proceed?.();
            }}
          >
            {t.leaveNoSave}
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
  const t = useT(prof);
  const nameOf = useMemberNameOf();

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
    const ok = await confirm({ title: t.unclaimTitle, text: t.unclaimText(it.title, nameOf(it.owner_id, it.owner_name)), confirmText: t.unclaim, danger: true });
    if (!ok) return;
    try {
      await unclaimGift(it.gift_id);
      toast(t.unclaimed, 'info');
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
        <p className="empty-big">{t.shopEmpty}</p>
        <a className="btn btn-gold" href="#/">
          {t.toList}
        </a>
      </div>
    );
  const bought = items.filter((i) => i.purchased).length;
  return (
    <div className="glass panel">
      <p className="stats">{t.stats(items.length, bought)}</p>
      <ul className="shop-list">
        {items.map((it) => (
          <li key={it.gift_id} className={'shop-item glass-soft' + (it.purchased ? ' bought' : '')}>
            <div className="shop-img">{it.image_url ? <img src={it.image_url} alt={it.title} loading="lazy" /> : <span aria-hidden="true">🎁</span>}</div>
            <div className="shop-body">
              <div className="shop-for">
                {t.forWhom}
                <strong>{nameOf(it.owner_id, it.owner_name)}</strong>
              </div>
              <div className="shop-title pre-wrap">{it.title}</div>
              <div className="shop-link">
                <LinkOrText value={it.link_or_tip} />
              </div>
            </div>
            <div className="shop-actions">
              <button className={'btn btn-sm ' + (it.purchased ? 'btn-green' : 'btn-ghost')} aria-pressed={it.purchased} onClick={() => void toggle(it)}>
                {t.bought}
              </button>
              <button className="btn btn-ghost btn-xs" onClick={() => void drop(it)}>
                {t.unclaim}
              </button>
            </div>
          </li>
        ))}
      </ul>
      <p className="hint">{t.boughtHint}</p>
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
  const [renameOpen, setRenameOpen] = useState(false);
  const { taken, reload: reloadTaken } = useTakenAvatars();
  const t = useT(prof);

  const save = async () => {
    if (!avatar || !account?.elf_id || avatar === account.avatar_url) return;
    setBusy(true);
    try {
      await saveAvatar(account.elf_id, avatar);
      setAvatar(null);
      await refreshAccount();
      notifyDataChanged();
      void reloadTaken();
      toast(t.avatarChanged);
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
        <span className="field-label">{t.elfAvatar}</span>
        <AvatarPicker value={avatar} onChange={setAvatar} current={account?.avatar_url} taken={taken} />
        {avatar && avatar !== account?.avatar_url && (
          <div className="row-actions">
            <button className="btn btn-ghost" onClick={() => setAvatar(null)}>
              {t.cancel}
            </button>
            <button className="btn btn-gold" onClick={save} disabled={busy}>
              {busy ? t.saving : t.saveAvatar}
            </button>
          </div>
        )}
      </div>
      <div className="field">
        <label className="field-label" htmlFor="my-elf-name">
          {t.username}
        </label>
        <input id="my-elf-name" value={account?.elf_name || ''} readOnly />
        {account?.elf_id && !account.elf_name_changed && (
          <span>
            <button type="button" className="btn btn-ghost btn-sm rename-btn" onClick={() => setRenameOpen(true)}>
              ✏️ {t.changeElfName}
            </button>
          </span>
        )}
        {account?.elf_name_changed && <span className="hint">{t.elfNameChangedNote}</span>}
      </div>
      <ElfRenameModal open={renameOpen} onClose={() => setRenameOpen(false)} />
      <label className="field">
        <span className="field-label">{t.password}</span>
        <span className="pw-row">
          <input type={showPw ? 'text' : 'password'} value={account?.password_plain || ''} readOnly placeholder={account?.password_plain ? '' : t.notSaved} />
          <button type="button" className="btn btn-ghost btn-sm" onClick={() => setShowPw((s) => !s)}>
            {showPw ? t.hide : t.show}
          </button>
        </span>
      </label>
      <p className="hint">{t.askAdmin}</p>
    </div>
  );
}

const MAX_ELF_NAME = 20;

/** Vienreizēja rūķa vārda maiņa */
function ElfRenameModal({
  open,
  onClose,
  target,
  onDone,
}: {
  open: boolean;
  onClose: () => void;
  /** administratora režīms: kura lietotāja vārdu maina */
  target?: { user_id: string; elf_name: string; who: string } | null;
  onDone?: () => void;
}) {
  const { account, refreshAccount } = useAuth();
  const { toast } = useUi();
  const t = useT(prof);
  const tr = useT(reg);
  const te = useT(errors);
  const [name, setName] = useState('');
  const [state, setState] = useState<'idle' | 'checking' | 'free' | 'taken' | 'same' | 'error'>('idle');
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');

  useEffect(() => {
    if (!open) {
      setName('');
      setErr('');
      setState('idle');
    }
  }, [open]);

  useEffect(() => {
    const n = cleanElfName(name);
    if (!n) {
      setState('idle');
      return;
    }
    const cur = (target ? target.elf_name : account?.elf_name || '').normalize('NFC');
    if (n === cur || (!target && n.toLowerCase() === cur.toLowerCase())) {
      setState('same');
      return;
    }
    if (target && n.toLowerCase() === cur.toLowerCase()) {
      setState('free'); // tikai lielie/mazie burti
      return;
    }
    setState('checking');
    const tm = setTimeout(async () => {
      const { data, error } = await supabase.rpc('elf_name_taken', { p_name: n });
      if (error) setState('error');
      else setState(data ? 'taken' : 'free');
    }, 450);
    return () => clearTimeout(tm);
  }, [name, account?.elf_name, target]);

  const submit = async () => {
    if (state !== 'free' || busy) return;
    setBusy(true);
    setErr('');
    try {
      const isSelf = !target || target.user_id === account?.user_id;
      const newName = target ? await adminSetElfName(target.user_id, cleanElfName(name)) : await changeMyElfName(cleanElfName(name));
      // sesija paliek; atjaunojam to, lai tajā būtu jaunie pieslēgšanās dati
      if (isSelf) await supabase.auth.refreshSession().catch(() => undefined);
      await refreshAccount();
      notifyDataChanged();
      onDone?.();
      onClose();
      toast(target ? t.renameUserDone(target.who, newName) : t.elfNameChangedToast(newName));
    } catch (e) {
      setErr(errorText(e));
      await refreshAccount();
    } finally {
      setBusy(false);
    }
  };

  return (
    <Modal open={open} onClose={onClose} title={target ? t.renameUserTitle(target.who) : t.changeElfNameTitle}>
      <label className="field">
        <span className="field-label">{t.newElfName}</span>
        <input
          value={name}
          onChange={(e) => setName(e.target.value.slice(0, MAX_ELF_NAME))}
          maxLength={MAX_ELF_NAME}
          placeholder={tr.elfNamePh}
          aria-describedby="rename-state"
          autoComplete="off"
          data-autofocus
          onKeyDown={(e) => e.key === 'Enter' && void submit()}
        />
        <span className="hint">{tr.elfNameHint}</span>
        <span id="rename-state" className="field-row">
          <span className={'name-state ' + (state === 'same' ? 'taken' : state)}>
            {state === 'checking' && tr.stChecking}
            {state === 'free' && tr.stFree}
            {state === 'taken' && tr.stTaken}
            {state === 'same' && '✗ ' + te.elfNameSame}
            {state === 'error' && tr.stError}
          </span>
          <span className="counter">
            {name.length}/{MAX_ELF_NAME}
          </span>
        </span>
      </label>
      <p className="notice warn" role="note">
        ⚠️ {target ? t.renameUserWarn : t.changeElfNameWarn}
      </p>
      {err && (
        <p className="form-error" role="alert">
          {err}
        </p>
      )}
      <div className="modal-actions">
        <button className="btn btn-ghost" onClick={onClose}>
          {t.cancel}
        </button>
        <button className="btn btn-gold" onClick={() => void submit()} disabled={state !== 'free' || busy}>
          {busy ? t.saving : t.changeElfNameConfirm}
        </button>
      </div>
    </Modal>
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
  const [renameFor, setRenameFor] = useState<AdminUser | null>(null);
  const [newPw, setNewPw] = useState('');
  const [error, setError] = useState('');
  const uid = session!.user.id;
  const t = useT(prof);
  const nameOf = useMemberNameOf();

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
      toast(t.pwChanged(nameOf(resetFor.user_id, resetFor.real_name), newPw));
      setResetFor(null);
      setNewPw('');
    } catch (e) {
      toast(errorText(e), 'error');
    }
  };
  const doDeleteUser = async (u: AdminUser) => {
    const ok = await confirm({
      title: t.delUserTitle(nameOf(u.user_id, u.real_name)),
      text: t.delUserText,
      confirmText: t.del,
      danger: true,
    });
    if (!ok) return;
    try {
      await adminDeleteUser(u.user_id);
      toast(t.userDeleted, 'info');
      notifyDataChanged();
      void load();
    } catch (e) {
      toast(errorText(e), 'error');
    }
  };
  const doDeleteGift = async (g: Gift) => {
    const ok = await confirm({ title: t.delGift, text: t.quote(g.title), confirmText: t.del, danger: true });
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
    const ok = await confirm({ title: t.delWish, text: t.quote(w.text.slice(0, 120)), confirmText: t.del, danger: true });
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
        <h3>{t.users(users.length)}</h3>
        <p className="hint">{t.adminHint}</p>
        <ul className="admin-users">
          {users.map((u) => (
            <li key={u.user_id} className="glass-soft admin-user">
              <ElfAvatar url={u.avatar_url} name={u.elf_name || ''} size={40} />
              <div className="au-body">
                <strong>{nameOf(u.user_id, u.member_name || u.real_name || '—')}</strong> <span className="muted">{t.elfQuoted(u.elf_name)}</span>
                {!u.member_id && <span className="tag-warn">{t.notBound}</span>}
                {u.is_admin && <span className="tag-mine">admin</span>}
                <div className="hint">
                  {t.userMeta(u.gift_count, formatDate(u.created_at))}
                </div>
              </div>
              <div className="au-actions">
                {u.elf_name && (
                  <button className="btn btn-ghost btn-xs" onClick={() => setRenameFor(u)}>
                    {t.renameUser}
                  </button>
                )}
                <button className="btn btn-ghost btn-xs" onClick={() => { setResetFor(u); setNewPw(''); }}>
                  {t.resetPw}
                </button>
                {u.user_id !== uid && (
                  <button className="btn btn-danger btn-xs" onClick={() => void doDeleteUser(u)}>
                    {t.del}
                  </button>
                )}
              </div>
              {u.gift_count > 0 && (
                <details className="au-gifts">
                  <summary>{t.gifts}</summary>
                  <ul>
                    {gifts
                      .filter((g) => g.owner_id === u.user_id)
                      .map((g) => (
                        <li key={g.id}>
                          <span className="pre-wrap">{g.title}</span>
                          <button className="btn btn-danger btn-xs" onClick={() => void doDeleteGift(g)}>
                            {t.del}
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
        <h3>{t.wishes(wishes.length)}</h3>
        <ul className="admin-wishes">
          {wishes.map((w) => (
            <li key={w.id} className="glass-soft">
              <span className="pre-wrap">
                <strong>{elfName(w.elf_id)}:</strong> {w.text}
              </span>
              <button className="btn btn-danger btn-xs" onClick={() => void doDeleteWish(w)}>
                {t.del}
              </button>
            </li>
          ))}
          {!wishes.length && <li className="muted">{t.noWishes}</li>}
        </ul>
      </div>
      <ElfRenameModal
        open={!!renameFor}
        onClose={() => setRenameFor(null)}
        target={renameFor ? { user_id: renameFor.user_id, elf_name: renameFor.elf_name || '', who: nameOf(renameFor.user_id, renameFor.member_name || renameFor.real_name || '') } : null}
        onDone={() => void load()}
      />
      <Modal open={!!resetFor} onClose={() => setResetFor(null)} title={t.newPwTitle(resetFor ? nameOf(resetFor.user_id, resetFor.real_name || '') : '')}>
        <label className="field">
          <span className="field-label">{t.newPw}</span>
          <input value={newPw} onChange={(e) => setNewPw(e.target.value)} data-autofocus onKeyDown={(e) => e.key === 'Enter' && void doReset()} />
          <span className="hint">{t.newPwHint}</span>
        </label>
        <div className="modal-actions">
          <button className="btn btn-ghost" onClick={() => setResetFor(null)}>
            {t.cancel}
          </button>
          <button className="btn btn-gold" onClick={() => void doReset()} disabled={!newPw}>
            {t.savePw}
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
  const t = useT(prof);
  const { lang } = useLang();
  const [newName, setNewName] = useState('');
  const [newRu, setNewRu] = useState('');
  const [editing, setEditing] = useState<{ id: string; name: string; ru: string } | null>(null);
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
      return true;
    } catch (e) {
      toast(errorText(e), 'error');
      await reload();
      return false;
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
      <h3>{t.family(family.length)}</h3>
      <p className="hint">{t.familyHint}</p>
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
                    const ed = editing;
                    if (!ed.name.trim()) return;
                    void run(async () => {
                      if (ed.name.trim().normalize('NFC') !== f.display_name) await adminRenameMember(f.id, ed.name);
                      if (ed.ru.trim().normalize('NFC') !== (f.display_name_ru || '')) await adminSetMemberRu(f.id, ed.ru);
                    }, t.renamed).then((ok) => ok && setEditing(null));
                  }}
                >
                  <input value={editing.name} maxLength={60} onChange={(e) => setEditing({ ...editing, name: e.target.value })} data-autofocus aria-label={t.newNameAria} lang="lv" />
                  <input value={editing.ru} maxLength={60} placeholder={t.ruPh} onChange={(e) => setEditing({ ...editing, ru: e.target.value })} aria-label={t.ruNameAria} lang="ru" />
                  <button className="btn btn-gold btn-xs" disabled={busy}>
                    {t.save}
                  </button>
                  <button type="button" className="btn btn-ghost btn-xs" onClick={() => setEditing(null)}>
                    {t.cancel}
                  </button>
                </form>
              ) : (
                <>
                  <span className="fam-name">
                    <strong lang="lv">{f.display_name}</strong>
                    {f.display_name_ru && (
                      <span className="muted">
                        {' · '}
                        {t.ruLabel}
                        <span lang="ru">{f.display_name_ru}</span>
                      </span>
                    )}
                    {u ? <span className="muted">{t.elfQuoted(u.elf_name)}</span> : f.user_id ? <span className="muted">{t.bound}</span> : <span className="muted">{t.free}</span>}
                  </span>
                  <span className="au-actions">
                    <button className="btn btn-ghost btn-xs" onClick={() => setEditing({ id: f.id, name: f.display_name, ru: f.display_name_ru || '' })}>
                      {t.rename}
                    </button>
                    {f.user_id && (
                      <button
                        className="btn btn-danger btn-xs"
                        disabled={busy}
                        onClick={async () => {
                          const ok = await confirm({
                            title: t.unbindTitle(memberName(f, lang)),
                            text: t.unbindText,
                            confirmText: t.unbind,
                            danger: true,
                          });
                          if (ok) void run(() => adminUnbindMember(f.id), t.unbound);
                        }}
                      >
                        {t.unbind}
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
          const name = newName.trim();
          const ru = newRu.trim();
          if (!name) return;
          void run(async () => {
            await adminAddMember(name);
            if (ru) {
              // admin_add_member neatgriež id — atrodam jauno ierakstu pēc vārda
              const key = name.normalize('NFC').toLowerCase();
              const added = (await fetchFamily()).find((m) => m.display_name.toLowerCase() === key);
              if (added) await adminSetMemberRu(added.id, ru);
            }
          }, t.added).then((ok) => {
            if (ok) {
              setNewName('');
              setNewRu('');
            }
          });
        }}
      >
        <input value={newName} maxLength={60} placeholder={t.newMemberPh} onChange={(e) => setNewName(e.target.value)} aria-label={t.newMemberAria} lang="lv" />
        <input value={newRu} maxLength={60} placeholder={t.ruPh} onChange={(e) => setNewRu(e.target.value)} aria-label={t.ruNameAria} lang="ru" />
        <button className="btn btn-gold btn-xs" disabled={busy || !newName.trim()}>
          {t.add}
        </button>
      </form>

      {unbound.length > 0 && (
        <>
          <h4 className="admin-sub">{t.unboundAccounts(unbound.length)}</h4>
          <ul className="admin-family">
            {unbound.map((u) => (
              <li key={u.user_id} className="glass-soft">
                <span className="fam-name">
                  <strong>{u.real_name || '—'}</strong> <span className="muted">{t.elfQuoted(u.elf_name)}</span>
                </span>
                <span className="au-actions">
                  <select
                    value={bindSel[u.user_id] || ''}
                    onChange={(e) => setBindSel({ ...bindSel, [u.user_id]: e.target.value })}
                    aria-label={t.bindAria(u.elf_name)}
                  >
                    <option value="">{t.pickName}</option>
                    {freeMembers.map((f) => (
                      <option key={f.id} value={f.id}>
                        {memberName(f, lang)}
                      </option>
                    ))}
                  </select>
                  <button
                    className="btn btn-gold btn-xs"
                    disabled={busy || !bindSel[u.user_id]}
                    onClick={() => void run(() => adminBindMember(bindSel[u.user_id], u.user_id), t.bindDone)}
                  >
                    {t.bind}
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
