/**
 * List of installment plans with payment progress and add / edit / delete plus
 * "mark paid" / "undo" actions.
 */
import { useState } from 'react';

import { nextInstallmentDate } from '../lib/dates';
import { formatCurrency } from '../lib/format';
import { leftToPay } from '../lib/money';
import { useAppData } from '../state/useAppData';
import type { Installment } from '../types';
import { ConfirmDialog } from './ConfirmDialog';
import { InstallmentForm } from './InstallmentForm';
import { CheckIcon, EditIcon, PlusIcon, TrashIcon, UndoIcon } from './icons';
import { ItemRow } from './ItemRow';
import { Modal } from './Modal';
import { PaymentProgress } from './PaymentProgress';
import { useItemColors } from './useItemColors';
import { useMarkDone } from './useMarkDone';

// Soonest payment first; fully paid plans last.
function sortByNextPayment(installments: Installment[]): Installment[] {
  const nextDay = (installment: Installment) =>
    nextInstallmentDate(
      installment.firstPaymentDate,
      installment.paidPayments,
      installment.totalPayments,
      installment.intervalMonths,
    ) ?? '9999-12-31';
  return [...installments].sort((a, b) => nextDay(a).localeCompare(nextDay(b)));
}

export function InstallmentsView({ leadDays }: { leadDays: number }) {
  const {
    installments,
    addInstallment,
    updateInstallment,
    deleteInstallment,
    markInstallmentUnpaid,
  } = useAppData();
  const { pay, dismiss, toast } = useMarkDone();
  const colors = useItemColors();

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editing, setEditing] = useState<Installment | null>(null);
  const [pendingDelete, setPendingDelete] = useState<Installment | null>(null);

  const openAdd = () => {
    setEditing(null);
    setIsFormOpen(true);
  };
  const openEdit = (installment: Installment) => {
    dismiss();
    setEditing(installment);
    setIsFormOpen(true);
  };
  const closeForm = () => setIsFormOpen(false);

  const handleSubmit = (input: Omit<Installment, 'id'>) => {
    if (editing) {
      updateInstallment(editing.id, input);
    } else {
      addInstallment(input);
    }
    setIsFormOpen(false);
  };

  const confirmDelete = () => {
    if (pendingDelete) {
      deleteInstallment(pendingDelete.id);
    }
    setPendingDelete(null);
  };

  return (
    <section>
      <div className="view-header">
        <div>
          <h1>Installments</h1>
          {installments.length > 0 && (
            <p>
              {formatCurrency(
                leftToPay(installments),
                installments[0].currency,
              )}{' '}
              left to pay
            </p>
          )}
        </div>
        <button className="button button-primary" onClick={openAdd}>
          <PlusIcon size={18} /> Add
        </button>
      </div>

      {installments.length === 0 ? (
        <p className="empty-state">
          No installment plans yet. Add one to see how many payments are left.
        </p>
      ) : (
        <ul className="row-list">
          {sortByNextPayment(installments).map((installment) => {
            const remaining =
              installment.totalPayments - installment.paidPayments;
            const isComplete = remaining <= 0;
            const remainingAmount = remaining * installment.amountPerPayment;

            return (
              <ItemRow
                key={installment.id}
                dueDate={nextInstallmentDate(
                  installment.firstPaymentDate,
                  installment.paidPayments,
                  installment.totalPayments,
                  installment.intervalMonths,
                )}
                leadDays={leadDays}
                color={colors.get(installment.id)}
                name={installment.name}
                amount={formatCurrency(
                  installment.amountPerPayment,
                  installment.currency,
                )}
                amountNote="per payment"
                actions={
                  <>
                    {isComplete ? (
                      <span className="row-note">
                        <CheckIcon size={17} /> All {installment.totalPayments}{' '}
                        payments made
                      </span>
                    ) : (
                      <button
                        className="row-mark"
                        onClick={() => pay(installment)}
                        aria-label={`Mark paid: ${installment.name}`}
                        title="Mark the next payment as paid"
                      >
                        <CheckIcon size={17} /> Mark paid
                      </button>
                    )}
                    {installment.paidPayments > 0 && (
                      <button
                        onClick={() => {
                          dismiss();
                          markInstallmentUnpaid(installment.id);
                        }}
                        aria-label={`Undo payment for ${installment.name}`}
                        title="Undo last payment"
                      >
                        <UndoIcon size={18} />
                      </button>
                    )}
                    <button
                      onClick={() => openEdit(installment)}
                      title="Edit"
                      aria-label={`Edit ${installment.name}`}
                    >
                      <EditIcon size={18} />
                    </button>
                    <button
                      onClick={() => {
                        dismiss();
                        setPendingDelete(installment);
                      }}
                      title="Delete"
                      aria-label={`Delete ${installment.name}`}
                    >
                      <TrashIcon size={18} />
                    </button>
                  </>
                }
              >
                <PaymentProgress
                  paid={installment.paidPayments}
                  total={installment.totalPayments}
                />
                {!isComplete && (
                  <p className="hint">
                    {installment.paidPayments} of {installment.totalPayments}{' '}
                    paid,{' '}
                    {formatCurrency(remainingAmount, installment.currency)} to
                    go
                  </p>
                )}
                {installment.notes && (
                  <p className="hint">{installment.notes}</p>
                )}
              </ItemRow>
            );
          })}
        </ul>
      )}

      {toast}

      {isFormOpen && (
        <Modal
          title={editing ? 'Edit plan' : 'Add a plan'}
          onClose={closeForm}
          closeOnBackdrop={false}
          initialFocus="first-field"
        >
          <InstallmentForm
            initial={editing ?? undefined}
            onSubmit={handleSubmit}
            onCancel={closeForm}
          />
        </Modal>
      )}

      {pendingDelete && (
        <ConfirmDialog
          title={`Delete ${pendingDelete.name}?`}
          message="This can't be undone."
          confirmLabel="Delete"
          danger
          onConfirm={confirmDelete}
          onCancel={() => setPendingDelete(null)}
        />
      )}
    </section>
  );
}
