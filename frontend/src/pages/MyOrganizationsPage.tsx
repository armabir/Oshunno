import { Link } from 'react-router-dom';
import {
  Building2,
  ExternalLink,
  Mail,
  MapPin,
  Pencil,
  Plus,
} from 'lucide-react';
import { CompensationBadge, ProjectStatusBadge } from '../components/Badge';
import { EmptyState } from '../components/EmptyState';
import { OrgLogo } from '../components/OrgLogo';
import { useMarketplace } from '../context/MarketplaceContext';
import { calculateSingleOrgCompletion, formatDate } from '../utils/format';

export function MyOrganizationsPage() {
  const {
    currentUser,
    organizations,
    myOrganizations,
    projects,
    applications,
    openCreateOrganization,
    openEditOrganization,
    openPostProject,
    openProjectDetail,
  } = useMarketplace();

  const displayedOrgs = currentUser.role === 'admin' ? organizations : myOrganizations;

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-[var(--text-primary)] sm:text-3xl">
            {currentUser.role === 'admin' ? 'Organizations' : 'My Organizations'}
          </h1>
        </div>
        {currentUser.role !== 'admin' && (
          <button
            type="button"
            onClick={openCreateOrganization}
            className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-full bg-[var(--bg-pill-cta)] px-5 py-2.5 text-sm font-semibold text-[var(--fg-pill-cta)] transition hover:opacity-90"
          >
            <Plus className="h-4 w-4" />
            New Organization
          </button>
        )}
      </div>

      {displayedOrgs.length === 0 ? (
        <EmptyState
          icon={Building2}
          title="No organizations yet"
          description="Create an organization to publish projects."
          action={
            <button
              type="button"
              onClick={openCreateOrganization}
              className="inline-flex items-center gap-1.5 rounded-full bg-[var(--bg-pill-cta)] px-5 py-2 text-sm font-semibold text-[var(--fg-pill-cta)]"
            >
              <Plus className="h-4 w-4" />
              Create Organization
            </button>
          }
        />
      ) : (
        <div className="space-y-5">
          {displayedOrgs.map((org) => {
            const orgProjects = projects.filter((p) => p.organizationId === org.id);
            const orgProjectIds = new Set(orgProjects.map((p) => p.id));
            const pendingApps = applications.filter(
              (a) => orgProjectIds.has(a.projectId) && a.status === 'Pending'
            ).length;
            const completion = calculateSingleOrgCompletion(org);
            const isOwner = org.ownerId === currentUser.id;
            const canEdit = isOwner || org.managerIds.includes(currentUser.id);

            return (
              <article key={org.id} className="card-surface overflow-hidden rounded-2xl">
                <div className="p-5 sm:p-6">
                  <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
                    <div className="flex min-w-0 items-start gap-4">
                      <OrgLogo
                        name={org.name}
                        logoUrl={org.logoUrl}
                        color={org.logoColor}
                        size="lg"
                      />
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <h2 className="font-display text-lg font-bold text-[var(--text-primary)]">
                            {org.name}
                          </h2>
                          <span className="rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface-muted)] px-2.5 py-0.5 text-[11px] font-medium text-[var(--text-secondary)]">
                            {org.type}
                          </span>
                          {!isOwner && currentUser.role !== 'admin' && (
                            <span className="rounded-full bg-[var(--accent-soft)] px-2.5 py-0.5 text-[11px] font-semibold text-[var(--accent-soft-fg)]">
                              Manager
                            </span>
                          )}
                        </div>
                        <p className="mt-1.5 max-w-2xl text-sm text-[var(--text-secondary)]">
                          {org.description}
                        </p>
                        <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[var(--text-muted)]">
                          {org.location && (
                            <span className="inline-flex items-center gap-1">
                              <MapPin className="h-3.5 w-3.5" /> {org.location}
                            </span>
                          )}
                          {org.contactEmail && (
                            <span className="inline-flex items-center gap-1">
                              <Mail className="h-3.5 w-3.5" /> {org.contactEmail}
                            </span>
                          )}
                          {org.website && (
                            <a
                              href={org.website}
                              target="_blank"
                              rel="noreferrer"
                              className="inline-flex items-center gap-1 hover:text-[var(--accent)]"
                            >
                              Website <ExternalLink className="h-3 w-3" />
                            </a>
                          )}
                          {org.socialLink && (
                            <a
                              href={org.socialLink}
                              target="_blank"
                              rel="noreferrer"
                              className="inline-flex items-center gap-1 hover:text-[var(--accent)]"
                            >
                              Social <ExternalLink className="h-3 w-3" />
                            </a>
                          )}
                        </div>
                      </div>
                    </div>

                    {canEdit && (
                      <div className="flex shrink-0 flex-wrap items-center gap-2">
                        <button
                          type="button"
                          onClick={() => openEditOrganization(org.id)}
                          className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3.5 py-1.5 text-xs font-semibold text-[var(--text-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]"
                        >
                          <Pencil className="h-3.5 w-3.5" />
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => openPostProject(org.id)}
                          className="inline-flex items-center gap-1.5 rounded-full bg-[var(--bg-pill-cta)] px-3.5 py-1.5 text-xs font-semibold text-[var(--fg-pill-cta)] hover:opacity-90"
                        >
                          <Plus className="h-3.5 w-3.5" />
                          Publish project
                        </button>
                      </div>
                    )}
                  </div>

                  {/* Stats & Setup bar */}
                  <div className="mt-5 grid grid-cols-1 gap-3 border-t border-[var(--border-subtle)] pt-4 sm:grid-cols-3">
                    <div className="flex items-center justify-between rounded-xl border border-[var(--border-subtle)] px-3.5 py-2.5 text-xs">
                      <span className="text-[var(--text-muted)]">Published projects</span>
                      <span className="font-bold text-[var(--text-primary)] tabular-nums">
                        {orgProjects.length}
                      </span>
                    </div>
                    <div className="flex items-center justify-between rounded-xl border border-[var(--border-subtle)] px-3.5 py-2.5 text-xs">
                      <span className="text-[var(--text-muted)]">Pending applicants</span>
                      <span className="font-bold text-[var(--text-primary)] tabular-nums">
                        {pendingApps}
                      </span>
                    </div>
                    <div className="rounded-xl border border-[var(--border-subtle)] px-3.5 py-2.5">
                      <div className="flex items-center justify-between text-xs">
                        <span className="text-[var(--text-muted)]">Setup</span>
                        <span className="font-bold text-[var(--accent)] tabular-nums">
                          {completion.percent}%
                        </span>
                      </div>
                      <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-[var(--bg-surface-muted)]">
                        <div
                          className="h-full rounded-full bg-[var(--accent)]"
                          style={{ width: `${completion.percent}%` }}
                        />
                      </div>
                    </div>
                  </div>
                </div>

                {/* Projects under this org */}
                <div className="border-t border-[var(--border-subtle)] bg-[var(--bg-surface-muted)]/35 px-5 py-4 sm:px-6">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                      Projects ({orgProjects.length})
                    </h3>
                    {canEdit && orgProjects.length > 0 && (
                      <Link
                        to="/my-projects"
                        className="text-xs font-semibold text-[var(--accent)] hover:underline"
                      >
                        Manage applications
                      </Link>
                    )}
                  </div>

                  {orgProjects.length === 0 ? (
                    <p className="mt-2 text-xs text-[var(--text-muted)]">No projects yet.</p>
                  ) : (
                    <div className="mt-3 grid grid-cols-1 gap-2.5 md:grid-cols-2">
                      {orgProjects.map((project) => {
                        const count = applications.filter((a) => a.projectId === project.id).length;
                        return (
                          <button
                            key={project.id}
                            type="button"
                            onClick={() => openProjectDetail(project.id)}
                            className="flex items-center justify-between gap-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3.5 py-3 text-left transition hover:border-[var(--border-strong)]"
                          >
                            <div className="min-w-0">
                              <p className="truncate text-sm font-semibold text-[var(--text-primary)]">
                                {project.title}
                              </p>
                              <div className="mt-1 flex flex-wrap items-center gap-1.5 text-[11px] text-[var(--text-muted)] tabular-nums">
                                <CompensationBadge type={project.compensationType} showIcon={false} />
                                <span>{formatDate(project.deadline)}</span>
                              </div>
                            </div>
                            <div className="flex shrink-0 flex-col items-end gap-1">
                              <ProjectStatusBadge status={project.status} />
                              <span className="text-[11px] text-[var(--text-muted)] tabular-nums">
                                {count} {count === 1 ? 'app' : 'apps'}
                              </span>
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}

