import { tr } from '../../i18n';
import styles from './Hero.module.css';

export default function Hero({ data, ui, lang }) {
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
            <a href="#contact" className="btn-primary" data-track="cta_click">{tr(ui.ctaStart, lang)}</a>
            <a href="#projects" className="btn-secondary">{tr(ui.ctaWork, lang)}</a>
          </div>
        </div>

        <div className={styles.portraitWrap}>
          <img
            src="/profile-512.webp"
            srcSet="/profile-352.webp 352w, /profile-512.webp 512w"
            sizes="(max-width: 760px) 176px, (max-width: 1180px) 240px, 284px"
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
          <li className={styles.proofClients}>
            {data.clientsLabel && <span className={styles.clientsLabel}>{tr(data.clientsLabel, lang)}</span>}{}
            {data.clients}
          </li>
        </ul>
      </div>
    </section>
  );
}
