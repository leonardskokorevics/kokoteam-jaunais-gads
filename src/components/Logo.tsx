export function Logo() {
  return (
    <span className="logo">
      <svg className="logo-mark" viewBox="0 0 48 48" aria-hidden="true">
        <defs>
          <linearGradient id="lg-tree" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#3fae7a" />
            <stop offset="1" stopColor="#1d6b4c" />
          </linearGradient>
        </defs>
        <path d="M24 6 L35 22 H29 L38 34 H10 L19 22 H13 Z" fill="url(#lg-tree)" />
        <path d="M14 30 Q24 26 34 30" stroke="#fff" strokeWidth="1.6" fill="none" opacity=".85" />
        <path d="M17 20 Q24 17 31 20" stroke="#fff" strokeWidth="1.4" fill="none" opacity=".75" />
        <rect x="21" y="34" width="6" height="7" rx="1.5" fill="#8a5a2b" />
        <path d="M24 1.5 l1.9 3.9 4.3.6-3.1 3 .7 4.3-3.8-2-3.8 2 .7-4.3-3.1-3 4.3-.6z" fill="#f5c451" />
        <circle cx="18" cy="27" r="1.6" fill="#e5484d" />
        <circle cx="29" cy="25" r="1.6" fill="#f5c451" />
        <circle cx="25" cy="31" r="1.6" fill="#e5484d" />
      </svg>
      <span className="logo-text">
        <span className="logo-name">
          Koko<span className="gold">Team</span>
        </span>
        <span className="logo-sub">New Year 2027</span>
      </span>
    </span>
  );
}
