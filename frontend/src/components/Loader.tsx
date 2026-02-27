import styles from './Loader.module.css';

export function Loader() {
  return (
    <div className={styles.container}>
      <div className={styles.spinner} />
    </div>
  );
}

export function SkeletonCard() {
  return (
    <div className={styles.skeletonCard}>
      <div className={`skeleton ${styles.skeletonLine}`} style={{ width: '40%', height: '12px' }} />
      <div className={`skeleton ${styles.skeletonLine}`} style={{ width: '80%', height: '20px' }} />
      <div className={`skeleton ${styles.skeletonLine}`} style={{ width: '100%', height: '14px' }} />
      <div className={`skeleton ${styles.skeletonLine}`} style={{ width: '60%', height: '14px' }} />
      <div className={`skeleton ${styles.skeletonLine}`} style={{ width: '30%', height: '12px', marginTop: '8px' }} />
    </div>
  );
}
