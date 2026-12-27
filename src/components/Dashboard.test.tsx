// @vitest-environment jsdom
import { cleanup, render, screen } from '@testing-library/react';
import { addDays, format } from 'date-fns';

import { defaultSettings, emptyData } from '../lib/storage';
import type { AppData, Installment, Subscription } from '../types';
import { Dashboard } from './Dashboard';

let store: Record<string, unknown> = {};
vi.mock('../state/useAppData', () => ({ useAppData: () => store }));

const inDays = (days: number) =>
  format(addDays(new Date(), days), 'yyyy-MM-dd');

const subscription = (
  name: string,
  cost: number,
  days: number,
): Subscription => ({
  id: name,
  name,
  cost,
  currency: 'EUR',
  cycle: 'monthly',
  customIntervalDays: null,
  nextRenewal: inDays(days),
  cancelUrl: '',
  notes: '',
});

const paidOff: Installment = {
  id: 'phone',
  name: 'Phone',
  amountPerPayment: 40,
  currency: 'EUR',
  totalPayments: 2,
  paidPayments: 2,
  firstPaymentDate: inDays(-60),
  intervalMonths: 1,
  notes: '',
};

function show(items: Partial<AppData>) {
  const settings = { ...defaultSettings, reminderLeadDays: 7 };
  const data = { ...emptyData, ...items, settings };
  store = { ...data, data, userEmail: 'demo@example.com' };
  render(<Dashboard onNavigate={() => {}} />);
}

afterEach(cleanup);

describe('Dashboard', () => {
  it('adds up what is due', () => {
    show({
      subscriptions: [
        subscription('Gym', 30, -1),
        subscription('Netflix', 13.5, 2),
        subscription('Later', 99, 30),
      ],
    });
    expect(screen.getByText(/^2 payments, .*43.50 together$/)).toBeTruthy();
  });

  it('does not say "together" for a single payment', () => {
    show({ subscriptions: [subscription('Gym', 30, 1)] });
    expect(screen.getByText(/^1 payment, \D*30.00$/)).toBeTruthy();
  });

  it('names the next charge when nothing is due', () => {
    show({
      subscriptions: [subscription('Far', 5, 40), subscription('Near', 9, 20)],
    });
    expect(screen.getByText('Nothing due in the next 7 days.')).toBeTruthy();
    expect(screen.getByText(/Next is Near,/)).toBeTruthy();
  });

  it('names no next charge once everything is paid off', () => {
    show({ installments: [paidOff] });
    expect(screen.getByText('Nothing due in the next 7 days.')).toBeTruthy();
    expect(screen.queryByText(/Next is/)).toBeNull();
  });
});
