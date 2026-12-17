import { tr } from '../../i18n';
import { homeHref } from '../../routes';
import Brand from '../Brand/Brand';
import LangToggle from '../LangToggle/LangToggle';
import styles from './Footer.module.css';

export default function Footer({ ui, settings, lang, setLanguage, page = 'home' }) {
  const year = new Date().getFullYear();

  return (
    <footer className={styles.footer}>
      <div className="container">
        <div className={styles.top}>
          <Brand variant="lockup" />
          <div className={styles.ctas}>
            <a href="#contact" className={styles.btnDark} data-track="cta_click">{tr(ui.ctaStart, lang)}</a>
            <a href={homeHref(page, lang, '#projects')} className={styles.btnLight}>{tr(ui.ctaWork, lang)}</a>
          </div>
        </div>
        <div className={styles.bottom}>
          <div className={styles.legal}>
            <span suppressHydrationWarning>© {year} CodeNomad · {settings.name}</span>
            <a href={lang === 'ko' ? '/privacy/' : '/privacy/#en'} className={styles.privacy}>{tr(ui.privacy, lang)}</a>
          </div>
          <LangToggle lang={lang} setLanguage={setLanguage} page={page} onDark />
        </div>
      </div>
    </footer>
  );
}
