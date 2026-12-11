import type { ReactNode } from 'react';
import { ruPlural, type Dict } from './index';

/** Lapa "Par Koko" */
export type Region = 'eu' | 'as' | 'af' | 'oc' | 'am' | 'art';
export interface Word {
  lang: string;
  region: Region;
  word: string;
  translit?: string;
  meaning: string;
}

const lv = {
  regions: { all: 'Visas', eu: 'Eiropa', as: 'Āzija', oc: 'Okeānija', af: 'Āfrika', am: 'Amerika', art: 'Mākslīgās' } as Record<'all' | Region, string>,
  words: [
    { lang: 'Latviešu (bonuss)', region: 'eu', word: 'koks', meaning: 'koks — tas pats, kas mūsu uzvārda saknē!' },
    { lang: 'Somu', region: 'eu', word: 'koko', meaning: 'viss, vesels, pilns; arī „izmērs”' },
    { lang: 'Ingru un votu', region: 'eu', word: 'koko', meaning: 'viss, vesels (votu valodā arī „ļoti” un „kaudze”)' },
    { lang: 'Esperanto', region: 'art', word: 'koko', meaning: 'vista, mājputns' },
    { lang: 'Japāņu', region: 'as', word: 'ここ', translit: 'koko', meaning: 'šeit' },
    { lang: 'Japāņu', region: 'as', word: '個々', translit: 'koko', meaning: 'katrs atsevišķi, individuāls' },
    { lang: 'Birmiešu', region: 'as', word: 'ကိုကို', translit: 'ko-ko', meaning: 'mīļvārds vecākajam brālim vai vīrietim' },
    { lang: 'Indonēziešu', region: 'as', word: 'koko', meaning: 'vecākais brālis (sarunvalodā)' },
    { lang: 'Agutajnenu (Filipīnas)', region: 'as', word: 'koko', meaning: 'nags' },
    { lang: 'Pangasinanu (Filipīnas)', region: 'as', word: 'kokó', meaning: 'roku vai kāju nags' },
    { lang: 'Havajiešu', region: 'oc', word: 'koko', meaning: 'asinis; arī „varavīksnes krāsās” un vistu kladzināšana' },
    { lang: 'Havajiešu', region: 'oc', word: 'kōkō', meaning: 'grūtniecība; piepildīt' },
    { lang: 'Maoru', region: 'oc', word: 'koko', meaning: 'smeļamais kauss, karote, lāpsta; smelt' },
    { lang: 'Maoru', region: 'oc', word: 'kōkō', meaning: 'tūī — Jaunzēlandes medusputns' },
    { lang: 'Māršalliešu', region: 'oc', word: 'koko', meaning: 'zelta makrele (mahi-mahi); arī kakao, šokolāde' },
    { lang: 'Hausu (Rietumāfrika)', region: 'af', word: 'kōkō', meaning: 'kakao' },
    { lang: 'Svahili', region: 'af', word: 'koko', meaning: 'savvaļas; mežonīgs; augļa kauliņš' },
    { lang: 'Jorubu', region: 'af', word: 'kókó', meaning: 'mezgls; būtība, kodols' },
    { lang: 'Jorubu', region: 'af', word: 'kòkó', meaning: 'kakao' },
    { lang: 'Eve', region: 'af', word: 'koko', meaning: 'putra no raudzētas kukurūzas mīklas' },
    { lang: 'Volofu', region: 'af', word: 'koko', meaning: 'kokosrieksts' },
    { lang: 'Kongu', region: 'af', word: 'koko', meaning: 'roka' },
    { lang: 'Čamikuro (Peru)', region: 'am', word: 'koko', meaning: 'kokosrieksts' },
  ] as Word[],
  filterLabel: 'Filtrēt pēc reģiona',
  count: (words: number, langs: number) => `${words} vārdi no ${langs} valodām`,
  photoAlt: 'Varens, sens koks ar milzīgām saknēm sniegotā ainavā, fonā tāls koka kuģis',
  eyebrow: '✦ KokoTeam žurnāls · Ģimenes vēsture ✦',
  sources: 'Avoti',
  title: (
    <>
      Jauni un interesanti fakti par mūsu ģimeni: <span className="gold">Koko</span>-revičs
    </>
  ) as ReactNode,
  lead: 'No kurienes nāk mūsu uzvārds? Izrādās, tā saknēs ir koks ar dziļām saknēm, kuģu būvētāji, stipri cilvēki — un pat bieza pankūka. Lūk, ko par uzvārda izcelsmi stāsta valodnieki.',
  caption: 'Kokora — koks ar visām saknēm. Tieši tādus izmantoja senajā kuģu būvē.',
  body: (
    <>
      <h2 className="h3">Uzvārda vēsturiskā izcelsme</h2>
      <p className="dropcap">
        Uzvārdi <strong>Kokorevs</strong> un <strong>Kokorevičs</strong> ir cēlušies no senkrievu iesauka jeb necaurmēra vārda{' '}
        <strong>Kokoŗ</strong> (Кокорь). Tas savukārt atvasināts no dialekta vārda <em>kokora</em> jeb <em>kokoŗ</em> (кокора, кокорь).
      </p>
      <aside className="pullquote">
        <span aria-hidden="true">“</span>Gan krievu, gan latviešu pusē mūsu uzvārds aizved pie stipra koka ar dziļām saknēm.
      </aside>
      <p>
        <strong>Kokora</strong> nozīmēja ar visām saknēm izgāztu koku vai celmu ar saknēm. Tā sauca arī koka baļķi ar saknes „elkoni”, ko
        izmantoja <strong>kuģu būvē</strong>: no šādiem izliektiem gabaliem taisīja kuģa ribas un stiprinājumus. Tāpēc iesauku varēja iegūt,
        piemēram, kuģu būvētājs.
      </p>
      <p>
        Pārnestā nozīmē par „kokoŗ” sauca druknu, plecīgu, stipru cilvēku. Dažos avotos minēts arī, ka tā varēja saukt stūrgalvīgu vai taupīgu
        cilvēku — bet to mēs, protams, par savu ģimeni nekad neteiktu. 😉
      </p>
      <div className="info-cards">
        <div className="info-card glass">
          <span className="info-icon" aria-hidden="true">🥞</span>
          <h3>Jautrs fakts</h3>
          <p>
            Krievu izloksnēs Baltijā „kokoŗ” nozīmēja arī <strong>biezu pankūku</strong>! Tātad Jaungada brokastīs pankūkas ir gandrīz vai
            ģimenes pienākums.
          </p>
        </div>
        <div className="info-card glass">
          <span className="info-icon" aria-hidden="true">📜</span>
          <h3>Senākās pieminēšanas</h3>
          <p>
            Ap 1495. gadu minēti Ondrejs Kokoŗs un zemnieks Kokoŗs Fedkovs (Tupikova senkrievu personvārdu vārdnīca). 15. gs. beigās dzīvoja
            Andrejs Borisovičs Kokoŗ Siņego-Kobiļins, no kura, pēc S. B. Veselovska „Onomastikona”, cēlušies Kokorevi.
          </p>
        </div>
        <div className="info-card glass">
          <span className="info-icon" aria-hidden="true">👨‍👦</span>
          <h3>Ko nozīmē „-evičs”?</h3>
          <p>
            Galotne <strong>-evičs</strong> ir tēva vārda forma, kas nozīmē „dēls” (tāpat kā poļu <em>-ewicz</em> vai baltkrievu <em>-evič</em>).
            Visticamāk, Kokorevičs = „Kokoŗa dēls” jeb pēcnācējs.
          </p>
        </div>
      </div>
      <p>
        Un pats skaistākais: latviešu valodā <strong>„koks”</strong> ir… koks. Tātad gan krievu, gan latviešu pusē mūsu uzvārds aizved pie
        stipra koka ar dziļām saknēm. Labāku metaforu ģimenei grūti izdomāt: saknes tur, zari aug, un ik gadu nāk klāt jaunas lapas.
      </p>
      <p className="note-box glass-soft">
        <strong>Svarīgi:</strong> šī ir uzvārda <em>vispārīgā</em> izcelsme, kā to apraksta uzvārdu vārdnīcas. Tas nav pierādījums tieši mūsu
        dzimtas vēsturei — bet kuram gan nepatiktu doma, ka vecvecvecvectētiņš būvēja kuģus?
      </p>

      <h2 className="h3">Uzvārda saknes: ko nozīmē „Koko”</h2>
      <p>
        „Koko” ir viena no tām vienkāršajām, skanīgajām skaņu kombinācijām, kas pasaules valodās parādās atkal un atkal. Divas vienādas zilbes
        ir viegli izrunāt — tāpēc tās tik bieži sastopamas bērnu valodā, putnu skaņu atdarinājumos un mīļvārdos. Somu valodā tā nozīmē
        „viss, vesels”, japāņu — „šeit”, havajiešu — pat „asinis”.
      </p>
      <p>
        Mums „Koko” ir vēl kas: tā esam mēs. <strong>KokoTeam</strong> — vesela (kā somi teiktu, <em>koko</em>) ģimene, kas ir tieši{' '}
        <em>šeit</em> (kā teiktu japāņi), viena asins (kā teiktu havajieši) un stipra kā koks ar saknēm (kā teiktu mēs paši).
      </p>
    </>
  ) as ReactNode,
  wordsTitle: (
    <>
      „Koko” <span className="gold">pasaules valodās</span>
    </>
  ) as ReactNode,
  sourcesList: [
    'Уфолог: значение фамилии Кокорев — ufolog.ru/names/order/Кокорев',
    'Генотек: происхождение фамилии Кокорев — genotek.ru/blog/surnames/kokorev',
    'Н. М. Тупиков, „Словарь древнерусских личных собственных имён” (1903)',
    'С. Б. Веселовский, „Ономастикон” (1974)',
    'Толковый словарь (Даль), šķirklis „кокора” — ru.wikisource.org',
    'Wiktionary: koko, kōkō, 個々, ကိုကို — en.wiktionary.org',
  ],
  sourcesNote: 'Uzvārdu skaidrojumi ir vispārīgi un nav tiešs pierādījums konkrētas dzimtas izcelsmei.',
};

