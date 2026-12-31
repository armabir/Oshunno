import { ArrowUpRight, Calendar, CheckCircle2 } from 'lucide-react';
import { useMarketplace } from '../context/MarketplaceContext';
import type { Project } from '../types/marketplace';
import { formatDeadlineLabel } from '../utils/format';
import { CompensationBadge, ProjectStatusBadge, SkillTag } from './Badge';
import { OrgLogo } from './OrgLogo';

export function ProjectCard({
  project,
  onSelect,
}: {
  project: Project;
  onSelect?: (projectId: string) => void;
}) {
  const {
    applications,
    getOrganizationById,
    getUserApplicationForProject,
    openProjectDetail,
    canManageProject,
  } = useMarketplace();

  const org = getOrganizationById(project.organizationId);
  const existingApp = getUserApplicationForProject(project.id);
  const isManager = canManageProject(project);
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
      className="card-surface-interactive group flex h-full cursor-pointer flex-col rounded-2xl p-5 text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <CompensationBadge type={project.compensationType} />
        <ProjectStatusBadge status={project.status} />
      </div>

      <div className="mt-4">
        <h3 className="font-display text-[17px] font-bold leading-snug text-[var(--text-primary)] transition-colors group-hover:text-[var(--accent)]">
          {project.title}
        </h3>
        <div className="mt-2 flex items-center gap-2 text-xs font-medium text-[var(--text-secondary)]">
          <OrgLogo
            name={org?.name ?? 'Org'}
            logoUrl={org?.logoUrl}
            color={org?.logoColor}
            size="xs"
          />
          <span className="truncate">{org?.name ?? 'Organization'}</span>
          <span className="text-[var(--text-muted)]" aria-hidden="true">·</span>
          <span className="truncate text-[var(--text-muted)]">{project.category}</span>
        </div>
      </div>

      <p className="mt-3 line-clamp-2 text-sm leading-relaxed text-[var(--text-secondary)]">
        {project.summary}
      </p>

      <div className="mt-4 flex flex-wrap gap-1.5">
        {project.requiredSkills.slice(0, 4).map((skill) => (
          <SkillTag key={skill} label={skill} />
        ))}
        {project.requiredSkills.length > 4 && (
          <span className="inline-flex items-center px-1.5 text-[11px] font-medium text-[var(--text-muted)]">
            +{project.requiredSkills.length - 4}
          </span>
        )}
      </div>

      <div className="mt-auto pt-5">
        <div className="flex items-end justify-between gap-3 border-t border-[var(--border-subtle)] pt-4">
          <p className="min-w-0 truncate text-sm font-bold text-[var(--text-primary)] tabular-nums">
            {project.compensationDisplay}
          </p>

          <div className="flex shrink-0 flex-col items-end gap-1">
            <span className="inline-flex items-center gap-1 text-xs text-[var(--text-muted)] tabular-nums">
              <Calendar className="h-3.5 w-3.5" />
              {formatDeadlineLabel(project.deadline)}
            </span>
            {isManager ? (
              <span className="text-[11px] font-semibold text-[var(--accent)] tabular-nums">
                {applicantCount} {applicantCount === 1 ? 'applicant' : 'applicants'}
              </span>
            ) : existingApp ? (
              <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-700 dark:text-lime-300">
                <CheckCircle2 className="h-3 w-3" />
                {existingApp.status}
              </span>
            ) : (
              <span className="inline-flex items-center gap-0.5 text-[11px] font-semibold text-[var(--text-primary)] group-hover:text-[var(--accent)]">
                Details
                <ArrowUpRight className="h-3 w-3" />
              </span>
            )}
          </div>
        </div>
      </div>
    </article>
  );
}
