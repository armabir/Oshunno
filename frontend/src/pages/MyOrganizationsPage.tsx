import { Building2, Pencil, Plus, ShieldAlert, ShieldCheck } from 'lucide-react';
import { ProjectStatusBadge, SuspendedBadge } from '../components/Badge';
import { EmptyState } from '../components/EmptyState';
import { OrgLogo } from '../components/OrgLogo';
import { useMarketplace } from '../context/MarketplaceContext';
import { calculateSingleOrgCompletion } from '../utils/format';

export function MyOrganizationsPage() {
  const {
    currentUser,
    organizations,
    myOrganizations,
    projects,
    applications,
    openCreateOrganization,
    openEditOrganization,
    openOrganizationDetail,
    openPostProject,
    openProjectDetail,
    openSuspendModal,
  } = useMarketplace();

  const isAdmin = currentUser.role === 'admin';
  const displayedOrgs = isAdmin ? organizations : myOrganizations;

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <h1 className="font-display text-2xl font-bold tracking-tight text-[var(--text-primary)] sm:text-3xl">
          Organizations
        </h1>
        {!isAdmin && (
          <button
            type="button"
            onClick={openCreateOrganization}
            className="inline-flex shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-full bg-[var(--bg-pill-cta)] px-5 py-2.5 text-sm font-semibold text-[var(--fg-pill-cta)] transition hover:opacity-90"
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
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-[var(--bg-pill-cta)] px-5 py-2 text-sm font-semibold text-[var(--fg-pill-cta)]"
            >
              <Plus className="h-4 w-4" />
              Create Organization
            </button>
          }
        />
      ) : (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          {displayedOrgs.map((org) => {
            const orgProjects = projects.filter((p) => p.organizationId === org.id);
            const orgProjectIds = new Set(orgProjects.map((p) => p.id));
            const pendingApps = applications.filter(
              (a) => orgProjectIds.has(a.projectId) && a.status === 'Pending'
            ).length;
            const completion = calculateSingleOrgCompletion(org);
            const isOwner = org.ownerId === currentUser.id;
            const canEdit = !isAdmin && (isOwner || org.managerIds.includes(currentUser.id));
            const isSuspended = Boolean(org.suspension?.suspended);

            return (
              <article
                key={org.id}
                onClick={() => openOrganizationDetail(org.id)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    openOrganizationDetail(org.id);
                  }
                }}
                className={`card-surface-interactive flex cursor-pointer flex-col rounded-2xl p-5 text-left ${
                  isSuspended ? 'ring-1 ring-rose-300/60 dark:ring-rose-500/40' : ''
                }`}
              >
                {/* Header */}
                <div className="flex items-start justify-between gap-3">
                  <div className="flex min-w-0 items-center gap-3">
                    <OrgLogo
                      name={org.name}
                      logoUrl={org.logoUrl}
                      color={org.logoColor}
                      size="md"
                    />
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <h2 className="truncate font-display text-base font-bold text-[var(--text-primary)]">
                          {org.name}
                        </h2>
                        <span className="rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface-muted)] px-2 py-0.5 text-[10px] font-semibold text-[var(--text-secondary)]">
                          {org.type}
                        </span>
                        {isSuspended && <SuspendedBadge />}
                      </div>
                      <p className="mt-0.5 truncate text-xs text-[var(--text-muted)]">
                        {org.location}
                        {!isAdmin && !isOwner ? ' · Manager' : ''}
                      </p>
                    </div>
                  </div>

                  {canEdit && (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        openEditOrganization(org.id);
                      }}
                      aria-label={`Edit ${org.name}`}
                      className="inline-flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-lg border border-[var(--border-subtle)] text-[var(--text-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]"
                    >
                      <Pencil className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>

                <p className="mt-3 line-clamp-2 text-sm text-[var(--text-secondary)]">
                  {org.description}
                </p>

                {/* Compact inline stat pills */}
                <div className="mt-4 flex flex-wrap items-center gap-2 border-y border-[var(--border-subtle)] py-3 text-xs">
                  <span className="rounded-lg bg-[var(--bg-surface-muted)] px-2.5 py-1 font-medium text-[var(--text-secondary)] tabular-nums">
                    <strong className="text-[var(--text-primary)]">{orgProjects.length}</strong>{' '}
                    {orgProjects.length === 1 ? 'project' : 'projects'}
                  </span>
                  <span className="rounded-lg bg-[var(--bg-surface-muted)] px-2.5 py-1 font-medium text-[var(--text-secondary)] tabular-nums">
                    <strong className="text-[var(--text-primary)]">{pendingApps}</strong> pending
                  </span>
                  <div className="ml-auto flex items-center gap-2">
                    <div className="h-1.5 w-16 overflow-hidden rounded-full bg-[var(--bg-surface-muted)]">
                      <div
                        className="h-full rounded-full bg-[var(--accent)]"
                        style={{ width: `${completion.percent}%` }}
                      />
                    </div>
                    <span className="text-[11px] font-bold text-[var(--accent)] tabular-nums">
                      {completion.percent}%
                    </span>
                  </div>
                </div>

                {/* Compact project list preview */}
                {orgProjects.length > 0 && (
                  <div className="mt-3 space-y-1.5">
                    {orgProjects.slice(0, 2).map((p) => (
                      <button
                        key={p.id}
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          openProjectDetail(p.id);
                        }}
                        className="flex w-full cursor-pointer items-center justify-between gap-2 rounded-lg border border-[var(--border-subtle)] px-3 py-2 text-left text-xs transition hover:border-[var(--border-strong)]"
                      >
                        <span className="truncate font-semibold text-[var(--text-primary)]">
                          {p.title}
                        </span>
                        <ProjectStatusBadge status={p.status} />
                      </button>
                    ))}
                  </div>
                )}

                {/* Actions footer (no Details button — card click opens org details) */}
                {(isAdmin || canEdit) && (
                  <div className="mt-auto flex items-center justify-end gap-2 pt-4">
                    {isAdmin ? (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          openSuspendModal({
                            entityType: 'organization',
                            entityId: org.id,
                            entityName: org.name,
                            currentlySuspended: isSuspended,
                          });
                        }}
                        className={`inline-flex cursor-pointer items-center gap-1 rounded-full px-3.5 py-1.5 text-xs font-semibold ${
                          isSuspended
                            ? 'bg-[var(--bg-pill-cta)] text-[var(--fg-pill-cta)]'
                            : 'border border-rose-200 bg-rose-50 text-rose-700 hover:bg-rose-100 dark:border-rose-500/30 dark:bg-rose-500/15 dark:text-rose-300'
                        }`}
                      >
                        {isSuspended ? (
                          <ShieldCheck className="h-3.5 w-3.5" />
                        ) : (
                          <ShieldAlert className="h-3.5 w-3.5" />
                        )}
                        {isSuspended ? 'Restore' : 'Suspend'}
                      </button>
                    ) : (
                      <button
                        type="button"
                        disabled={isSuspended}
                        onClick={(e) => {
                          e.stopPropagation();
                          openPostProject(org.id);
                        }}
                        className="inline-flex cursor-pointer items-center gap-1 rounded-full bg-[var(--bg-pill-cta)] px-3.5 py-1.5 text-xs font-semibold text-[var(--fg-pill-cta)] transition hover:opacity-90 disabled:opacity-50"
                      >
                        <Plus className="h-3.5 w-3.5" />
                        Post project
                      </button>
                    )}
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