const ru: typeof lv = {
  regions: { all: 'Все', eu: 'Европа', as: 'Азия', oc: 'Океания', af: 'Африка', am: 'Америка', art: 'Искусственные' },
  words: [
    { lang: 'Латышский (бонус)', region: 'eu', word: 'koks', meaning: 'дерево — то самое, что в корне нашей фамилии!' },
    { lang: 'Финский', region: 'eu', word: 'koko', meaning: 'весь, целый, полный; а ещё «размер»' },
    { lang: 'Ижорский и водский', region: 'eu', word: 'koko', meaning: 'весь, целый (в водском ещё «очень» и «куча»)' },
    { lang: 'Эсперанто', region: 'art', word: 'koko', meaning: 'курица, домашняя птица' },
    { lang: 'Японский', region: 'as', word: 'ここ', translit: 'koko', meaning: 'здесь' },
    { lang: 'Японский', region: 'as', word: '個々', translit: 'koko', meaning: 'каждый в отдельности, индивидуальный' },
    { lang: 'Бирманский', region: 'as', word: 'ကိုကို', translit: 'ko-ko', meaning: 'ласковое обращение к старшему брату или мужчине' },
    { lang: 'Индонезийский', region: 'as', word: 'koko', meaning: 'старший брат (разговорное)' },
    { lang: 'Агутайнен (Филиппины)', region: 'as', word: 'koko', meaning: 'ноготь' },
    { lang: 'Пангасинан (Филиппины)', region: 'as', word: 'kokó', meaning: 'ноготь на руке или ноге' },
    { lang: 'Гавайский', region: 'oc', word: 'koko', meaning: 'кровь; а ещё «радужный» и кудахтанье кур' },
    { lang: 'Гавайский', region: 'oc', word: 'kōkō', meaning: 'беременность; наполнять' },
    { lang: 'Маори', region: 'oc', word: 'koko', meaning: 'черпак, ложка, лопата; черпать' },
    { lang: 'Маори', region: 'oc', word: 'kōkō', meaning: 'туи — новозеландская птица-медосос' },
    { lang: 'Маршалльский', region: 'oc', word: 'koko', meaning: 'золотая макрель (махи-махи); а ещё какао, шоколад' },
    { lang: 'Хауса (Западная Африка)', region: 'af', word: 'kōkō', meaning: 'какао' },
    { lang: 'Суахили', region: 'af', word: 'koko', meaning: 'дикий; необузданный; косточка плода' },
    { lang: 'Йоруба', region: 'af', word: 'kókó', meaning: 'узел; суть, ядро' },
    { lang: 'Йоруба', region: 'af', word: 'kòkó', meaning: 'какао' },
    { lang: 'Эве', region: 'af', word: 'koko', meaning: 'каша из заквашенного кукурузного теста' },
    { lang: 'Волоф', region: 'af', word: 'koko', meaning: 'кокосовый орех' },
    { lang: 'Конго', region: 'af', word: 'koko', meaning: 'рука' },
    { lang: 'Чамикуро (Перу)', region: 'am', word: 'koko', meaning: 'кокосовый орех' },
  ],
  filterLabel: 'Фильтр по региону',
  count: (words: number, langs: number) =>
    `${words} ${ruPlural(words, 'слово', 'слова', 'слов')} из ${langs} ${ruPlural(langs, 'языка', 'языков', 'языков')}`,
  photoAlt: 'Могучее древнее дерево с огромными корнями среди снегов, вдали — деревянный корабль',
  eyebrow: '✦ Журнал KokoTeam · История семьи ✦',
  sources: 'Источники',
  title: (
    <>
      Новые и интересные факты о нашей семье: <span className="gold">Коко</span>-ревич
    </>
  ),
  lead: 'Откуда пришла наша фамилия? Оказывается, в её корнях — дерево с глубокими корнями, корабелы, крепкие люди и даже толстый блин. Вот что рассказывают о происхождении фамилии языковеды.',
  caption: 'Кокора — дерево со всеми корнями. Именно такие использовали в старинном судостроении.',
  body: (
    <>
      <h2 className="h3">Историческое происхождение фамилии</h2>
      <p className="dropcap">
        Фамилии <strong>Кокорев</strong> и <strong>Кокоревич</strong> произошли от древнерусского прозвища, или некалендарного имени,{' '}
        <strong>Кокорь</strong>. Оно, в свою очередь, образовано от диалектного слова <em>кокора</em>, или <em>кокорь</em>.
      </p>
      <aside className="pullquote">
        <span aria-hidden="true">“</span>И по-русски, и по-латышски наша фамилия ведёт к крепкому дереву с глубокими корнями.
      </aside>
      <p>
        <strong>Кокорой</strong> называли дерево, вывороченное со всеми корнями, или пень с корнями. Так же называли и бревно с корневым
        «коленом», которое использовали <strong>в судостроении</strong>: из таких изогнутых заготовок делали шпангоуты и крепления корабля.
        Поэтому прозвище мог получить, например, корабел.
      </p>
      <p>
        В переносном смысле «кокорем» называли коренастого, широкоплечего, сильного человека. В некоторых источниках упоминается, что так могли
        назвать и упрямого или бережливого человека — но мы, конечно, никогда не сказали бы такого о своей семье. 😉
      </p>
      <div className="info-cards">
        <div className="info-card glass">
          <span className="info-icon" aria-hidden="true">🥞</span>
          <h3>Забавный факт</h3>
          <p>
            В русских говорах Прибалтики «кокорь» означал ещё и <strong>толстый блин</strong>! Так что блины на новогодний завтрак — почти
            семейная обязанность.
          </p>
        </div>
        <div className="info-card glass">
          <span className="info-icon" aria-hidden="true">📜</span>
          <h3>Самые ранние упоминания</h3>
          <p>
            Около 1495 года упоминаются Ондрей Кокорь и крестьянин Кокорь Федков (словарь древнерусских личных имён Тупикова). В конце XV века жил
            Андрей Борисович Кокорь Синего-Кобылин, от которого, по «Ономастикону» С. Б. Веселовского, и пошли Кокоревы.
          </p>
        </div>
        <div className="info-card glass">
          <span className="info-icon" aria-hidden="true">👨‍👦</span>
          <h3>Что значит «-евич»?</h3>
          <p>
            Окончание <strong>-евич</strong> — это форма отчества, которая означает «сын» (как польское <em>-ewicz</em> или белорусское{' '}
            <em>-евіч</em>). Скорее всего, Кокоревич — это «сын Кокоря», то есть его потомок.
          </p>
        </div>
      </div>
      <p>
        А самое красивое вот что: по-латышски <strong>«koks»</strong> — это… дерево. Выходит, и по-русски, и по-латышски наша фамилия ведёт
        к крепкому дереву с глубокими корнями. Лучшую метафору для семьи трудно придумать: корни держат, ветви растут, и каждый год появляются
        новые листья.
      </p>
      <p className="note-box glass-soft">
        <strong>Важно:</strong> это <em>общее</em> происхождение фамилии, как его описывают словари фамилий. Это не доказательство истории
        именно нашего рода — но кому же не понравится мысль, что прапрапрапрадедушка строил корабли?
      </p>

      <h2 className="h3">Корни фамилии: что значит «Коко»</h2>
      <p>
        «Коко» — одно из тех простых, звонких сочетаний звуков, которые снова и снова встречаются в языках мира. Два одинаковых слога легко
        произносить — поэтому они так часто попадаются в детской речи, в подражании птичьим голосам и в ласковых словах. По-фински это значит
        «весь, целый», по-японски — «здесь», а по-гавайски — даже «кровь».
      </p>
      <p>
        А для нас «Коко» — это ещё и мы сами. <strong>KokoTeam</strong> — целая (как сказали бы финны, <em>koko</em>) семья, которая
        находится именно <em>здесь</em> (как сказали бы японцы), одной крови (как сказали бы гавайцы) и крепкая, как дерево с корнями (как
        сказали бы мы сами).
      </p>
    </>
  ),
  wordsTitle: (
    <>
      «Коко» <span className="gold">на языках мира</span>
    </>
  ),
  sourcesList: [
    'Уфолог: значение фамилии Кокорев — ufolog.ru/names/order/Кокорев',
    'Генотек: происхождение фамилии Кокорев — genotek.ru/blog/surnames/kokorev',
    'Н. М. Тупиков, «Словарь древнерусских личных собственных имён» (1903)',
    'С. Б. Веселовский, «Ономастикон» (1974)',
    'Толковый словарь (Даль), статья «кокора» — ru.wikisource.org',
    'Wiktionary: koko, kōkō, 個々, ကိုကို — en.wiktionary.org',
  ],
  sourcesNote: 'Толкования фамилий носят общий характер и не являются прямым доказательством происхождения конкретного рода.',
};

const dict: Dict<typeof lv> = { lv, ru };
export default dict;
