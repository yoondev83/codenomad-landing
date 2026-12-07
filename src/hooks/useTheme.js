import { useState, useEffect } from 'react';

// The inline script in index.html sets data-theme before first paint.
// Markup never depends on `theme` (icons switch in CSS), so the prerendered
// HTML and the hydrated app always match.
function readTheme() {
  if (typeof document === 'undefined') return 'dark';
  return document.documentElement.getAttribute('data-theme') || 'dark';
}

export function useTheme() {
  const [theme, setTheme] = useState(readTheme);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    try {
      localStorage.setItem('cn-theme', theme);
    } catch {
      // storage unavailable — theme still applies for this visit
    }
  }, [theme]);

  const toggleTheme = () => {
    setTheme(prev => (prev === 'dark' ? 'light' : 'dark'));
  };

  return { theme, toggleTheme };
}
