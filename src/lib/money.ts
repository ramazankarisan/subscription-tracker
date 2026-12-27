/** Money helpers that need the domain model but no React. */
import type { Installment, Subscription } from '../types';

/** Convert any billing cycle to an approximate monthly cost. */
export function monthlyEquivalent(subscription: Subscription): number {
  const averageDaysPerMonth = 365.25 / 12;
  switch (subscription.cycle) {
    case 'weekly':
      return (subscription.cost * 52) / 12;
    case 'monthly':
      return subscription.cost;
    case 'quarterly':
      return subscription.cost / 3;
    case 'yearly':
      return subscription.cost / 12;
    case 'custom':
      return subscription.customIntervalDays
        ? (subscription.cost * averageDaysPerMonth) /
            subscription.customIntervalDays
        : 0;
  }
}

/** What all subscriptions cost in an average month. */
export function monthlyTotal(subscriptions: Subscription[]): number {
  return subscriptions.reduce(
    (sum, subscription) => sum + monthlyEquivalent(subscription),
    0,
  );
}

/** What is still open on all installment plans together. */
export function leftToPay(installments: Installment[]): number {
  return installments.reduce(
    (sum, { totalPayments, paidPayments, amountPerPayment }) =>
      sum + Math.max(0, totalPayments - paidPayments) * amountPerPayment,
    0,
  );
}

/** An amount as an edit field shows it: "34.90", but never rounded. */
export function amountInput(amount: number): string {
  const cents = amount.toFixed(2);
  return Number(cents) === amount ? cents : String(amount);
}
