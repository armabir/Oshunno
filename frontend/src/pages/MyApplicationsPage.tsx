import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, FileText } from 'lucide-react';
import { ApplicationStatusBadge, CompensationBadge } from '../components/Badge';
import { EmptyState } from '../components/EmptyState';
import { OrgLogo } from '../components/OrgLogo';
import { useMarketplace } from '../context/MarketplaceContext';
import type { ApplicationStatus } from '../types/marketplace';
import { formatDate } from '../utils/format';

export function MyApplicationsPage() {
  const {
    currentUser,
    applications,
    getProjectById,
    getOrganizationById,
    openProjectDetail,
  } = useMarketplace();
  const [statusFilter, setStatusFilter] = useState<'All' | ApplicationStatus>('All');

  const myApplications = useMemo(
    () => applications.filter((a) => a.applicantId === currentUser.id),
    [applications, currentUser.id]
  );

  const filtered = useMemo(() => {
    if (statusFilter === 'All') return myApplications;
    return myApplications.filter((a) => a.status === statusFilter);
  }, [myApplications, statusFilter]);

  const counts = {
    All: myApplications.length,
    Pending: myApplications.filter((a) => a.status === 'Pending').length,
    Accepted: myApplications.filter((a) => a.status === 'Accepted').length,
    Rejected: myApplications.filter((a) => a.status === 'Rejected').length,
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <h1 className="font-display text-2xl font-bold tracking-tight text-[var(--text-primary)] sm:text-3xl">
          My Applications
        </h1>
        <Link
          to="/explore"
          className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-2 text-sm font-medium hover:border-[var(--border-strong)]"
        >
          Browse projects
          <ArrowUpRight className="h-4 w-4" />
        </Link>
      </div>

      <div className="flex flex-wrap gap-2">
        {(['All', 'Pending', 'Accepted', 'Rejected'] as const).map((st) => {
          const active = statusFilter === st;
          return (
            <button
              key={st}
              type="button"
              onClick={() => setStatusFilter(st)}
              className={`rounded-full border px-3.5 py-1.5 text-xs font-semibold transition tabular-nums ${
                active
                  ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent-soft-fg)]'
                  : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:border-[var(--border-strong)]'
              }`}
            >
              {st} ({counts[st]})
            </button>
          );
        })}
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          icon={FileText}
          title="No applications"
          description={
            statusFilter === 'All' ? 'Apply to a project to track it here.' : `No ${statusFilter.toLowerCase()} applications.`
          }
          action={
            <Link
              to="/explore"
              className="inline-flex items-center gap-1.5 rounded-full bg-[var(--bg-pill-cta)] px-5 py-2 text-sm font-semibold text-[var(--fg-pill-cta)]"
            >
              Explore Projects
            </Link>
          }
        />
      ) : (
        <div className="card-surface overflow-hidden rounded-2xl">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-[var(--border-subtle)] bg-[var(--bg-surface-muted)]/50 text-[11px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                <tr>
                  <th className="px-5 py-3.5">Project</th>
                  <th className="px-4 py-3.5">Organization</th>
                  <th className="px-4 py-3.5">Compensation</th>
                  <th className="px-4 py-3.5">Applied</th>
                  <th className="px-4 py-3.5">Status</th>
                  <th className="px-5 py-3.5 text-right">Details</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-subtle)]">
                {filtered.map((app) => {
                  const project = getProjectById(app.projectId);
                  if (!project) return null;
                  const org = getOrganizationById(project.organizationId);
                  return (
                    <tr key={app.id} className="transition hover:bg-[var(--bg-surface-muted)]/40">
                      <td className="px-5 py-4">
                        <button
                          type="button"
                          onClick={() => openProjectDetail(project.id)}
                          className="text-left font-semibold text-[var(--text-primary)] hover:text-[var(--accent)]"
                        >
                          {project.title}
                        </button>
                      </td>
                      <td className="px-4 py-4">
                        <div className="flex items-center gap-2 text-sm text-[var(--text-secondary)]">
                          <OrgLogo
                            name={org?.name ?? 'Org'}
                            logoUrl={org?.logoUrl}
                            color={org?.logoColor}
                            size="xs"
                          />
                          <span className="truncate">{org?.name}</span>
                        </div>
                      </td>
                      <td className="px-4 py-4">
                        <div className="flex flex-col items-start gap-1">
                          <span className="text-xs font-semibold tabular-nums">
                            {project.compensationDisplay}
                          </span>
                          <CompensationBadge type={project.compensationType} showIcon={false} />
                        </div>
                      </td>
                      <td className="px-4 py-4 text-xs text-[var(--text-muted)] tabular-nums">
                        {formatDate(app.appliedAt)}
                      </td>
                      <td className="px-4 py-4">
                        <ApplicationStatusBadge status={app.status} />
                      </td>
                      <td className="px-5 py-4 text-right">
                        <button
                          type="button"
                          onClick={() => openProjectDetail(project.id)}
                          className="inline-flex items-center gap-1 rounded-full border border-[var(--border-subtle)] px-3 py-1.5 text-xs font-medium text-[var(--text-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]"
                        >
                          View
                          <ArrowUpRight className="h-3 w-3" />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
