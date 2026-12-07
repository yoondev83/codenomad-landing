import { tr } from '../../i18n';
import styles from './Services.module.css';

export default function Services({ data, lang }) {
  return (
    <section id="services" className={styles.section}>
      <h2 className="section-heading">
        <span>{tr(data.title, lang)}</span>
        {data.titleMuted && <span className="sub">{tr(data.titleMuted, lang)}</span>}
      </h2>
      <ol className={styles.list}>
        {data.items.map((item, i) => (
          <li key={i} className={styles.row}>
            <span className={styles.num}>{String(i + 1).padStart(2, '0')}</span>
            <div>
              <h3 className={styles.title}>{tr(item.title, lang)}</h3>
              <p className={styles.desc}>{tr(item.desc, lang)}</p>
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}
