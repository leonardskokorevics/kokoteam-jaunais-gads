import { Photo } from '../components/Photo';
import { Link } from 'react-router-dom';
import { FireHorse } from '../components/Art';
import { Trophy } from '../components/AwardIcons';
import { useT } from '../i18n';
import year2026 from '../i18n/year2026';

export default function Year2026() {
  const t = useT(year2026);
  return (
    <article className="container section article">
      <header className="article-head">
        <p className="eyebrow">{t.eyebrow}</p>
        <h1 className="display-sm">{t.title}</h1>
        <p className="lead">{t.lead}</p>
      </header>

      <figure className="article-figure">
        <Photo name="horse.webp" alt={t.photoAlt} fallback={<FireHorse />} />
        <figcaption>{t.caption}</figcaption>
      </figure>

      <div className="chapter-grid">
        <section className="chapter glass">
          <span className="chapter-icon" aria-hidden="true">🐎</span>
          {t.horoscope}
        </section>

        <section className="chapter glass">
          <span className="chapter-icon" aria-hidden="true">🪐</span>
          {t.astro}
        </section>

        <section className="chapter glass last-odd">
          <span className="chapter-icon" aria-hidden="true">🔢</span>
          {t.numerology}
        </section>

        <section className="chapter glass wide awards-teaser">
          <div className="awards-teaser-art" aria-hidden="true">
            <Trophy size={96} />
          </div>
          <div>
            <h2 className="h3">{t.awardsTitle}</h2>
            <p>{t.awardsText}</p>
            <Link to="/gada-balvas" className="btn btn-gold">
              {t.awardsBtn}
            </Link>
          </div>
        </section>

        <section className="chapter glass half">
          <span className="chapter-icon" aria-hidden="true">🕯️</span>
          {t.beliefs}
        </section>

        <section className="chapter glass gold-chapter half">
          <span className="chapter-icon" aria-hidden="true">🎠</span>
          {t.horse}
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
