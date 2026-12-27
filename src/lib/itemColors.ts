/**
 * Gives every subscription and plan its own colour. The name picks it, so it
 * stays put when dates or amounts change; a taken colour passes to the next.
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
  items: ReadonlyArray<{ id: string; name: string }>,
): Map<string, number> {
  const colors = new Map<string, number>();
  const uses = Array.from({ length: ITEM_COLORS }, () => 0);
  for (const { id, name } of items) {
    const fewest = Math.min(...uses);
    let color = hash(name) % ITEM_COLORS;
    while (uses[color] > fewest) {
      color = (color + 1) % ITEM_COLORS;
    }
    uses[color] += 1;
    colors.set(id, color);
  }
  return colors;
}
