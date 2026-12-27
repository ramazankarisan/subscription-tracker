/**
 * Settings: account + sign-out, dashboard window, server-side reminder schedule
 * + recipient, a test-send button (invokes the Edge Function), and JSON
 * backup/restore. Restoring a backup is guarded by a confirm because it
 * replaces all current data.
 */
import { format, parseISO } from 'date-fns';
import { useEffect, useRef, useState, type ChangeEvent } from 'react';

import { parseBackup } from '../lib/backup';
import {
  deletePasskey,
  listPasskeys,
  passkeysSupported,
  registerPasskey,
  type PasskeySummary,
} from '../lib/passkeys';
import { exportData } from '../lib/storage';
import { isDemo } from '../lib/demo';
import { useAppData } from '../state/useAppData';
import type { AppData } from '../types';
import { ConfirmDialog } from './ConfirmDialog';
import {
  DownloadIcon,
  FingerprintIcon,
  MailIcon,
  SignOutIcon,
  TrashIcon,
  UploadIcon,
} from './icons';
import styles from './SettingsView.module.css';

type PasskeyState = 'idle' | 'working' | 'error';

type TestState = 'idle' | 'sending' | 'sent' | 'error';

/** Offsets the user can toggle; 0 = on the due date itself. */
const OFFSET_CHOICES: Array<{ value: number; label: string }> = [
  { value: 0, label: 'On the day' },
  { value: 1, label: '1 day before' },
  { value: 3, label: '3 days before' },
  { value: 7, label: '7 days before' },
];

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MAX_LEAD_DAYS = 365;

// Local edit state that follows the stored value whenever it changes (a save,
// another device), so typing never writes half-finished input.
function useDraft(stored: string) {
  const [draft, setDraft] = useState(stored);
  const [synced, setSynced] = useState(stored);
  if (synced !== stored) {
    setSynced(stored);
    setDraft(stored);
  }
  return [draft, setDraft] as const;
}

/** The address a draft would save (blank → the account), or null if invalid. */
function parseRecipient(draft: string, fallback: string): string | null {
  const next = draft.trim() || fallback;
  return EMAIL.test(next) ? next : null;
}

/** The whole number of days a draft would save, or null if out of range. */
function parseLeadDays(draft: string): number | null {
  const days = Number(draft);
  return draft.trim() !== '' &&
    Number.isInteger(days) &&
    days >= 0 &&
    days <= MAX_LEAD_DAYS
    ? days
    : null;
}

