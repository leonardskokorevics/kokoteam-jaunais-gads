import { createContext, useCallback, useContext, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { NavLink, Outlet, useLocation, Link } from 'react-router-dom';
import { Logo } from './Logo';
import { Snow } from './Snow';
import { Snowman, TreeRow } from './Art';
import { ElfAvatar } from './ElfAvatar';
import { useAuth } from '../lib/AuthContext';
import { useUi } from '../lib/ui';
import { isConfigured } from '../lib/supabase';
import { RegistrationModal } from './Registration';
import { Lang, useLang, useT } from '../i18n';
import common from '../i18n/common';

const NAV: { to: string; key: keyof (typeof common)['lv']['nav']; end?: boolean }[] = [
  { to: '/', key: 'home', end: true },
  { to: '/par-koko', key: 'about' },
  { to: '/aizejosais-gads', key: 'year2026' },
  { to: '/nakamais-gads', key: 'year2027' },
  { to: '/gada-balvas', key: 'awards' },
  { to: '/laimes-liesana', key: 'tin' },
  { to: '/velejumu-siena', key: 'wishes' },
];

/** LV | RU valodas pārslēdzējs */
export function LangSwitch({ className = '' }: { className?: string }) {
  const { lang, setLang } = useLang();
  const t = useT(common);
  const btn = (l: Lang, label: string) => (
    <button type="button" className={'lang-btn' + (lang === l ? ' active' : '')} aria-pressed={lang === l} lang={l} onClick={() => setLang(l)}>
      {label}
    </button>
  );
  return (
    <div className={'lang-switch ' + className} role="group" aria-label={t.langGroup}>
      {btn('lv', 'LV')}
      <span className="lang-sep" aria-hidden="true">
        |
      </span>
      {btn('ru', 'RU')}
    </div>
  );
}

interface AppUi {
  openRegister: () => void;
}
const AppCtx = createContext<AppUi>({ openRegister: () => {} });
export const useApp = () => useContext(AppCtx);

function reducedMotion() {
  return typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export function Layout() {
  const { session, account, signOut } = useAuth();
  const { confirm, toast } = useUi();
  const [menuOpen, setMenuOpen] = useState(false);
  const [registerOpen, setRegisterOpen] = useState(false);
  const [snow, setSnow] = useState(() => {
    const saved = localStorage.getItem('koko-snow');
    if (saved) return saved === '1';
    return !reducedMotion();
  });
  const loc = useLocation();
  const t = useT(common);
  const { lang } = useLang();

  // Ja izvēlne galvenē neietilpst (krieviski teksti garāki), rādām "hamburgeru".
  const innerRef = useRef<HTMLDivElement>(null);
  const need = useRef(0);
  const [compact, setCompact] = useState(() => typeof window !== 'undefined' && window.innerWidth <= 900);
  const measure = useCallback(() => {
    const el = innerRef.current;
    if (!el) return;
    if (window.innerWidth <= 900) {
      setCompact(true);
      return;
    }
    setCompact((c) => {
      if (!c) {
        if (el.scrollWidth > el.clientWidth + 1) {
          need.current = el.scrollWidth;
          return true;
        }
        return false;
      }
      return el.clientWidth < need.current;
    });
  }, []);
  // pēc valodas / ieiešanas maiņas mērām no jauna pilno galveni
  useLayoutEffect(() => {
    need.current = 0;
    setCompact(window.innerWidth <= 900);
  }, [lang, session, account?.elf_name]);
  useLayoutEffect(measure);
  useEffect(() => {
    window.addEventListener('resize', measure);
    document.fonts?.ready.then(() => {
      need.current = 0;
      setCompact(window.innerWidth <= 900);
    });
    return () => window.removeEventListener('resize', measure);
  }, [measure]);
  useEffect(() => {
    if (!compact) setMenuOpen(false);
  }, [compact]);

  useEffect(() => {
    setMenuOpen(false);
    window.scrollTo({ top: 0 });
  }, [loc.pathname]);

  useEffect(() => {
    if (!menuOpen) return;
    // ritināšanas bloķēšana, kas strādā arī iOS Safari
    const y = window.scrollY;
    const bs = document.body.style;
    bs.position = 'fixed';
    bs.top = `-${y}px`;
    bs.left = '0';
    bs.right = '0';
    bs.width = '100%';
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setMenuOpen(false);
    document.addEventListener('keydown', onKey);
    const tm = setTimeout(() => document.querySelector<HTMLElement>('#mobile-menu [data-autofocus]')?.focus(), 30);
    return () => {
      clearTimeout(tm);
      bs.position = '';
      bs.top = '';
      bs.left = '';
      bs.right = '';
      bs.width = '';
      window.scrollTo({ top: y, behavior: 'instant' as ScrollBehavior });
      document.removeEventListener('keydown', onKey);
    };
  }, [menuOpen]);

  const toggleSnow = () => {
    setSnow((s) => {
      localStorage.setItem('koko-snow', s ? '0' : '1');
      return !s;
    });
  };

  const doSignOut = async () => {
    const ok = await confirm({ title: t.logoutConfirm.title, text: t.logoutConfirm.text, confirmText: t.logoutConfirm.confirm, cancelText: t.cancel });
    if (!ok) return;
    await signOut();
    toast(t.bye, 'info');
  };

  return (
    <AppCtx.Provider value={{ openRegister: () => setRegisterOpen(true) }}>
      <a href="#main" className="skip-link" onClick={(e) => { e.preventDefault(); document.getElementById('main')?.focus(); }}>
        {t.skip}
      </a>
      <Snow enabled={snow} />
      <header className={'site-header' + (compact ? ' compact' : '')}>
        <div className="header-inner" ref={innerRef}>
          <Link to="/" className="logo-link" aria-label={t.logoHome}>
            <Logo />
          </Link>
          <nav className="main-nav" aria-label={t.mainNav}>
            <ul className="nav-pill">
              {NAV.map((n) => (
                <li key={n.to}>
                  <NavLink to={n.to} end={n.end}>
                    {t.nav[n.key]}
                  </NavLink>
                </li>
              ))}
            </ul>
          </nav>
          <div className="header-actions">
            <LangSwitch className="header-lang" />
            <button
              className="icon-btn"
              onClick={toggleSnow}
              aria-pressed={snow}
              title={snow ? t.snowOff : t.snowOn}
              aria-label={snow ? t.snowOff : t.snowOn}
            >
              {snow ? '❄️' : '🌙'}
            </button>
            {session ? (
              <>
                <Link to="/profils" className="user-chip" title={t.myProfile}>
                  <ElfAvatar url={account?.avatar_url} name={account?.elf_name || ''} size={34} />
                  <span className="user-chip-name">{account?.elf_name || t.myProfile}</span>
                </Link>
                <button className="btn btn-ghost btn-sm hide-xs" onClick={doSignOut}>
                  {t.logout}
                </button>
              </>
            ) : (
              <>
                <Link to="/profils" className="btn btn-ghost btn-sm">
                  {t.myProfile}
                </Link>
                <button className="btn btn-gold btn-sm hide-xs" onClick={() => setRegisterOpen(true)}>
                  {t.register}
                </button>
              </>
            )}
            <button
              className="icon-btn burger"
              aria-label={menuOpen ? t.closeMenu : t.openMenu}
              aria-expanded={menuOpen}
              aria-controls="mobile-menu"
              onClick={() => setMenuOpen((o) => !o)}
            >
              <span className={'burger-lines' + (menuOpen ? ' x' : '')} aria-hidden="true">
                <span />
                <span />
                <span />
              </span>
            </button>
          </div>
        </div>
      </header>
      {menuOpen &&
        createPortal(
          <div className="mobile-menu-root">
            <div className="mobile-menu-overlay" onClick={() => setMenuOpen(false)} aria-hidden="true" />
            <nav id="mobile-menu" className="mobile-menu" aria-label={t.mainNav}>
              <LangSwitch className="menu-lang" />
              <div className="mobile-menu-top">
                <span className="mobile-menu-title">{t.menu}</span>
                <button className="icon-btn" onClick={() => setMenuOpen(false)} aria-label={t.closeMenu} data-autofocus>
                  ✕
                </button>
              </div>
              <ul className="mobile-menu-list">
                {NAV.map((n) => (
                  <li key={n.to}>
                    <NavLink to={n.to} end={n.end} onClick={() => setMenuOpen(false)}>
                      {t.nav[n.key]}
                    </NavLink>
                  </li>
                ))}
              </ul>
              <div className="mobile-menu-actions">
                {session ? (
                  <>
                    <Link to="/profils" className="btn btn-ghost" onClick={() => setMenuOpen(false)}>
                      {t.myProfile}
                    </Link>
                    <button className="btn btn-ghost" onClick={() => { setMenuOpen(false); void doSignOut(); }}>
                      {t.logout}
                    </button>
                  </>
                ) : (
                  <>
                    <button className="btn btn-gold" onClick={() => { setMenuOpen(false); setRegisterOpen(true); }}>
                      {t.registerArrow}
                    </button>
                    <Link to="/profils" className="btn btn-ghost" onClick={() => setMenuOpen(false)}>
                      {t.loginProfile}
                    </Link>
                  </>
                )}
              </div>
            </nav>
          </div>,
          document.body,
        )}
      {!isConfigured && (
        <div className="config-warning" role="alert">
          {t.configWarning}
        </div>
      )}
      <main id="main" tabIndex={-1}>
        <Outlet />
      </main>
      <footer className="site-footer">
        <TreeRow />
        <div className="footer-inner">
          <svg viewBox="0 0 120 190" width="54" height="86" aria-hidden="true">
            <Snowman x={60} y={186} s={0.95} />
          </svg>
          <p>
            <strong>KokoTeam</strong> · New Year 2027 · {t.footer}
          </p>
          {session && (
            <button className="btn btn-ghost btn-sm show-xs" onClick={doSignOut}>
              {t.logoutFooter}
            </button>
          )}
        </div>
      </footer>
      <RegistrationModal open={registerOpen} onClose={() => setRegisterOpen(false)} />
    </AppCtx.Provider>
  );
}
