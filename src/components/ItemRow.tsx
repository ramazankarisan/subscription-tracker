/**
 * One dated line in a list: the due date leads as a calendar block, then name,
 * amount and whatever the view adds below. The block's fill is the status
 * (yellow due soon, red overdue), always repeated in words beside it.
 */
import type { ReactNode } from 'react';

import {
  calendarParts,
  daysUntil,
  formatDate,
  relativeDayLabel,
} from '../lib/dates';
import styles from './ItemRow.module.css';

interface ItemRowProps {
  /** Null once a plan is fully paid. */
  dueDate: string | null;
  leadDays: number;
  name: string;
  amount: string;
  /** Quiet text under the amount, e.g. "per month". */
  amountNote?: string;
  children?: ReactNode;
}

function toneClass(dueDate: string | null, leadDays: number): string {
  if (dueDate === null) {
    return '';
  }
  const days = daysUntil(dueDate);
  if (days < 0) {
    return styles.late;
  }
  return days <= leadDays ? styles.due : '';
}

function DateBlock({ iso }: { iso: string }) {
  const { weekday, day, month } = calendarParts(iso);
  return (
    <time className={styles.date} dateTime={iso}>
      <span aria-hidden="true">
        {weekday}
        <b>{day}</b>
        {month}
      </span>
      <span className="visually-hidden">Due {formatDate(iso)}</span>
    </time>
  );
}

export function ItemRow({
  dueDate,
  leadDays,
  name,
  amount,
  amountNote,
  children,
}: ItemRowProps) {
  return (
    <li className={`${styles.row} ${toneClass(dueDate, leadDays)}`}>
      {dueDate === null ? (
        <span className={styles.done}>Paid</span>
      ) : (
        <DateBlock iso={dueDate} />
      )}
      <div>
        <div className={styles.line}>
          <h2 className={styles.name}>{name}</h2>
          <span className={styles.amount}>{amount}</span>
        </div>
        <div className={`${styles.line} ${styles.meta}`}>
          <span className={styles.when}>
            {dueDate === null
              ? 'Nothing left to pay'
              : relativeDayLabel(dueDate)}
          </span>
          {amountNote && <span>{amountNote}</span>}
        </div>
        {children}
      </div>
    </li>
  );
}
