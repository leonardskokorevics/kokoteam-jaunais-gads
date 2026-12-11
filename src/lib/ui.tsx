import { createContext, ReactNode, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { fmtDate, getLang, useT } from '../i18n';
import common from '../i18n/common';

// ----------------------------------------------------------------------
//  Modālais logs (pieejams ar klaviatūru: Esc aizver, fokuss iekšā)
// ----------------------------------------------------------------------
export function Modal({
  open,
  onClose,
  title,
  children,
  wide,
  labelledBy,
  closable = true,
}: {
  open: boolean;
  onClose: () => void;
  title?: ReactNode;
  children: ReactNode;
  wide?: boolean;
  labelledBy?: string;
  closable?: boolean;
}) {
  const tc = useT(common);
  const ref = useRef<HTMLDivElement>(null);
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  useEffect(() => {
    if (!open) return;
    const prev = document.activeElement as HTMLElement | null;
    const t = setTimeout(() => {
      const el = ref.current?.querySelector<HTMLElement>('[data-autofocus], input, textarea, button');
      el?.focus();
    }, 30);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && closable) onCloseRef.current();
      if (e.key === 'Tab' && ref.current) {
        const f = ref.current.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled]), input:not([disabled]), textarea, select, [tabindex]:not([tabindex="-1"])',
        );
        if (!f.length) return;
        const first = f[0];
        const last = f[f.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    document.addEventListener('keydown', onKey);
    document.body.classList.add('no-scroll');
    return () => {
      clearTimeout(t);
      document.removeEventListener('keydown', onKey);
      document.body.classList.remove('no-scroll');
      prev?.focus?.();
    };
  }, [open, closable]);

  if (!open) return null;
  return createPortal(
    <div
      className="modal-backdrop"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget && closable) onClose();
      }}
    >
      <div
        className={'modal glass' + (wide ? ' modal-wide' : '')}
        role="dialog"
        aria-modal="true"
        aria-labelledby={labelledBy}
        aria-label={typeof title === 'string' ? title : undefined}
        ref={ref}
      >
        {closable && (
          <button className="modal-close" onClick={onClose} aria-label={tc.close}>
            ×
          </button>
        )}
        {title && <h2 className="modal-title">{title}</h2>}
        {children}
      </div>
    </div>,
    document.body,
  );
}

// ----------------------------------------------------------------------
//  Apstiprinājuma logs (aizstāj window.confirm)
// ----------------------------------------------------------------------
interface ConfirmOpts {
  title: string;
  text?: ReactNode;
  confirmText?: string;
  cancelText?: string;
  danger?: boolean;
}
type ConfirmFn = (o: ConfirmOpts) => Promise<boolean>;

// ----------------------------------------------------------------------
//  Paziņojumi (toast)
// ----------------------------------------------------------------------
type ToastKind = 'ok' | 'error' | 'info';
interface Toast {
  id: number;
  text: string;
  kind: ToastKind;
}

interface UiApi {
  confirm: ConfirmFn;
  toast: (text: string, kind?: ToastKind) => void;
}
const UiCtx = createContext<UiApi>(null!);
export const useUi = () => useContext(UiCtx);

export function UiProvider({ children }: { children: ReactNode }) {
  const tc = useT(common);
  const [confirmState, setConfirmState] = useState<(ConfirmOpts & { resolve: (v: boolean) => void }) | null>(null);
  const [toasts, setToasts] = useState<Toast[]>([]);

  const confirm = useCallback<ConfirmFn>(
    (o) => new Promise<boolean>((resolve) => setConfirmState({ ...o, resolve })),
    [],
  );
  const toast = useCallback((text: string, kind: ToastKind = 'ok') => {
    const id = Date.now() + Math.random();
    setToasts((t) => [...t, { id, text, kind }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), kind === 'error' ? 6500 : 3800);
  }, []);

  const close = (v: boolean) => {
    confirmState?.resolve(v);
    setConfirmState(null);
  };

  return (
    <UiCtx.Provider value={{ confirm, toast }}>
      {children}
      <Modal open={!!confirmState} onClose={() => close(false)} title={confirmState?.title}>
        {confirmState?.text && <div className="confirm-text">{confirmState.text}</div>}
        <div className="modal-actions">
          <button className="btn btn-ghost" onClick={() => close(false)}>
            {confirmState?.cancelText || tc.cancel}
          </button>
          <button
            className={'btn ' + (confirmState?.danger ? 'btn-danger' : 'btn-gold')}
            onClick={() => close(true)}
            data-autofocus
          >
            {confirmState?.confirmText || tc.yes}
          </button>
        </div>
      </Modal>
      <div className="toasts" role="status" aria-live="polite">
        {toasts.map((t) => (
          <div key={t.id} className={'toast toast-' + t.kind}>
            {t.text}
          </div>
        ))}
      </div>
    </UiCtx.Provider>
  );
}

export function Spinner({ label }: { label?: string }) {
  const t = useT(common);
  return (
    <div className="spinner-wrap" role="status">
      <span className="spinner" aria-hidden="true" />
      <span className="sr-only">{label || t.loading}</span>
    </div>
  );
}

/** Lietotāja teksts → tikai teksts; saite klikšķināma tikai, ja sākas ar http(s):// */
export function LinkOrText({ value }: { value: string | null | undefined }) {
  const tc = useT(common);
  if (!value) return <span className="muted">—</span>;
  const v = value.trim();
  if (/^https?:\/\/\S+$/i.test(v)) {
    let label = v;
    try {
      const u = new URL(v);
      label = u.hostname.replace(/^www\./, '') + (u.pathname.length > 1 ? u.pathname : '');
      if (label.length > 42) label = label.slice(0, 40) + '…';
    } catch {
      /* atstājam kā ir */
    }
    return (
      <a href={v} target="_blank" rel="noopener noreferrer nofollow" className="ext-link">
        {label} <span aria-hidden="true">↗</span>
        <span className="sr-only">{tc.newTab}</span>
      </a>
    );
  }
  // Teksts, kurā var būt saites: saites padarām klikšķināmas, pārējo rādām kā tekstu
  const parts = v.split(/(https?:\/\/\S+)/gi);
  return (
    <span className="pre-wrap">
      {parts.map((p, i) =>
        /^https?:\/\//i.test(p) ? (
          <a key={i} href={p} target="_blank" rel="noopener noreferrer nofollow" className="ext-link">
            {p.length > 40 ? p.slice(0, 38) + '…' : p}
          </a>
        ) : (
          <span key={i}>{p}</span>
        ),
      )}
    </span>
  );
}

/** Automātiski augošs teksta lauks */
export function AutoTextarea(props: React.TextareaHTMLAttributes<HTMLTextAreaElement>) {
  const ref = useRef<HTMLTextAreaElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = Math.max(44, el.scrollHeight + 2) + 'px';
  }, [props.value]);
  return <textarea rows={1} {...props} ref={ref} />;
}

export function formatDate(iso: string) {
  return fmtDate(iso, getLang());
}
