import { useCallback, useRef, useState } from 'react';
import Cropper from 'react-easy-crop';
import { cropToWebp, PixelCrop, readAsDataUrl, resizeToWebp } from '../lib/image';
import { PRESET_IDS, ElfAvatar } from './ElfAvatar';
import { useUi } from '../lib/ui';

export type AvatarValue = { kind: 'preset'; id: string } | { kind: 'blob'; blob: Blob; preview: string } | null;

/** Rūķa bilde: augšupielāde ar apaļu apgriešanu vai viens no 6 gataviem rūķiem. */
export function AvatarPicker({ value, onChange, current }: { value: AvatarValue; onChange: (v: AvatarValue) => void; current?: string | null }) {
  const { toast } = useUi();
  const input = useRef<HTMLInputElement>(null);
  const [src, setSrc] = useState<string | null>(null);
  const [crop, setCrop] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const [area, setArea] = useState<PixelCrop | null>(null);
  const [busy, setBusy] = useState(false);

  const onFile = async (f: File) => {
    if (!f.type.startsWith('image/')) {
      toast('Lūdzu, izvēlies bildi.', 'error');
      return;
    }
    try {
      // vispirms samazinām, lai apgriešana būtu ātra arī lēnā telefonā
      const small = await resizeToWebp(f, 1400, 0.9);
      setSrc(await readAsDataUrl(small));
      setZoom(1);
      setCrop({ x: 0, y: 0 });
    } catch {
      toast('Neizdevās nolasīt bildi. Pamēģini citu.', 'error');
    }
  };

  const onCropComplete = useCallback((_: unknown, px: PixelCrop) => setArea(px), []);

  const applyCrop = async () => {
    if (!src || !area) return;
    setBusy(true);
    try {
      const blob = await cropToWebp(src, area, 400);
      if (value?.kind === 'blob') URL.revokeObjectURL(value.preview);
      onChange({ kind: 'blob', blob, preview: URL.createObjectURL(blob) });
      setSrc(null);
    } catch {
      toast('Neizdevās apgriezt bildi.', 'error');
    } finally {
      setBusy(false);
    }
  };

  const shown = value?.kind === 'blob' ? value.preview : value?.kind === 'preset' ? value.id : current || null;

  return (
    <div className="avatar-picker">
      {src ? (
        <div className="crop-box">
          <div className="crop-area">
            <Cropper
              image={src}
              crop={crop}
              zoom={zoom}
              aspect={1}
              cropShape="round"
              showGrid={false}
              onCropChange={setCrop}
              onZoomChange={setZoom}
              onCropComplete={onCropComplete}
            />
          </div>
          <label className="zoom-row">
            <span>Pietuvināt</span>
            <input type="range" min={1} max={4} step={0.01} value={zoom} onChange={(e) => setZoom(Number(e.target.value))} />
          </label>
          <p className="hint center">Pavelc bildi ar pirkstu vai peli, lai rūķis būtu aplī.</p>
          <div className="row-actions">
            <button type="button" className="btn btn-ghost" onClick={() => setSrc(null)}>
              Atcelt
            </button>
            <button type="button" className="btn btn-gold" onClick={applyCrop} disabled={busy}>
              {busy ? 'Apgriež…' : 'Izmantot šo bildi'}
            </button>
          </div>
        </div>
      ) : (
        <div className="avatar-choose">
          <div className="avatar-current">
            <ElfAvatar url={shown} size={112} />
            <button type="button" className="btn btn-gold" onClick={() => input.current?.click()}>
              📷 Augšupielādēt savu bildi
            </button>
          </div>
          <p className="hint">…vai izvēlies kādu no gatavajiem rūķiem:</p>
          <div className="preset-grid" role="radiogroup" aria-label="Gatavie rūķu avatāri">
            {PRESET_IDS.map((id, i) => (
              <button
                key={id}
                type="button"
                role="radio"
                aria-checked={value?.kind === 'preset' && value.id === id}
                aria-label={`Gatavais rūķis nr. ${i + 1}`}
                className={'preset' + (value?.kind === 'preset' && value.id === id ? ' selected' : '')}
                onClick={() => onChange({ kind: 'preset', id })}
              >
                <ElfAvatar url={id} size={58} />
              </button>
            ))}
          </div>
        </div>
      )}
      <input
        ref={input}
        type="file"
        accept="image/*"
        className="sr-only"
        tabIndex={-1}
        onChange={(e) => {
          const f = e.target.files?.[0];
          if (f) void onFile(f);
          e.target.value = '';
        }}
      />
    </div>
  );
}
