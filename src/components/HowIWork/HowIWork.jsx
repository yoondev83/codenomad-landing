import { tr } from '../../i18n';
import styles from './HowIWork.module.css';

export default function HowIWork({ data, lang }) {
  return (
    <section id="how-i-work" className={styles.section}>
      <h2 className="section-heading">
        <span>{tr(data.title, lang)}</span>
        {data.titleMuted && <span className="sub">{tr(data.titleMuted, lang)}</span>}
      </h2>
      <ul className={styles.grid}>
        {data.items.map((item, i) => (
          <li key={i} className={styles.tile}>
            <span className={styles.num}>{String(i + 1).padStart(2, '0')}</span>
            <h3 className={styles.title}>{tr(item.title, lang)}</h3>
            <p className={styles.desc}>{tr(item.desc, lang)}</p>
          </li>
        ))}
      </ul>
      {data.note && (
        <p className={styles.note}>
          {data.note.map((line, i) => (
            <span key={i}>{tr(line, lang)}</span>
          ))}
        </p>
      )}
    </section>
  );
}
