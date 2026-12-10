import { useMemo, useState } from 'react';
import { Photo } from '../components/Photo';
import { RootsTree } from '../components/Art';

interface Word {
  lang: string;
  region: Region;
  word: string;
  translit?: string;
  meaning: string;
}
type Region = 'Eiropa' | 'Āzija' | 'Āfrika' | 'Okeānija' | 'Amerika' | 'Mākslīgās';

const WORDS: Word[] = [
  { lang: 'Latviešu (bonuss)', region: 'Eiropa', word: 'koks', meaning: 'koks — tas pats, kas mūsu uzvārda saknē!' },
  { lang: 'Somu', region: 'Eiropa', word: 'koko', meaning: 'viss, vesels, pilns; arī „izmērs”' },
  { lang: 'Ingru un votu', region: 'Eiropa', word: 'koko', meaning: 'viss, vesels (votu valodā arī „ļoti” un „kaudze”)' },
  { lang: 'Esperanto', region: 'Mākslīgās', word: 'koko', meaning: 'vista, mājputns' },
  { lang: 'Japāņu', region: 'Āzija', word: 'ここ', translit: 'koko', meaning: 'šeit' },
  { lang: 'Japāņu', region: 'Āzija', word: '個々', translit: 'koko', meaning: 'katrs atsevišķi, individuāls' },
  { lang: 'Birmiešu', region: 'Āzija', word: 'ကိုကို', translit: 'ko-ko', meaning: 'mīļvārds vecākajam brālim vai vīrietim' },
  { lang: 'Indonēziešu', region: 'Āzija', word: 'koko', meaning: 'vecākais brālis (sarunvalodā)' },
  { lang: 'Agutajnenu (Filipīnas)', region: 'Āzija', word: 'koko', meaning: 'nags' },
  { lang: 'Pangasinanu (Filipīnas)', region: 'Āzija', word: 'kokó', meaning: 'roku vai kāju nags' },
  { lang: 'Havajiešu', region: 'Okeānija', word: 'koko', meaning: 'asinis; arī „varavīksnes krāsās” un vistu kladzināšana' },
  { lang: 'Havajiešu', region: 'Okeānija', word: 'kōkō', meaning: 'grūtniecība; piepildīt' },
  { lang: 'Maoru', region: 'Okeānija', word: 'koko', meaning: 'smeļamais kauss, karote, lāpsta; smelt' },
  { lang: 'Maoru', region: 'Okeānija', word: 'kōkō', meaning: 'tūī — Jaunzēlandes medusputns' },
  { lang: 'Māršalliešu', region: 'Okeānija', word: 'koko', meaning: 'zelta makrele (mahi-mahi); arī kakao, šokolāde' },
  { lang: 'Hausu (Rietumāfrika)', region: 'Āfrika', word: 'kōkō', meaning: 'kakao' },
  { lang: 'Svahili', region: 'Āfrika', word: 'koko', meaning: 'savvaļas; mežonīgs; augļa kauliņš' },
  { lang: 'Jorubu', region: 'Āfrika', word: 'kókó', meaning: 'mezgls; būtība, kodols' },
  { lang: 'Jorubu', region: 'Āfrika', word: 'kòkó', meaning: 'kakao' },
  { lang: 'Eve', region: 'Āfrika', word: 'koko', meaning: 'putra no raudzētas kukurūzas mīklas' },
  { lang: 'Volofu', region: 'Āfrika', word: 'koko', meaning: 'kokosrieksts' },
  { lang: 'Kongu', region: 'Āfrika', word: 'koko', meaning: 'roka' },
  { lang: 'Čamikuro (Peru)', region: 'Amerika', word: 'koko', meaning: 'kokosrieksts' },
];

const REGIONS: ('Visas' | Region)[] = ['Visas', 'Eiropa', 'Āzija', 'Okeānija', 'Āfrika', 'Amerika', 'Mākslīgās'];

export default function About() {
  const [region, setRegion] = useState<(typeof REGIONS)[number]>('Visas');
  const shown = useMemo(() => (region === 'Visas' ? WORDS : WORDS.filter((w) => w.region === region)), [region]);

  return (
    <article className="container section article">
      <header className="article-head">
        <p className="eyebrow">✦ KokoTeam žurnāls · Ģimenes vēsture ✦</p>
        <h1 className="display-sm">
          Jauni un interesanti fakti par mūsu ģimeni: <span className="gold">Koko</span>-revičs
        </h1>
        <p className="lead">
          No kurienes nāk mūsu uzvārds? Izrādās, tā saknēs ir koks ar dziļām saknēm, kuģu būvētāji, stipri cilvēki — un pat bieza pankūka. Lūk,
          ko par uzvārda izcelsmi stāsta valodnieki.
        </p>
      </header>

      <figure className="article-figure">
        <Photo name="koko-roots.webp" alt="Varens, sens koks ar milzīgām saknēm sniegotā ainavā, fonā tāls koka kuģis" fallback={<RootsTree />} />
        <figcaption>Kokora — koks ar visām saknēm. Tieši tādus izmantoja senajā kuģu būvē.</figcaption>
      </figure>

      <section className="article-body">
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
      </section>

      <section className="words-section">
        <h2 className="h3 center">
          „Koko” <span className="gold">pasaules valodās</span>
        </h2>
        <div className="filter-pills" role="group" aria-label="Filtrēt pēc reģiona">
          {REGIONS.map((r) => (
            <button key={r} className={'pill' + (region === r ? ' active' : '')} aria-pressed={region === r} onClick={() => setRegion(r)}>
              {r}
            </button>
          ))}
        </div>
        <ul className="word-grid" key={region}>
          {shown.map((w, i) => (
            <li key={w.lang + w.word} className="word-card glass" style={{ animationDelay: `${i * 40}ms` }}>
              <span className="word-lang">{w.lang}</span>
              <span className="word-word" lang="und">
                {w.word}
              </span>
              {w.translit && <span className="word-translit">({w.translit})</span>}
              <span className="word-meaning">{w.meaning}</span>
            </li>
          ))}
        </ul>
        <p className="hint center">{WORDS.length} vārdi no {new Set(WORDS.map((w) => w.lang.split(' ')[0])).size} valodām</p>
      </section>

      <footer className="sources">
        <h2>Avoti</h2>
        <ul>
          <li>Уфолог: значение фамилии Кокорев — ufolog.ru/names/order/Кокорев</li>
          <li>Генотек: происхождение фамилии Кокорев — genotek.ru/blog/surnames/kokorev</li>
          <li>Н. М. Тупиков, „Словарь древнерусских личных собственных имён” (1903)</li>
          <li>С. Б. Веселовский, „Ономастикон” (1974)</li>
          <li>Толковый словарь (Даль), šķirklis „кокора” — ru.wikisource.org</li>
          <li>Wiktionary: koko, kōkō, 個々, ကိုကို — en.wiktionary.org</li>
        </ul>
        <p>Uzvārdu skaidrojumi ir vispārīgi un nav tiešs pierādījums konkrētas dzimtas izcelsmei.</p>
      </footer>
    </article>
  );
}
