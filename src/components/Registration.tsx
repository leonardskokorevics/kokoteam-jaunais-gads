import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Modal, useUi } from '../lib/ui';
import { GiftEditor } from './GiftEditor';
import { AvatarPicker, AvatarValue, useTakenAvatars } from './AvatarPicker';
import { Confetti } from './Fireworks';
import { GiftDraft, newDraft, errorText, fetchMyAccount, saveAvatar, saveGiftList, fetchMyGifts, FamilyMember, fetchFamily, claimFamilyMember } from '../lib/data';
import { supabase, MAX_ELF_NAME, isConfigured } from '../lib/supabase';
import { authPassword, cleanElfName, elfEmail } from '../lib/auth';
import { useAuth } from '../lib/AuthContext';
import { memberName, useLang, useT } from '../i18n';
import reg from '../i18n/registration';
import gifts from '../i18n/gifts';

export function notifyDataChanged() {
  window.dispatchEvent(new Event('koko-data-changed'));
}

type NameState = 'idle' | 'checking' | 'free' | 'taken' | 'error';

export function RegistrationModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { toast } = useUi();
  const { session, account, refreshAccount } = useAuth();
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [memberId, setMemberId] = useState<string | null>(null);
  const [family, setFamily] = useState<FamilyMember[] | null>(null);
  const [familyError, setFamilyError] = useState('');
  const [drafts, setDrafts] = useState<GiftDraft[]>([newDraft()]);
  const [elfName, setElfName] = useState('');
  const [nameState, setNameState] = useState<NameState>('idle');
  const [avatar, setAvatar] = useState<AvatarValue>(null);
  const { taken: takenAll, reload: reloadTaken } = useTakenAvatars();
  // ja konts jau izveidots (atkārtots mēģinājums), savs avatārs nav "aizņemts"
  const taken = takenAll ? takenAll.filter((t) => t !== account?.avatar_url) : null;
  const [password, setPassword] = useState('');
  const [showPw, setShowPw] = useState(false);
  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState('');
  const [error, setError] = useState('');
  const [confetti, setConfetti] = useState(false);
  const t = useT(reg);
  const tg = useT(gifts);
  const { lang } = useLang();

  const loadFamily = async () => {
    try {
      setFamily(await fetchFamily());
      setFamilyError('');
    } catch (e) {
      setFamilyError(errorText(e));
    }
  };
  useEffect(() => {
    if (open) void loadFamily();
  }, [open]);
  const member = family?.find((f) => f.id === memberId) || null;
  // ja izvēlētais vārds pa to laiku aizņemts — noņemam izvēli
  useEffect(() => {
    if (member && member.user_id && member.user_id !== session?.user?.id) setMemberId(null);
  }, [member, session]);

  // Rūķa vārda pieejamības pārbaude (ar nelielu aizturi)
  useEffect(() => {
    const n = cleanElfName(elfName);
    if (!n) {
      setNameState('idle');
      return;
    }
    setNameState('checking');
    const t = setTimeout(async () => {
      const { data, error } = await supabase.rpc('elf_name_taken', { p_name: n });
      if (error) setNameState('error');
      else setNameState(data ? 'taken' : 'free');
    }, 450);
    return () => clearTimeout(t);
  }, [elfName]);

  const reset = () => {
    setStep(1);
    setMemberId(null);
    setDrafts([newDraft()]);
    setElfName('');
    setAvatar(null);
    setPassword('');
    setError('');
    setProgress('');
  };

  const step1Valid = !!member && drafts.some((d) => d.title.trim() !== '');
  const step2Valid = cleanElfName(elfName) !== '' && nameState === 'free' && !!avatar && !taken?.includes(avatar);

  const goStep2 = () => {
    setError('');
    if (!member) return setError(t.errPickName);
    if (!drafts.some((d) => d.title.trim())) return setError(t.errOneWish);
    setStep(2);
  };
  const goStep3 = () => {
    setError('');
    if (!cleanElfName(elfName)) return setError(t.errElfName);
    if (nameState === 'taken') return setError(t.errElfTaken);
    if (nameState !== 'free') return setError(t.errChecking);
    if (!avatar) return setError(t.errAvatar);
    if (taken?.includes(avatar)) return setError(t.errAvatarTaken);
    setStep(3);
  };

  const finish = async () => {
    setError('');
    if (!password) return setError(t.errPassword);
    if (!isConfigured) return setError(t.errConfig);
    if (!member) {
      setStep(1);
      return setError(t.errPickName);
    }
    setBusy(true);
    try {
      const name = cleanElfName(elfName);
      const email = await elfEmail(name);
      let uid = session?.user?.id;
      if (!uid || session?.user?.email !== email) {
        if (uid) await supabase.auth.signOut();
        setProgress(t.pCreating);
        const { data, error } = await supabase.auth.signUp({
          email,
          password: authPassword(password),
          options: { data: { real_name: member?.display_name || '', elf_name: name } },
        });
        if (error) {
          // Varbūt konts jau izveidots iepriekšējā (pārtrauktā) mēģinājumā?
          if (/already registered|already exists/i.test(error.message)) {
            const si = await supabase.auth.signInWithPassword({ email, password: authPassword(password) });
            if (si.error) throw error;
            uid = si.data.user!.id;
          } else throw error;
        } else {
          if (!data.session)
            throw new Error(t.errConfirmEmail);
          uid = data.user!.id;
        }
      }
      setProgress(t.pElf);
      const acc = await fetchMyAccount();
      if (!acc?.elf_id) throw new Error(t.errNoElf);
      setProgress(t.pBinding);
      try {
        await claimFamilyMember(member.id);
      } catch (e) {
        if (/MEMBER_TAKEN/.test((e as Error)?.message || '')) {
          await loadFamily();
          setMemberId(null);
          setStep(1);
        }
        throw e;
      }
      await supabase.rpc('save_my_password', { p_password: password });
      if (avatar) {
        setProgress(t.pAvatar);
        try {
          await saveAvatar(acc.elf_id, avatar);
        } catch (e) {
          if (/elves_avatar_unique|23505/.test(((e as Error)?.message || '') + ((e as { code?: string })?.code || ''))) {
            setAvatar(null);
            void reloadTaken();
            setStep(2);
          }
          throw e;
        }
      }
      setProgress(t.pGifts);
      const existing = await fetchMyGifts(uid!);
      await saveGiftList(uid!, drafts, existing);
      await refreshAccount();
      notifyDataChanged();
      onClose();
      reset();
      navigate('/');
      setConfetti(true);
      toast(t.welcome(name));
      setTimeout(() => document.getElementById('my-list')?.scrollIntoView({ behavior: 'smooth' }), 400);
    } catch (e) {
      setError(errorText(e));
    } finally {
      setBusy(false);
      setProgress('');
    }
  };

  const tab = (n: number, label: string) => (
    <li className={'step-tab' + (step === n ? ' active' : '') + (step > n ? ' done' : '')} aria-current={step === n ? 'step' : undefined}>
      <span className="step-dot">{step > n ? '✓' : n}</span> {label}
    </li>
  );

  return (
    <>
      {confetti && <Confetti onDone={() => setConfetti(false)} />}
      <Modal open={open} onClose={() => !busy && onClose()} wide labelledBy="reg-title" closable={!busy}>
        <h2 id="reg-title" className="sr-only">
          {t.title}
        </h2>
        <ol className="step-tabs">
          {tab(1, t.tab1)}
          {tab(2, t.tab2)}
          {tab(3, t.tab3)}
        </ol>

        {step === 1 && (
          <div className="reg-step">
            <fieldset className="field family-pick">
              <legend className="field-label">{t.whoAreYou}</legend>
              <span className="hint">{t.whoHint}</span>
              {familyError && (
                <div className="form-error">
                  {familyError}{' '}
                  <button type="button" className="btn btn-ghost btn-xs" onClick={() => void loadFamily()}>
                    {t.retry}
                  </button>
                </div>
              )}
              {!family && !familyError && <span className="spinner sm" aria-label={t.loading} />}
              <div className="family-grid" role="radiogroup" aria-label={tg.familyGroup}>
                {(family || []).map((f) => {
                  const taken = !!f.user_id && f.user_id !== session?.user?.id;
                  const selected = memberId === f.id;
                  return (
                    <button
                      key={f.id}
                      type="button"
                      role="radio"
                      aria-checked={selected}
                      disabled={taken}
                      className={'family-btn' + (selected ? ' selected' : '') + (taken ? ' taken' : '')}
                      onClick={() => setMemberId(f.id)}
                      title={taken ? tg.nameTaken : undefined}
                    >
                      <span className="family-name">{memberName(f, lang)}</span>
                      {taken && <small>{tg.registered}</small>}
                      {selected && <span className="family-check" aria-hidden="true">✓</span>}
                    </button>
                  );
                })}
              </div>
            </fieldset>
            <h3 className="reg-sub">{t.dreamTitle}</h3>
            <GiftEditor drafts={drafts} onChange={setDrafts} />
          </div>
        )}

        {step === 2 && (
          <div className="reg-step">
            <p className="lead-sm">{t.elfLead}</p>
            <label className="field">
              <span className="field-label">{t.elfName}</span>
              <input
                value={elfName}
                onChange={(e) => setElfName(e.target.value.slice(0, MAX_ELF_NAME))}
                maxLength={MAX_ELF_NAME}
                placeholder={t.elfNamePh}
                aria-describedby="elf-name-state"
                autoComplete="off"
                data-autofocus
              />
              <span className="hint">{t.elfNameHint}</span>
              <span id="elf-name-state" className="field-row">
                <span className={'name-state ' + nameState}>
                  {nameState === 'checking' && t.stChecking}
                  {nameState === 'free' && t.stFree}
                  {nameState === 'taken' && t.stTaken}
                  {nameState === 'error' && t.stError}
                </span>
                <span className="counter">
                  {elfName.length}/{MAX_ELF_NAME}
                </span>
              </span>
            </label>
            <div className="field">
              <span className="field-label">{t.elfAvatar}</span>
              <AvatarPicker value={avatar} onChange={setAvatar} taken={taken} />
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="reg-step final-step">
            <div className="username-box glass-soft">
              <div>
                {t.yourUsername}
                <strong className="gold big">{cleanElfName(elfName)}</strong>
              </div>
              <div className="warn">{t.remember}</div>
            </div>
            <label className="field">
              <span className="field-label">{t.password}</span>
              <span className="pw-row">
                <input
                  type={showPw ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  autoComplete="new-password"
                  data-autofocus
                  onKeyDown={(e) => e.key === 'Enter' && !busy && finish()}
                />
                <button type="button" className="btn btn-ghost btn-sm" onClick={() => setShowPw((s) => !s)}>
                  {showPw ? t.hide : t.show}
                </button>
              </span>
              <span className="pw-tip">{t.pwTip}</span>
              <span className="hint">{t.pwHint}</span>
            </label>
          </div>
        )}

        {error && (
          <div className="form-error" role="alert">
            {error}
          </div>
        )}
        {progress && (
          <div className="form-progress" role="status">
            <span className="spinner sm" aria-hidden="true" /> {progress}
          </div>
        )}

        <div className="modal-actions spread">
          {step > 1 ? (
            <button type="button" className="btn btn-ghost" onClick={() => setStep(step - 1)} disabled={busy}>
              {t.back}
            </button>
          ) : (
            <span />
          )}
          {step === 1 && (
            <button type="button" className="btn btn-gold" onClick={goStep2} aria-disabled={!step1Valid}>
              {t.next}
            </button>
          )}
          {step === 2 && (
            <button type="button" className="btn btn-gold" onClick={goStep3} aria-disabled={!step2Valid}>
              {t.finishReg}
            </button>
          )}
          {step === 3 && (
            <button type="button" className="btn btn-gold" onClick={finish} disabled={busy}>
              {busy ? t.saving : t.done}
            </button>
          )}
        </div>
      </Modal>
    </>
  );
}
