import type { ReactNode } from 'react';
import type { Dict } from './index';

/** Lapa "Nākamais gads" (2027) */
const lv = {
  eyebrow: '✦ KokoTeam žurnāls · Nākamais gads ✦',
  title: (
    <>
      2027: Ugunīgās <span className="gold">Kazas</span> gads
    </>
  ) as ReactNode,
  lead: 'Pēc straujā Zirga nāk mierīgāka, sirsnīgāka un radošāka biedre — Kaza. Ko par 2027. gadu saka ķīniešu kalendārs, zvaigznes un skaitļi, un kas jau ir ierakstīts pasaules kalendārā? (Horoskopi — tradīcijai un jautrībai, nevis zinātnei.)',
  photoAlt: 'Mīlīga, gudra kaza ar sarkanu šalli uz sniegota kalna',
  caption: 'Ugunīgā Kaza — laipnība, radošums un harmonija.',
  horoscope: (
    <>
      <h2 className="h3">Ķīniešu horoskops</h2>
      <p>
        2027. ir <strong>Ugunīgās Kazas</strong> (arī Aitas) gads — Yin Uguns, ķīniski 丁未 (<em>Ding Wei</em>). Tas ilgs no{' '}
        <strong>2027. gada 6. februāra līdz 2028. gada 25. janvārim</strong>. Iepriekšējais Ugunīgās Kazas gads bija 1967.
      </p>
      <p>Kaza simbolizē laipnību, radošumu, līdzjūtību un harmoniju. Pēc ugunīgā Zirga skrējiena tas izklausās pēc ļoti pelnītas atelpas.</p>
    </>
  ) as ReactNode,
  luckyColors: 'Laimīgās krāsas',
  colorNames: ['sarkana', 'oranža', 'dzeltena', 'brūna'],
  colorsHint: 'sarkana, oranža, dzeltena, brūna',
  luckyNums: 'Laimīgie skaitļi',
  astro: (
    <>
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
    </>
  ) as ReactNode,
  colorTitle: '2027. gada krāsa: Aqua Splash',
  colorText: (
    <>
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
    </>
  ) as ReactNode,
  numTitle: 'Numeroloģija',
  numText: (
    <>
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
    </>
  ) as ReactNode,
  goatTitle: 'Ko mums vēl Kaza',
  goatWishes: [
    'Esi laipns — tas ir lētākais un skaistākais dāvanu papīrs.',
    'Kāp kalnos lēnām: kazas arī netiek virsotnē vienā lēcienā.',
    'Dari kopā: 11 → 2 nozīmē, ka divatā viss izdodas labāk.',
    'Ēd zaļumus (un pankūkas — tas ir Koko likums).',
    'Klausies vairāk, runā maigāk — Kaza ir lieliska sarunu biedre.',
    'Uzvelc kaut ko tirkīzā — tā būs gada krāsa un labs iemesls smaidīt.',
  ],
  eventsTitle: 'Ko jau zinām par 2027',
  eventsIntro: 'Daži notikumi, kas jau ir ieplānoti pasaules kalendārā:',
  events: [
    ['6. februāris', 'Ķīniešu Jaunais gads: sākas Ugunīgās Kazas gads', 'Visā pasaulē'],
    ['11., 13. un 15. maijs', 'Eirovīzijas dziesmu konkurss (pusfināli un fināls); Bulgārija uzņem konkursu pirmo reizi pēc DARA uzvaras ar „Bangaranga”', 'Burgasa, Bulgārija'],
    ['14.–30. maijs', 'IIHF pasaules čempionāts hokejā (atklāšanas spēle 13. maijā)', 'Diseldorfa un Manheima, Vācija'],
    ['20.–21. maijs', '100 gadi kopš Čārlza Lindberga pirmā solo lidojuma bez nosēšanās pāri Atlantijas okeānam (1927)', 'Ņujorka → Parīze'],
    ['30. jūnijs', '„Šreks 5” kinoteātros: atgriežas 17 gadus pēc 4. daļas, Šreka meitu ierunā Zendaja', 'Kinoteātros'],
    ['2. augusts', 'Pilns Saules aptumsums, „gadsimta aptumsums”', 'Spānija, Ziemeļāfrika, Ēģipte, Arābija'],
    ['27. augusts – 12. septembris', 'FIBA pasaules kauss basketbolā', 'Doha, Katara'],
    ['6. oktobris', '100 gadi skaņu kino: 1927. gadā pirmizrādi piedzīvoja „The Jazz Singer”', 'Visā pasaulē'],
    ['24. novembris', '„Ledus sirds 3” (Frozen III) kinoteātros', 'Kinoteātros'],
  ] as [string, string, string][],
  eventsHint: 'Datumi pēc organizatoru publicētās informācijas 2026. gada decembrī. Datumi vēl var mainīties.',
  sources: 'Avoti',
  sourcesList: [
    'Pantone Color Institute: Color of the Year 2027 „Aqua Splash” (PANTONE 14-4812) — pantone.com; krāsu paraugu toņi ekrānā ir aptuveni',
    'NASA GSFC un timeanddate.com: pilnais Saules aptumsums 2027. gada 2. augustā',
    'EBU / eurovision.tv: Eirovīzija 2027 Burgasā; IIHF; FIBA — oficiālie turnīru kalendāri',
    'DreamWorks Animation / Universal Pictures („Šreks 5”), Walt Disney Studios („Ledus sirds 3”) — izlaišanas datumi',
    'Astroloģijas kalendāri: theastroacademy.com, astrologynews.net',
  ],
  sourcesNote: 'Astroloģija un numeroloģija šeit pasniegta kā tradīcija un izklaide.',
};

