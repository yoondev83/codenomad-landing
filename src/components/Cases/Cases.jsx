import { tr } from '../../i18n';
import { pathFor } from '../../routes';
import styles from './Cases.module.css';

// Two representative projects as situation → my part → outcome.
export default function Cases({ data, lang }) {
  const steps = ['situation', 'role', 'result'];
  return (
    <section id="cases" className={styles.section}>
      <h2 className="section-heading">
        <span>{tr(data.title, lang)}</span>
        {data.titleMuted && <span className="sub">{tr(data.titleMuted, lang)}</span>}
      </h2>

      <div className={styles.grid}>
        {data.items.map((item) => (
          <article key={item.client} className={styles.card}>
            <header className={styles.head}>
              <h3 className={styles.client}>{item.client}</h3>
              <p className={styles.meta}>
                <span>{tr(item.context, lang)}</span>
                <span>{tr(item.period, lang)}</span>
              </p>
            </header>
            <dl className={styles.steps}>
              {steps.map((key) => (
                <div key={key} className={styles.step}>
                  <dt className={styles.stepLabel}>{tr(data.labels[key], lang)}</dt>
                  <dd className={key === 'result' ? styles.result : styles.stepText}>{tr(item[key], lang)}</dd>
                </div>
              ))}
            </dl>
          </article>
        ))}
      </div>

      {data.link && (
        <a href={pathFor(data.link.page, lang)} className={styles.more}>
          {tr(data.link.label, lang)} →
        </a>
      )}
    </section>
  );
}
