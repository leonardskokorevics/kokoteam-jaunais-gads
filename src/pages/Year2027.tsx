import { Photo } from '../components/Photo';
import { FireGoat } from '../components/Art';
import { NumerologyCalc } from '../components/NumerologyCalc';

const EVENTS: [string, string, string][] = [
  ['6. februāris', 'Ķīniešu Jaunais gads: sākas Ugunīgās Kazas gads', 'Visā pasaulē'],
  ['11., 13. un 15. maijs', 'Eirovīzijas dziesmu konkurss (pusfināli un fināls); Bulgārija uzņem konkursu pirmo reizi pēc DARA uzvaras ar „Bangaranga”', 'Burgasa, Bulgārija'],
  ['14.–30. maijs', 'IIHF pasaules čempionāts hokejā (atklāšanas spēle 13. maijā)', 'Diseldorfa un Manheima, Vācija'],
  ['20.–21. maijs', '100 gadi kopš Čārlza Lindberga pirmā solo lidojuma bez nosēšanās pāri Atlantijas okeānam (1927)', 'Ņujorka → Parīze'],
  ['30. jūnijs', '„Šreks 5” kinoteātros: atgriežas 17 gadus pēc 4. daļas, Šreka meitu ierunā Zendaja', 'Kinoteātros'],
  ['2. augusts', 'Pilns Saules aptumsums, „gadsimta aptumsums”', 'Spānija, Ziemeļāfrika, Ēģipte, Arābija'],
  ['27. augusts – 12. septembris', 'FIBA pasaules kauss basketbolā', 'Doha, Katara'],
  ['6. oktobris', '100 gadi skaņu kino: 1927. gadā pirmizrādi piedzīvoja „The Jazz Singer”', 'Visā pasaulē'],
  ['24. novembris', '„Ledus sirds 3” (Frozen III) kinoteātros', 'Kinoteātros'],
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

        <section className="chapter glass color-chapter last-odd">
          <span className="chapter-icon" aria-hidden="true">🎨</span>
          <h2 className="h3">2027. gada krāsa: Aqua Splash</h2>
          <div className="color-swatches" aria-hidden="true">
            <div className="swatch-big" style={{ background: '#85CED1' }}>
              <span>Aqua Splash</span>
              <small>PANTONE 14-4812</small>
            </div>
            <div className="swatch-small-col">
              <div className="swatch-small" style={{ background: '#53B0AE' }}>
                <span>2005</span>
                <small>Blue Turquoise</small>
              </div>
              <div className="swatch-small" style={{ background: '#45B5AA' }}>
                <span>2010</span>
                <small>Turquoise</small>
              </div>
            </div>
          </div>
          <p>
            Pantone 2027. gadam izvēlējās <strong>Aqua Splash</strong> (PANTONE 14-4812), svaigu zilzaļu toni, kas atgādina atklātu jūru. Tas
            simbolizē plūstamību un pielāgošanos, un tā ir krasa pārmaiņa pēc vairākiem neitrālu toņu gadiem.
          </p>
          <p>
            <strong>Jautras sakritības:</strong> kad tirkīzs iepriekš bija gada krāsa, mainījās veids, kā sazināmies. <strong>2005. gadā</strong>{' '}
            (Blue Turquoise) parādījās YouTube, <strong>2010. gadā</strong> (Turquoise) pirmais iPad un Instagram. Ko atnesīs 2027.? Varbūt
            vienkārši vairāk laika pie ūdens.
          </p>
          <p>
            <strong>KokoTeam ideja:</strong> Jaungada ballītes dresskods: kaut kas tirkīzā!
          </p>
        </section>

        <section className="chapter glass wide gold-chapter numerology">
          <span className="chapter-icon" aria-hidden="true">🔢</span>
          <h2 className="h3">Numeroloģija</h2>
          <div className="num-cols">
            <div>
              <p className="big-number">
                2 + 0 + 2 + 7 = <span className="gold">11</span> → 2
              </p>
              <p>
                Numerologi 2027. gadu sauc par <strong>universālo gadu 11/2</strong>, un tas viņiem ir īpašs, jo 11 ir viens no tā sauktajiem{' '}
                <strong>meistarskaitļiem</strong>. Tas simbolizē intuīciju, iedvesmu un „iekšējo balsi”: brīžus, kad pēkšņi skaidri zini, kas jādara.
              </p>
              <p>
                Kad 11 saskaita (1 + 1), iegūst <strong>2</strong>, sadarbības un līdzsvara skaitli. Ja 2026. gads (universālais gads 1) bija par
                jauniem sākumiem un sēklu sēšanu, tad 2027. gads ir par to, lai šīs sēklas <strong>kopā laistu un audzētu</strong>. Šis nav gads
                skriešanai vienatnē, bet gads, kad vislabāk izdodas tas, ko dara kopā.
              </p>
              <p>
                <strong>Ko 2 gads iesaka, pēc numerologu domām:</strong>
              </p>
              <ul className="belief-list compact">
                <li>
                  <strong>pacietību:</strong> lietas notiek savā laikā, nevis pēc mūsu grafika;
                </li>
                <li>
                  <strong>sarunas:</strong> vairāk klausīties, mazāk strīdēties;
                </li>
                <li>
                  <strong>sīkumus:</strong> mazi, sirsnīgi žesti šogad sver vairāk nekā lieli vārdi;
                </li>
                <li>
                  <strong>līdzsvaru:</strong> starp darbu un atpūtu, starp „es” un „mēs”.
                </li>
              </ul>
              <p>
                Ideāls gads ģimenei un komandai, tātad <strong>KokoTeam</strong>!
              </p>
              <p className="muted">
                <em>Numeroloģija ir sena tradīcija un jautra izklaide, nevis zinātne.</em>
              </p>
            </div>
            <NumerologyCalc />
          </div>
        </section>

        <section className="chapter glass wide">
          <span className="chapter-icon" aria-hidden="true">🎁</span>
          <h2 className="h3">Ko mums vēl Kaza</h2>
          <ul className="belief-list two-col">
            <li>Esi laipns — tas ir lētākais un skaistākais dāvanu papīrs.</li>
            <li>Kāp kalnos lēnām: kazas arī netiek virsotnē vienā lēcienā.</li>
            <li>Dari kopā: 11 → 2 nozīmē, ka divatā viss izdodas labāk.</li>
            <li>Ēd zaļumus (un pankūkas — tas ir Koko likums).</li>
            <li>Klausies vairāk, runā maigāk — Kaza ir lieliska sarunu biedre.</li>
            <li>Uzvelc kaut ko tirkīzā — tā būs gada krāsa un labs iemesls smaidīt.</li>
          </ul>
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
          <p className="hint">Datumi pēc organizatoru publicētās informācijas 2026. gada decembrī. Datumi vēl var mainīties.</p>
        </section>
      </div>

      <footer className="sources">
        <h2>Avoti</h2>
        <ul>
          <li>Pantone Color Institute: Color of the Year 2027 „Aqua Splash” (PANTONE 14-4812) — pantone.com; krāsu paraugu toņi ekrānā ir aptuveni</li>
          <li>NASA GSFC un timeanddate.com: pilnais Saules aptumsums 2027. gada 2. augustā</li>
          <li>EBU / eurovision.tv: Eirovīzija 2027 Burgasā; IIHF; FIBA — oficiālie turnīru kalendāri</li>
          <li>DreamWorks Animation / Universal Pictures („Šreks 5”), Walt Disney Studios („Ledus sirds 3”) — izlaišanas datumi</li>
          <li>Astroloģijas kalendāri: theastroacademy.com, astrologynews.net</li>
        </ul>
        <p>Astroloģija un numeroloģija šeit pasniegta kā tradīcija un izklaide.</p>
      </footer>
    </article>
  );
}
