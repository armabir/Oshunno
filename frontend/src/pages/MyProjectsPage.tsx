import { useState } from 'react';
import { Link, Navigate } from 'react-router-dom';
import {
  FolderKanban,
  Paperclip,
  Plus,
  Star,
  Upload,
} from 'lucide-react';
import { CompensationBadge, ProjectStatusBadge } from '../components/Badge';
import { EmptyState } from '../components/EmptyState';
import { OrgLogo } from '../components/OrgLogo';
import { ProjectCard } from '../components/ProjectCard';
import { useMarketplace } from '../context/MarketplaceContext';
import { formatDate } from '../utils/format';

export function MyProjectsPage() {
  const {
    currentUser,
    projects,
    getOrganizationById,
    canManageProject,
    openProjectDetail,
    openPostProject,
  } = useMarketplace();

  const isAdmin = currentUser.role === 'admin';
  const managedProjects = projects.filter((p) => canManageProject(p));
  const collaborationProjects = projects.filter((p) =>
    p.acceptedApplicantIds.includes(currentUser.id)
  );

  const [activeTab, setActiveTab] = useState<'managed' | 'collaborations'>('collaborations');

  if (isAdmin) {
    return <Navigate to="/explore" replace />;
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <h1 className="font-display text-2xl font-bold tracking-tight text-[var(--text-primary)] sm:text-3xl">
          Projects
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
          onClick={() => setActiveTab('collaborations')}
          className={`rounded-full px-4 py-1.5 text-xs font-semibold transition tabular-nums ${
            activeTab === 'collaborations'
              ? 'bg-[var(--bg-pill-cta)] text-[var(--fg-pill-cta)]'
              : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
          }`}
        >
          Collaborations ({collaborationProjects.length})
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('managed')}
          className={`rounded-full px-4 py-1.5 text-xs font-semibold transition tabular-nums ${
            activeTab === 'managed'
              ? 'bg-[var(--bg-pill-cta)] text-[var(--fg-pill-cta)]'
              : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
          }`}
        >
          Published ({managedProjects.length})
        </button>
      </div>

      {activeTab === 'collaborations' ? (
        collaborationProjects.length === 0 ? (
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
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {collaborationProjects.map((p) => {
              const org = getOrganizationById(p.organizationId);
              const needsUpload =
                p.status !== 'Completed' &&
                (!p.submission || p.submission.status === 'Rework Requested');
              return (
                <article
                  key={p.id}
                  onClick={() => openProjectDetail(p.id)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      openProjectDetail(p.id);
                    }
                  }}
                  className="card-surface-interactive flex cursor-pointer flex-col rounded-2xl p-5"
                >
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

                  {p.submission?.status === 'Rework Requested' && (
                    <p className="mt-3 rounded-lg border border-amber-200 bg-amber-50 px-3 py-1.5 text-xs font-medium text-amber-800 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-300">
                      Rework requested: {p.submission.reworkReason}
                    </p>
                  )}

                  {p.submission?.status === 'Approved' && typeof p.submission.rating === 'number' && (
                    <p className="mt-3 inline-flex items-center gap-1 text-xs font-bold text-[var(--accent)] tabular-nums">
                      <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                      Rated {p.submission.rating}/5
                    </p>
                  )}

                  <div className="mt-auto flex items-center justify-between border-t border-[var(--border-subtle)] pt-3.5 mt-4">
                    <span className="text-sm font-bold tabular-nums">{p.compensationDisplay}</span>
                    <button
                      type="button"
                      onClick={() => openProjectDetail(p.id)}
                      className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                        needsUpload
                          ? 'bg-[var(--bg-pill-cta)] text-[var(--fg-pill-cta)] hover:opacity-90'
                          : 'border border-[var(--border-subtle)] text-[var(--text-primary)] hover:border-[var(--border-strong)]'
                      }`}
                    >
                      {needsUpload ? (
                        <>
                          <Upload className="h-3.5 w-3.5" /> Submit work
                        </>
                      ) : (
                        <>
                          <Paperclip className="h-3.5 w-3.5" /> Details
                        </>
                      )}
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        )
      ) : managedProjects.length === 0 ? (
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
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {managedProjects.map((project) => (
            <ProjectCard key={project.id} project={project} />
          ))}
        </div>
      )}
    </div>
  );
}
