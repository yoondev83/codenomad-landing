import { useEffect, useState } from 'react';
import { Sun, Moon } from 'lucide-react';
import { tr } from '../../i18n';
import Brand from '../Brand/Brand';
import LangToggle from '../LangToggle/LangToggle';
import styles from './Header.module.css';

function useClock(timeZone) {
  const format = () => {
    try {
      return new Intl.DateTimeFormat('en-GB', {
        timeZone,
        hour: '2-digit',
        minute: '2-digit',
        hour12: false,
      }).format(new Date());
    } catch {
      return '';
    }
  };

  const [time, setTime] = useState(format);

  useEffect(() => {
    const id = setInterval(() => setTime(format()), 30000);
    return () => clearInterval(id);
    // format only depends on timeZone
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [timeZone]);

  return time;
}

export default function Header({ ui, settings, lang, setLanguage, theme, toggleTheme }) {
  const time = useClock(settings.timeZone);
  const themeLabel = tr(theme === 'dark' ? ui.themeToLight : ui.themeToDark, lang);

  return (
    <header className={styles.header}>
      <a href="#home" className={styles.home} aria-label={tr(ui.home, lang)}>
        <Brand />
      </a>

      <div className={styles.right}>
        <nav className={styles.nav} aria-label="Primary">
          {ui.nav.map(item => (
            <a key={item.href} href={item.href} className={styles.navLink}>
              {tr(item.label, lang)}
            </a>
          ))}
        </nav>

        {time && (
          <div className={styles.clock}>
            {tr(ui.clockCity, lang)} <span className={styles.time}>{time}</span>{' '}
            <span className={styles.tz}>KST</span>
          </div>
        )}

        <LangToggle lang={lang} setLanguage={setLanguage} />

        <button type="button" className={styles.themeToggle} onClick={toggleTheme} aria-label={themeLabel} title={themeLabel}>
          {theme === 'dark' ? <Sun size={18} strokeWidth={1.75} /> : <Moon size={18} strokeWidth={1.75} />}
        </button>

        <a href={`mailto:${settings.email}`} className={styles.cta}>
          {tr(ui.ctaStart, lang)}
        </a>
      </div>
    </header>
  );
}
