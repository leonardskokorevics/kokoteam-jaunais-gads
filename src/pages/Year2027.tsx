import { Photo } from '../components/Photo';
import { FireGoat } from '../components/Art';

const EVENTS: [string, string, string][] = [
  ['17.–21. febr.', 'U19 pasaules čempionāts florbolā (vīriešiem)', 'Rīga, Latvija'],
  ['18. apr. un 2. maijs', 'Francijas prezidenta vēlēšanu 1. un 2. kārta', 'Francija'],
  ['14.–30. maijs', 'IIHF pasaules čempionāts hokejā (atklāšanas spēle 13. maijā)', 'Diseldorfa un Manheima, Vācija'],
  ['24. maijs – 6. jūn.', 'UEFA U17 Eiropas čempionāta finālturnīrs futbolā', 'Latvija'],
  ['24. jūn. – 25. jūl.', 'FIFA Pasaules kauss futbolā sievietēm', 'Brazīlija'],
  ['2. augusts', 'Pilns Saules aptumsums — „gadsimta aptumsums”', 'Spānija, Ziemeļāfrika, Ēģipte, Arābija'],
  ['1. okt. – 13. nov.', 'Pasaules kauss regbijā', 'Austrālija'],
  ['2. okt. – 21. nov.', 'ICC Pasaules kauss kriketā', 'Dienvidāfrika, Zimbabve, Namībija'],
  ['7.–11. okt.', '„Sing for Gold” pasaules koru kauss', 'Rīga, Latvija'],
];

