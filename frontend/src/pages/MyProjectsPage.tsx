import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowUpRight,
  Calendar,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  FolderKanban,
  Plus,
  Users,
  XCircle,
} from 'lucide-react';
import { Avatar } from '../components/Avatar';
import {
  ApplicationStatusBadge,
  CompensationBadge,
  ProjectStatusBadge,
} from '../components/Badge';
import { EmptyState } from '../components/EmptyState';
import { OrgLogo } from '../components/OrgLogo';
import { useMarketplace } from '../context/MarketplaceContext';
import type { Project } from '../types/marketplace';
import { formatDate, formatShortDate } from '../utils/format';

export function MyProjectsPage() {
  const {
    currentUser,
    projects,
    applications,
    getUserById,
    getOrganizationById,
    canManageProject,
    openProjectDetail,
    openPostProject,
    updateApplicationStatus,
    markProjectCompleted,
  } = useMarketplace();

  const managedProjects = projects.filter((p) => canManageProject(p));
  const collaborationProjects = projects.filter((p) =>
    p.acceptedApplicantIds.includes(currentUser.id)
  );

  const [activeTab, setActiveTab] = useState<'managed' | 'collaborations'>('managed');
  const [expandedProjectId, setExpandedProjectId] = useState<string | null>(null);

  const activeCollabs = collaborationProjects.filter((p) => p.status !== 'Completed');
  const completedCollabs = collaborationProjects.filter((p) => p.status === 'Completed');

  const renderManagedProjectCard = (project: Project) => {
    const org = getOrganizationById(project.organizationId);
    const projectApps = applications.filter((a) => a.projectId === project.id);
    const pendingCount = projectApps.filter((a) => a.status === 'Pending').length;
    const isExpanded =
      expandedProjectId === project.id ||
      (expandedProjectId === null && managedProjects.length <= 2);

    return (
      <article key={project.id} className="card-surface overflow-hidden rounded-2xl">
        <div className="p-5">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <OrgLogo
                  name={org?.name ?? 'Org'}
                  logoUrl={org?.logoUrl}
                  color={org?.logoColor}
                  size="xs"
                />
                <span className="text-xs font-semibold text-[var(--text-secondary)]">
                  {org?.name}
                </span>
                <CompensationBadge type={project.compensationType} />
                <ProjectStatusBadge status={project.status} />
                {pendingCount > 0 && (
                  <span className="rounded-full bg-[var(--accent-soft)] px-2.5 py-0.5 text-[11px] font-semibold text-[var(--accent-soft-fg)] tabular-nums">
                    {pendingCount} pending
                  </span>
                )}
              </div>
              <button
                type="button"
                onClick={() => openProjectDetail(project.id)}
                className="mt-2.5 text-left font-display text-lg font-bold text-[var(--text-primary)] hover:text-[var(--accent)]"
              >
                {project.title}
              </button>
              <div className="mt-1.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[var(--text-muted)] tabular-nums">
                <span className="font-semibold text-[var(--text-primary)]">
                  {project.compensationDisplay}
                </span>
                <span className="inline-flex items-center gap-1">
                  <Calendar className="h-3.5 w-3.5" />
                  {formatDate(project.deadline)}
                </span>
                <span className="inline-flex items-center gap-1">
                  <Users className="h-3.5 w-3.5" />
                  {projectApps.length} {projectApps.length === 1 ? 'applicant' : 'applicants'}
                </span>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {project.status !== 'Completed' && (
                <button
                  type="button"
                  onClick={() => markProjectCompleted(project.id)}
                  className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3.5 py-1.5 text-xs font-semibold text-emerald-700 transition hover:bg-emerald-100 dark:border-lime-400/30 dark:bg-lime-400/12 dark:text-lime-300"
                >
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  Mark completed
                </button>
              )}
              <button
                type="button"
                onClick={() => setExpandedProjectId(isExpanded ? '__none__' : project.id)}
                className="inline-flex items-center gap-1 rounded-full border border-[var(--border-subtle)] px-3 py-1.5 text-xs font-medium text-[var(--text-secondary)] hover:border-[var(--border-strong)]"
              >
                Applicants
                {isExpanded ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
              </button>
            </div>
          </div>
        </div>

        {isExpanded && (
          <div className="border-t border-[var(--border-subtle)] bg-[var(--bg-surface-muted)]/40 px-5 py-4">
            {projectApps.length === 0 ? (
              <p className="text-xs text-[var(--text-muted)]">No applicants yet.</p>
            ) : (
              <div className="space-y-3">
                {projectApps.map((app) => {
                  const applicant = getUserById(app.applicantId);
                  if (!applicant) return null;
                  return (
                    <div
                      key={app.id}
                      className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4"
                    >
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div className="flex min-w-0 items-center gap-3">
                          <Avatar name={applicant.name} color={applicant.avatarColor} size="md" />
                          <div className="min-w-0">
                            <div className="flex flex-wrap items-center gap-2">
                              <Link
                                to={`/profile/${applicant.id}`}
                                className="truncate text-sm font-semibold text-[var(--text-primary)] hover:text-[var(--accent)]"
                              >
                                {applicant.name}
                              </Link>
                              <ApplicationStatusBadge status={app.status} />
                            </div>
                            <p className="text-xs text-[var(--text-muted)]">
                              {applicant.university} · {app.proposedTimeline} · {formatShortDate(app.appliedAt)}
                            </p>
                          </div>
                        </div>

                        <div className="flex flex-wrap items-center gap-2">
                          <Link
                            to={`/profile/${applicant.id}`}
                            className="inline-flex items-center gap-1 rounded-full border border-[var(--border-subtle)] px-3 py-1.5 text-xs font-medium text-[var(--text-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]"
                          >
                            View profile
                            <ArrowUpRight className="h-3 w-3" />
                          </Link>
                          {project.status !== 'Completed' && app.status !== 'Accepted' && (
                            <button
                              type="button"
                              onClick={() => updateApplicationStatus(app.id, 'Accepted')}
                              className="inline-flex items-center gap-1 rounded-full bg-[var(--bg-pill-cta)] px-3 py-1.5 text-xs font-semibold text-[var(--fg-pill-cta)] hover:opacity-90"
                            >
                              <CheckCircle2 className="h-3.5 w-3.5" /> Accept
                            </button>
                          )}
                          {project.status !== 'Completed' && app.status !== 'Rejected' && (
                            <button
                              type="button"
                              onClick={() => updateApplicationStatus(app.id, 'Rejected')}
                              className="inline-flex items-center gap-1 rounded-full border border-rose-200 bg-rose-50 px-3 py-1.5 text-xs font-medium text-rose-700 hover:bg-rose-100 dark:border-rose-500/25 dark:bg-rose-500/10 dark:text-rose-300"
                            >
                              <XCircle className="h-3.5 w-3.5" /> Reject
                            </button>
                          )}
                        </div>
                      </div>
                      <p className="mt-2.5 text-sm leading-relaxed text-[var(--text-secondary)]">
                        “{app.message}”
                      </p>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </article>
    );
  };

  if (currentUser.role === 'admin') {
    return (
      <div className="space-y-6">
        <h1 className="font-display text-2xl font-bold tracking-tight text-[var(--text-primary)] sm:text-3xl">
          All Projects
        </h1>
        <div className="space-y-3">
          {projects.map((p) => {
            const org = getOrganizationById(p.organizationId);
            const count = applications.filter((a) => a.projectId === p.id).length;
            return (
              <div
                key={p.id}
                onClick={() => openProjectDetail(p.id)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') openProjectDetail(p.id);
                }}
                className="card-surface-interactive flex cursor-pointer flex-wrap items-center justify-between gap-4 rounded-2xl p-5"
              >
                <div className="flex min-w-0 items-center gap-3.5">
                  <OrgLogo name={org?.name ?? 'Org'} logoUrl={org?.logoUrl} color={org?.logoColor} size="md" />
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <CompensationBadge type={p.compensationType} />
                      <ProjectStatusBadge status={p.status} />
                    </div>
                    <h2 className="mt-1.5 font-display text-base font-bold">{p.title}</h2>
                    <p className="text-xs text-[var(--text-muted)]">
                      {org?.name} · {formatDate(p.deadline)}
                    </p>
                  </div>
                </div>
                <div className="text-right tabular-nums">
                  <p className="text-sm font-bold">{p.compensationDisplay}</p>
                  <p className="text-xs text-[var(--text-muted)]">{count} apps</p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <h1 className="font-display text-2xl font-bold tracking-tight text-[var(--text-primary)] sm:text-3xl">
          My Projects
        </h1>
        <button
          type="button"
          onClick={() => openPostProject()}
          className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-full bg-[var(--bg-pill-cta)] px-5 py-2.5 text-sm font-semibold text-[var(--fg-pill-cta)] transition hover:opacity-90"
        >
          <Plus className="h-4 w-4" />
          Post a Project
        </button>
      </div>

      <div className="inline-flex rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-1">
        <button
          type="button"
          onClick={() => setActiveTab('managed')}
          className={`rounded-full px-4 py-1.5 text-xs font-semibold transition ${
            activeTab === 'managed'
              ? 'bg-[var(--bg-pill-cta)] text-[var(--fg-pill-cta)]'
              : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
          }`}
        >
          Organization Projects ({managedProjects.length})
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('collaborations')}
          className={`rounded-full px-4 py-1.5 text-xs font-semibold transition ${
            activeTab === 'collaborations'
              ? 'bg-[var(--bg-pill-cta)] text-[var(--fg-pill-cta)]'
              : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
          }`}
        >
          Collaborations ({collaborationProjects.length})
        </button>
      </div>

      {activeTab === 'managed' ? (
        managedProjects.length === 0 ? (
          <EmptyState
            icon={Plus}
            title="No published projects"
            description="Publish a project through one of your organizations."
            action={
              <button
                type="button"
                onClick={() => openPostProject()}
                className="inline-flex items-center gap-1.5 rounded-full bg-[var(--bg-pill-cta)] px-5 py-2 text-sm font-semibold text-[var(--fg-pill-cta)]"
              >
                Post a Project
              </button>
            }
          />
        ) : (
          <div className="space-y-4">{managedProjects.map(renderManagedProjectCard)}</div>
        )
      ) : collaborationProjects.length === 0 ? (
        <EmptyState
          icon={FolderKanban}
          title="No collaborations yet"
          description="Accepted applications appear here."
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
        <div className="space-y-6">
          {[
            { title: 'Active', items: activeCollabs },
            { title: 'Completed', items: completedCollabs },
          ]
            .filter((g) => g.items.length > 0)
            .map((group) => (
              <section key={group.title} className="space-y-3">
                <h2 className="text-xs font-bold uppercase tracking-wider text-[var(--text-muted)]">
                  {group.title} ({group.items.length})
                </h2>
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                  {group.items.map((p) => {
                    const org = getOrganizationById(p.organizationId);
                    return (
                      <article key={p.id} className="card-surface rounded-2xl p-5">
                        <div className="flex items-center justify-between gap-2">
                          <CompensationBadge type={p.compensationType} />
                          <ProjectStatusBadge status={p.status} />
                        </div>
                        <h3 className="mt-3 font-display text-lg font-bold">{p.title}</h3>
                        <div className="mt-1.5 flex items-center gap-2 text-xs text-[var(--text-muted)]">
                          <OrgLogo
                            name={org?.name ?? 'Org'}
                            logoUrl={org?.logoUrl}
                            color={org?.logoColor}
                            size="xs"
                          />
                          <span>{org?.name}</span>
                          <span>·</span>
                          <span>{formatDate(p.completedAt || p.deadline)}</span>
                        </div>
                        <div className="mt-4 flex items-center justify-between border-t border-[var(--border-subtle)] pt-3">
                          <span className="text-sm font-bold tabular-nums">
                            {p.compensationDisplay}
                          </span>
                          <button
                            type="button"
                            onClick={() => openProjectDetail(p.id)}
                            className="text-xs font-semibold text-[var(--accent)] hover:underline"
                          >
                            Details
                          </button>
                        </div>
                      </article>
                    );
                  })}
                </div>
              </section>
            ))}
        </div>
      )}
    </div>
  );
}
