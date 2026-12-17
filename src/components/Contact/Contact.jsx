import { Fragment, useEffect, useRef, useState } from 'react';
import { Copy, Check } from 'lucide-react';
import { tr } from '../../i18n';
import { track } from '../../analytics';
import styles from './Contact.module.css';

const LIMITS = { name: 100, email: 200, company: 150, message: 5000 };

export default function Contact({ data, ui, settings, lang }) {
  const [copied, setCopied] = useState(false);
  const [status, setStatus] = useState('idle'); // idle | sending | sent | error | limited
  const openedAt = useRef(0);
  const f = data.form;

  useEffect(() => {
    openedAt.current = Date.now();
  }, []);

  useEffect(() => {
    if (!copied) return undefined;
    const id = setTimeout(() => setCopied(false), 2000);
    return () => clearTimeout(id);
  }, [copied]);

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(settings.email);
      setCopied(true);
      track('contact_email_copy', { lang });
    } catch {
      // Clipboard blocked (insecure context / permissions): the mailto link still works.
    }
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    if (status === 'sending') return;
    const form = new FormData(e.currentTarget);
    const payload = {
      name: form.get('name'),
      email: form.get('email'),
      company: form.get('company'),
      message: form.get('message'),
      website: form.get('website'), // honeypot: real people leave it empty
      elapsed: Date.now() - openedAt.current,
      lang,
    };

    setStatus('sending');
    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      if (res.status === 429) {
        setStatus('limited');
        track('contact_form_error', { reason: 'rate_limited' });
        return;
      }
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      setStatus('sent');
      // GA4 recommended event for a received enquiry — counts only when the server accepted it
      track('generate_lead', { form: 'contact' });
    } catch (err) {
      setStatus('error');
      track('contact_form_error', { reason: String(err?.message || 'network').slice(0, 40) });
    }
  };

  return (
    <section id="contact" className={styles.section}>
      <h2 className={styles.headline}>{tr(data.headline, lang)}</h2>

      <div className={styles.grid}>
        {status === 'sent' ? (
          <p className={styles.sent} role="status">{tr(f.sent, lang)}</p>
        ) : (
          <form className={styles.form} onSubmit={onSubmit}>
            <p className={styles.guide}>{tr(f.guide, lang)}</p>
            <div className={styles.row}>
              <label className={styles.field}>
                <span className={styles.label}>{tr(f.name, lang)}</span>
                <input name="name" type="text" required maxLength={LIMITS.name} autoComplete="name" className={styles.input} />
              </label>
              <label className={styles.field}>
                <span className={styles.label}>{tr(f.email, lang)}</span>
                <input name="email" type="email" required maxLength={LIMITS.email} autoComplete="email" className={styles.input} />
              </label>
            </div>
            <label className={styles.field}>
              <span className={styles.label}>{tr(f.company, lang)}</span>
              <input name="company" type="text" maxLength={LIMITS.company} autoComplete="organization" className={styles.input} />
            </label>
            <label className={styles.field}>
              <span className={styles.label}>{tr(f.message, lang)}</span>
              <textarea
                name="message"
                required
                minLength={10}
                maxLength={LIMITS.message}
                rows={6}
                className={`${styles.input} ${styles.textarea}`}
              />
            </label>

            {/* Honeypot — hidden from people and screen readers */}
            <label className={styles.honeypot} aria-hidden="true">
              Website
              <input name="website" type="text" tabIndex={-1} autoComplete="off" />
            </label>

            <div className={styles.actions}>
              <button type="submit" className="btn-primary" disabled={status === 'sending'}>
                {tr(status === 'sending' ? f.sending : f.submit, lang)}
              </button>
              <p className={styles.privacyNote}>
                {tr(f.privacyNote, lang)}{' '}
                <a href={lang === 'ko' ? '/privacy/' : '/privacy/#en'}>{tr(f.privacyLink, lang)}</a>
              </p>
            </div>
            {(status === 'error' || status === 'limited') && (
              <p className={styles.error} role="alert">
                {tr(status === 'limited' ? f.rateLimited : f.error, lang)}{' '}
                <a href={`mailto:${settings.email}`}>{settings.email}</a>
              </p>
            )}
          </form>
        )}

        <aside className={styles.side}>
          <p className={styles.sideLabel}>{tr(f.or, lang)}</p>
          <div className={styles.emailRow}>
            <a href={`mailto:${settings.email}`} className={styles.email}>{settings.email}</a>
            <button type="button" className={styles.copy} onClick={copyEmail} aria-live="polite">
              {copied ? <Check size={14} strokeWidth={2} aria-hidden="true" /> : <Copy size={14} strokeWidth={1.75} aria-hidden="true" />}
              <span>{tr(copied ? ui.copied : ui.copy, lang)}</span>
            </button>
          </div>

          <ul className={styles.links}>
            <li><a href={settings.linkedin} target="_blank" rel="noopener noreferrer" className={styles.link} data-track="outbound_linkedin">LinkedIn ↗</a></li>
            {settings.blog && (
              <li><a href={settings.blog} target="_blank" rel="noopener noreferrer" className={styles.link} data-track="outbound_blog">Blog ↗</a></li>
            )}
          </ul>

          <p className={styles.note}>
            {data.note.map((line, i) => (
              <Fragment key={i}>
                {i > 0 && <br />}
                {tr(line, lang)}
              </Fragment>
            ))}
          </p>
        </aside>
      </div>
    </section>
  );
}
