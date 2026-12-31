import {
  Banknote,
  HeartHandshake,
  Layers,
  Repeat2,
} from 'lucide-react';
import type {
  ApplicationStatus,
  AvailabilityStatus,
  CompensationType,
  ProjectStatus,
} from '../types/marketplace';
import { compensationLabel } from '../utils/format';

export function CompensationBadge({
  type,
  showIcon = true,
}: {
  type: CompensationType;
  showIcon?: boolean;
}) {
  const styles: Record<CompensationType, string> = {
    Monetary:
      'bg-emerald-50 text-emerald-700 border-emerald-200/80 dark:bg-lime-400/12 dark:text-lime-300 dark:border-lime-400/25',
    Barter:
      'bg-teal-50 text-teal-800 border-teal-200/80 dark:bg-teal-400/12 dark:text-teal-300 dark:border-teal-400/25',
    Hybrid:
      'bg-amber-50 text-amber-800 border-amber-200/80 dark:bg-amber-400/12 dark:text-amber-300 dark:border-amber-400/25',
    Voluntary:
      'bg-stone-100 text-stone-700 border-stone-300/80 dark:bg-white/8 dark:text-stone-300 dark:border-white/15',
  };

  const Icon =
    type === 'Monetary'
      ? Banknote
      : type === 'Barter'
        ? Repeat2
        : type === 'Hybrid'
          ? Layers
          : HeartHandshake;

  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold tracking-tight ${styles[type]}`}
    >
      {showIcon && <Icon className="h-3 w-3" />}
      {compensationLabel(type)}
    </span>
  );
}

export function ProjectStatusBadge({ status }: { status: ProjectStatus }) {
  const styles: Record<ProjectStatus, { wrap: string; dot: string }> = {
    Open: {
      wrap: 'bg-emerald-50/80 text-emerald-700 border-emerald-200/70 dark:bg-emerald-500/10 dark:text-emerald-300 dark:border-emerald-500/20',
      dot: 'bg-emerald-500 dark:bg-lime-400',
    },
    'In Progress': {
      wrap: 'bg-amber-50/80 text-amber-800 border-amber-200/70 dark:bg-amber-500/10 dark:text-amber-300 dark:border-amber-500/20',
      dot: 'bg-amber-500',
    },
    Completed: {
      wrap: 'bg-slate-100 text-slate-600 border-slate-200 dark:bg-white/8 dark:text-slate-300 dark:border-white/12',
      dot: 'bg-slate-400',
    },
  };

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-medium ${styles[status].wrap}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${styles[status].dot}`} />
      {status}
    </span>
  );
}

export function ApplicationStatusBadge({ status }: { status: ApplicationStatus }) {
  const styles: Record<ApplicationStatus, string> = {
    Pending:
      'bg-amber-50 text-amber-800 border-amber-200/80 dark:bg-amber-500/12 dark:text-amber-300 dark:border-amber-500/25',
    Accepted:
      'bg-emerald-50 text-emerald-700 border-emerald-200/80 dark:bg-lime-400/12 dark:text-lime-300 dark:border-lime-400/25',
    Rejected:
      'bg-rose-50 text-rose-700 border-rose-200/80 dark:bg-rose-500/12 dark:text-rose-300 dark:border-rose-500/25',
  };

  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${styles[status]}`}
    >
      {status}
    </span>
  );
}

export function AvailabilityBadge({ status }: { status: AvailabilityStatus }) {
  const styles: Record<AvailabilityStatus, { wrap: string; dot: string }> = {
    Available: {
      wrap: 'bg-emerald-50 text-emerald-700 border-emerald-200/80 dark:bg-lime-400/10 dark:text-lime-300 dark:border-lime-400/20',
      dot: 'bg-emerald-500 dark:bg-lime-400',
    },
    Limited: {
      wrap: 'bg-amber-50 text-amber-800 border-amber-200/80 dark:bg-amber-500/10 dark:text-amber-300 dark:border-amber-500/20',
      dot: 'bg-amber-500',
    },
    Busy: {
      wrap: 'bg-slate-100 text-slate-600 border-slate-200 dark:bg-white/6 dark:text-slate-400 dark:border-white/10',
      dot: 'bg-slate-400',
    },
  };

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2 py-0.5 text-[11px] font-medium ${styles[status].wrap}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${styles[status].dot}`} />
      {status}
    </span>
  );
}

export function SkillTag({ label }: { label: string }) {
  return (
    <span className="inline-flex items-center rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface-muted)] px-2 py-0.5 text-[11px] font-medium text-[var(--text-secondary)]">
      {label}
    </span>
  );
}