export default function Year2027() {
  return (
    <article className="container section article">
      <header className="article-head">
        <p className="eyebrow">✦ KokoTeam žurnāls · Nākamais gads ✦</p>
        <h1 className="display-sm">
          2027: Ugunīgās <span className="gold">Kazas</span> gads
        </h1>
        <p className="lead">
          Pēc straujā Zirga nāk mierīgāka, sirsnīgāka un radošāka biedre — Kaza. Ko par 2027. gadu saka ķīniešu kalendārs, zvaigznes un skaitļi,
          un kas jau ir ierakstīts pasaules kalendārā? (Horoskopi — tradīcijai un jautrībai, nevis zinātnei.)
        </p>
      </header>

      <figure className="article-figure">
        <Photo name="goat.webp" alt="Mīlīga, gudra kaza ar sarkanu šalli uz sniegota kalna" fallback={<FireGoat />} />
        <figcaption>Ugunīgā Kaza — laipnība, radošums un harmonija.</figcaption>
      </figure>

      <div className="chapter-grid">
        <section className="chapter glass">
          <span className="chapter-icon" aria-hidden="true">🐐</span>
          <h2 className="h3">Ķīniešu horoskops</h2>
          <p>
            2027. ir <strong>Ugunīgās Kazas</strong> (arī Aitas) gads — Yin Uguns, ķīniski 丁未 (<em>Ding Wei</em>). Tas ilgs no{' '}
            <strong>2027. gada 6. februāra līdz 2028. gada 25. janvārim</strong>. Iepriekšējais Ugunīgās Kazas gads bija 1967.
          </p>
          <p>
            Kaza simbolizē laipnību, radošumu, līdzjūtību un harmoniju. Pēc ugunīgā Zirga skrējiena tas izklausās pēc ļoti pelnītas atelpas.
          </p>
          <div className="lucky">
            <div>
              <span className="lucky-label">Laimīgās krāsas</span>
              <span className="swatches">
                <span style={{ background: '#e5484d' }} title="sarkana" />
                <span style={{ background: '#f08a24' }} title="oranža" />
                <span style={{ background: '#f5c451' }} title="dzeltena" />
                <span style={{ background: '#8a5a2b' }} title="brūna" />
              </span>
              <span className="hint">sarkana, oranža, dzeltena, brūna</span>
            </div>
            <div>
              <span className="lucky-label">Laimīgie skaitļi</span>
              <span className="lucky-nums">
                <b>2</b>
                <b>5</b>
                <b>7</b>
              </span>
            </div>
          </div>
        </section>

        <section className="chapter glass">
          <span className="chapter-icon" aria-hidden="true">✨</span>
          <h2 className="h3">Astroloģija</h2>
          <p>
            Saturns un Neptūns turpina ceļu Auna zīmē. Astrologi saka, ka 2027. būs pirmais gads, kad 2026. gadā „iesētais” sāks nest redzamus
            augļus.
          </p>
          <p>
            Jupiters Lauvā paliks līdz aptuveni <strong>26. jūlijam</strong>, tad pāries uz Jaunavu — no lieliem radošiem sapņiem uz praktiskiem
            uzlabojumiem. Jupitera un Saturna trigoni ap <strong>3. aprīli</strong> un <strong>11. jūliju</strong> astrologu valodā nozīmē
            radošuma un struktūras savienību.
          </p>
          <div className="fact-box">
            <strong>Īsts astronomisks notikums:</strong> <strong>2. augustā</strong> būs pilns Saules aptumsums (astrologi atzīmē, ka Lauvas zīmē).
            Pilnā fāze būs redzama Spānijas dienvidos, Gibraltārā, Marokā, Alžīrijā, Tunisijā, Lībijā, Ēģiptē, Saūda Arābijā, Jemenā un Somālijā.
            Garākā pilnā fāze — <strong>6 min 23 s</strong> — būs netālu no Luksoras Ēģiptē. Latvijā pilnā fāze nebūs redzama.
          </div>
        </section>

        <section className="chapter glass gold-chapter">
          <span className="chapter-icon" aria-hidden="true">🔢</span>
          <h2 className="h3">Numeroloģija</h2>
          <p className="big-number">
            2 + 0 + 2 + 7 = <span className="gold">11</span> → 2
          </p>
          <p>
            Numerologi īpaši priecājas par <strong>meistarskaitli 11</strong> — intuīcija un iedvesma. Tas reducējas uz <strong>2</strong>:
            partnerība, sadarbība, līdzsvars. Ideāls gads ģimenei un komandai — tātad <strong>KokoTeam</strong>!
          </p>
        </section>

        <section className="chapter glass wide">
          <span className="chapter-icon" aria-hidden="true">📅</span>
          <h2 className="h3">Ko jau zinām par 2027</h2>
          <p>Daži notikumi, kas jau ir ieplānoti pasaules kalendārā:</p>
          <ul className="event-list">
            {EVENTS.map(([d, t, w]) => (
              <li key={t}>
                <span className="ev-date">{d}</span>
                <span className="ev-title">{t}</span>
                <span className="ev-where">{w}</span>
              </li>
            ))}
          </ul>
          <p className="hint">Datumi pēc organizatoru publicētās informācijas 2026. gada decembrī; tie vēl var mainīties.</p>
        </section>

        <section className="chapter glass wide placeholder-chapter">
          <span className="chapter-icon" aria-hidden="true">🌍</span>
          <h2 className="h3">Ģeopolitiskās prognozes 2027</h2>
          <p>
            Gada sākumā analītiķi publicēs jaunās prognozes — piemēram, Eurasia Group ikgadējais ziņojums „Top Risks 2027” parasti iznāk janvāra
            pirmajās dienās. Tiklīdz tas būs publicēts, papildināsim šo nodaļu.
          </p>
          <p className="muted">🕰️ Šī vieta gaida janvāri…</p>
        </section>

        <section className="chapter glass">
          <span className="chapter-icon" aria-hidden="true">🎁</span>
          <h2 className="h3">Ko mums vēl Kaza</h2>
          <ul className="belief-list">
            <li>Esi laipns — tas ir lētākais un skaistākais dāvanu papīrs.</li>
            <li>Kāp kalnos lēnām: kazas arī netiek virsotnē vienā lēcienā.</li>
            <li>Dari kopā: 11 → 2 nozīmē, ka divatā viss izdodas labāk.</li>
            <li>Ēd zaļumus (un pankūkas — tas ir Koko likums).</li>
          </ul>
        </section>
      </div>

      <footer className="sources">
        <h2>Avoti</h2>
        <ul>
          <li>NASA GSFC un timeanddate.com: pilnais Saules aptumsums 2027. gada 2. augustā</li>
          <li>service-public.gouv.fr: Francijas prezidenta vēlēšanu datumi</li>
          <li>FIFA, World Rugby, IIHF, ICC, UEFA, IFF (florbols), Interkultur — oficiālie turnīru kalendāri</li>
          <li>Astroloģijas kalendāri: theastroacademy.com, astrologynews.net</li>
        </ul>
        <p>Astroloģija un numeroloģija šeit pasniegta kā tradīcija un izklaide.</p>
      </footer>
    </article>
  );
}
