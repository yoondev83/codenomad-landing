import { Fragment } from 'react';
import { pathFor } from '../../routes';
import styles from './LangToggle.module.css';

const LANGS = [
  { code: 'en', label: 'EN', name: 'English' },
  { code: 'ko', label: 'KO', name: '한국어' },
];

// Real links to each language's URL, so the switch works without JavaScript
// and crawlers can follow it; with JavaScript the page swaps language in place.
export default function LangToggle({ lang, setLanguage, page = 'home', onDark = false }) {
  const onClick = (e, code) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
    e.preventDefault();
    setLanguage(code);
  };

  return (
    <div className={`${styles.toggle} ${onDark ? styles.onDark : ''}`} role="group" aria-label="Language / 언어">
      {LANGS.map((l, i) => (
        <Fragment key={l.code}>
          {i > 0 && <span aria-hidden="true">/</span>}
          <a
            href={pathFor(page, l.code)}
            hrefLang={l.code}
            lang={l.code}
            title={l.name}
            className={`${styles.btn} ${lang === l.code ? styles.active : ''}`}
            aria-current={lang === l.code ? 'true' : undefined}
            onClick={(e) => onClick(e, l.code)}
          >
            {l.label}
          </a>
        </Fragment>
      ))}
    </div>
  );
}
