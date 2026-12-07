import React from 'react';
import styles from './LangToggle.module.css';

const LANGS = [
  { code: 'en', label: 'EN', name: 'English' },
  { code: 'ko', label: 'KO', name: '한국어' },
];

export default function LangToggle({ lang, setLanguage, onDark = false }) {
  return (
    <div className={`${styles.toggle} ${onDark ? styles.onDark : ''}`} role="group" aria-label="Language / 언어">
      {LANGS.map((l, i) => (
        <React.Fragment key={l.code}>
          {i > 0 && <span aria-hidden="true">/</span>}
          <button
            type="button"
            lang={l.code}
            className={`${styles.btn} ${lang === l.code ? styles.active : ''}`}
            aria-pressed={lang === l.code}
            aria-label={l.name}
            onClick={() => setLanguage(l.code)}
          >
            {l.label}
          </button>
        </React.Fragment>
      ))}
    </div>
  );
}
