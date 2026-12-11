/* =========================================================
   Valodas (LV / RU). Visi lapas teksti glabājas mapē src/i18n:
   katrs fails eksportē { lv, ru }, kur ru ir tieši tādas pašas
   formas objekts kā lv (TypeScript to pārbauda).
   ========================================================= */
import { createContext, ReactNode, useCallback, useContext, useEffect, useState } from 'react';

export type Lang = 'lv' | 'ru';
export type Dict<T> = { lv: T; ru: T };

const KEY = 'koko-lang';
let current: Lang = readStored();

function readStored(): Lang {
  try {
    return localStorage.getItem(KEY) === 'ru' ? 'ru' : 'lv';
  } catch {
    return 'lv';
  }
}

/** Pašreizējā valoda kodam ārpus React komponentēm (piem., kļūdu teksti). */
export function getLang(): Lang {
  return current;
}

const LangCtx = createContext<{ lang: Lang; setLang: (l: Lang) => void }>({ lang: 'lv', setLang: () => {} });

const META: Dict<{ title: string; description: string }> = {
  lv: { title: 'KokoTeam · New Year 2027', description: 'KokoTeam ģimenes Jaungada vēlmju saraksti un slepenie rūķi' },
  ru: { title: 'KokoTeam · New Year 2027', description: 'Новогодние списки желаний и тайные эльфы семьи KokoTeam' },
};

export function LangProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>(current);
  const setLang = useCallback((l: Lang) => {
    current = l;
    try {
      localStorage.setItem(KEY, l);
    } catch {
      /* privātais režīms u. tml. — vienkārši neatceramies */
    }
    setLangState(l);
  }, []);
  useEffect(() => {
    current = lang;
    document.documentElement.lang = lang;
    document.title = META[lang].title;
    document.querySelector('meta[name="description"]')?.setAttribute('content', META[lang].description);
  }, [lang]);
  return <LangCtx.Provider value={{ lang, setLang }}>{children}</LangCtx.Provider>;
}

export function useLang() {
  return useContext(LangCtx);
}

/** Teksti pašreizējā valodā: const t = useT(dict); */
export function useT<T>(dict: Dict<T>): T {
  return dict[useContext(LangCtx).lang];
}

/** Tas pats bez hook (tikai tur, kur hook nevar izmantot). */
export function tr<T>(dict: Dict<T>): T {
  return dict[current];
}

/** Latviešu: 1, 21, 31… (ne 11) → vienskaitlis */
export function lvPlural(n: number, one: string, many: string) {
  return n % 10 === 1 && n % 100 !== 11 ? one : many;
}
/** Krievu: 1, 21… → one; 2–4, 22–24… → few; 0, 5–20, 25–30… → many */
export function ruPlural(n: number, one: string, few: string, many: string) {
  const m10 = n % 10;
  const m100 = n % 100;
  if (m10 === 1 && m100 !== 11) return one;
  if (m10 >= 2 && m10 <= 4 && (m100 < 12 || m100 > 14)) return few;
  return many;
}
export type PluralForms = { lv: [string, string]; ru: [string, string, string] };
export function plural(lang: Lang, n: number, f: PluralForms) {
  return lang === 'ru' ? ruPlural(n, ...f.ru) : lvPlural(n, ...f.lv);
}

const LOCALE: Record<Lang, string> = { lv: 'lv-LV', ru: 'ru-RU' };
/** Datums valodas formātā, piem., "31. decembris, 22:00" / "31 декабря, 22:00" */
export function fmtDate(d: string | number | Date, lang: Lang, opts: Intl.DateTimeFormatOptions = { day: 'numeric', month: 'long', year: 'numeric' }) {
  try {
    return new Date(d).toLocaleDateString(LOCALE[lang], { timeZone: 'Europe/Riga', ...opts });
  } catch {
    return String(d).slice(0, 10);
  }
}

/** Ģimenes locekļa vārds izvēlētajā valodā (krieviski, ja ir ievadīts). */
export function memberName(m: { display_name: string; display_name_ru?: string | null } | null | undefined, lang: Lang): string {
  if (!m) return '';
  return lang === 'ru' && m.display_name_ru ? m.display_name_ru : m.display_name;
}
