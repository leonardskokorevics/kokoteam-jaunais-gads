import { useMemo, useState } from 'react';
import { Photo } from '../components/Photo';
import { RootsTree } from '../components/Art';
import { useT } from '../i18n';
import about, { type Region } from '../i18n/about';

const REGIONS: ('all' | Region)[] = ['all', 'eu', 'as', 'oc', 'af', 'am', 'art'];

export default function About() {
  const t = useT(about);
  const [region, setRegion] = useState<(typeof REGIONS)[number]>('all');
  const shown = useMemo(() => (region === 'all' ? t.words : t.words.filter((w) => w.region === region)), [region, t]);
  const langCount = useMemo(() => new Set(t.words.map((w) => w.lang.split(' ')[0])).size, [t]);

  return (
    <article className="container section article">
      <header className="article-head">
        <p className="eyebrow">{t.eyebrow}</p>
        <h1 className="display-sm">{t.title}</h1>
        <p className="lead">{t.lead}</p>
      </header>

      <figure className="article-figure">
        <Photo name="koko-roots.webp" alt={t.photoAlt} fallback={<RootsTree />} />
        <figcaption>{t.caption}</figcaption>
      </figure>

      <section className="article-body">{t.body}</section>

      <section className="words-section">
        <h2 className="h3 center">{t.wordsTitle}</h2>
        <div className="filter-pills" role="group" aria-label={t.filterLabel}>
          {REGIONS.map((r) => (
            <button key={r} className={'pill' + (region === r ? ' active' : '')} aria-pressed={region === r} onClick={() => setRegion(r)}>
              {t.regions[r]}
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
        <p className="hint center">{t.count(t.words.length, langCount)}</p>
      </section>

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
