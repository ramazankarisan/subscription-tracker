/**
 * One subscription or plan as a box in its own colour: initial, name, date and
 * amount, whatever the view adds, then the buttons as a strip along the bottom.
 * Red is kept for the "late" label, which is always words too.
 */
import type { ReactNode } from 'react';

import { daysUntil, formatDueDay, relativeDayLabel } from '../lib/dates';
import styles from './ItemRow.module.css';

interface ItemRowProps {
  /** Null once a plan is fully paid. */
  dueDate: string | null;
  leadDays: number;
  /** From useItemColors. */
  color: number | undefined;
  name: string;
  amount: string;
  /** Quiet text under the amount, e.g. "per month". */
  amountNote?: string;
  /** Buttons along the bottom of the box. */
  actions: ReactNode;
  children?: ReactNode;
}

function toneClass(dueDate: string | null, leadDays: number): string {
  if (dueDate === null) {
    return styles.finished;
  }
  return daysUntil(dueDate) <= leadDays ? styles.due : '';
}

function When({ dueDate }: { dueDate: string | null }) {
  if (dueDate === null) {
    return 'Paid off';
  }
  const day = <time dateTime={dueDate}>{formatDueDay(dueDate)}</time>;
  const relative = relativeDayLabel(dueDate);
  return daysUntil(dueDate) < 0 ? (
    <>
      <span className={styles.late}>{relative}</span> {day}
    </>
  ) : (
    <>
      {relative}, {day}
    </>
  );
}

export function ItemRow({
  dueDate,
  leadDays,
  color = 0,
  name,
  amount,
  amountNote,
  actions,
  children,
}: ItemRowProps) {
  return (
    <li
      className={`${styles.row} ${toneClass(dueDate, leadDays)}`}
      data-color={color}
    >
      <div className={styles.head}>
        <span className={styles.tile} aria-hidden="true">
          {[...name.trim()][0]?.toUpperCase()}
        </span>
        <div className={styles.what}>
          <h2 className={styles.name}>{name}</h2>
          <p className={styles.meta}>
            <When dueDate={dueDate} />
          </p>
        </div>
        <div className={styles.price}>
          <span className={styles.amount}>{amount}</span>
          {amountNote && <span className={styles.meta}>{amountNote}</span>}
        </div>
      </div>
      {children && <div className={styles.more}>{children}</div>}
      <div className={styles.actions}>{actions}</div>
    </li>
  );
}
