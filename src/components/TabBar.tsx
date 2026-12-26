/** Bottom navigation bar (mobile-first). */
import styles from './TabBar.module.css';

export type TabId = 'dashboard' | 'subscriptions' | 'installments' | 'settings';

const TABS: Array<{ id: TabId; label: string }> = [
  { id: 'dashboard', label: 'Home' },
  { id: 'subscriptions', label: 'Subscriptions' },
  { id: 'installments', label: 'Installments' },
  { id: 'settings', label: 'Settings' },
];

interface TabBarProps {
  active: TabId;
  onChange: (tab: TabId) => void;
}

export function TabBar({ active, onChange }: TabBarProps) {
  return (
    <nav className={styles.bar} aria-label="Main navigation">
      {TABS.map(({ id, label }) => (
        <button
          key={id}
          type="button"
          className={`${styles.tab} ${active === id ? styles.tabActive : ''}`}
          onClick={() => onChange(id)}
          aria-current={active === id ? 'page' : undefined}
        >
          {label}
        </button>
      ))}
    </nav>
  );
}