export function SettingsView() {
  const {
    data,
    settings,
    updateSettings,
    replaceData,
    sendTestEmail,
    userEmail,
    signOut,
  } = useAppData();

  const [testState, setTestState] = useState<TestState>('idle');
  const [testMessage, setTestMessage] = useState('');
  const [importState, setImportState] = useState<'idle' | 'ok' | 'error'>(
    'idle',
  );
  const [importMessage, setImportMessage] = useState('');
  const [pendingImport, setPendingImport] = useState<AppData | null>(null);
  const [confirmSignOut, setConfirmSignOut] = useState(false);
  const [recipientDraft, setRecipientDraft] = useDraft(settings.recipientEmail);
  const [recipientError, setRecipientError] = useState('');
  const [leadDaysDraft, setLeadDaysDraft] = useDraft(
    String(settings.reminderLeadDays),
  );
  const fileInputRef = useRef<HTMLInputElement>(null);

  const supportsPasskeys = !isDemo && passkeysSupported();
  const [passkeys, setPasskeys] = useState<PasskeySummary[]>([]);
  const [passkeyState, setPasskeyState] = useState<PasskeyState>('idle');
  const [passkeyMessage, setPasskeyMessage] = useState('');
  const [pendingDelete, setPendingDelete] = useState<PasskeySummary | null>(
    null,
  );

  const refreshPasskeys = async () => {
    setPasskeys(await listPasskeys());
  };

  useEffect(() => {
    if (supportsPasskeys) {
      void refreshPasskeys();
    }
  }, [supportsPasskeys]);

  // Default an empty reminder recipient (older settings rows) to the account.
  useEffect(() => {
    if (!settings.recipientEmail && userEmail) {
      updateSettings({ recipientEmail: userEmail });
    }
  }, [settings.recipientEmail, userEmail, updateSettings]);

  const handleEnrollPasskey = async () => {
    setPasskeyState('working');
    setPasskeyMessage('');
    const result = await registerPasskey();
    if (result.ok) {
      setPasskeyState('idle');
      setPasskeyMessage('This device is set up. Use it to sign in next time.');
      await refreshPasskeys();
    } else if (result.cancelled) {
      setPasskeyState('idle');
    } else {
      setPasskeyState('error');
      setPasskeyMessage(result.message);
    }
  };

  const handleDeletePasskey = async () => {
    if (!pendingDelete) {
      return;
    }
    const error = await deletePasskey(pendingDelete.id);
    setPendingDelete(null);
    if (error) {
      setPasskeyState('error');
      setPasskeyMessage(error);
    } else {
      setPasskeyMessage('Passkey removed.');
      await refreshPasskeys();
    }
  };

  const toggleOffset = (value: number) => {
    const set = new Set(settings.reminderOffsets);
    if (set.has(value)) {
      set.delete(value);
    } else {
      set.add(value);
    }
    updateSettings({ reminderOffsets: [...set].sort((a, b) => b - a) });
  };

  // Drafts save on blur (one write, never half-typed input).
  const commitRecipient = () => {
    const next = parseRecipient(recipientDraft, userEmail);
    if (next === null) {
      setRecipientError('Enter a valid email address.');
      return;
    }
    setRecipientDraft(next);
    if (next !== settings.recipientEmail) {
      updateSettings({ recipientEmail: next });
    }
  };
  const commitLeadDays = () => {
    const days = parseLeadDays(leadDaysDraft);
    if (days === null) {
      setLeadDaysDraft(String(settings.reminderLeadDays));
    } else if (days !== settings.reminderLeadDays) {
      updateSettings({ reminderLeadDays: days });
    }
  };

  // Leaving the view may not blur the field (e.g. a tab tap on iOS), so save
  // any valid pending edit on unmount, as one write.
  const pendingRef = useRef(() => {});
  useEffect(() => {
    pendingRef.current = () => {
      const patch: Partial<typeof settings> = {};
      const recipient = parseRecipient(recipientDraft, userEmail);
      if (recipient !== null && recipient !== settings.recipientEmail) {
        patch.recipientEmail = recipient;
      }
      const days = parseLeadDays(leadDaysDraft);
      if (days !== null && days !== settings.reminderLeadDays) {
        patch.reminderLeadDays = days;
      }
      if (Object.keys(patch).length > 0) {
        updateSettings(patch);
      }
    };
  });
  useEffect(() => () => pendingRef.current(), []);

  const handleTestSend = async () => {
    setTestState('sending');
    setTestMessage('');
    const error = await sendTestEmail();
    if (error) {
      setTestState('error');
      setTestMessage(error);
    } else {
      setTestState('sent');
      setTestMessage(`Test email sent to ${userEmail || 'your inbox'}.`);
    }
  };

  const handleExport = () => {
    const blob = new Blob([exportData(data)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = 'subtrack-backup.json';
    anchor.click();
    URL.revokeObjectURL(url);
  };

  // Parse + validate the file, then wait for confirmation before replacing.
  const handleImport = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) {
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const parsed = parseBackup(String(reader.result));
      if (parsed) {
        setImportState('idle');
        setImportMessage('');
        setPendingImport(parsed);
      } else {
        setImportState('error');
        setImportMessage(
          "That file isn't a valid SubTrack backup. Nothing was changed.",
        );
      }
    };
    reader.readAsText(file);
  };

  const confirmImport = () => {
    if (pendingImport) {
      replaceData(pendingImport);
      setImportState('ok');
      setImportMessage('Backup restored.');
    }
    setPendingImport(null);
  };

  return (
    <section>
      <div className="view-header">
        <div>
          <h1>Settings</h1>
          <p>Changes save automatically.</p>
        </div>
      </div>

      <div className={styles.groups}>
        <div className={styles.group}>
          <h2>Email reminders</h2>
          <p className="hint">
            SubTrack emails you before anything is due, even when the app is
            closed. Reminders go to your account email unless you change it
            here.
          </p>

          <div className={styles.stack}>
            <label className="field">
              <span>Send reminders to</span>
              <input
                type="email"
                value={recipientDraft}
                onChange={(event) => {
                  setRecipientDraft(event.target.value);
                  setRecipientError('');
                }}
                onBlur={commitRecipient}
                placeholder={userEmail || 'you@example.com'}
                aria-invalid={recipientError !== ''}
                aria-describedby={
                  recipientError ? 'recipient-error' : undefined
                }
              />
            </label>
            {recipientError && (
              <p
                id="recipient-error"
                className="status status-error"
                role="alert"
              >
                {recipientError}
              </p>
            )}
          </div>

          <div
            className={styles.stack}
            role="group"
            aria-labelledby="remind-me"
          >
            <span className="field-label" id="remind-me">
              Remind me
            </span>
            <div className="chip-row">
              {OFFSET_CHOICES.map((choice) => {
                const active = settings.reminderOffsets.includes(choice.value);
                return (
                  <button
                    key={choice.value}
                    type="button"
                    className={`chip ${active ? 'chip-active' : ''}`}
                    aria-pressed={active}
                    onClick={() => toggleOffset(choice.value)}
                  >
                    {choice.label}
                  </button>
                );
              })}
            </div>
            {settings.reminderOffsets.length === 0 && (
              <p className="status">
                No reminder emails will be sent. Pick at least one day.
              </p>
            )}
          </div>

          <p className="hint">
            The test email goes to your sign-in address, {userEmail}.
          </p>
          <button
            className="button button-block"
            onClick={handleTestSend}
            disabled={testState === 'sending'}
          >
            <MailIcon size={18} />
            {testState === 'sending' ? 'Sending…' : 'Send a test email'}
          </button>
          {testMessage && (
            <p
              className={`status ${testState === 'error' ? 'status-error' : ''}`}
              role={testState === 'error' ? 'alert' : 'status'}
            >
              {testMessage}
            </p>
          )}
        </div>

        <div className={styles.group}>
          <h2>Due soon</h2>
          <p className="hint">
            Home shows what is due within this many days, and your lists
            highlight it. This doesn't change your emails.
          </p>
          <label className={`field ${styles.short}`}>
            <span>Show anything due within (days)</span>
            <input
              type="number"
              inputMode="numeric"
              min="0"
              max={MAX_LEAD_DAYS}
              value={leadDaysDraft}
              onChange={(event) => setLeadDaysDraft(event.target.value)}
              onBlur={commitLeadDays}
            />
          </label>
        </div>

        {supportsPasskeys && (
          <div className={styles.group}>
            <h2>Sign-in</h2>
            <p className="hint">
              Set up Face ID or Touch ID on this device so you can sign in
              without waiting for an email code. Your email code still works as
              a backup.
            </p>

            {passkeys.length > 0 && (
              <ul className={styles.passkeyList}>
                {passkeys.map((passkey) => (
                  <li key={passkey.id} className={styles.passkeyRow}>
                    <span className={styles.passkeyMeta}>
                      <span>{passkey.friendlyName || 'This device'}</span>
                      <small>
                        Added {format(parseISO(passkey.createdAt), 'PP')}
                      </small>
                    </span>
                    <button
                      type="button"
                      className="icon-button icon-button-danger"
                      onClick={() => setPendingDelete(passkey)}
                      aria-label={`Remove ${passkey.friendlyName || 'this device'}`}
                    >
                      <TrashIcon size={18} />
                    </button>
                  </li>
                ))}
              </ul>
            )}

            <button
              className="button"
              onClick={handleEnrollPasskey}
              disabled={passkeyState === 'working'}
            >
              <FingerprintIcon size={18} />
              {passkeyState === 'working'
                ? 'Setting up…'
                : 'Enable Face ID / Touch ID'}
            </button>
            {passkeyMessage && (
              <p
                className={`status ${
                  passkeyState === 'error' ? 'status-error' : ''
                }`}
                role={passkeyState === 'error' ? 'alert' : 'status'}
              >
                {passkeyMessage}
              </p>
            )}
          </div>
        )}

        <div className={styles.group}>
          <h2>Backup</h2>
          <p className="hint">
            Save a copy of your data as a file. Restoring one replaces
            everything in the app.
          </p>
          <div className="button-pair">
            <button className="button" onClick={handleExport}>
              <DownloadIcon size={18} /> Save a backup
            </button>
            <button
              className="button"
              onClick={() => fileInputRef.current?.click()}
            >
              <UploadIcon size={18} /> Restore a backup
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept="application/json"
              hidden
              onChange={handleImport}
            />
          </div>
          {importMessage && (
            <p
              className={`status ${
                importState === 'error' ? 'status-error' : ''
              }`}
              role={importState === 'error' ? 'alert' : 'status'}
            >
              {importMessage}
            </p>
          )}
        </div>

        <div className={styles.group}>
          <h2>Account</h2>
          <p className="hint">Signed in as {userEmail}.</p>
          <button className="button" onClick={() => setConfirmSignOut(true)}>
            <SignOutIcon size={18} /> Sign out
          </button>
        </div>
      </div>

      {pendingDelete && (
        <ConfirmDialog
          title="Remove this passkey?"
          message={`You will no longer be able to sign in with ${
            pendingDelete.friendlyName || 'this device'
          }. Your email code still works.`}
          confirmLabel="Remove"
          danger
          onConfirm={handleDeletePasskey}
          onCancel={() => setPendingDelete(null)}
        />
      )}

      {pendingImport && (
        <ConfirmDialog
          title="Restore backup"
          message="Replace all current data with this backup? This can't be undone."
          confirmLabel="Replace"
          danger
          onConfirm={confirmImport}
          onCancel={() => setPendingImport(null)}
        />
      )}

      {confirmSignOut && (
        <ConfirmDialog
          title="Sign out"
          message="Sign out of SubTrack on this device?"
          confirmLabel="Sign out"
          onConfirm={() => void signOut()}
          onCancel={() => setConfirmSignOut(false)}
        />
      )}
    </section>
  );
}
