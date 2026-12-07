import { tr } from '../../i18n';
import styles from './Experience.module.css';

export default function Experience({ data, lang }) {
  return (
    <section id="experience" className={styles.section}>
      <h2 className="section-heading">
        <span>{tr(data.title, lang)}</span>
        {data.titleMuted && <span className="sub">{tr(data.titleMuted, lang)}</span>}
      </h2>
      <ol className={styles.timeline}>
        {data.items.map(item => (
          <li key={item.company} className={styles.entry}>
            <span className={styles.dot} aria-hidden="true" />
            <p className={styles.date}>{tr(item.period, lang)}</p>
            <h3 className={styles.company}>{item.company}</h3>
            <p className={styles.role}>{tr(item.role, lang)}</p>
            <p className={styles.desc}>{tr(item.desc, lang)}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}
