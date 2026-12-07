import { tr } from '../../i18n';
import styles from './WhyCodeNomad.module.css';

export default function WhyCodeNomad({ data, lang }) {
  return (
    <section id="why" className={styles.section}>
      <h2 className="section-heading">
        <span>{tr(data.title, lang)}</span>
        {data.titleMuted && <span className="sub">{tr(data.titleMuted, lang)}</span>}
      </h2>
      {data.lead && <p className={styles.lead}>{tr(data.lead, lang)}</p>}

      <div className={styles.grid}>
        {data.items.map((item, i) => (
          <article key={i} className={styles.card}>
            {item.image && (
              <div className={styles.illustration}>
                <img
                  src={item.image}
                  alt={tr(item.imageAlt, lang) ?? ''}
                  className={styles.image}
                  loading="lazy"
                  decoding="async"
                />
              </div>
            )}
            <h3 className={styles.title}>{tr(item.title, lang)}</h3>
            <p className={styles.body}>{tr(item.body, lang)}</p>
          </article>
        ))}
      </div>
    </section>
  );
}
