import React, { useEffect, useState } from 'react';
import { Copy, Check } from 'lucide-react';
import { tr } from '../../i18n';
import styles from './Contact.module.css';

export default function Contact({ data, ui, settings, lang }) {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!copied) return undefined;
    const id = setTimeout(() => setCopied(false), 2000);
    return () => clearTimeout(id);
  }, [copied]);

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(settings.email);
      setCopied(true);
    } catch {
      // Clipboard blocked (insecure context / permissions): the mailto link still works.
    }
  };

  return (
    <section id="contact" className={styles.section}>
      <div>
        <h2 className={styles.headline}>{tr(data.headline, lang)}</h2>
        <div className={styles.emailRow}>
          <a href={`mailto:${settings.email}`} className={styles.email}>{settings.email}</a>
          <button type="button" className={styles.copy} onClick={copyEmail} aria-live="polite">
            {copied ? <Check size={14} strokeWidth={2} aria-hidden="true" /> : <Copy size={14} strokeWidth={1.75} aria-hidden="true" />}
            <span>{tr(copied ? ui.copied : ui.copy, lang)}</span>
          </button>
        </div>
      </div>

      <div>
        <ul className={styles.links}>
          <li><a href={settings.linkedin} target="_blank" rel="noopener noreferrer" className={styles.link}>LinkedIn ↗</a></li>
          {settings.blog && (
            <li><a href={settings.blog} target="_blank" rel="noopener noreferrer" className={styles.link}>Blog ↗</a></li>
          )}
        </ul>
        <p className={styles.note}>
          {data.note.map((line, i) => (
            <React.Fragment key={i}>
              {i > 0 && <br />}
              {tr(line, lang)}
            </React.Fragment>
          ))}
        </p>
      </div>
    </section>
  );
}
