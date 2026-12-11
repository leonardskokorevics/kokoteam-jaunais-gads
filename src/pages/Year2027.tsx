import { Photo } from '../components/Photo';
import { FireGoat } from '../components/Art';
import { NumerologyCalc } from '../components/NumerologyCalc';
import { useT } from '../i18n';
import year2027 from '../i18n/year2027';

const COLORS = ['#e5484d', '#f08a24', '#f5c451', '#8a5a2b'];

export default function Year2027() {
  const t = useT(year2027);
  return (
    <article className="container section article">
      <header className="article-head">
        <p className="eyebrow">{t.eyebrow}</p>
        <h1 className="display-sm">{t.title}</h1>
        <p className="lead">{t.lead}</p>
      </header>

      <figure className="article-figure">
        <Photo name="goat.webp" alt={t.photoAlt} fallback={<FireGoat />} />
        <figcaption>{t.caption}</figcaption>
      </figure>

      <div className="chapter-grid">
        <section className="chapter glass">
          <span className="chapter-icon" aria-hidden="true">🐐</span>
          {t.horoscope}
          <div className="lucky">
            <div>
              <span className="lucky-label">{t.luckyColors}</span>
              <span className="swatches">
                {COLORS.map((c, i) => (
                  <span key={c} style={{ background: c }} title={t.colorNames[i]} />
                ))}
              </span>
              <span className="hint">{t.colorsHint}</span>
            </div>
            <div>
              <span className="lucky-label">{t.luckyNums}</span>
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
          {t.astro}
        </section>

        <section className="chapter glass color-chapter last-odd">
          <span className="chapter-icon" aria-hidden="true">🎨</span>
          <h2 className="h3">{t.colorTitle}</h2>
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
          {t.colorText}
        </section>

        <section className="chapter glass wide gold-chapter numerology">
          <span className="chapter-icon" aria-hidden="true">🔢</span>
          <h2 className="h3">{t.numTitle}</h2>
          <div className="num-cols">
            <div>
              <p className="big-number">
                2 + 0 + 2 + 7 = <span className="gold">11</span> → 2
              </p>
              {t.numText}
            </div>
            <NumerologyCalc />
          </div>
        </section>

        <section className="chapter glass wide">
          <span className="chapter-icon" aria-hidden="true">🎁</span>
          <h2 className="h3">{t.goatTitle}</h2>
          <ul className="belief-list two-col">
            {t.goatWishes.map((w) => (
              <li key={w}>{w}</li>
            ))}
          </ul>
        </section>

        <section className="chapter glass wide">
          <span className="chapter-icon" aria-hidden="true">📅</span>
          <h2 className="h3">{t.eventsTitle}</h2>
          <p>{t.eventsIntro}</p>
          <ul className="event-list">
            {t.events.map(([d, title, w]) => (
              <li key={title}>
                <span className="ev-date">{d}</span>
                <span className="ev-title">{title}</span>
                <span className="ev-where">{w}</span>
              </li>
            ))}
          </ul>
          <p className="hint">{t.eventsHint}</p>
        </section>
      </div>

      <footer className="sources">
        <h2>{t.sources}</h2>
        <ul>
          {t.sourcesList.map((s) => (
            <li key={s}>{s}</li>
          ))}
        </ul>
        <p>{t.sourcesNote}</p>
      </footer>
    </article>
  );
}
