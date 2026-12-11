import type { ReactNode } from 'react';
import type { Dict } from './index';

/** Lapa "Aizejošais gads" (2026) */
const lv = {
  eyebrow: '✦ KokoTeam žurnāls · Aizejošais gads ✦',
  title: (
    <>
      2026: Ugunīgā <span className="gold">Zirga</span> gads
    </>
  ) as ReactNode,
  lead: 'Aizejošais gads auļoja ātri — un tas nav nejauši. Ķīniešu kalendārā tas bija visātrākā no zirgiem gads, astrologi runāja par „lielo atiestatīšanu”, numerologi — par jaunu sākumu, bet ģimene jau sāk prātot, kurš saņems gada balvas. Atskatāmies ar smaidu (un ar piezīmi, ka horoskopi ir tradīcija un izklaide, nevis zinātne).',
  photoAlt: 'Ugunīgs zirgs ar liesmojošām krēpēm lēkšo pa sniegotu nakts lauku',
  caption: 'Ugunīgais Zirgs — „visātrākais” no zirgiem.',
  horoscope: (
    <>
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
    </>
  ) as ReactNode,
  astro: (
    <>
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
      <p>Kopējā prognoze? Gads, kurā sapņi pārvēršas darbos, daudz jaunu sākumu un straujas pārmaiņas. Kā nu kuram sanāca!</p>
    </>
  ) as ReactNode,
  numerology: (
    <>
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
    </>
  ) as ReactNode,
  awardsTitle: 'KokoTeam gada balvas 2026',
  awardsText: (
    <>
      Kurš šogad bija <strong>Gada pavārs</strong>, kurš — <strong>Gada kavētājs</strong>, un kurš saglabāja mieru pat vislielākajā haosā?
      Divpadsmit jautras nominācijas, deviņi kandidāti un tikai ģimenes balsis. Balsojums ir anonīms, un rezultāti atklāsies{' '}
      <strong>31. decembrī plkst. 22:00</strong> — ar konfeti un bungu rīboņu.
    </>
  ) as ReactNode,
  awardsBtn: 'Uz gada balvām →',
  beliefs: (
    <>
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
    </>
  ) as ReactNode,
  horse: (
    <>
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
    </>
  ) as ReactNode,
  sources: 'Avoti',
  sourcesList: [
    'Japānas Veselības, darba un labklājības ministrija (MHLW): dzimstības statistika 1965.–1967. g.',
    'Astroloģijas kalendāri: cafeastrology.com, astrostyle.com, refinery29.com',
    'Latviešu folkloras krātuve, ticējumi „Jaunais gads” — valoda.ailab.lv/folklora/ticejumi',
    'LSM.lv: „Tautas ticējumi veiksmīgam gadam” (31.12.2023.) un „Vecgada pavadīšanas gudrības no senču pūra” (29.12.2023.)',
  ],
  sourcesNote: 'Astroloģija un numeroloģija šeit pasniegta kā tradīcija un izklaide.',
};