const ru: typeof lv = {
  eyebrow: '✦ Журнал KokoTeam · Наступающий год ✦',
  title: (
    <>
      2027: год Огненной <span className="gold">Козы</span>
    </>
  ),
  lead: 'После стремительной Лошади приходит подруга поспокойнее, душевнее и творчески настроенная — Коза. Что говорят о 2027 годе китайский календарь, звёзды и числа и что уже вписано в мировой календарь? (Гороскопы — для традиции и веселья, а не для науки.)',
  photoAlt: 'Милая мудрая коза в красном шарфе на заснеженной горе',
  caption: 'Огненная Коза — доброта, творчество и гармония.',
  horoscope: (
    <>
      <h2 className="h3">Китайский гороскоп</h2>
      <p>
        2027 — год <strong>Огненной Козы</strong> (или Овцы), Инь Огня, по-китайски 丁未 (<em>Дин Вэй</em>). Он продлится с{' '}
        <strong>6 февраля 2027 года по 25 января 2028 года</strong>. Предыдущий год Огненной Козы был в 1967-м.
      </p>
      <p>Коза символизирует доброту, творчество, сострадание и гармонию. После забега огненной Лошади это звучит как очень заслуженная передышка.</p>
    </>
  ),
  luckyColors: 'Счастливые цвета',
  colorNames: ['красный', 'оранжевый', 'жёлтый', 'коричневый'],
  colorsHint: 'красный, оранжевый, жёлтый, коричневый',
  luckyNums: 'Счастливые числа',
  astro: (
    <>
      <h2 className="h3">Астрология</h2>
      <p>
        Сатурн и Нептун продолжают путь по знаку Овна. Астрологи говорят, что 2027 станет первым годом, когда «посеянное» в 2026 году начнёт
        приносить заметные плоды.
      </p>
      <p>
        Юпитер пробудет во Льве примерно до <strong>26 июля</strong>, а затем перейдёт в Деву — от больших творческих мечтаний к практическим
        улучшениям. Тригоны Юпитера и Сатурна около <strong>3 апреля</strong> и <strong>11 июля</strong> на языке астрологов означают союз
        творчества и порядка.
      </p>
      <div className="fact-box">
        <strong>Настоящее астрономическое событие:</strong> <strong>2 августа</strong> произойдёт полное солнечное затмение (астрологи
        отмечают, что в знаке Льва). Полная фаза будет видна на юге Испании, в Гибралтаре, Марокко, Алжире, Тунисе, Ливии, Египте, Саудовской
        Аравии, Йемене и Сомали. Самая долгая полная фаза — <strong>6 мин 23 с</strong> — будет недалеко от Луксора в Египте. В Латвии полную
        фазу увидеть не удастся.
      </div>
    </>
  ),
  colorTitle: 'Цвет 2027 года: Aqua Splash',
  colorText: (
    <>
      <p>
        Pantone выбрал для 2027 года <strong>Aqua Splash</strong> (PANTONE 14-4812) — свежий сине-зелёный оттенок, напоминающий открытое море.
        Он символизирует текучесть и умение приспосабливаться, и это резкая перемена после нескольких лет нейтральных тонов.
      </p>
      <p>
        <strong>Забавные совпадения:</strong> когда бирюзовый прежде становился цветом года, менялся способ, которым мы общаемся. В{' '}
        <strong>2005 году</strong> (Blue Turquoise) появился YouTube, в <strong>2010 году</strong> (Turquoise) — первый iPad и Instagram. Что
        принесёт 2027-й? Может быть, просто больше времени у воды.
      </p>
      <p>
        <strong>Идея KokoTeam:</strong> дресс-код новогодней вечеринки — что-нибудь бирюзовое!
      </p>
    </>
  ),
  numTitle: 'Нумерология',
  numText: (
    <>
      <p>
        Нумерологи называют 2027 год <strong>универсальным годом 11/2</strong>, и для них он особенный, ведь 11 — одно из так называемых{' '}
        <strong>мастер-чисел</strong>. Оно символизирует интуицию, вдохновение и «внутренний голос»: моменты, когда вдруг ясно понимаешь, что
        нужно делать.
      </p>
      <p>
        Если сложить 11 (1 + 1), получится <strong>2</strong> — число сотрудничества и равновесия. Если 2026 год (универсальный год 1) был о
        новых начинаниях и посеве семян, то 2027 год о том, чтобы эти семена <strong>вместе поливать и растить</strong>. Это не год для забега
        в одиночку, а год, когда лучше всего удаётся то, что делается вместе.
      </p>
      <p>
        <strong>Что советует год 2, по мнению нумерологов:</strong>
      </p>
      <ul className="belief-list compact">
        <li>
          <strong>терпение:</strong> всё происходит в своё время, а не по нашему графику;
        </li>
        <li>
          <strong>разговоры:</strong> больше слушать, меньше спорить;
        </li>
        <li>
          <strong>мелочи:</strong> маленькие тёплые жесты в этом году весят больше громких слов;
        </li>
        <li>
          <strong>равновесие:</strong> между работой и отдыхом, между «я» и «мы».
        </li>
      </ul>
      <p>
        Идеальный год для семьи и команды, а значит, для <strong>KokoTeam</strong>!
      </p>
      <p className="muted">
        <em>Нумерология — древняя традиция и весёлое развлечение, а не наука.</em>
      </p>
    </>
  ),
  goatTitle: 'Что желает нам Коза',
  goatWishes: [
    'Будь добрым — это самая недорогая и самая красивая подарочная упаковка.',
    'Поднимайся в горы не спеша: козы тоже не попадают на вершину одним прыжком.',
    'Действуй сообща: 11 → 2 значит, что вдвоём всё получается лучше.',
    'Ешь зелень (и блины — это закон Коко).',
    'Больше слушай, говори мягче — Коза отличная собеседница.',
    'Надень что-нибудь бирюзовое — это цвет года и хороший повод улыбнуться.',
  ],
  eventsTitle: 'Что мы уже знаем о 2027 годе',
  eventsIntro: 'Несколько событий, которые уже запланированы в мировом календаре:',
  events: [
    ['6 февраля', 'Китайский Новый год: начинается год Огненной Козы', 'По всему миру'],
    ['11, 13 и 15 мая', 'Песенный конкурс «Евровидение» (полуфиналы и финал); Болгария впервые принимает конкурс после победы DARA с песней «Bangaranga»', 'Бургас, Болгария'],
    ['14–30 мая', 'Чемпионат мира по хоккею IIHF (матч открытия 13 мая)', 'Дюссельдорф и Мангейм, Германия'],
    ['20–21 мая', '100 лет первому беспосадочному одиночному перелёту Чарльза Линдберга через Атлантический океан (1927)', 'Нью-Йорк → Париж'],
    ['30 июня', '«Шрэк 5» в кино: возвращение через 17 лет после четвёртой части, дочь Шрэка озвучивает Зендея', 'В кинотеатрах'],
    ['2 августа', 'Полное солнечное затмение, «затмение века»', 'Испания, Северная Африка, Египет, Аравия'],
    ['27 августа – 12 сентября', 'Кубок мира FIBA по баскетболу', 'Доха, Катар'],
    ['6 октября', '100 лет звуковому кино: в 1927 году состоялась премьера фильма «Певец джаза» (The Jazz Singer)', 'По всему миру'],
    ['24 ноября', '«Холодное сердце 3» (Frozen III) в кино', 'В кинотеатрах'],
  ],
  eventsHint: 'Даты указаны по информации организаторов на декабрь 2026 года. Даты ещё могут измениться.',
  sources: 'Источники',
  sourcesList: [
    'Pantone Color Institute: Color of the Year 2027 «Aqua Splash» (PANTONE 14-4812) — pantone.com; оттенки образцов на экране приблизительные',
    'NASA GSFC и timeanddate.com: полное солнечное затмение 2 августа 2027 года',
    'EBU / eurovision.tv: «Евровидение-2027» в Бургасе; IIHF; FIBA — официальные календари турниров',
    'DreamWorks Animation / Universal Pictures («Шрэк 5»), Walt Disney Studios («Холодное сердце 3») — даты выхода',
    'Астрологические календари: theastroacademy.com, astrologynews.net',
  ],
  sourcesNote: 'Астрология и нумерология представлены здесь как традиция и развлечение.',
};

const dict: Dict<typeof lv> = { lv, ru };
export default dict;
