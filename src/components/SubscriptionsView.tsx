/**
 * List of all subscriptions with add / edit / delete / "mark renewed" actions.
 */
import { useState } from 'react';

import { daysUntil } from '../lib/dates';
import { formatCurrency } from '../lib/format';
import { useAppData } from '../state/useAppData';
import type { BillingCycle, Subscription } from '../types';
import { ConfirmDialog } from './ConfirmDialog';
import {
  CheckIcon,
  EditIcon,
  ExternalLinkIcon,
  PlusIcon,
  TrashIcon,
} from './icons';
import { ItemRow } from './ItemRow';
import { Modal } from './Modal';
import { SubscriptionForm } from './SubscriptionForm';
import { useMarkDone } from './useMarkDone';

const CYCLE_LABEL: Record<BillingCycle, string> = {
  weekly: 'week',
  monthly: 'month',
  quarterly: 'quarter',
  yearly: 'year',
  custom: 'cycle',
};

function cycleSuffix(subscription: Subscription): string {
  if (subscription.cycle === 'custom') {
    return `every ${subscription.customIntervalDays ?? 0} days`;
  }
  return `per ${CYCLE_LABEL[subscription.cycle]}`;
}

export function SubscriptionsView({ leadDays }: { leadDays: number }) {
  const {
    subscriptions,
    addSubscription,
    updateSubscription,
    deleteSubscription,
  } = useAppData();
  const { renew, dismiss, toast } = useMarkDone();

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editing, setEditing] = useState<Subscription | null>(null);
  const [pendingDelete, setPendingDelete] = useState<Subscription | null>(null);

  const openAdd = () => {
    setEditing(null);
    setIsFormOpen(true);
  };
  const openEdit = (subscription: Subscription) => {
    dismiss();
    setEditing(subscription);
    setIsFormOpen(true);
  };
  const closeForm = () => setIsFormOpen(false);

  const handleSubmit = (input: Omit<Subscription, 'id'>) => {
    if (editing) {
      updateSubscription(editing.id, input);
    } else {
      addSubscription(input);
    }
    setIsFormOpen(false);
  };

  const confirmDelete = () => {
    if (pendingDelete) {
      deleteSubscription(pendingDelete.id);
    }
    setPendingDelete(null);
  };

  const sorted = [...subscriptions].sort(
    (a, b) => daysUntil(a.nextRenewal) - daysUntil(b.nextRenewal),
  );

  return (
    <section>
      <div className="view-header">
        <h1>Subscriptions</h1>
        <button className="button button-primary" onClick={openAdd}>
          <PlusIcon size={18} /> Add
        </button>
      </div>

      {sorted.length === 0 ? (
        <p className="empty-state">
          No subscriptions yet. Add the first one with its next renewal date.
        </p>
      ) : (
        <ul className="row-list">
          {sorted.map((subscription) => (
            <ItemRow
              key={subscription.id}
              dueDate={subscription.nextRenewal}
              leadDays={leadDays}
              name={subscription.name}
              amount={formatCurrency(subscription.cost, subscription.currency)}
              amountNote={cycleSuffix(subscription)}
              actions={
                <>
                  <button
                    className="button button-soft"
                    onClick={() => renew(subscription)}
                    aria-label={`Mark renewed: ${subscription.name}`}
                    title="Advance to the next renewal date"
                  >
                    <CheckIcon size={16} /> Mark renewed
                  </button>
                  {subscription.cancelUrl && (
                    <a
                      className="icon-button"
                      href={subscription.cancelUrl}
                      target="_blank"
                      rel="noreferrer"
                      aria-label={`Open cancel link for ${subscription.name}`}
                      title="Open cancel link"
                    >
                      <ExternalLinkIcon size={18} />
                    </a>
                  )}
                  <button
                    className="icon-button"
                    onClick={() => openEdit(subscription)}
                    title="Edit"
                    aria-label={`Edit ${subscription.name}`}
                  >
                    <EditIcon size={18} />
                  </button>
                  <button
                    className="icon-button icon-button-danger"
                    onClick={() => {
                      dismiss();
                      setPendingDelete(subscription);
                    }}
                    title="Delete"
                    aria-label={`Delete ${subscription.name}`}
                  >
                    <TrashIcon size={18} />
                  </button>
                </>
              }
            >
              {subscription.notes && (
                <p className="hint">{subscription.notes}</p>
              )}
            </ItemRow>
          ))}
        </ul>
      )}

      {toast}

      {isFormOpen && (
        <Modal
          title={editing ? 'Edit subscription' : 'Add a subscription'}
          onClose={closeForm}
          closeOnBackdrop={false}
          initialFocus="first-field"
        >
          <SubscriptionForm
            initial={editing ?? undefined}
            onSubmit={handleSubmit}
            onCancel={closeForm}
          />
        </Modal>
      )}

      {pendingDelete && (
        <ConfirmDialog
          title="Delete subscription"
          message={`Delete “${pendingDelete.name}”? This can't be undone.`}
          confirmLabel="Delete"
          danger
          onConfirm={confirmDelete}
          onCancel={() => setPendingDelete(null)}
        />
      )}
    </section>
  );
}
