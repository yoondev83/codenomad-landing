import { tr } from '../../i18n';
import styles from './WhyCodeNomad.module.css';

export default function WhyCodeNomad({ data, lang }) {
  return (
    <section id="why" className={styles.section}>
      <h2 className="section-heading">
        <span>{tr(data.title, lang)}</span>
        <span className="sub">{tr(data.titleMuted, lang)}</span>
      </h2>
      <div className={styles.grid}>
        {data.items.map((item, i) => (
          <div key={i}>
            <h3 className={styles.colTitle}>{tr(item.title, lang)}</h3>
            <p className={styles.colBody}>{tr(item.body, lang)}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
