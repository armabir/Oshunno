import { useState, type FormEvent } from 'react';
import { ShieldAlert, ShieldCheck } from 'lucide-react';
import { useMarketplace } from '../context/MarketplaceContext';
import { Modal } from './Modal';

export function SuspendModal() {
  const { suspendTarget, closeSuspendModal } = useMarketplace();

  return (
    <Modal
      open={Boolean(suspendTarget)}
      onClose={closeSuspendModal}
      title={
        suspendTarget?.currentlySuspended
          ? `Restore ${suspendTarget.entityType}`
          : `Suspend ${suspendTarget?.entityType ?? ''}`
      }
      subtitle={suspendTarget?.entityName}
      maxWidthClass="max-w-md"
    >
      {suspendTarget && (
        <SuspendForm
          key={`${suspendTarget.entityType}-${suspendTarget.entityId}-${suspendTarget.currentlySuspended}`}
          entityType={suspendTarget.entityType}
          entityId={suspendTarget.entityId}
          entityName={suspendTarget.entityName}
          currentlySuspended={suspendTarget.currentlySuspended}
          onClose={closeSuspendModal}
        />
      )}
    </Modal>
  );
}

function SuspendForm({
  entityType,
  entityId,
  entityName,
  currentlySuspended,
  onClose,
}: {
  entityType: 'user' | 'organization' | 'project';
  entityId: string;
  entityName: string;
  currentlySuspended: boolean;
  onClose: () => void;
}) {
  const { setEntitySuspension } = useMarketplace();
  const [reason, setReason] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!currentlySuspended && reason.trim().length < 5) {
      setError('Enter a clear reason for suspension.');
      return;
    }
    const res = await setEntitySuspension(entityType, entityId, !currentlySuspended, reason);
    if (res.ok) onClose();
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {currentlySuspended ? (
        <div className="flex items-start gap-2.5 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-xs text-emerald-800 dark:border-lime-400/25 dark:bg-lime-400/10 dark:text-lime-200">
          <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0" />
          <span>
            Restore <strong>{entityName}</strong>. The owner will be notified.
          </span>
        </div>
      ) : (
        <>
          <div className="flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs text-rose-800 dark:border-rose-500/25 dark:bg-rose-500/10 dark:text-rose-200">
            <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0" />
            <span>The affected user will receive a notification with this reason.</span>
          </div>
          <div>
            <label htmlFor="suspend-reason" className="block text-xs font-semibold text-[var(--text-primary)]">
              Reason *
            </label>
            <textarea
              id="suspend-reason"
              rows={3}
              autoFocus
              value={reason}
              onChange={(e) => {
                setReason(e.target.value);
                if (error) setError('');
              }}
              placeholder="e.g. Misleading listing details or policy violation"
              className="mt-1.5 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2 text-sm text-[var(--text-primary)] focus:border-[var(--accent)] focus:outline-none"
            />
          </div>
        </>
      )}

      {error && <p className="text-xs font-medium text-rose-600 dark:text-rose-400">{error}</p>}

      <div className="flex justify-end gap-2 pt-2">
        <button
          type="button"
          onClick={onClose}
          className="rounded-full border border-[var(--border-subtle)] px-4 py-2 text-sm font-medium text-[var(--text-secondary)]"
        >
          Cancel
        </button>
        <button
          type="submit"
          className={`rounded-full px-5 py-2 text-sm font-semibold transition ${
            currentlySuspended
              ? 'bg-[var(--bg-pill-cta)] text-[var(--fg-pill-cta)] hover:opacity-90'
              : 'bg-rose-600 text-white hover:bg-rose-700'
          }`}
        >
          {currentlySuspended ? 'Restore' : 'Suspend'}
        </button>
      </div>
    </form>
  );
}

