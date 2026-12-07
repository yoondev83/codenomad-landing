import { tr } from '../../i18n';
import Brand from '../Brand/Brand';
import LangToggle from '../LangToggle/LangToggle';
import styles from './Footer.module.css';

export default function Footer({ ui, settings, lang, setLanguage }) {
  const year = new Date().getFullYear();

  return (
    <footer className={styles.footer}>
      <div className="container">
        <div className={styles.top}>
          <Brand onDark />
          <div className={styles.ctas}>
            <a href={`mailto:${settings.email}`} className={styles.btnDark}>{tr(ui.ctaStart, lang)}</a>
            <a href="#projects" className={styles.btnLight}>{tr(ui.ctaWork, lang)}</a>
          </div>
        </div>
        <div className={styles.bottom}>
          <span>© {year} CodeNomad · {settings.name}</span>
          <LangToggle lang={lang} setLanguage={setLanguage} onDark />
        </div>
      </div>
    </footer>
  );
}
