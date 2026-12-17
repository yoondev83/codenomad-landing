import styles from './Brand.module.css';

// "mark": fox · </> · seal symbol + CodeNomad wordmark (header).
// "lockup": the full CODENOMAD 코드노마드 logo (footer, always on a dark band).
export default function Brand({ variant = 'mark' }) {
  if (variant === 'lockup') {
    return <img src="/logo.svg" alt="CODENOMAD 코드노마드" className={styles.lockup} width="170" height="121" />;
  }
  return (
    <span className={styles.brand}>
      <img src="/logo-mark.svg" alt="" className={styles.mark} width="56" height="28" />
      <span className={styles.wordmark}>CodeNomad</span>
    </span>
  );
}
