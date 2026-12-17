import { useState, useEffect, useCallback } from 'react';
import { trackPageview } from '../analytics';
import { langFromPath, pathFor } from '../routes';

export function useLanguage(initialLang = 'en', page = 'home', titles = {}) {
  const [language, setLang] = useState(initialLang);

  useEffect(() => {
    document.documentElement.lang = language;
    if (titles[language]) document.title = titles[language];
  }, [language, titles]);

  // Back/forward between the two language URLs of this page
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
    const path = pathFor(page, next);
    window.history.pushState(null, '', path + window.location.hash);
    setLang(next);
    trackPageview(path);
  }, [page]);

  return { language, setLanguage };
}
