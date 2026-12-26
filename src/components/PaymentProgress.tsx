/** Paid vs. open payments, one box each. Decorative: the row says it in words. */
import styles from './PaymentProgress.module.css';

/** Beyond this the boxes get too thin to count, so a plain bar takes over. */
const MAX_BOXES = 24;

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
