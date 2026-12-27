/** One colour per item across all tabs, so Home and the lists agree. */
import { useMemo } from 'react';

import { assignItemColors } from '../lib/itemColors';
import { useAppData } from '../state/useAppData';

export function useItemColors(): Map<string, number> {
  const { subscriptions, installments } = useAppData();
  return useMemo(
    () =>
      assignItemColors([
        ...subscriptions,
        // A paid-off plan is grey, so it leaves its colour to the others.
        ...installments.filter(
          (plan) => plan.paidPayments < plan.totalPayments,
        ),
      ]),
    [subscriptions, installments],
  );
}
