import { useMemo, useState } from 'react';
import { useAuth } from '../lib/AuthContext';
import { Modal, useUi } from '../lib/ui';
import { addWish, errorText } from '../lib/data';
import { ElfAvatar } from './ElfAvatar';

const MONTHS = ['janvāris', 'februāris', 'marts', 'aprīlis', 'maijs', 'jūnijs', 'jūlijs', 'augusts', 'septembris', 'oktobris', 'novembris', 'decembris'];
const DAYS_IN = [31, 29, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];

export const YEAR_TEXTS: Record<number, { name: string; text: string; tip: string }> = {
  1: {
    name: 'Jaunu sākumu gads',
    text: 'Tev 2027. gads atver jaunas durvis — un tu būsi tas, kurš pirmais pa tām ieies. Idejas nāks viegli, un drosme tās īstenot arī. Tas ir lielisks laiks iesākt to, ko sen atliki: hobiju, ceļojumu vai jaunu ģimenes tradīciju. Citi sekos tavam piemēram!',
    tip: 'Uzraksti trīs lietas, ko gribi iesākt, un pirmo izdari jau janvārī.',
  },
  2: {
    name: 'Sadarbības un sirsnības gads',
    text: 'Tavs 2027. gads būs par kopā būšanu. Labākie brīži piedzīvos sarunās, kopīgās vakariņās un darbos, ko dari kopā ar citiem. Tava spēja saklausīt un samierināt šogad būs īsta superspēja. Gads, kad mazi, sirsnīgi žesti atnāks atpakaļ ar uzviju.',
    tip: 'Reizi mēnesī sarīko kopīgu vakaru — galda spēles, pankūkas vai vienkārši sarunas.',
  },
  3: {
    name: 'Prieka un radošuma gads',
    text: 'Tavs 2027. gads būs jautrs, krāsains un pilns ar smiekliem. Radošums plūdīs pats no sevis: zīmē, dziedi, raksti, cep vai izdomā jaunus jokus. Tavs labais garastāvoklis būs lipīgs, un ap tevi pulcēsies cilvēki. Ļauj sev spēlēties!',
    tip: 'Sāc „prieka burciņu”: katru nedēļu ieliec zīmīti ar kaut ko jauku, kas notika.',
  },
  4: {
    name: 'Stabilu pamatu gads',
    text: 'Tavs 2027. gads būs par to, lai uzbūvētu ko paliekošu. Soli pa solim tu sakārtosi to, kas svarīgs — mājās, darbā vai mācībās —, un gada beigās būsi lepns par paveikto. Pacietība un neatlaidība šogad nesīs saldākos augļus. Tu būsi ģimenes klints!',
    tip: 'Izvēlies vienu lielu mērķi un sadali to mazos, ikmēneša soļos.',
  },
  5: {
    name: 'Piedzīvojumu un pārmaiņu gads',
    text: 'Tavs 2027. gads būs kustīgs un pārsteigumiem bagāts! Gaidāmi ceļojumi, jaunas vietas, jauni cilvēki un negaidītas iespējas. Esi atvērts — tieši spontānie lēmumi šogad var izrādīties labākie. Gads, par kuru būs ko stāstīt pie Jaungada galda.',
    tip: 'Reizi mēnesī izmēģini kaut ko pilnīgi jaunu — ēdienu, vietu vai nodarbi.',
  },
  6: {
    name: 'Mājas un mīlestības gads',
    text: 'Tavs 2027. gads griezīsies ap mājām, ģimeni un tuvajiem. Tu būsi tas, kurš rūpējas, sasilda un saved visus kopā. Mājās būs daudz siltu brīžu, un sirds būs pilna. Rūpes par citiem šogad atgriezīsies pie tevis kā liels apskāviens.',
    tip: 'Atrodi laiku arī rūpēm par sevi — siltai tējai un labai grāmatai.',
  },
  7: {
    name: 'Gudrības un atklājumu gads',
    text: 'Tavs 2027. gads aicinās mācīties, lasīt, jautāt un atklāt. Tu ieraudzīsi lietas, kuras citi palaiž garām, un tava intuīcija būs ļoti precīza. Klusie brīži šogad būs tikpat vērtīgi kā skaļās ballītes. Gads, kad atradīsi atbildes uz sen uzdotiem jautājumiem.',
    tip: 'Izvēlies vienu tēmu, par kuru gribi uzzināt vairāk, un izpēti to līdz galam.',
  },
  8: {
    name: 'Panākumu un pārpilnības gads',
    text: 'Tavs 2027. gads būs ražīgs un spēcīgs! Darbs un pūles šogad tiks pamanītas, un panākumi nāks gan lielās, gan mazās lietās. Tev būs enerģija vadīt un iedvesmot citus. Gads, kad drosmīgi plāni pārvēršas īstos rezultātos.',
    tip: 'Svini katru uzvaru, arī mazo, — un padalies priekā ar ģimeni.',
  },
  9: {
    name: 'Piepildījuma un pateicības gads',
    text: 'Tavs 2027. gads būs par piepildījumu un dāsnumu. Tu noslēgsi iesāktās lietas un atbrīvosi vietu jaunam. Palīdzot citiem, tu saņemsi vairāk, nekā gaidīji. Gads, kad sirds ir plaša un apkārt ir daudz pateicības.',
    tip: 'Uzdāvini kādam savu laiku — tā ir vērtīgākā dāvana.',
  },
  11: {
    name: 'Meistarskaitlis: iedvesmas un intuīcijas gads',
    text: 'Tev 2027. gadā iekšējā balss runās īpaši skaidri. Pēkšņas idejas, spilgti sapņi un „es vienkārši zinu” brīži šogad būs biežāki nekā parasti. Tu iedvesmosi citus pat to nemanot. Gads, kad ticēt sev ir labākais padoms.',
    tip: 'Turi pie gultas piezīmju grāmatiņu — labākās idejas nāk negaidīti.',
  },
  22: {
    name: 'Meistarskaitlis: lielo sapņu īstenotāja gads',
    text: 'Tev 2027. gads ir retais gads, kad lieli sapņi kļūst par plāniem, bet plāni — par realitāti. Tu spēsi apvienot lielas idejas ar praktisku darbu. Citi nāks pēc padoma, un tavs paveiktais priecēs visu ģimeni. Domā lieli — šogad tas izdosies!',
    tip: 'Uzzīmē savu sapņu karti un pakar to redzamā vietā.',
  },
};

