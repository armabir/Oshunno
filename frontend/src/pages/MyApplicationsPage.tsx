import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowUpRight,
  CheckCircle2,
  FileText,
  Search,
  XCircle,
} from 'lucide-react';
import { Avatar } from '../components/Avatar';
import { ApplicationStatusBadge, CompensationBadge } from '../components/Badge';
import { EmptyState } from '../components/EmptyState';
import { OrgLogo } from '../components/OrgLogo';
import { useMarketplace } from '../context/MarketplaceContext';
import type { ApplicationStatus } from '../types/marketplace';
import { formatDate, formatShortDate } from '../utils/format';

type SortOption = 'newest' | 'oldest' | 'status';

export function MyApplicationsPage() {
  const {
    currentUser,
    applications,
    projects,
    getProjectById,
    getOrganizationById,
    getUserById,
    canManageProject,
    openProjectDetail,
    updateApplicationStatus,
  } = useMarketplace();

  const isAdmin = currentUser.role === 'admin';
  const [mode, setMode] = useState<'applied' | 'received'>('applied');
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'All' | ApplicationStatus>('All');
  const [projectFilter, setProjectFilter] = useState<string>('All');
  const [sortBy, setSortBy] = useState<SortOption>('newest');

  const managedProjects = useMemo(
    () => projects.filter((p) => (isAdmin ? true : canManageProject(p))),
    [projects, isAdmin, canManageProject]
  );
  const managedProjectIds = useMemo(
    () => new Set(managedProjects.map((p) => p.id)),
    [managedProjects]
  );

  const appliedList = useMemo(
    () => applications.filter((a) => a.applicantId === currentUser.id),
    [applications, currentUser.id]
  );

  const receivedList = useMemo(
    () =>
      isAdmin
        ? applications
        : applications.filter((a) => managedProjectIds.has(a.projectId)),
    [applications, isAdmin, managedProjectIds]
  );

  const activeMode = isAdmin ? 'received' : mode;
  const sourceList = activeMode === 'applied' ? appliedList : receivedList;

  const counts = {
    All: sourceList.length,
    Pending: sourceList.filter((a) => a.status === 'Pending').length,
    Accepted: sourceList.filter((a) => a.status === 'Accepted').length,
    Rejected: sourceList.filter((a) => a.status === 'Rejected').length,
  };

  const statusRank: Record<ApplicationStatus, number> = {
    Pending: 0,
    Accepted: 1,
    Rejected: 2,
  };

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = sourceList.filter((app) => {
      if (statusFilter !== 'All' && app.status !== statusFilter) return false;
      if (activeMode === 'received' && projectFilter !== 'All' && app.projectId !== projectFilter) {
        return false;
      }
      if (q) {
        const proj = getProjectById(app.projectId);
        const org = proj ? getOrganizationById(proj.organizationId) : undefined;
        const applicant = getUserById(app.applicantId);
        const hay = [
          proj?.title ?? '',
          org?.name ?? '',
          applicant?.name ?? '',
          app.message,
        ]
          .join(' ')
          .toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    return [...list].sort((a, b) => {
      if (sortBy === 'oldest') return a.appliedAt.localeCompare(b.appliedAt);
      if (sortBy === 'status') return statusRank[a.status] - statusRank[b.status];
      return b.appliedAt.localeCompare(a.appliedAt);
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sourceList, statusFilter, projectFilter, query, sortBy, activeMode]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <h1 className="font-display text-2xl font-bold tracking-tight text-[var(--text-primary)] sm:text-3xl">
          Applications
        </h1>

        {!isAdmin && (
          <div className="inline-flex rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-1">
            <button
              type="button"
              onClick={() => {
                setMode('applied');
                setProjectFilter('All');
              }}
              className={`rounded-full px-4 py-1.5 text-xs font-semibold transition tabular-nums ${
                activeMode === 'applied'
                  ? 'bg-[var(--bg-pill-cta)] text-[var(--fg-pill-cta)]'
                  : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }`}
            >
              Applied ({appliedList.length})
            </button>
            <button
              type="button"
              onClick={() => setMode('received')}
              className={`rounded-full px-4 py-1.5 text-xs font-semibold transition tabular-nums ${
                activeMode === 'received'
                  ? 'bg-[var(--bg-pill-cta)] text-[var(--fg-pill-cta)]'
                  : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }`}
            >
              Received ({receivedList.length})
            </button>
          </div>
        )}
      </div>

      {/* Filter & Sort toolbar */}
      <div className="card-surface space-y-3 rounded-2xl p-4">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={
                activeMode === 'received'
                  ? 'Search applicant, project, or message...'
                  : 'Search project or organization...'
              }
              aria-label="Search applications"
              className="h-9 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] pl-9 pr-4 text-sm focus:border-[var(--accent)] focus:outline-none"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {activeMode === 'received' && (
              <select
                value={projectFilter}
                onChange={(e) => setProjectFilter(e.target.value)}
                aria-label="Filter by project"
                className="h-9 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 text-xs font-medium focus:border-[var(--accent)] focus:outline-none"
              >
                <option value="All">All projects</option>
                {managedProjects.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.title}
                  </option>
                ))}
              </select>
            )}

            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortOption)}
              aria-label="Sort applications"
              className="h-9 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 text-xs font-medium focus:border-[var(--accent)] focus:outline-none"
            >
              <option value="newest">Newest first</option>
              <option value="oldest">Oldest first</option>
              <option value="status">By status</option>
            </select>
          </div>
        </div>

        <div className="flex flex-wrap gap-1.5 border-t border-[var(--border-subtle)] pt-3">
          {(['All', 'Pending', 'Accepted', 'Rejected'] as const).map((st) => {
            const active = statusFilter === st;
            return (
              <button
                key={st}
                type="button"
                onClick={() => setStatusFilter(st)}
                className={`rounded-full border px-3 py-1 text-xs font-semibold transition tabular-nums ${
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
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          icon={FileText}
          title="No applications"
          description={
            activeMode === 'applied'
              ? 'Apply to a project to track it here.'
              : 'Applications to your organizations will appear here.'
          }
          action={
            activeMode === 'applied' ? (
              <Link
                to="/explore"
                className="inline-flex items-center gap-1.5 rounded-full bg-[var(--bg-pill-cta)] px-5 py-2 text-sm font-semibold text-[var(--fg-pill-cta)]"
              >
                Explore Projects
              </Link>
            ) : undefined
          }
        />
      ) : activeMode === 'applied' ? (
        <div className="card-surface overflow-hidden rounded-2xl">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-[var(--border-subtle)] bg-[var(--bg-surface-muted)] text-[11px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                <tr>
                  <th className="px-5 py-3">Project</th>
                  <th className="px-4 py-3">Organization</th>
                  <th className="px-4 py-3">Compensation</th>
                  <th className="px-4 py-3">Applied</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-5 py-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-subtle)]">
                {filtered.map((app) => {
                  const project = getProjectById(app.projectId);
                  if (!project) return null;
                  const org = getOrganizationById(project.organizationId);
                  return (
                    <tr key={app.id} className="transition hover:bg-[var(--bg-surface-muted)]/60">
                      <td className="px-5 py-3.5">
                        <button
                          type="button"
                          onClick={() => openProjectDetail(project.id)}
                          className="text-left font-semibold text-[var(--text-primary)] hover:text-[var(--accent)]"
                        >
                          {project.title}
                        </button>
                      </td>
                      <td className="px-4 py-3.5">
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
                      <td className="px-4 py-3.5">
                        <div className="flex flex-col items-start gap-1">
                          <span className="text-xs font-semibold tabular-nums">
                            {project.compensationDisplay}
                          </span>
                          <CompensationBadge type={project.compensationType} showIcon={false} />
                        </div>
                      </td>
                      <td className="px-4 py-3.5 text-xs text-[var(--text-muted)] tabular-nums">
                        {formatDate(app.appliedAt)}
                      </td>
                      <td className="px-4 py-3.5">
                        <ApplicationStatusBadge status={app.status} />
                      </td>
                      <td className="px-5 py-3.5 text-right">
                        <button
                          type="button"
                          onClick={() => openProjectDetail(project.id)}
                          className="inline-flex items-center gap-1 rounded-full border border-[var(--border-subtle)] px-3 py-1 text-xs font-semibold hover:border-[var(--border-strong)]"
                        >
                          Details <ArrowUpRight className="h-3 w-3" />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((app) => {
            const project = getProjectById(app.projectId);
            const org = project ? getOrganizationById(project.organizationId) : undefined;
            const applicant = getUserById(app.applicantId);
            if (!project || !applicant) return null;
            return (
              <article key={app.id} className="card-surface rounded-2xl p-5">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div className="flex min-w-0 items-start gap-3">
                    <Avatar
                      name={applicant.name}
                      src={applicant.avatarUrl}
                      color={applicant.avatarColor}
                      size="md"
                    />
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <Link
                          to={`/profile/${applicant.id}`}
                          className="font-display text-sm font-bold text-[var(--text-primary)] hover:text-[var(--accent)]"
                        >
                          {applicant.name}
                        </Link>
                        <ApplicationStatusBadge status={app.status} />
                      </div>
                      <p className="mt-0.5 text-xs text-[var(--text-muted)]">
                        {applicant.university} · {app.proposedTimeline} · {formatShortDate(app.appliedAt)}
                      </p>
                      <button
                        type="button"
                        onClick={() => openProjectDetail(project.id)}
                        className="mt-1.5 inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--text-secondary)] hover:text-[var(--accent)]"
                      >
                        <OrgLogo
                          name={org?.name ?? 'Org'}
                          logoUrl={org?.logoUrl}
                          color={org?.logoColor}
                          size="xs"
                        />
                        {project.title}
                      </button>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <Link
                      to={`/profile/${applicant.id}`}
                      className="inline-flex items-center gap-1 rounded-full border border-[var(--border-subtle)] px-3 py-1.5 text-xs font-semibold hover:border-[var(--border-strong)]"
                    >
                      Details <ArrowUpRight className="h-3 w-3" />
                    </Link>
                    {!isAdmin && project.status !== 'Completed' && app.status !== 'Accepted' && (
                      <button
                        type="button"
                        onClick={() => updateApplicationStatus(app.id, 'Accepted')}
                        className="inline-flex items-center gap-1 rounded-full bg-[var(--bg-pill-cta)] px-3 py-1.5 text-xs font-semibold text-[var(--fg-pill-cta)] hover:opacity-90"
                      >
                        <CheckCircle2 className="h-3.5 w-3.5" /> Accept
                      </button>
                    )}
                    {!isAdmin && project.status !== 'Completed' && app.status !== 'Rejected' && (
                      <button
                        type="button"
                        onClick={() => updateApplicationStatus(app.id, 'Rejected')}
                        className="inline-flex items-center gap-1 rounded-full border border-rose-200 bg-rose-50 px-3 py-1.5 text-xs font-semibold text-rose-700 hover:bg-rose-100 dark:border-rose-500/25 dark:bg-rose-500/10 dark:text-rose-300"
                      >
                        <XCircle className="h-3.5 w-3.5" /> Reject
                      </button>
                    )}
                  </div>
                </div>
                <p className="mt-3 text-sm leading-relaxed text-[var(--text-secondary)]">
                  “{app.message}”
                </p>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
