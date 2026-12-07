import styles from './Brand.module.css';

// Logo + wordmark. `onDark` is for surfaces that stay dark in both themes (the footer).
export default function Brand({ onDark = false }) {
  return (
    <span className={`${styles.brand} ${onDark ? styles.onDark : ''}`}>
      <img src="/logo-mark.png" alt="" className={styles.logo} width="28" height="26" />
      <span className={styles.wordmark}>CodeNomad</span>
    </span>
  );
}
