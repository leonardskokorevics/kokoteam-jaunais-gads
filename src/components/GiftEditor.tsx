import { useRef } from 'react';
import { GiftDraft, newDraft } from '../lib/data';
import { MAX_GIFTS } from '../lib/supabase';
import { AutoTextarea, useUi } from '../lib/ui';

/** Dāvanu rindu redaktors — kopīgs reģistrācijai un profilam. */
export function GiftEditor({
  drafts,
  onChange,
  reorder = false,
}: {
  drafts: GiftDraft[];
  onChange: (d: GiftDraft[]) => void;
  reorder?: boolean;
}) {
  const { toast } = useUi();
  const update = (key: string, patch: Partial<GiftDraft>) =>
    onChange(drafts.map((d) => (d.key === key ? { ...d, ...patch } : d)));
  const remove = (key: string) => {
    const d = drafts.find((x) => x.key === key);
    if (d?.preview) URL.revokeObjectURL(d.preview);
    const next = drafts.filter((x) => x.key !== key);
    onChange(next.length ? next : [newDraft()]);
  };
  const move = (i: number, dir: -1 | 1) => {
    const j = i + dir;
    if (j < 0 || j >= drafts.length) return;
    const next = [...drafts];
    [next[i], next[j]] = [next[j], next[i]];
    onChange(next);
  };

  return (
    <div className="gift-editor">
      <div className="ge-head" aria-hidden="true">
        <span>Dāvanas nosaukums *</span>
        <span>Dāvanas bilde</span>
        <span>Saite vai padoms, kur iegādāties</span>
      </div>
      <ol className="ge-rows">
        {drafts.map((d, i) => (
          <li key={d.key} className="ge-row glass-soft">
            <span className="ge-num" aria-hidden="true">
              {i + 1}
            </span>
            <label className="ge-field">
              <span className="ge-label">Dāvanas nosaukums *</span>
              <AutoTextarea
                value={d.title}
                onChange={(e) => update(d.key, { title: e.target.value })}
                placeholder="Piem., silta vilnas sega"
                aria-label={`${i + 1}. dāvanas nosaukums`}
              />
            </label>
            <ImageField
              draft={d}
              index={i}
              onPick={(file) => {
                if (!file.type.startsWith('image/')) {
                  toast('Lūdzu, izvēlies bildi (JPG, PNG, WebP…).', 'error');
                  return;
                }
                if (d.preview) URL.revokeObjectURL(d.preview);
                update(d.key, { file, preview: URL.createObjectURL(file) });
              }}
              onClear={() => {
                if (d.preview) URL.revokeObjectURL(d.preview);
                update(d.key, { file: null, preview: null, image_url: null });
              }}
            />
            <label className="ge-field">
              <span className="ge-label">Saite vai padoms, kur iegādāties</span>
              <AutoTextarea
                value={d.link_or_tip}
                onChange={(e) => update(d.key, { link_or_tip: e.target.value })}
                placeholder="https://… vai “jebkurā grāmatnīcā”"
                aria-label={`${i + 1}. dāvanas saite vai padoms`}
              />
            </label>
            <div className="ge-actions">
              {reorder && (
                <>
                  <button type="button" className="icon-btn sm" onClick={() => move(i, -1)} disabled={i === 0} aria-label={`Pārvietot ${i + 1}. dāvanu uz augšu`}>
                    ↑
                  </button>
                  <button type="button" className="icon-btn sm" onClick={() => move(i, 1)} disabled={i === drafts.length - 1} aria-label={`Pārvietot ${i + 1}. dāvanu uz leju`}>
                    ↓
                  </button>
                </>
              )}
              <button type="button" className="icon-btn sm danger" onClick={() => remove(d.key)} aria-label={`Dzēst ${i + 1}. dāvanu`} title="Dzēst rindu">
                🗑
              </button>
            </div>
          </li>
        ))}
      </ol>
      <div className="ge-add">
        {drafts.length < MAX_GIFTS ? (
          <button type="button" className="round-add" onClick={() => onChange([...drafts, newDraft()])} aria-label="Pievienot vēl vienu dāvanu">
            +
          </button>
        ) : (
          <p className="hint center">15 vēlmes ir maksimums, pat rūķiem ir robežas!</p>
        )}
        <span className="hint">
          {drafts.length} / {MAX_GIFTS}
        </span>
      </div>
    </div>
  );
}

function ImageField({ draft, index, onPick, onClear }: { draft: GiftDraft; index: number; onPick: (f: File) => void; onClear: () => void }) {
  const input = useRef<HTMLInputElement>(null);
  const src = draft.preview || draft.image_url;
  return (
    <div className="ge-field ge-image">
      <span className="ge-label">Dāvanas bilde</span>
      <input
        ref={input}
        type="file"
        accept="image/*"
        className="sr-only"
        tabIndex={-1}
        onChange={(e) => {
          const f = e.target.files?.[0];
          if (f) onPick(f);
          e.target.value = '';
        }}
      />
      {src ? (
        <div className="ge-thumb">
          <img src={src} alt={`${index + 1}. dāvanas bilde`} />
          <div className="ge-thumb-actions">
            <button type="button" className="btn btn-ghost btn-xs" onClick={() => input.current?.click()}>
              Mainīt
            </button>
            <button type="button" className="btn btn-ghost btn-xs" onClick={onClear}>
              Noņemt
            </button>
          </div>
        </div>
      ) : (
        <button type="button" className="upload-btn" onClick={() => input.current?.click()}>
          <span aria-hidden="true">📷</span> Pievienot bildi
        </button>
      )}
    </div>
  );
}
