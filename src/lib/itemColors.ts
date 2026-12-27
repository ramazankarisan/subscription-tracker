/**
 * Gives every subscription and plan its own colour. The name picks it, so it
 * stays put when dates or amounts change; only an item
 * whose colour is taken gets another one.
 */
export const ITEM_COLORS = 7;

function hash(name: string): number {
  let value = 0;
  for (const char of name.trim().toLowerCase()) {
    value = (value * 31 + (char.codePointAt(0) ?? 0)) % 9973;
  }
  return value;
}

/** Item id → colour number (0 to 6). Colours repeat only once all are used. */
export function assignItemColors(
  unsorted: ReadonlyArray<{ id: string; name: string }>,
): Map<string, number> {
  // By id, since the server returns rows in any order and may move an edited one.
  const items = [...unsorted].sort((a, b) => (a.id < b.id ? -1 : 1));
  const colors = new Map<string, number>();
  const uses = Array.from({ length: ITEM_COLORS }, () => 0);
  const give = (id: string, color: number) => {
    uses[color] += 1;
    colors.set(id, color);
  };

  // First come the items that can have their own pick. Removing an item then
  // recolours at most the few that had to give way, not everything after it.
  for (const { id, name } of items) {
    const pick = hash(name) % ITEM_COLORS;
    if (uses[pick] === 0) {
      give(id, pick);
    }
  }
  for (const { id, name } of items) {
    if (colors.has(id)) {
      continue;
    }
    const fewest = Math.min(...uses);
    let color = hash(name) % ITEM_COLORS;
    while (uses[color] > fewest) {
      color = (color + 1) % ITEM_COLORS;
    }
    give(id, color);
  }
  return colors;
}
