/**
 * Landing view: what is due by the end of the reminder window (overdue
 * included), then the running totals and an unobtrusive test-email action. First-time users (no data yet)
 * see a first-run panel with a clear next step instead of a false "all caught
 * up". This is what surfaces the "don't forget" information on open.
 */
import { useState } from 'react';

import { formatDayAhead } from '../lib/dates';
import { formatCurrency } from '../lib/format';
import { monthlyEquivalent } from '../lib/money';
import { getDueItems, type DueItem } from '../lib/reminders';
import { useAppData } from '../state/useAppData';
import type { TabId } from './TabBar';
import { CardIcon, CheckIcon, InstallmentsIcon, MailIcon } from './icons';
import { ItemRow } from './ItemRow';
import { useMarkDone } from './useMarkDone';
import styles from './Dashboard.module.css';

type SendState = 'idle' | 'sending' | 'sent' | 'error';

function nothingDueLabel(leadDays: number): string {
  if (leadDays === 0) {
    return 'Nothing due today.';
  }
  return leadDays === 1
    ? 'Nothing due today or tomorrow.'
    : `Nothing due in the next ${leadDays} days.`;
}

export function Dashboard({
  onNavigate,
}: {
  onNavigate: (tab: TabId) => void;
}) {
  const {
    data,
    subscriptions,
    installments,
    settings,
    sendTestEmail,
    userEmail,
  } = useAppData();
  const leadDays = settings.reminderLeadDays;

  const { renew, pay, toast } = useMarkDone();
  const [sendState, setSendState] = useState<SendState>('idle');
  const [sendError, setSendError] = useState('');

  const hasData = subscriptions.length > 0 || installments.length > 0;
  const dueItems = getDueItems(data, leadDays);

  // Totals are summed numerically; the label uses the first item's currency.
  // For a single-currency setup (the common case) this is exact.
  const primaryCurrency =
    subscriptions[0]?.currency ?? installments[0]?.currency ?? 'EUR';

  const monthlySpend = subscriptions.reduce(
    (sum, subscription) => sum + monthlyEquivalent(subscription),
    0,
  );

  const activeInstallments = installments.filter(
    (installment) => installment.paidPayments < installment.totalPayments,
  );
  const remainingDebt = activeInstallments.reduce(
    (sum, installment) =>
      sum +
      (installment.totalPayments - installment.paidPayments) *
        installment.amountPerPayment,
    0,
  );

  const emailReady = Boolean(settings.recipientEmail);
  const remindersOff = settings.reminderOffsets.length === 0;

  const handleSendNow = async () => {
    setSendState('sending');
    setSendError('');
    const error = await sendTestEmail();
    if (error) {
      setSendState('error');
      setSendError(error);
    } else {
      setSendState('sent');
    }
  };

  if (!hasData) {
    return (
      <section>
        <div className="view-header">
          <h1>Nothing tracked yet</h1>
        </div>
        <div className={styles.firstRun}>
          <p>
            Add a subscription or an installment plan. It shows up here before
            it's due, and SubTrack emails you too.
          </p>
          <div className="button-pair">
            <button
              className="button button-primary"
              onClick={() => onNavigate('subscriptions')}
            >
              <CardIcon size={18} /> Add a subscription
            </button>
            <button
              className="button"
              onClick={() => onNavigate('installments')}
            >
              <InstallmentsIcon size={18} /> Add an installment plan
            </button>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section>
      <div className="view-header">
        <h1>
          {leadDays === 0 ? 'Due today' : `Due by ${formatDayAhead(leadDays)}`}
        </h1>
      </div>

      {dueItems.length === 0 ? (
        <p className="empty-state">{nothingDueLabel(leadDays)}</p>
      ) : (
        <ul className="row-list">
          {dueItems.map((item) => (
            <DueRow
              key={`${item.kind}-${item.id}`}
              item={item}
              leadDays={leadDays}
              onDone={() =>
                item.kind === 'subscription'
                  ? renew(item.subscription)
                  : pay(item.installment)
              }
            />
          ))}
        </ul>
      )}

      <dl className={styles.totals}>
        {subscriptions.length > 0 && (
          <div>
            <dt>
              {subscriptions.length} subscription
              {subscriptions.length === 1 ? '' : 's'}, per month
            </dt>
            <dd>{formatCurrency(monthlySpend, primaryCurrency)}</dd>
          </div>
        )}
        {installments.length > 0 && (
          <div>
            <dt>
              {activeInstallments.length} plan
              {activeInstallments.length === 1 ? '' : 's'}, left to pay
            </dt>
            <dd>{formatCurrency(remainingDebt, primaryCurrency)}</dd>
          </div>
        )}
      </dl>

      <div className={styles.reminders}>
        {!emailReady ? (
          <button className="button" onClick={() => onNavigate('settings')}>
            <MailIcon size={18} /> Set up email reminders
          </button>
        ) : sendState === 'sent' ? (
          <p className="status" role="status">
            Test email sent to {userEmail}.
          </p>
        ) : (
          <>
            <p className="hint">
              {remindersOff
                ? 'Reminder emails are off. Turn them on in Settings.'
                : `Reminders go to ${settings.recipientEmail}.`}
              {settings.recipientEmail !== userEmail &&
                ` The test goes to ${userEmail}.`}
            </p>
            <button
              className={`button button-block ${styles.testEmail}`}
              onClick={handleSendNow}
              disabled={sendState === 'sending'}
            >
              <MailIcon size={18} />
              {sendState === 'sending' ? 'Sending…' : 'Send a test email'}
            </button>
            {sendState === 'error' && (
              <p className="status status-error" role="alert">
                {sendError}
              </p>
            )}
          </>
        )}
      </div>

      {toast}
    </section>
  );
}

function DueRow({
  item,
  leadDays,
  onDone,
}: {
  item: DueItem;
  leadDays: number;
  onDone: () => void;
}) {
  const isSubscription = item.kind === 'subscription';
  const name = isSubscription ? item.subscription.name : item.installment.name;
  const action = isSubscription ? 'Mark renewed' : 'Mark paid';

  return (
    <ItemRow
      dueDate={item.dueDate}
      leadDays={leadDays}
      name={name}
      amount={
        isSubscription
          ? formatCurrency(item.subscription.cost, item.subscription.currency)
          : formatCurrency(
              item.installment.amountPerPayment,
              item.installment.currency,
            )
      }
      amountNote={
        isSubscription
          ? undefined
          : `payment ${item.paymentNumber} of ${item.installment.totalPayments}`
      }
    >
      <button
        type="button"
        className={`button button-soft ${styles.action}`}
        onClick={onDone}
        aria-label={`${action}: ${name}`}
      >
        <CheckIcon size={16} /> {action}
      </button>
    </ItemRow>
  );
}
