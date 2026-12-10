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
    if (!member) return setError('Izvēlies savu vārdu no ģimenes saraksta.');
    if (!drafts.some((d) => d.title.trim())) return setError('Ieraksti vismaz vienu vēlmi.');
    setStep(2);
  };
  const goStep3 = () => {
    setError('');
    if (!cleanElfName(elfName)) return setError('Izdomā rūķa vārdu.');
    if (nameState === 'taken') return setError('Šāds rūķa vārds jau ir aizņemts. Izdomā citu!');
    if (nameState !== 'free') return setError('Pagaidi, pārbaudām rūķa vārdu…');
    if (!avatar) return setError('Izvēlies savu rūķi no gatavajiem avatāriem.');
    if (taken?.includes(avatar)) return setError('Šo rūķi jau kāds izvēlējās. Izvēlies citu!');
    setStep(3);
  };

  const finish = async () => {
    setError('');
    if (!password) return setError('Ieraksti paroli (der jebkura, pat viens burts).');
    if (!isConfigured) return setError('Supabase vēl nav pieslēgts. Skatīt SETUP.md.');
    if (!member) {
      setStep(1);
      return setError('Izvēlies savu vārdu no ģimenes saraksta.');
    }
    setBusy(true);
    try {
      const name = cleanElfName(elfName);
      const email = await elfEmail(name);
      let uid = session?.user?.id;
      if (!uid || session?.user?.email !== email) {
        if (uid) await supabase.auth.signOut();
        setProgress('Veidojam kontu…');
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
            throw new Error('Konts izveidots, bet Supabase prasa e-pasta apstiprināšanu. Administratoram tā jāizslēdz (skatīt SETUP.md).');
          uid = data.user!.id;
        }
      }
      setProgress('Saglabājam rūķa profilu…');
      const acc = await fetchMyAccount();
      if (!acc?.elf_id) throw new Error('Neizdevās atrast rūķa profilu. Mēģini vēlreiz.');
      setProgress('Piesaistām tavu vārdu…');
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
        setProgress('Saglabājam rūķa avatāru…');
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
      setProgress('Saglabājam vēlmes…');
      const existing = await fetchMyGifts(uid!);
      await saveGiftList(uid!, drafts, existing);
      await refreshAccount();
      notifyDataChanged();
      onClose();
      reset();
      navigate('/');
      setConfetti(true);
      toast(`Sveicināts KokoTeam, ${name}! 🎉`);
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
          Reģistrācija
        </h2>
        <ol className="step-tabs">
          {tab(1, 'Mans dāvanu saraksts')}
          {tab(2, 'Mana rūķa profils')}
          {tab(3, 'Noslēgums')}
        </ol>

        {step === 1 && (
          <div className="reg-step">
            <fieldset className="field family-pick">
              <legend className="field-label">Kas tu esi?</legend>
              <span className="hint">Izvēlies sevi no ģimenes saraksta. Šis vārds parādīsies dāvanu sarakstā.</span>
              {familyError && (
                <div className="form-error">
                  {familyError}{' '}
                  <button type="button" className="btn btn-ghost btn-xs" onClick={() => void loadFamily()}>
                    Mēģināt vēlreiz
                  </button>
                </div>
              )}
              {!family && !familyError && <span className="spinner sm" aria-label="Ielādē…" />}
              <div className="family-grid" role="radiogroup" aria-label="Ģimenes saraksts">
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
                      title={taken ? 'Šis vārds jau ir aizņemts' : undefined}
                    >
                      <span className="family-name">{f.display_name}</span>
                      {taken && <small>jau reģistrējies</small>}
                      {selected && <span className="family-check" aria-hidden="true">✓</span>}
                    </button>
                  );
                })}
              </div>
            </fieldset>
            <h3 className="reg-sub">Ko tu šajā gadā sapņo saņemt?</h3>
            <GiftEditor drafts={drafts} onChange={setDrafts} />
          </div>
        )}

        {step === 2 && (
          <div className="reg-step">
            <p className="lead-sm">
              Katrs KokoTeam dalībnieks ir arī slepenais rūķis. Izdomā rūķa vārdu un izvēlies rūķa avatāru. Ar tiem tu parādīsies pie dāvanām,
              kuras apņemsies sagādāt.
            </p>
            <label className="field">
              <span className="field-label">Rūķa vārds</span>
              <input
                value={elfName}
                onChange={(e) => setElfName(e.target.value.slice(0, MAX_ELF_NAME))}
                maxLength={MAX_ELF_NAME}
                placeholder="Piem., Rūķis Pūķis"
                aria-describedby="elf-name-state"
                autoComplete="off"
                data-autofocus
              />
              <span className="hint">Izdomā vārdu, kas tevi nenodod (bez sava vārda, iesaukas vai dzimšanas gada).</span>
              <span id="elf-name-state" className="field-row">
                <span className={'name-state ' + nameState}>
                  {nameState === 'checking' && 'Pārbaudām…'}
                  {nameState === 'free' && '✓ Brīvs!'}
                  {nameState === 'taken' && '✗ Jau aizņemts, izdomā citu'}
                  {nameState === 'error' && 'Neizdevās pārbaudīt (vai ir internets?)'}
                </span>
                <span className="counter">
                  {elfName.length}/{MAX_ELF_NAME}
                </span>
              </span>
            </label>
            <div className="field">
              <span className="field-label">Rūķa avatārs</span>
              <AvatarPicker value={avatar} onChange={setAvatar} taken={taken} />
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="reg-step final-step">
            <div className="username-box glass-soft">
              <div>
                Tavs lietotājvārds: <strong className="gold big">{cleanElfName(elfName)}</strong>
              </div>
              <div className="warn">⚠️ Atceries šo vārdu, savādāk pēc tam nevarēsi pieslēgties!</div>
            </div>
            <label className="field">
              <span className="field-label">Parole</span>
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
                  {showPw ? 'Slēpt' : 'Rādīt'}
                </button>
              </span>
              <span className="pw-tip">Izdomā visvieglāko paroli, kuru tu neizmanto un vairs nekad neizmantosi!</span>
              <span className="hint">Norāde tev: sistēma pieņem jebkuru paroli.</span>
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
              ← Atpakaļ
            </button>
          ) : (
            <span />
          )}
          {step === 1 && (
            <button type="button" className="btn btn-gold" onClick={goStep2} aria-disabled={!step1Valid}>
              Turpināt →
            </button>
          )}
          {step === 2 && (
            <button type="button" className="btn btn-gold" onClick={goStep3} aria-disabled={!step2Valid}>
              Beigt reģistrāciju →
            </button>
          )}
          {step === 3 && (
            <button type="button" className="btn btn-gold" onClick={finish} disabled={busy}>
              {busy ? 'Saglabājam…' : 'Pabeigt 🎉'}
            </button>
          )}
        </div>
      </Modal>
    </>
  );
}
