import type { Installment, Subscription } from '../types';
import {
  amountInput,
  leftToPay,
  monthlyEquivalent,
  monthlyTotal,
} from './money';

function makeSubscription(
  overrides: Partial<Subscription> & Pick<Subscription, 'cycle' | 'cost'>,
): Subscription {
  return {
    id: 's',
    name: 's',
    currency: 'EUR',
    customIntervalDays: null,
    nextRenewal: '2026-07-01',
    cancelUrl: '',
    notes: '',
    ...overrides,
  };
}

describe('monthlyEquivalent', () => {
  it('returns the cost as-is for a monthly cycle', () => {
    expect(
      monthlyEquivalent(makeSubscription({ cycle: 'monthly', cost: 10 })),
    ).toBe(10);
  });

  it('normalises a weekly cost to cost × 52 / 12', () => {
    expect(
      monthlyEquivalent(makeSubscription({ cycle: 'weekly', cost: 12 })),
    ).toBe(52);
  });

  it('divides a quarterly cost by 3', () => {
    expect(
      monthlyEquivalent(makeSubscription({ cycle: 'quarterly', cost: 30 })),
    ).toBe(10);
  });

  it('divides a yearly cost by 12', () => {
    expect(
      monthlyEquivalent(makeSubscription({ cycle: 'yearly', cost: 120 })),
    ).toBe(10);
  });

  it('prorates a custom interval by average days per month', () => {
    // 30 over a 30-day interval ≈ 30 × (365.25/12) / 30 = 30.4375 / month.
    expect(
      monthlyEquivalent(
        makeSubscription({ cycle: 'custom', cost: 30, customIntervalDays: 30 }),
      ),
    ).toBeCloseTo(30.4375, 4);
  });

  it('returns 0 for a custom cycle with no interval set', () => {
    expect(
      monthlyEquivalent(
        makeSubscription({
          cycle: 'custom',
          cost: 30,
          customIntervalDays: null,
        }),
      ),
    ).toBe(0);
  });
});

describe('totals', () => {
  it('adds subscriptions up per month', () => {
    expect(
      monthlyTotal([
        makeSubscription({ cycle: 'monthly', cost: 10 }),
        makeSubscription({ cycle: 'yearly', cost: 120 }),
      ]),
    ).toBe(20);
  });

  it('adds up what is open and ignores finished plans', () => {
    const plan = (paidPayments: number): Installment => ({
      id: 'p',
      name: 'p',
      currency: 'EUR',
      amountPerPayment: 50,
      totalPayments: 10,
      paidPayments,
      firstPaymentDate: '2026-01-01',
      intervalMonths: 1,
      notes: '',
    });
    expect(leftToPay([plan(8), plan(10)])).toBe(100);
  });
});

describe('amountInput', () => {
  it('shows cents and keeps an amount that has more decimals', () => {
    expect(amountInput(34.9)).toBe('34.90');
    expect(amountInput(75)).toBe('75.00');
    expect(amountInput(1.005)).toBe('1.005');
  });
});