function digits(n: number) {
  return String(n).split('').map(Number);
}
const sum = (a: number[]) => a.reduce((x, y) => x + y, 0);

/** Aprēķina personīgo gadu: dienas, mēneša un 2027 cipari; reducē līdz 1–9, apstājoties pie 11 un 22. */
export function personalYear(day: number, month: number) {
  const parts = [digits(day), digits(month), [2, 0, 2, 7]];
  let n = sum(parts.flat());
  const steps: string[] = [`${parts.map((p) => p.join('+')).join(' + ')} = ${n}`];
  while (n > 9 && n !== 11 && n !== 22) {
    const d = digits(n);
    const next = sum(d);
    steps.push(`${d.join('+')} = ${next}`);
    n = next;
  }
  return { result: n, steps, master: n === 11 || n === 22 };
}

export function NumerologyCalc() {
  const { session, account } = useAuth();
  const { toast } = useUi();
  const [day, setDay] = useState('');
  const [month, setMonth] = useState('');
  const [res, setRes] = useState<{ day: number; month: number; result: number; steps: string[]; master: boolean } | null>(null);
  const [run, setRun] = useState(0);
  const [preview, setPreview] = useState(false);
  const [busy, setBusy] = useState(false);
  const [pinned, setPinned] = useState(false);

  const maxDay = month ? DAYS_IN[Number(month) - 1] : 31;
  const days = useMemo(() => Array.from({ length: maxDay }, (_, i) => i + 1), [maxDay]);

  const calc = () => {
    const d = Number(day);
    const m = Number(month);
    if (!d || !m) return;
    setRes({ day: d, month: m, ...personalYear(d, m) });
    setRun((r) => r + 1);
    setPinned(false);
  };
  const reset = () => {
    setRes(null);
    setDay('');
    setMonth('');
    setPinned(false);
  };

  const info = res ? YEAR_TEXTS[res.result] : null;

  const pin = async () => {
    if (!info) return;
    setBusy(true);
    try {
      await addWish(info.text, 'astro');
      setPinned(true);
      setPreview(false);
      toast('Novēlējums piesprausts vēlējumu sienai! ✨');
    } catch (e) {
      toast(errorText(e), 'error');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="numcalc glass-soft">
      <h3 className="numcalc-title">Tavs personīgais 2027. gads</h3>
      {!res ? (
        <form
          className="numcalc-form"
          onSubmit={(e) => {
            e.preventDefault();
            calc();
          }}
        >
          <label className="field">
            <span className="field-label">Diena</span>
            <select value={day} onChange={(e) => setDay(e.target.value)} required>
              <option value="">—</option>
              {days.map((d) => (
                <option key={d} value={d}>
                  {d}.
                </option>
              ))}
            </select>
          </label>
          <label className="field">
            <span className="field-label">Mēnesis</span>
            <select
              value={month}
              onChange={(e) => {
                setMonth(e.target.value);
                if (Number(day) > DAYS_IN[Number(e.target.value) - 1]) setDay('');
              }}
              required
            >
              <option value="">—</option>
              {MONTHS.map((m, i) => (
                <option key={m} value={i + 1}>
                  {m}
                </option>
              ))}
            </select>
          </label>
          <button className="btn btn-gold" disabled={!day || !month}>
            Uzzināt manu gadu
          </button>
        </form>
      ) : (
        <div className="numcalc-result" key={run}>
          <p className="numcalc-steps" aria-label="Aprēķins">
            <span className="step" style={{ animationDelay: '0s' }}>
              {res.day}. {MONTHS[res.month - 1]} →
            </span>{' '}
            {res.steps.map((s, i) => (
              <span key={i} className="step" style={{ animationDelay: `${0.5 + i * 0.6}s` }}>
                {i > 0 && '→ '}
                {i === res.steps.length - 1 ? (
                  <>
                    {s.replace(/= \d+$/, '= ')}
                    <strong className="gold">{res.result}</strong>
                  </>
                ) : (
                  s
                )}{' '}
              </span>
            ))}
          </p>
          <div className="numcalc-out" style={{ animationDelay: `${0.6 + res.steps.length * 0.6}s` }}>
            <div className={'numcalc-big' + (res.master ? ' master' : '')}>{res.result}</div>
            <div>
              <h4 className="numcalc-name">
                {res.result}: {info!.name}
              </h4>
              <p>{info!.text}</p>
              <p className="numcalc-tip">
                <strong>KokoTeam padoms:</strong> {info!.tip}
              </p>
            </div>
          </div>
          <div className="numcalc-actions">
            <button className="btn btn-ghost btn-sm" onClick={reset}>
              Izmēģināt citu datumu
            </button>
            {session && !pinned && (
              <button className="btn btn-gold btn-sm" onClick={() => setPreview(true)}>
                Piespraust vēlējumu sienai
              </button>
            )}
            {pinned && (
              <a className="btn btn-ghost btn-sm" href="#/velejumu-siena">
                ✓ Piesprausts — skatīt sienu
              </a>
            )}
          </div>
        </div>
      )}
      <p className="numcalc-fine">Tikai izklaidei. Datums netiek nekur saglabāts — viss aprēķins notiek tavā pārlūkā.</p>

      <Modal open={preview} onClose={() => setPreview(false)} title="Piespraust vēlējumu sienai?">
        <p className="hint">Tā kartīte izskatīsies sienā. Dzimšanas datums un skaitlis netiks rādīti.</p>
        {info && <AstroCardPreview elfName={account?.elf_name || 'rūķa'} avatar={account?.avatar_url || null} text={info.text} />}
        <div className="modal-actions">
          <button className="btn btn-ghost" onClick={() => setPreview(false)}>
            Atcelt
          </button>
          <button className="btn btn-gold" onClick={() => void pin()} disabled={busy}>
            {busy ? 'Piesprauž…' : 'Jā, piespraust'}
          </button>
        </div>
      </Modal>
    </div>
  );
}

export function AstroStar() {
  return (
    <svg viewBox="0 0 32 32" width="28" height="28" aria-hidden="true" className="astro-icon">
      <path d="M20 4a12 12 0 1 0 8 19A10 10 0 0 1 20 4z" fill="#f5c451" opacity=".9" />
      <path d="M24 8l1 2.4 2.5.4-1.8 1.7.4 2.5L24 13.8 21.9 15l.4-2.5-1.8-1.7 2.5-.4z" fill="#fff3c4" />
    </svg>
  );
}

/** Astrologa kartītes saturs (vēlējumu sienā un priekšskatījumā). Nerāda datumu, aprēķinu vai skaitli. */
export function AstroNoteBody({ elfName, avatar, text }: { elfName: string; avatar: string | null | undefined; text: string }) {
  return (
    <>
      <div className="astro-head">
        <ElfAvatar url={avatar} name={elfName} size={44} />
        <strong className="astro-title">Novēlējums {elfName} no astrologa</strong>
        <AstroStar />
      </div>
      <blockquote className="astro-quote pre-wrap">{text}</blockquote>
    </>
  );
}

export function AstroCardPreview({ elfName, avatar, text }: { elfName: string; avatar: string | null; text: string }) {
  return (
    <div className="note note-astro note-preview">
      <span className="pin" aria-hidden="true" />
      <AstroNoteBody elfName={elfName} avatar={avatar} text={text} />
    </div>
  );
}
