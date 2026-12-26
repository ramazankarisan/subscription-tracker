import { useState } from 'react';

import styles from './App.module.css';
import { AuthGate } from './components/AuthGate';
import { Dashboard } from './components/Dashboard';
import { InstallmentsView } from './components/InstallmentsView';
import { SettingsView } from './components/SettingsView';
import { SubscriptionsView } from './components/SubscriptionsView';
import { TabBar, type TabId } from './components/TabBar';
import { CloseIcon } from './components/icons';
import { demoUser, isDemo } from './lib/demo';
import { AppDataProvider, useAppData } from './state/useAppData';

function AppShell() {
  const [tab, setTab] = useState<TabId>('dashboard');
  const { settings, syncError, dismissSyncError } = useAppData();

  return (
    <div className={styles.app}>
      {isDemo && (
        <p className={styles.demo}>Demo with sample data. Resets on reload.</p>
      )}

      {syncError && (
        <div className={styles.syncBanner} role="alert">
          <span>{syncError}</span>
          <button
            className="icon-button icon-button-plain"
            onClick={dismissSyncError}
            aria-label="Dismiss"
          >
            <CloseIcon size={20} />
          </button>
        </div>
      )}

      <main className={styles.main}>
        {tab === 'dashboard' && <Dashboard onNavigate={setTab} />}
        {tab === 'subscriptions' && (
          <SubscriptionsView leadDays={settings.reminderLeadDays} />
        )}
        {tab === 'installments' && (
          <InstallmentsView leadDays={settings.reminderLeadDays} />
        )}
        {tab === 'settings' && <SettingsView />}
      </main>

      <TabBar active={tab} onChange={setTab} />
    </div>
  );
}

export default function App() {
  if (isDemo) {
    return (
      <AppDataProvider user={demoUser}>
        <AppShell />
      </AppDataProvider>
    );
  }
  return (
    <AuthGate>
      {(user) => (
        // key: remount the store per user so refs don't leak across accounts.
        <AppDataProvider key={user.id} user={user}>
          <AppShell />
        </AppDataProvider>
      )}
    </AuthGate>
  );
}
