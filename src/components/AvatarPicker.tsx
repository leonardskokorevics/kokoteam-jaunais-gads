import { useCallback, useEffect, useState } from 'react';
import { PRESET_IDS, ElfAvatar } from './ElfAvatar';
import { useT } from '../i18n';
import gifts from '../i18n/gifts';
import { supabase, isConfigured } from '../lib/supabase';
import { fetchTakenAvatars } from '../lib/data';

/** Izvēlētais gatavais avatārs ("preset:N") vai nekas. */
export type AvatarValue = string | null;

/** Aizņemtie avatāri (atjaunojas reāllaikā). */
export function useTakenAvatars() {
  const [taken, setTaken] = useState<string[] | null>(null);
  const reload = useCallback(async () => {
    if (!isConfigured) return setTaken([]);
    try {
      setTaken(await fetchTakenAvatars());
    } catch {
      setTaken((t) => t || []);
    }
  }, []);
  useEffect(() => {
    void reload();
    if (!isConfigured) return;
    const ch = supabase
      .channel('avatars-' + Math.random().toString(36).slice(2))
      .on('postgres_changes', { event: '*', schema: 'public', table: 'elves' }, () => void reload())
      .subscribe();
    return () => {
      void supabase.removeChannel(ch);
    };
  }, [reload]);
  return { taken, reload };
}

function Lock() {
  return (
    <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" className="preset-lock">
      <rect x="5" y="10" width="14" height="11" rx="2.5" fill="#f5c451" />
      <path d="M8 10V7a4 4 0 0 1 8 0v3" stroke="#f5c451" strokeWidth="2.6" fill="none" />
      <circle cx="12" cy="15" r="1.8" fill="#2b1d05" />
    </svg>
  );
}

/** Rūķa avatārs: tikai viens no 10 gatavajiem rūķiem. Aizņemtie — pelēki ar slēdzenīti. */
export function AvatarPicker({
  value,
  onChange,
  current,
  taken,
}: {
  value: AvatarValue;
  onChange: (v: AvatarValue) => void;
  /** pašreizējais (savs) avatārs — to drīkst paturēt */
  current?: string | null;
  taken: string[] | null;
}) {
  const shown = value || current || null;
  const t = useT(gifts);
  return (
    <div className="avatar-picker">
      <div className="avatar-current">
        <ElfAvatar url={shown} size={96} />
        <p className="hint avatar-explain">
          <strong>{t.pickTitle}</strong>
          {t.pickText}
        </p>
      </div>
      <div className="preset-grid" role="radiogroup" aria-label={t.presetGroup}>
        {PRESET_IDS.map((id, i) => {
          const isTaken = !!taken?.includes(id) && id !== current;
          const sel = shown === id;
          return (
            <button
              key={id}
              type="button"
              role="radio"
              aria-checked={sel}
              disabled={isTaken}
              aria-label={t.presets[i] + (isTaken ? t.takenSuffix : '')}
              title={isTaken ? t.takenTitle(t.presets[i]) : t.presets[i]}
              className={'preset' + (sel ? ' selected' : '') + (isTaken ? ' taken' : '')}
              onClick={() => onChange(id)}
            >
              <ElfAvatar url={id} size={58} />
              {isTaken && <Lock />}
            </button>
          );
        })}
      </div>
      {!taken && <p className="hint">{t.checkingFree}</p>}
    </div>
  );
}
