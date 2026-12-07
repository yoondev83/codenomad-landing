import { useSyncExternalStore } from 'react';
import { Sun, Moon } from 'lucide-react';
import { tr } from '../../i18n';
import Brand from '../Brand/Brand';
import LangToggle from '../LangToggle/LangToggle';
import styles from './Header.module.css';

// KST clock. The server snapshot is empty, so the prerendered HTML and the
// hydrating render match; the time appears right after hydration.
function formatTime(timeZone) {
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
}

function subscribeEvery30s(onChange) {
  const id = setInterval(onChange, 30000);
  return () => clearInterval(id);
}

function useClock(timeZone) {
  return useSyncExternalStore(subscribeEvery30s, () => formatTime(timeZone), () => '');
}

export default function Header({ ui, settings, lang, setLanguage, toggleTheme }) {
  const time = useClock(settings.timeZone);
  // Label and icon follow html[data-theme] via CSS, so the markup is the same
  // whatever theme the visitor has saved.
  const themeLabel = lang === 'ko' ? '라이트/다크 모드 전환' : 'Toggle light/dark mode';

  return (
    <header className={styles.header}>
      <a href="#main" className={styles.skip}>{tr(ui.skip, lang)}</a>

      <a href={lang === 'ko' ? '/ko/' : '/'} className={styles.home} aria-label={tr(ui.home, lang)}>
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

        <div className={styles.clock} aria-hidden={!time}>
          {time ? (
            <>
              {tr(ui.clockCity, lang)} <span className={styles.time}>{time}</span>{' '}
              <span className={styles.tz}>KST</span>
            </>
          ) : null}
        </div>

        <LangToggle lang={lang} setLanguage={setLanguage} />

        <button type="button" className={styles.themeToggle} onClick={toggleTheme} aria-label={themeLabel} title={themeLabel}>
          <Moon size={18} strokeWidth={1.75} className={styles.iconMoon} aria-hidden="true" />
          <Sun size={18} strokeWidth={1.75} className={styles.iconSun} aria-hidden="true" />
        </button>

        <a href="#contact" className={styles.cta} data-track="cta_header">
          {tr(ui.ctaStart, lang)}
        </a>
      </div>
    </header>
  );
}
