/** One colour per item across all tabs, so Home and the lists agree. */
import { useMemo } from 'react';

import { assignItemColors } from '../lib/itemColors';
import { useAppData } from '../state/useAppData';

export function useItemColors(): Map<string, number> {
  const { subscriptions, installments } = useAppData();
  return useMemo(
    () => assignItemColors([...subscriptions, ...installments]),
    [subscriptions, installments],
  );
}