const ru: typeof lv = {
  eyebrow: '✦ Журнал KokoTeam · Уходящий год ✦',
  title: (
    <>
      2026: год Огненной <span className="gold">Лошади</span>
    </>
  ),
  lead: 'Уходящий год промчался галопом — и это не случайно. По китайскому календарю это был год самой стремительной из лошадей, астрологи говорили о «большой перезагрузке», нумерологи — о новом начале, а семья уже гадает, кто получит премию года. Оглянемся с улыбкой (и с оговоркой: гороскопы — это традиция и развлечение, а не наука).',
  photoAlt: 'Огненная лошадь с пылающей гривой скачет по заснеженному ночному полю',
  caption: 'Огненная Лошадь — самая «быстрая» из лошадей.',
  horoscope: (
    <>
      <h2 className="h3">Китайский гороскоп</h2>
      <p>
        2026 год был годом <strong>Огненной Лошади</strong> (Ян Огня). Он начался с Китайского Нового года <strong>17 февраля 2026 года</strong>.
        Так как в китайском календаре 12 животных сочетаются с 5 стихиями, именно такое сочетание повторяется лишь раз в 60 лет.
      </p>
      <p>
        Лошадь символизирует скорость, энергию, свободу и смелость, а Огненная Лошадь — самая стремительная из всех. Если тебе показалось, что
        год пролетел как ветер, — теперь ты знаешь почему.
      </p>
      <div className="fact-box">
        <strong>Интересный факт:</strong> предыдущий год Огненной Лошади был в 1966-м. В Японии бытовало суеверие (<em>хиноэума</em>), будто
        у девочек, родившихся в этот год, будет слишком огненный характер. Результат поразителен: число рождений упало с 1,82 миллиона в 1965 году
        до 1,36 миллиона в 1966-м — примерно на <strong>25%</strong>. Уже в 1967 году рождаемость снова выросла.
      </div>
    </>
  ),
  astro: (
    <>
      <h2 className="h3">Астрология</h2>
      <p>
        Астрологи называли 2026 год одним из самых знаковых в столетии. <strong>26 января</strong> Нептун вошёл в знак Овна, где останется до
        2039 года. <strong>13 февраля</strong> в Овна вернулся и Сатурн, а <strong>20 февраля</strong> обе планеты встретились в самом начале
        зодиака, около 0° Овна. Астрологи окрестили это «большой перезагрузкой»: соединения Сатурна и Нептуна в Овне, по их расчётам, не было
        больше тысячи лет.
      </p>
      <p>
        В конце апреля (около 25–26 апреля) Уран на семь лет вошёл в Близнецов — знак технологий, информации и общения. В середине года, около{' '}
        <strong>30 июня</strong>, Юпитер пришёл во Льва: творчество, смелость и желание быть в центре внимания.
      </p>
      <p>Общий прогноз? Год, когда мечты превращаются в дела, много новых начинаний и стремительных перемен. Уж у кого как получилось!</p>
    </>
  ),
  numerology: (
    <>
      <h2 className="h3">Нумерология</h2>
      <p className="big-number">
        2 + 0 + 2 + 6 = 10 → <span className="gold">1</span>
      </p>
      <p>
        Нумерологи называли 2026 год <strong>Универсальным годом 1</strong> — годом новых начинаний, инициативы и посева семян для следующего
        девятилетнего цикла. Они с радостью отмечали, что это прекрасно перекликается с планетами в Овне — первом знаке зодиака. Единица плюс
        единица — и всё начинается заново!
      </p>
      <p>
        По мнению нумерологов, энергия года 1 побуждает быть смелыми, браться за давно отложенное и верить в свои силы. Если в этом году ты
        что-то начал(а) — новое хобби, работу или традицию, — это была именно «правильная» энергия года.
      </p>
    </>
  ),
  awardsTitle: 'Премия года KokoTeam 2026',
  awardsText: (
    <>
      Кто в этом году стал <strong>Поваром года</strong>, кто — <strong>Опоздуном года</strong>, а кто сохранял спокойствие даже в самом
      большом хаосе? Двенадцать весёлых номинаций, девять кандидатов и только голоса семьи. Голосование анонимное, а результаты откроются{' '}
      <strong>31 декабря в 22:00</strong> — с конфетти и барабанной дробью.
    </>
  ),
  awardsBtn: 'К премии года →',
  beliefs: (
    <>
      <h2 className="h3">Латышские народные новогодние приметы</h2>
      <p>Наши предки в новогоднюю ночь были очень осторожны — вот несколько примет из Архива латышского фольклора и других источников:</p>
      <ul className="belief-list">
        <li>
          <strong>Литьё олова:</strong> расплавленное олово или воск выливают в воду и по фигуре гадают о будущем годе.
        </li>
        <li>
          <strong>Горох:</strong> в канун Нового года нужно съесть горох — тогда «съедятся» и слёзы уходящего года. Три горошины в кошельке — к
          деньгам на весь год.
        </li>
        <li>
          <strong>Богатый стол:</strong> в старогодний вечер нужно есть много, чтобы в новом году было изобилие.
        </li>
        <li>
          <strong>Первый встречный:</strong> «Если в новогодний день первым встретишь мужчину, весь год будешь счастлив».
        </li>
        <li>
          <strong>Ничего не отдавать:</strong> «В новогодний день из дома ничего нельзя отдавать, иначе весь год придётся отдавать».
        </li>
        <li>
          <strong>Деньги:</strong> одна примета говорит, что Новый год нужно встречать, пересчитывая деньги, другая — что в новогоднее утро
          деньги считать не стоит. Приметы бывают противоречивыми — выбирай ту, что больше по душе!
        </li>
      </ul>
    </>
  ),
  horse: (
    <>
      <h2 className="h3">Что пожелала нам Лошадь</h2>
      <ul className="belief-list">
        <li>Скачи смело, но не забывай остановиться у кормушки — отдых тоже работа.</li>
        <li>Грива может быть огненной, но сердце должно оставаться тёплым.</li>
        <li>Новые дороги лучше проходить табуном — с семьёй надёжнее и веселее.</li>
        <li>Если кто-то скажет, что ты упрям, как кокорь, — отвечай, что ты крепок, как дерево.</li>
        <li>
          И главное: передавая поводья Козе, поблагодари за всё, чему научил этот год. <strong>Спасибо, Лошадь!</strong>
        </li>
      </ul>
    </>
  ),
  sources: 'Источники',
  sourcesList: [
    'Министерство здравоохранения, труда и благосостояния Японии (MHLW): статистика рождаемости 1965–1967 гг.',
    'Астрологические календари: cafeastrology.com, astrostyle.com, refinery29.com',
    'Архив латышского фольклора, приметы «Новый год» — valoda.ailab.lv/folklora/ticejumi',
    'LSM.lv: «Народные приметы для удачного года» (31.12.2023) и «Мудрость проводов старого года из сундука предков» (29.12.2023)',
  ],
  sourcesNote: 'Астрология и нумерология представлены здесь как традиция и развлечение.',
};

const dict: Dict<typeof lv> = { lv, ru };
export default dict;
