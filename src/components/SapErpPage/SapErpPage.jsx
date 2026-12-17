import { tr } from '../../i18n';
import { homeHref } from '../../routes';
import styles from './SapErpPage.module.css';

// /salesforce-sap-erp-integration/ and /ko/salesforce-sap-erp-integration/
export default function SapErpPage({ data, ui, lang }) {
  return (
    <>
      <section id="home" className={styles.hero}>
        <p className="eyebrow">{tr(data.eyebrow, lang)}</p>
        <h1 className={styles.title}>{tr(data.title, lang)}</h1>
        <p className={styles.lead}>{tr(data.lead, lang)}</p>
        <div className={styles.ctas}>
          <a href="#contact" className="btn-primary" data-track="cta_click">{tr(ui.ctaStart, lang)}</a>
          <a href={homeHref('sapErp', lang, '#projects')} className="btn-secondary">{tr(ui.ctaWork, lang)}</a>
        </div>
      </section>

      <section className={styles.section} aria-labelledby="problems-title">
        <h2 id="problems-title" className="section-heading">{tr(data.problems.title, lang)}</h2>
        <ul className={styles.problems}>
          {data.problems.items.map((item, i) => (
            <li key={i}>{tr(item, lang)}</li>
          ))}
        </ul>
      </section>

      <section className={styles.section} aria-labelledby="scope-title">
        <h2 id="scope-title" className="section-heading">{tr(data.scope.title, lang)}</h2>
        <ol className={styles.scope}>
          {data.scope.items.map((item, i) => (
            <li key={i} className={styles.scopeRow}>
              <span className={styles.num}>{String(i + 1).padStart(2, '0')}</span>
              <div>
                <h3 className={styles.rowTitle}>{tr(item.title, lang)}</h3>
                <p className={styles.rowDesc}>{tr(item.desc, lang)}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>

      <section className={styles.section} aria-labelledby="experience-title">
        <h2 id="experience-title" className="section-heading">
          <span>{tr(data.experience.title, lang)}</span>
          <span className="sub">{tr(data.experience.titleMuted, lang)}</span>
        </h2>
        <ul className={styles.experience}>
          {data.experience.items.map((item) => (
            <li key={item.client} className={styles.expRow}>
              <div className={styles.expMeta}>
                <span className={styles.client}>{item.client}</span>
                <span>{item.role}</span>
              </div>
              <p className={styles.rowDesc}>{tr(item.desc, lang)}</p>
            </li>
          ))}
        </ul>
      </section>

      <section className={styles.section} aria-labelledby="engagement-title">
        <h2 id="engagement-title" className="section-heading">{tr(data.engagement.title, lang)}</h2>
        <p className={styles.body}>{tr(data.engagement.body, lang)}</p>
        <a href={homeHref('sapErp', lang, '#services')} className={styles.more}>{tr(data.engagement.link, lang)} →</a>
      </section>
    </>
  );
}
