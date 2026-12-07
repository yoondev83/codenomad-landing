import { Hexagon, Code, CodeXml, SquareCheck, CircleCheck, Braces, CircleDot, Sparkle } from 'lucide-react';
import { tr } from '../../i18n';
import styles from './Certifications.module.css';

const ICONS = {
  hexagon: Hexagon,
  code: Code,
  codeXml: CodeXml,
  squareCheck: SquareCheck,
  circleCheck: CircleCheck,
  braces: Braces,
  circleDot: CircleDot,
  sparkle: Sparkle,
};

export default function Certifications({ data, lang }) {
  return (
    <section className={styles.section} aria-labelledby="certs-title">
      <h2 id="certs-title" className="section-heading">
        <span>{tr(data.title, lang)}</span>
        {data.titleMuted && <span className="sub">{tr(data.titleMuted, lang)}</span>}
      </h2>
      <ul className={styles.grid}>
        {data.items.map(cert => {
          const Icon = ICONS[cert.icon] ?? Hexagon;
          return (
            <li key={cert.name} className={styles.tile}>
              <Icon size={22} strokeWidth={1.75} aria-hidden="true" />
              <span className={styles.label}>{cert.name}</span>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
