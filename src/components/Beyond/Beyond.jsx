import { tr } from '../../i18n';
import styles from './Beyond.module.css';

export default function Beyond({ data, lang }) {
  return (
    <section className={styles.section} aria-labelledby="beyond-title">
      <h2 id="beyond-title" className="section-heading">
        <span>{tr(data.title, lang)}</span>
        {data.titleMuted && <span className="sub">{tr(data.titleMuted, lang)}</span>}
      </h2>
      <ul className={styles.list}>
        {data.items.map((item, i) => (
          <li key={i} className={styles.row}>
            <span className={styles.label}>{tr(item.label, lang)}</span>
            <div>
              <h3 className={styles.title}>{tr(item.title, lang)}</h3>
              <p className={styles.desc}>{tr(item.desc, lang)}</p>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
