import { assignItemColors, ITEM_COLORS } from './itemColors';

const items = (names: string[]) => names.map((name) => ({ id: name, name }));

describe('assignItemColors', () => {
  it('gives every item its own colour while there are enough', () => {
    const colors = assignItemColors(
      items(['Netflix', 'Gym', 'Spotify', 'iCloud', 'Prime', 'Sofa', 'Phone']),
    );
    expect(new Set(colors.values()).size).toBe(ITEM_COLORS);
  });

  it('repeats colours evenly after that', () => {
    const colors = assignItemColors(
      items(Array.from({ length: 20 }, (_, index) => `Item ${index}`)),
    );
    const uses = [...colors.values()].reduce<number[]>((count, color) => {
      count[color] = (count[color] ?? 0) + 1;
      return count;
    }, []);
    expect(Math.max(...uses) - Math.min(...uses)).toBeLessThanOrEqual(1);
  });

  it('leaves items on their own pick alone when another one goes', () => {
    const names = ['Netflix', 'Gym', 'Spotify', 'iCloud', 'Prime', 'Sofa'];
    const alone = (name: string) => assignItemColors(items([name])).get(name);
    const before = assignItemColors(items(names));
    const after = assignItemColors(items(names.slice(1)));
    for (const name of names.slice(1)) {
      if (before.get(name) === alone(name)) {
        expect(after.get(name)).toBe(before.get(name));
      }
    }
  });

  it('keeps existing colours when an item is added', () => {
    const before = assignItemColors(items(['Netflix', 'Gym']));
    const after = assignItemColors(items(['Netflix', 'Gym', 'Spotify']));
    expect(after.get('Netflix')).toBe(before.get('Netflix'));
    expect(after.get('Gym')).toBe(before.get('Gym'));
  });
});
