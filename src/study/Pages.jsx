import { ArrowLeft } from '@phosphor-icons/react';
import Avatar from './Avatar';
import { SOURCES, articleSlug, bySlug, detailsFor } from './data';
import { go } from './nav';

// Destination pages of the prototype. Both are deliberately plain: they only exist so that every task has a clear end state with its own URL.
const back = () => { if (window.history.length > 1) window.history.back(); else go(''); };
const BackLink = () => <button type="button" className="pg-back" onClick={back}><ArrowLeft size={16} aria-hidden="true" /> Back</button>;

export function ArticlePage({ slug }) {
  const [src, ...title] = slug;
  const source = bySlug(src);
  const item = source?.headlines.find((h) => articleSlug(source, h.title) === `${src}/${title.join('/')}`);
  if (!item) return <div className="pg"><BackLink /><p>This article is not available in the prototype.</p></div>;
  const d = detailsFor(item.title);
  return (
    <article className="pg" aria-label="Article">
      <BackLink />
      <div className="pg__source"><Avatar source={source} /><span>{source.name}</span></div>
      <h1 className="pg__title">{item.title}</h1>
      <p className="pg__meta">{item.date} · {d.time} · {d.words} words</p>
      <p>This is a prototype article page. The full text is not part of the study.</p>
    </article>
  );
}

export function SourcePage({ slug }) {
  const source = slug === 'all' ? null : bySlug(slug);
  const all = source ? [source] : SOURCES.slice(0, 5);
  return (
    <section className="pg" aria-label={source ? `Latest headlines from ${source.name}` : 'Latest headlines from all sources'}>
      <BackLink />
      <h1 className="pg__title">{source ? source.name : 'All saved sources'}</h1>
      <p className="pg__meta">Latest headlines</p>
      <ul className="pg__list">
        {all.flatMap((s) => s.headlines.map((h) => ({ s, h }))).map(({ s, h }) => (
          <li key={`${s.name}-${h.title}`}>
            <button type="button" className="ss-link" onClick={() => go(`/article/${articleSlug(s, h.title)}`)}>{h.title}</button>
            <span className="ss-row__date">{source ? h.date : `${s.short} · ${h.date}`}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}
