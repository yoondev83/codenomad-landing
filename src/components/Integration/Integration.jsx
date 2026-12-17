import { tr } from '../../i18n';
import { pathFor } from '../../routes';
import styles from './Integration.module.css';

// Line glyphs drawn inside a 132×52 node, centred on x=66.
const ICONS = {
  salesforce: <path d="M 60 22 h 12 a 4 4 0 0 0 0 -8 a 5 5 0 0 0 -9 -2 a 4 4 0 0 0 -3 10 z" />,
  erp: (
    <>
      <rect x="57" y="10" width="18" height="14" rx="1" />
      <line x1="57" y1="15" x2="75" y2="15" />
      <line x1="64" y1="15" x2="64" y2="24" />
    </>
  ),
  dms: (
    <>
      <rect x="57" y="10" width="7" height="6" />
      <rect x="68" y="10" width="7" height="6" />
      <rect x="57" y="19" width="7" height="6" />
      <rect x="68" y="19" width="7" height="6" />
    </>
  ),
  bank: <path d="M 57 16 L 66 10 L 75 16 M 59 16 v 7 M 66 16 v 7 M 73 16 v 7 M 56 23 h 20" />,
  portal: (
    <>
      <circle cx="66" cy="17" r="7" />
      <line x1="59" y1="17" x2="73" y2="17" />
      <ellipse cx="66" cy="17" rx="3" ry="7" />
    </>
  ),
  automation: <polyline points="56,17 61,17 64,11 68,23 71,17 76,17" />,
};

// Two layouts of the same diagram: wide (desktop/tablet) and tall (phones),
// so labels stay legible instead of shrinking with the frame.
const LAYOUTS = {
  wide: {
    viewBox: '0 0 600 300',
    nodes: [
      { id: 'salesforce', label: 'Salesforce', x: 234, y: 119 },
      { id: 'erp', label: 'SAP / ERP', x: 20, y: 50 },
      { id: 'dms', label: 'Dealer DMS', x: 448, y: 50 },
      { id: 'bank', label: 'Banks (TLS/SSL)', x: 20, y: 188 },
      { id: 'portal', label: 'Experience Cloud', x: 448, y: 188 },
      { id: 'automation', label: 'n8n + LLM', x: 234, y: 226 },
    ],
    wires: [
      'M 152 76 L 200 76 L 200 130',
      'M 448 76 L 400 76 L 400 130',
      'M 152 214 L 200 214 L 200 160',
      'M 448 214 L 400 214 L 400 160',
      'M 300 226 L 300 195',
    ],
    handoffs: [
      'M 200 130 L 234 130',
      'M 400 130 L 366 130',
      'M 200 160 L 234 160',
      'M 400 160 L 366 160',
      'M 300 195 L 300 171',
    ],
  },
  tall: {
    viewBox: '0 0 340 424',
    nodes: [
      { id: 'salesforce', label: 'Salesforce', x: 104, y: 130 },
      { id: 'erp', label: 'SAP / ERP', x: 20, y: 20 },
      { id: 'dms', label: 'Dealer DMS', x: 188, y: 20 },
      { id: 'bank', label: 'Banks (TLS/SSL)', x: 20, y: 240 },
      { id: 'portal', label: 'Experience Cloud', x: 188, y: 240 },
      { id: 'automation', label: 'n8n + LLM', x: 104, y: 352 },
    ],
    wires: [
      'M 86 72 L 86 100 L 140 100',
      'M 254 72 L 254 100 L 200 100',
      'M 86 240 L 86 212 L 140 212',
      'M 254 240 L 254 212 L 200 212',
      'M 170 352 L 170 212',
    ],
    handoffs: [
      'M 140 100 L 140 130',
      'M 200 100 L 200 130',
      'M 140 212 L 140 182',
      'M 200 212 L 200 182',
      'M 170 212 L 170 182',
    ],
  },
};

function Diagram({ layout, className }) {
  const { viewBox, nodes, wires, handoffs } = LAYOUTS[layout];
  return (
    <svg className={className} viewBox={viewBox} xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      {wires.map(d => <path key={d} className={styles.wire} d={d} />)}
      {handoffs.map(d => <path key={d} className={styles.wireAccent} d={d} />)}
      {nodes.map(n => (
        <g key={n.id} className={styles.node} transform={`translate(${n.x}, ${n.y})`}>
          <rect className={styles.nodeRect} width="132" height="52" rx="6" ry="6" />
          <g className={styles.nodeIcon}>{ICONS[n.id]}</g>
          <text className={styles.nodeLabel} x="66" y="40">{n.label}</text>
        </g>
      ))}
    </svg>
  );
}

export default function Integration({ data, lang }) {
  return (
    <section className={styles.section} aria-labelledby="integration-title">
      <div className={styles.copy}>
        <p className={`eyebrow ${styles.eyebrow}`}>{tr(data.eyebrow, lang)}</p>
        <h2 id="integration-title" className={`section-heading ${styles.heading}`}>
          <span>{tr(data.title, lang)}</span>
          {data.titleMuted && <span className="sub">{tr(data.titleMuted, lang)}</span>}
        </h2>
        <p className={styles.body}>{tr(data.body, lang)}</p>
        <p className={styles.caption}>{tr(data.caption, lang)}</p>
        {data.link && (
          <a href={pathFor(data.link.page, lang)} className={styles.more}>{tr(data.link.label, lang)} →</a>
        )}
      </div>

      <div className={styles.frame} data-reveal role="img" aria-label={tr(data.diagramLabel, lang)}>
        <Diagram layout="wide" className={styles.svgWide} />
        <Diagram layout="tall" className={styles.svgTall} />
      </div>
    </section>
  );
}
