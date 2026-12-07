import { tr } from '../../i18n';
import styles from './Projects.module.css';

export default function Projects({ data, lang }) {
  return (
    <section id="projects" className={styles.section}>
      <h2 className="section-heading">
        <span>{tr(data.title, lang)}</span>
        {data.titleMuted && <span className="sub">{tr(data.titleMuted, lang)}</span>}
      </h2>
      <div className={styles.list}>
        {data.items.map(item => (
          <article key={item.client} className={styles.row} data-reveal>
            <div className={styles.meta}>
              <span className={styles.client}>{item.client}</span>
              <span>{item.role}</span>
              <span>{tr(item.period, lang)}</span>
            </div>
            <div>
              <h3 className={styles.title}>{tr(item.title, lang)}</h3>
              <p className={styles.outcome}>{tr(item.outcome, lang)}</p>
            </div>
            <ul className={styles.tags} aria-label="Tags">
              {item.tags.map(tag => <li key={tag}>{tag}</li>)}
            </ul>
          </article>
        ))}
      </div>
    </section>
  );
}
