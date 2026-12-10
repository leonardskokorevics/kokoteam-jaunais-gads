import { Photo } from '../components/Photo';
import { FireHorse } from '../components/Art';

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
          atiestatīšanu”, numerologi — par jaunu sākumu, bet analītiķi gada sākumā prognozēja daudz pārmaiņu. Atskatāmies ar smaidu (un ar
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

        <section className="chapter glass">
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
        </section>

        <section className="chapter glass wide">
          <span className="chapter-icon" aria-hidden="true">🌍</span>
          <h2 className="h3">Ko analītiķi prognozēja gada sākumā</h2>
          <p>
            Politisko risku konsultāciju uzņēmums <strong>Eurasia Group</strong> savu ikgadējo ziņojumu „Top Risks 2026” publicēja{' '}
            <strong>2026. gada 5. janvārī</strong> (autori Ians Bremmers un Klifs Kupčans). Ziņojums apraksta, kurus riskus analītiķi uzskatīja par
            nozīmīgākajiem gada sākumā — tā ir prognoze, nevis notikumu apraksts.
          </p>
          <ol className="risk-list">
            <li>
              <span>1</span> ASV iekšpolitiskās pārmaiņas („US political revolution”)
            </li>
            <li>
              <span>2</span> Ķīna kā „elektrovalsts” („Overpowered”)
            </li>
            <li>
              <span>3</span> „Donroe doktrīna”
            </li>
            <li>
              <span>4</span> Eiropa zem spiediena („Europe under siege”)
            </li>
            <li>
              <span>5</span> „Krievijas otrā fronte” — hibrīdkarš starp Krieviju un NATO
            </li>
            <li>
              <span>6</span> Valsts kapitālisms amerikāņu stilā
            </li>
            <li>
              <span>7</span> Ķīnas deflācijas slazds
            </li>
            <li>
              <span>8</span> „MI apēd savus lietotājus” („AI eats its users”)
            </li>
            <li>
              <span>9</span> „Zombiju USMCA” (Ziemeļamerikas tirdzniecības līgums)
            </li>
            <li>
              <span>10</span> Ūdens kā ierocis
            </li>
          </ol>
          <p>
            Ziņojumā bija arī „sarkanās siļķes” — tēmas, kas daudz apspriestas, bet kuras autori neuzskatīja par lielu risku, piemēram,{' '}
            <em>deglobalizācija</em>, ietekmes sfēras un „Tarifu vīrs” brīvībā.
          </p>
          <p>
            Viena no gada lielajām tēmām visā pasaulē bija arī <strong>mākslīgā intelekta</strong> straujā attīstība — no darba un mācībām līdz
            ikdienas sarunām. (Starp citu, arī šī lapa tapa ar MI palīdzību.)
          </p>
        </section>

        <section className="chapter glass">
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

        <section className="chapter glass gold-chapter">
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
          <li>Eurasia Group, „Top Risks 2026” (5.01.2026.) un „Red herrings 2026” — eurasiagroup.net</li>
          <li>Astroloģijas kalendāri: cafeastrology.com, astrostyle.com, refinery29.com</li>
          <li>Latviešu folkloras krātuve, ticējumi „Jaunais gads” — valoda.ailab.lv/folklora/ticejumi</li>
          <li>LSM.lv: „Tautas ticējumi veiksmīgam gadam” (31.12.2023.) un „Vecgada pavadīšanas gudrības no senču pūra” (29.12.2023.)</li>
        </ul>
        <p>Astroloģija un numeroloģija šeit pasniegta kā tradīcija un izklaide.</p>
      </footer>
    </article>
  );
}
