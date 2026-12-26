/** Paid vs. open payments: one box each, or one bar for long plans. Decorative: the row says it in words. */
import styles from './PaymentProgress.module.css';

/** Past a year of monthly payments the boxes read as a dotted line, not a count. */
const MAX_BOXES = 12;

export function PaymentProgress({
  paid,
  total,
}: {
  paid: number;
  total: number;
}) {
  if (total > MAX_BOXES) {
    return (
      <div className={styles.track} aria-hidden="true">
        <div
          className={styles.fill}
          style={{ width: `${Math.min(100, (paid / total) * 100)}%` }}
        />
      </div>
    );
  }
  return (
    <div className={styles.pips} aria-hidden="true">
      {Array.from({ length: total }, (_, index) => (
        <span key={index} className={index < paid ? styles.paid : undefined} />
      ))}
    </div>
  );
}
