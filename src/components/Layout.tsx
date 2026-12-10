import { createContext, useContext, useEffect, useState } from 'react';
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

const NAV = [
  { to: '/', label: 'Dāvanu saraksts', end: true },
  { to: '/par-koko', label: 'Par Koko' },
  { to: '/aizejosais-gads', label: 'Aizejošais gads' },
  { to: '/nakamais-gads', label: 'Nākamais gads' },
  { to: '/gada-balvas', label: 'Gada balvas' },
  { to: '/laimes-liesana', label: 'Laimes liešana' },
  { to: '/velejumu-siena', label: 'Vēlējumu siena' },
];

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
    const t = setTimeout(() => document.querySelector<HTMLElement>('#mobile-menu [data-autofocus]')?.focus(), 30);
    const mq = window.matchMedia('(min-width: 1381px)');
    const onMq = () => mq.matches && setMenuOpen(false);
    mq.addEventListener('change', onMq);
    return () => {
      clearTimeout(t);
      bs.position = '';
      bs.top = '';
      bs.left = '';
      bs.right = '';
      bs.width = '';
      window.scrollTo({ top: y, behavior: 'instant' as ScrollBehavior });
      document.removeEventListener('keydown', onKey);
      mq.removeEventListener('change', onMq);
    };
  }, [menuOpen]);

  const toggleSnow = () => {
    setSnow((s) => {
      localStorage.setItem('koko-snow', s ? '0' : '1');
      return !s;
    });
  };

  const doSignOut = async () => {
    const ok = await confirm({ title: 'Iziet no profila?', text: 'Lai atkal ieietu, vajadzēs rūķa vārdu un paroli.', confirmText: 'Iziet' });
    if (!ok) return;
    await signOut();
    toast('Uz redzēšanos, rūķi! 👋', 'info');
  };

  return (
    <AppCtx.Provider value={{ openRegister: () => setRegisterOpen(true) }}>
      <a href="#main" className="skip-link" onClick={(e) => { e.preventDefault(); document.getElementById('main')?.focus(); }}>
        Pāriet uz saturu
      </a>
      <Snow enabled={snow} />
      <header className="site-header">
        <div className="header-inner">
          <Link to="/" className="logo-link" aria-label="KokoTeam New Year 2027 — sākums">
            <Logo />
          </Link>
          <nav className="main-nav" aria-label="Galvenā izvēlne">
            <ul className="nav-pill">
              {NAV.map((n) => (
                <li key={n.to}>
                  <NavLink to={n.to} end={n.end}>
                    {n.label}
                  </NavLink>
                </li>
              ))}
            </ul>
          </nav>
          <div className="header-actions">
            <button
              className="icon-btn"
              onClick={toggleSnow}
              aria-pressed={snow}
              title={snow ? 'Izslēgt sniegu' : 'Ieslēgt sniegu'}
              aria-label={snow ? 'Izslēgt sniegu' : 'Ieslēgt sniegu'}
            >
              {snow ? '❄️' : '🌙'}
            </button>
            {session ? (
              <>
                <Link to="/profils" className="user-chip" title="Mans profils">
                  <ElfAvatar url={account?.avatar_url} name={account?.elf_name || ''} size={34} />
                  <span className="user-chip-name">{account?.elf_name || 'Mans profils'}</span>
                </Link>
                <button className="btn btn-ghost btn-sm hide-xs" onClick={doSignOut}>
                  Iziet
                </button>
              </>
            ) : (
              <>
                <Link to="/profils" className="btn btn-ghost btn-sm">
                  Mans profils
                </Link>
                <button className="btn btn-gold btn-sm hide-xs" onClick={() => setRegisterOpen(true)}>
                  Reģistrēties
                </button>
              </>
            )}
            <button
              className="icon-btn burger"
              aria-label={menuOpen ? 'Aizvērt izvēlni' : 'Atvērt izvēlni'}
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
            <nav id="mobile-menu" className="mobile-menu" aria-label="Galvenā izvēlne">
              <div className="mobile-menu-top">
                <span className="mobile-menu-title">Izvēlne</span>
                <button className="icon-btn" onClick={() => setMenuOpen(false)} aria-label="Aizvērt izvēlni" data-autofocus>
                  ✕
                </button>
              </div>
              <ul className="mobile-menu-list">
                {NAV.map((n) => (
                  <li key={n.to}>
                    <NavLink to={n.to} end={n.end} onClick={() => setMenuOpen(false)}>
                      {n.label}
                    </NavLink>
                  </li>
                ))}
              </ul>
              <div className="mobile-menu-actions">
                {session ? (
                  <>
                    <Link to="/profils" className="btn btn-ghost" onClick={() => setMenuOpen(false)}>
                      Mans profils
                    </Link>
                    <button className="btn btn-ghost" onClick={() => { setMenuOpen(false); void doSignOut(); }}>
                      Iziet
                    </button>
                  </>
                ) : (
                  <>
                    <button className="btn btn-gold" onClick={() => { setMenuOpen(false); setRegisterOpen(true); }}>
                      Reģistrēties →
                    </button>
                    <Link to="/profils" className="btn btn-ghost" onClick={() => setMenuOpen(false)}>
                      Ieiet (Mans profils)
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
          ⚠️ Supabase vēl nav pieslēgts (trūkst VITE_SUPABASE_URL / VITE_SUPABASE_ANON_KEY). Skatīt SETUP.md.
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
            <strong>KokoTeam</strong> · New Year 2027 · Ar mīlestību taisīts ģimenei
          </p>
          {session && (
            <button className="btn btn-ghost btn-sm show-xs" onClick={doSignOut}>
              Iziet no profila
            </button>
          )}
        </div>
      </footer>
      <RegistrationModal open={registerOpen} onClose={() => setRegisterOpen(false)} />
    </AppCtx.Provider>
  );
}
