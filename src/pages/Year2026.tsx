import { Photo } from '../components/Photo';
import { Link } from 'react-router-dom';
import { FireHorse } from '../components/Art';
import { Trophy } from '../components/AwardIcons';

export default function Year2026() {
  return (
    <article className="container section article">
      <header className="article-head">
        <p className="eyebrow">✦ KokoTeam žurnāls · Aizejošais gads ✦</p>
        <h1 className="display-sm">
          2026: Ugunīgā <span className="gold">Zirga</span> gads
        </h1>
        <p className="lead">
          Aizejošais gads auļoja ātri — un tas nav nejauši. Ķīniešu kalendārā tas bija visātrākā no zirgiem gads, astrologi runāja par „lielo
          atiestatīšanu”, numerologi — par jaunu sākumu, bet ģimene jau sāk prātot, kurš saņems gada balvas. Atskatāmies ar smaidu (un ar
          piezīmi, ka horoskopi ir tradīcija un izklaide, nevis zinātne).
        </p>
      </header>

      <figure className="article-figure">
        <Photo name="horse.webp" alt="Ugunīgs zirgs ar liesmojošām krēpēm lēkšo pa sniegotu nakts lauku" fallback={<FireHorse />} />
        <figcaption>Ugunīgais Zirgs — „visātrākais” no zirgiem.</figcaption>
      </figure>

      <div className="chapter-grid">
        <section className="chapter glass">
          <span className="chapter-icon" aria-hidden="true">🐎</span>
          <h2 className="h3">Ķīniešu horoskops</h2>
          <p>
            2026. gads bija <strong>Ugunīgā Zirga</strong> gads (Yang Uguns). Tas sākās ar Ķīniešu Jauno gadu <strong>2026. gada 17. februārī</strong>.
            Tā kā ķīniešu kalendārā 12 dzīvnieki kombinējas ar 5 elementiem, tieši šāda kombinācija atkārtojas tikai reizi 60 gados.
          </p>
          <p>
            Zirgs simbolizē ātrumu, enerģiju, brīvību un drosmi, bet Ugunīgais Zirgs ir pats straujākais no visiem. Ja tev šķita, ka gads paskrēja
            garām kā vējš — tagad zini, kāpēc.
          </p>
          <div className="fact-box">
            <strong>Interesants fakts:</strong> iepriekšējais Ugunīgā Zirga gads bija 1966. Japānā valdīja māņticība (<em>hinoeuma</em>), ka šajā gadā
            dzimušām meitenēm būšot pārāk ugunīgs raksturs. Rezultāts bija pārsteidzošs: dzimušo skaits no 1,82 miljoniem 1965. gadā nokritās līdz
            1,36 miljoniem 1966. gadā — par aptuveni <strong>25%</strong>. Jau 1967. gadā dzimstība atkal pieauga.
          </div>
        </section>

        <section className="chapter glass">
          <span className="chapter-icon" aria-hidden="true">🪐</span>
          <h2 className="h3">Astroloģija</h2>
          <p>
            Astrologi 2026. gadu sauca par vienu no zīmīgākajiem gadsimtā. <strong>26. janvārī</strong> Neptūns ienāca Auna zīmē, kur paliks līdz
            2039. gadam. <strong>13. februārī</strong> Aunā atgriezās arī Saturns, un <strong>20. februārī</strong> abas planētas satikās pašā
            zodiaka sākumā, ap 0° Auna. Astrologi to dēvēja par „lielo atiestatīšanu” — Saturna un Neptūna savienojums Auna zīmē pēc viņu aprēķiniem
            nebija bijis vairāk nekā tūkstoš gadus.
          </p>
          <p>
            Aprīļa beigās (ap 25.–26. aprīli) Urāns uz septiņiem gadiem ienāca Dvīņos — tehnoloģiju, informācijas un saziņas zīmē. Gada vidū, ap{' '}
            <strong>30. jūniju</strong>, Jupiters ieradās Lauvā: radošums, drosme un vēlme būt uzmanības centrā.
          </p>
          <p>
            Kopējā prognoze? Gads, kurā sapņi pārvēršas darbos, daudz jaunu sākumu un straujas pārmaiņas. Kā nu kuram sanāca!
          </p>
        </section>

        <section className="chapter glass last-odd">
          <span className="chapter-icon" aria-hidden="true">🔢</span>
          <h2 className="h3">Numeroloģija</h2>
          <p className="big-number">
            2 + 0 + 2 + 6 = 10 → <span className="gold">1</span>
          </p>
          <p>
            Numerologi 2026. gadu sauca par <strong>Universālo gadu 1</strong> — jaunu sākumu, iniciatīvas un sēklu sēšanas gadu nākamajam deviņu
            gadu ciklam. Viņi arī ar prieku atzīmēja, ka tas lieliski sasaucas ar planētām Aunā, kas ir pirmā zodiaka zīme. Viens plus viens — un
            viss sākas no jauna!
          </p>
          <p>
            Pēc numerologu domām, gada 1 enerģija mudina būt drosmīgiem, uzsākt to, kas sen atlikts, un ticēt saviem spēkiem. Ja šogad kaut ko
            iesāki — jaunu hobiju, darbu vai tradīciju —, tā bija tieši „pareizā” gada enerģija.
          </p>
        </section>

        <section className="chapter glass wide awards-teaser">
          <div className="awards-teaser-art" aria-hidden="true">
            <Trophy size={96} />
          </div>
          <div>
            <h2 className="h3">KokoTeam gada balvas 2026</h2>
            <p>
              Kurš šogad bija <strong>Gada pavārs</strong>, kurš — <strong>Gada kavētājs</strong>, un kurš saglabāja mieru pat vislielākajā haosā?
              Divpadsmit jautras nominācijas, astoņi kandidāti un tikai ģimenes balsis. Balsojums ir anonīms, un rezultāti atklāsies{' '}
              <strong>31. decembrī plkst. 22:00</strong> — ar konfeti un bungu rīboņu.
            </p>
            <Link to="/gada-balvas" className="btn btn-gold">
              Uz gada balvām →
            </Link>
          </div>
        </section>

        <section className="chapter glass half">
          <span className="chapter-icon" aria-hidden="true">🕯️</span>
          <h2 className="h3">Latviešu tautas ticējumi Jaunajam gadam</h2>
          <p>Mūsu senči Jaungada naktī bija ļoti uzmanīgi — lūk, daži ticējumi no Latviešu folkloras krātuves un citiem avotiem:</p>
          <ul className="belief-list">
            <li>
              <strong>Laimes liešana:</strong> izkausētu alvu vai vasku lej ūdenī un pēc figūras zīlē nākamo gadu.
            </li>
            <li>
              <strong>Zirņi:</strong> Vecgada vakarā jāapēd zirņi — tad apēstas arī aizejošā gada asaras. Trīs zirņi makā — nauda visu gadu.
            </li>
            <li>
              <strong>Bagāts galds:</strong> Vecgada vakarā jāēd daudz, lai nākamajā gadā būtu svētība.
            </li>
            <li>
              <strong>Pirmais satiktais:</strong> „Ja jaungada dienā pirmo satiek vīrieti, tad visu to gadu būs laimīgs.”
            </li>
            <li>
              <strong>Neko neizdot:</strong> „Jaungada dienā no mājas nevar neko izdot, jo tad visu gadu būs jāizdod.”
            </li>
            <li>
              <strong>Nauda:</strong> viens ticējums saka, ka Jaunais gads jāsagaida, skaitot naudu, cits — ka Jaungada rītā naudu skaitīt nevajag.
              Ticējumi mēdz būt pretrunīgi — izvēlies sev tīkamāko!
            </li>
          </ul>
        </section>

        <section className="chapter glass gold-chapter half">
          <span className="chapter-icon" aria-hidden="true">🎠</span>
          <h2 className="h3">Ko mums novēlēja Zirgs</h2>
          <ul className="belief-list">
            <li>Auļo droši, bet neaizmirsti apstāties pie siles — atpūta arī ir darbs.</li>
            <li>Krēpes var būt ugunīgas, bet sirdij jāpaliek siltai.</li>
            <li>Jaunus ceļus labāk iet barā — kopā ar ģimeni ir drošāk un jautrāk.</li>
            <li>Ja kāds saka, ka esi stūrgalvīgs kā kokoŗs — atbildi, ka esi stiprs kā koks.</li>
            <li>
              Un galvenais: nododot grožus Kazai, pateicies par visu, ko gads iemācīja. <strong>Paldies, Zirg!</strong>
            </li>
          </ul>
        </section>
      </div>

      <footer className="sources">
        <h2>Avoti</h2>
        <ul>
          <li>Japānas Veselības, darba un labklājības ministrija (MHLW): dzimstības statistika 1965.–1967. g.</li>
          <li>Astroloģijas kalendāri: cafeastrology.com, astrostyle.com, refinery29.com</li>
          <li>Latviešu folkloras krātuve, ticējumi „Jaunais gads” — valoda.ailab.lv/folklora/ticejumi</li>
          <li>LSM.lv: „Tautas ticējumi veiksmīgam gadam” (31.12.2023.) un „Vecgada pavadīšanas gudrības no senču pūra” (29.12.2023.)</li>
        </ul>
        <p>Astroloģija un numeroloģija šeit pasniegta kā tradīcija un izklaide.</p>
      </footer>
    </article>
  );
}
