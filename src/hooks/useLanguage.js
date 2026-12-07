import { useState, useEffect, useCallback } from 'react';
import { trackPageview } from '../analytics';

// English lives at "/", Korean at "/ko/". The URL decides the language, so
// each version has its own prerendered page that search engines can index.
export const LANG_PATHS = { en: '/', ko: '/ko/' };

export function langFromPath(pathname) {
  return pathname.startsWith('/ko') ? 'ko' : 'en';
}

const TITLES = {
  en: 'CodeNomad | Yoonsuk Chang — Salesforce developer',
  ko: 'CodeNomad | 장윤석 — 세일즈포스 개발자',
};

export function useLanguage(initialLang = 'en') {
  const [language, setLang] = useState(initialLang);

  useEffect(() => {
    document.documentElement.lang = language;
    document.title = TITLES[language];
  }, [language]);

  // Back/forward between / and /ko/
  useEffect(() => {
    const onPop = () => setLang(langFromPath(window.location.pathname));
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);

  const setLanguage = useCallback((next) => {
    if (next !== 'en' && next !== 'ko') return;
    try {
      localStorage.setItem('cn-lang', next);
    } catch {
      // storage unavailable — the URL still carries the language
    }
    if (next === langFromPath(window.location.pathname)) return;
    window.history.pushState(null, '', LANG_PATHS[next] + window.location.hash);
    setLang(next);
    trackPageview(LANG_PATHS[next]);
  }, []);

  return { language, setLanguage };
}
