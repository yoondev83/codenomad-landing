import { tr } from '../../i18n';
import styles from './Numbers.module.css';

export default function Numbers({ items, label, lang }) {
  return (
    <section className={styles.section} data-reveal aria-label={lang === 'ko' ? '주요 수치' : 'Key numbers'}>
      {label && <p className={styles.sectionLabel}>{tr(label, lang)}</p>}
      <div className={styles.rule} />
      <dl className={styles.grid}>
        {items.map(item => (
          <div key={item.value} className={styles.item}>
            {/* dt must come first in the DOM; CSS order puts the big number on top */}
            <dt className={styles.label}>{tr(item.label, lang)}</dt>
            <dd className={styles.value}>{item.value}</dd>
            <dd className={styles.caption}>{tr(item.caption, lang)}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
