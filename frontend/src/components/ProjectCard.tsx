import {
  ArrowUpRight,
  Calendar,
  CheckCircle2,
  Paperclip,
  ShieldAlert,
  ShieldCheck,
  Users,
} from 'lucide-react';
import { useMarketplace } from '../context/MarketplaceContext';
import type { Project } from '../types/marketplace';
import { formatDeadlineLabel } from '../utils/format';
import {
  CompensationBadge,
  ProjectStatusBadge,
  SkillTag,
  SuspendedBadge,
} from './Badge';
import { OrgLogo } from './OrgLogo';

export function ProjectCard({
  project,
  onSelect,
}: {
  project: Project;
  onSelect?: (projectId: string) => void;
}) {
  const {
    currentUser,
    applications,
    getOrganizationById,
    getUserApplicationForProject,
    openProjectDetail,
    canManageProject,
    openSuspendModal,
  } = useMarketplace();

  const org = getOrganizationById(project.organizationId);
  const existingApp = getUserApplicationForProject(project.id);
  const isManager = canManageProject(project);
  const isAdmin = currentUser.role === 'admin';
  const isSuspended = Boolean(project.suspension?.suspended);
  const applicantCount = applications.filter((a) => a.projectId === project.id).length;

  const handleOpen = () => {
    if (onSelect) onSelect(project.id);
    else openProjectDetail(project.id);
  };

  return (
    <article
      onClick={handleOpen}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          handleOpen();
        }
      }}
      className={`card-surface-interactive group flex h-full cursor-pointer flex-col rounded-2xl p-5 text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)] ${
        isSuspended ? 'opacity-80 ring-1 ring-rose-300/60 dark:ring-rose-500/40' : ''
      }`}
    >
      {/* Org row + status */}
      <div className="flex items-start justify-between gap-2">
          <div className="flex min-w-0 items-center gap-2.5">
            <OrgLogo
              name={org?.name ?? 'Org'}
              logoUrl={org?.logoUrl}
              color={org?.logoColor}
              size="sm"
            />
            <div className="min-w-0">
              <p className="truncate text-xs font-bold text-[var(--text-primary)]">
                {org?.name ?? 'Organization'}
              </p>
              <p className="truncate text-[11px] text-[var(--text-muted)]">{project.category}</p>
            </div>
          </div>
          {isSuspended ? <SuspendedBadge /> : <ProjectStatusBadge status={project.status} />}
        </div>

        {/* Title & summary */}
        <button
          type="button"
          onClick={handleOpen}
          className="mt-4 text-left font-display text-[17px] font-bold leading-snug text-[var(--text-primary)] transition-colors group-hover:text-[var(--accent)]"
        >
          {project.title}
        </button>

        <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-[var(--text-secondary)]">
          {project.summary}
        </p>

        {/* Skills */}
        <div className="mt-4 flex flex-wrap gap-1.5">
          {project.requiredSkills.slice(0, 3).map((skill) => (
            <SkillTag key={skill} label={skill} />
          ))}
          {project.requiredSkills.length > 3 && (
            <span className="inline-flex items-center px-1.5 text-[11px] font-medium text-[var(--text-muted)]">
              +{project.requiredSkills.length - 3}
            </span>
          )}
          {project.submission?.status === 'Submitted' && (
            <span className="inline-flex items-center gap-1 rounded-md bg-[var(--accent-soft)] px-2 py-0.5 text-[11px] font-semibold text-[var(--accent-soft-fg)]">
              <Paperclip className="h-3 w-3" />
              Review
            </span>
          )}
        </div>

        {/* Compensation highlight strip */}
        <div className="mt-auto pt-5">
          <div className="flex items-center justify-between gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-muted)] px-3 py-2.5">
            <CompensationBadge type={project.compensationType} />
            <p className="truncate text-sm font-bold text-[var(--text-primary)] tabular-nums">
              {project.compensationDisplay}
            </p>
          </div>

          <div className="mt-3.5 flex items-center justify-between gap-2 text-xs">
            <div className="flex items-center gap-3 text-[var(--text-muted)] tabular-nums">
              <span className="inline-flex items-center gap-1">
                <Calendar className="h-3.5 w-3.5" />
                {formatDeadlineLabel(project.deadline)}
              </span>
              <span className="inline-flex items-center gap-1">
                <Users className="h-3.5 w-3.5" />
                {applicantCount}
              </span>
            </div>

            {isAdmin ? (
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleOpen();
                  }}
                  className="cursor-pointer rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-1 text-[11px] font-semibold text-[var(--text-primary)] hover:border-[var(--border-strong)]"
                >
                  Details
                </button>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    openSuspendModal({
                      entityType: 'project',
                      entityId: project.id,
                      entityName: project.title,
                      currentlySuspended: isSuspended,
                    });
                  }}
                  aria-label={isSuspended ? 'Restore project' : 'Suspend project'}
                  className={`inline-flex cursor-pointer items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold transition ${
                    isSuspended
                      ? 'bg-[var(--bg-pill-cta)] text-[var(--fg-pill-cta)]'
                      : 'border border-rose-200 bg-rose-50 text-rose-700 hover:bg-rose-100 dark:border-rose-500/30 dark:bg-rose-500/15 dark:text-rose-300'
                  }`}
                >
                  {isSuspended ? <ShieldCheck className="h-3 w-3" /> : <ShieldAlert className="h-3 w-3" />}
                  {isSuspended ? 'Restore' : 'Suspend'}
                </button>
              </div>
            ) : isManager ? (
              <span className="inline-flex items-center gap-0.5 font-semibold text-[var(--accent)] group-hover:underline">
                Manage
                <ArrowUpRight className="h-3.5 w-3.5" />
              </span>
            ) : existingApp ? (
              <span className="inline-flex items-center gap-1 font-semibold text-[var(--accent)]">
                <CheckCircle2 className="h-3.5 w-3.5" />
                {existingApp.status}
              </span>
            ) : (
              <span className="inline-flex items-center gap-0.5 font-semibold text-[var(--text-primary)] group-hover:text-[var(--accent)]">
                Details
                <ArrowUpRight className="h-3.5 w-3.5" />
              </span>
            )}
          </div>
        </div>
    </article>
  );
}
