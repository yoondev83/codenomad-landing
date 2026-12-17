import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { Sun, Moon, Menu, X } from 'lucide-react';
import { tr } from '../../i18n';
import { homeHref, pathFor } from '../../routes';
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

export default function Header({ ui, settings, lang, setLanguage, toggleTheme, page = 'home' }) {
  const time = useClock(settings.timeZone);
  const [menuOpen, setMenuOpen] = useState(false);
  const menuButton = useRef(null);
  const menuPanel = useRef(null);

  // Label and icon follow html[data-theme] via CSS, so the markup is the same
  // whatever theme the visitor has saved.
  const themeLabel = lang === 'ko' ? '라이트/다크 모드 전환' : 'Toggle light/dark mode';

  // Close the menu with Escape (focus back on the button) or a click outside it.
  useEffect(() => {
    if (!menuOpen) return undefined;
    const onKey = (e) => {
      if (e.key === 'Escape') {
        setMenuOpen(false);
        menuButton.current?.focus();
      }
    };
    const onPointer = (e) => {
      if (!menuPanel.current?.contains(e.target) && !menuButton.current?.contains(e.target)) setMenuOpen(false);
    };
    document.addEventListener('keydown', onKey);
    document.addEventListener('pointerdown', onPointer);
    return () => {
      document.removeEventListener('keydown', onKey);
      document.removeEventListener('pointerdown', onPointer);
    };
  }, [menuOpen]);

  const navItems = ui.nav.map((item) => ({ href: homeHref(page, lang, item.href), label: tr(item.label, lang) }));
  const caseLink = { href: pathFor('sapErp', lang), label: tr(ui.navCase, lang) };

  return (
    <header className={styles.header}>
      <a href="#main" className={styles.skip}>{tr(ui.skip, lang)}</a>

      <a href={pathFor('home', lang)} className={styles.home} aria-label={tr(ui.home, lang)}>
        <Brand />
      </a>

      <div className={styles.right}>
        <nav className={styles.nav} aria-label="Primary">
          {navItems.map((item) => (
            <a key={item.href} href={item.href} className={styles.navLink}>{item.label}</a>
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

        <LangToggle lang={lang} setLanguage={setLanguage} page={page} />

        <button type="button" className={styles.iconButton} onClick={toggleTheme} aria-label={themeLabel} title={themeLabel}>
          <Moon size={18} strokeWidth={1.75} className={styles.iconMoon} aria-hidden="true" />
          <Sun size={18} strokeWidth={1.75} className={styles.iconSun} aria-hidden="true" />
        </button>

        <a href="#contact" className={styles.cta} data-track="cta_click">
          <span className={styles.ctaFull}>{tr(ui.ctaStart, lang)}</span>
          <span className={styles.ctaShort}>{tr(ui.ctaShort, lang)}</span>
        </a>

        <button
          type="button"
          ref={menuButton}
          className={`${styles.iconButton} ${styles.menuButton}`}
          aria-expanded={menuOpen}
          aria-controls="site-menu"
          aria-label={tr(menuOpen ? ui.menuClose : ui.menu, lang)}
          onClick={() => setMenuOpen((open) => !open)}
        >
          {menuOpen ? <X size={20} strokeWidth={1.75} aria-hidden="true" /> : <Menu size={20} strokeWidth={1.75} aria-hidden="true" />}
        </button>
      </div>

      <nav id="site-menu" ref={menuPanel} className={styles.menuPanel} hidden={!menuOpen} aria-label={tr(ui.menu, lang)}>
        <ul>
          {[...navItems, caseLink].map((item) => (
            <li key={item.href}>
              <a href={item.href} className={styles.menuLink} onClick={() => setMenuOpen(false)}>{item.label}</a>
            </li>
          ))}
        </ul>
      </nav>
    </header>
  );
}
