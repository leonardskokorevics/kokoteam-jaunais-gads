import { useCallback, useEffect, useState } from 'react';
import { memberName, useLang, useT } from '../i18n';
import gifts from '../i18n/gifts';
import { useAuth } from '../lib/AuthContext';
import { useUi } from '../lib/ui';
import { supabase, isConfigured } from '../lib/supabase';
import { FamilyMember, claimFamilyMember, errorText, fetchFamily } from '../lib/data';

/** Ģimenes saraksts + mans piesaistītais vārds (ja ir). Atjaunojas reāllaikā. */
export function useFamily() {
  const { session } = useAuth();
  const uid = session?.user?.id || null;
  const [family, setFamily] = useState<FamilyMember[] | null>(null);
  const [error, setError] = useState('');

  const reload = useCallback(async () => {
    if (!isConfigured) return;
    try {
      setFamily(await fetchFamily());
      setError('');
    } catch (e) {
      setError(errorText(e));
    }
  }, []);

  useEffect(() => {
    void reload();
    if (!isConfigured) return;
    const ch = supabase
      .channel('family-' + Math.random().toString(36).slice(2))
      .on('postgres_changes', { event: '*', schema: 'public', table: 'family_members' }, () => void reload())
      .subscribe();
    return () => {
      void supabase.removeChannel(ch);
    };
  }, [reload, uid]);

  const me = (uid && family?.find((f) => f.user_id === uid)) || null;
  return { family, me, error, reload };
}

/**
 * Lietotāja vārds izvēlētajā valodā: krieviski — no ģimenes saraksta (display_name_ru),
 * citādi — padotais (latviskais) vārds.
 */
export function useMemberNameOf() {
  const { family } = useFamily();
  const { lang } = useLang();
  return useCallback(
    (userId: string | null | undefined, fallback: string) => {
      if (lang !== 'ru' || !userId) return fallback;
      const m = family?.find((f) => f.user_id === userId);
      return m?.display_name_ru || fallback;
    },
    [family, lang],
  );
}

/** Lielās vārdu pogas. Aizņemtie vārdi — pelēki un neaktīvi. */
export function FamilyButtons({
  family,
  selected,
  onSelect,
  myUid,
}: {
  family: FamilyMember[];
  selected: string | null;
  onSelect: (id: string) => void;
  myUid?: string | null;
}) {
  const t = useT(gifts);
  const { lang } = useLang();
  return (
    <div className="family-grid" role="radiogroup" aria-label={t.familyGroup}>
      {family.map((f) => {
        const taken = !!f.user_id && f.user_id !== myUid;
        const isSel = selected === f.id;
        return (
          <button
            key={f.id}
            type="button"
            role="radio"
            aria-checked={isSel}
            disabled={taken}
            className={'family-btn' + (isSel ? ' selected' : '') + (taken ? ' taken' : '')}
            onClick={() => onSelect(f.id)}
            title={taken ? t.nameTaken : undefined}
          >
            <span className="family-name">{memberName(f, lang)}</span>
            {taken && <small>{t.registered}</small>}
            {isSel && (
              <span className="family-check" aria-hidden="true">
                ✓
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}

/** Kartīte kontam, kas vēl nav piesaistīts ģimenes vārdam. */
export function FamilyClaimCard({ onDone, intro }: { onDone?: () => void; intro?: string }) {
  const { session, refreshAccount } = useAuth();
  const { toast } = useUi();
  const { family, error, reload } = useFamily();
  const [sel, setSel] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const t = useT(gifts);

  const save = async () => {
    if (!sel) return setErr(t.pickYourName);
    setBusy(true);
    setErr('');
    try {
      await claimFamilyMember(sel);
      await reload();
      await refreshAccount();
      toast(t.bound);
      onDone?.();
    } catch (e) {
      setErr(errorText(e));
      void reload();
      setSel(null);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="glass panel family-claim">
      <h3>{t.whoAreYou}</h3>
      <p className="hint">
        {intro || t.claimIntro}
      </p>
      {error && <div className="form-error">{error}</div>}
      {family ? <FamilyButtons family={family} selected={sel} onSelect={setSel} myUid={session?.user?.id} /> : <span className="spinner sm" />}
      {err && <div className="form-error">{err}</div>}
      <div className="modal-actions">
        <button className="btn btn-gold" disabled={!sel || busy} onClick={() => void save()}>
          {busy ? t.saving : t.thatsMe}
        </button>
      </div>
    </div>
  );
}
