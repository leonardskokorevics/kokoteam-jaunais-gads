import { useRef } from 'react';
import { GiftDraft, newDraft } from '../lib/data';
import { MAX_GIFTS } from '../lib/supabase';
import { AutoTextarea, useUi } from '../lib/ui';
import { useT } from '../i18n';
import gifts from '../i18n/gifts';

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
  const t = useT(gifts);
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
        <span>{t.colTitle}</span>
        <span>{t.colImage}</span>
        <span>{t.colLink}</span>
      </div>
      <ol className="ge-rows">
        {drafts.map((d, i) => (
          <li key={d.key} className="ge-row glass-soft">
            <span className="ge-num" aria-hidden="true">
              {i + 1}
            </span>
            <label className="ge-field">
              <span className="ge-label">{t.colTitle}</span>
              <AutoTextarea
                value={d.title}
                onChange={(e) => update(d.key, { title: e.target.value })}
                placeholder={t.titlePh}
                aria-label={t.titleAria(i + 1)}
              />
            </label>
            <ImageField
              draft={d}
              index={i}
              onPick={(file) => {
                if (!file.type.startsWith('image/')) {
                  toast(t.notImage, 'error');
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
              <span className="ge-label">{t.colLink}</span>
              <AutoTextarea
                value={d.link_or_tip}
                onChange={(e) => update(d.key, { link_or_tip: e.target.value })}
                placeholder={t.linkPh}
                aria-label={t.linkAria(i + 1)}
              />
            </label>
            <div className="ge-actions">
              {reorder && (
                <>
                  <button type="button" className="icon-btn sm" onClick={() => move(i, -1)} disabled={i === 0} aria-label={t.moveUp(i + 1)}>
                    ↑
                  </button>
                  <button type="button" className="icon-btn sm" onClick={() => move(i, 1)} disabled={i === drafts.length - 1} aria-label={t.moveDown(i + 1)}>
                    ↓
                  </button>
                </>
              )}
              <button type="button" className="icon-btn sm danger" onClick={() => remove(d.key)} aria-label={t.remove(i + 1)} title={t.removeRow}>
                🗑
              </button>
            </div>
          </li>
        ))}
      </ol>
      <div className="ge-add">
        {drafts.length < MAX_GIFTS ? (
          <button type="button" className="round-add" onClick={() => onChange([...drafts, newDraft()])} aria-label={t.addAnother}>
            +
          </button>
        ) : (
          <p className="hint center">{t.max}</p>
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
  const t = useT(gifts);
  return (
    <div className="ge-field ge-image">
      <span className="ge-label">{t.colImage}</span>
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
          <img src={src} alt={t.imageAlt(index + 1)} />
          <div className="ge-thumb-actions">
            <button type="button" className="btn btn-ghost btn-xs" onClick={() => input.current?.click()}>
              {t.change}
            </button>
            <button type="button" className="btn btn-ghost btn-xs" onClick={onClear}>
              {t.clear}
            </button>
          </div>
        </div>
      ) : (
        <button type="button" className="upload-btn" onClick={() => input.current?.click()}>
          <span aria-hidden="true">📷</span> {t.addImage}
        </button>
      )}
    </div>
  );
}
