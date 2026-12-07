import { tr } from '../../i18n';
import styles from './Hero.module.css';

export default function Hero({ data, ui, settings, lang }) {
  return (
    <section id="home" className={styles.hero}>
      <p className={`eyebrow ${styles.eyebrow}`}>{tr(data.eyebrow, lang)}</p>

      <h1 className={styles.headline}>
        {tr(data.headline, lang)}{' '}
        <span className={styles.muted}>{tr(data.headlineMuted, lang)}</span>
      </h1>

      <div className={styles.lower}>
        <div className={styles.textCol}>
          <p className={styles.lead}>{tr(data.lead, lang)}</p>
          <div className={styles.ctas}>
            <a href={`mailto:${settings.email}`} className="btn-primary">{tr(ui.ctaStart, lang)}</a>
            <a href="#projects" className="btn-secondary">{tr(ui.ctaWork, lang)}</a>
          </div>
        </div>

        <div className={styles.portraitWrap}>
          <img
            src="/profile.jpg"
            alt={tr(data.portraitAlt, lang)}
            className={styles.portrait}
            width="284"
            height="284"
            fetchPriority="high"
          />
        </div>
      </div>

      <div className={styles.proof}>
        <div className={styles.proofRule} />
        <ul className={styles.proofItems}>
          {data.proof.map((item, i) => (
            <li key={i} className={styles.proofMono}>{tr(item, lang)}</li>
          ))}
          <li className={styles.proofClients}>{data.clients}</li>
        </ul>
      </div>
    </section>
  );
}
