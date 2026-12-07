import { useState, useEffect } from 'react';

export function useLanguage() {
  const [language, setLanguage] = useState(() => {
    try {
      const saved = localStorage.getItem('cn-lang');
      return saved === 'ko' || saved === 'en' ? saved : 'en';
    } catch {
      return 'en';
    }
  });

  useEffect(() => {
    document.documentElement.lang = language;
    try {
      localStorage.setItem('cn-lang', language);
    } catch {
      // storage unavailable (private mode etc.) — language still works for this visit
    }
  }, [language]);

  const toggleLanguage = () => {
    setLanguage(prev => (prev === 'en' ? 'ko' : 'en'));
  };

  return { language, setLanguage, toggleLanguage };
}
