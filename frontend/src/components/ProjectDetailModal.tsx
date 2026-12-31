import { useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  Calendar,
  CheckCircle2,
  Clock,
  Info,
  ListChecks,
  Users,
} from 'lucide-react';
import { useMarketplace } from '../context/MarketplaceContext';
import { formatDate } from '../utils/format';
import {
  ApplicationStatusBadge,
  CompensationBadge,
  ProjectStatusBadge,
  SkillTag,
} from './Badge';
import { Modal } from './Modal';
import { OrgLogo } from './OrgLogo';

export function ProjectDetailModal() {
  const navigate = useNavigate();
  const {
    selectedProjectId,
    closeProjectDetail,
    getProjectById,
    getOrganizationById,
    currentUser,
    applications,
    getUserApplicationForProject,
    applyToProject,
    canManageProject,
  } = useMarketplace();

  const [message, setMessage] = useState('');
  const [timeline, setTimeline] = useState('1–2 weeks');
  const [portfolioNote, setPortfolioNote] = useState('');
  const [error, setError] = useState('');
  const [showApplyForm, setShowApplyForm] = useState(false);

  const project = selectedProjectId ? getProjectById(selectedProjectId) : undefined;
  const org = project ? getOrganizationById(project.organizationId) : undefined;
  const isManager = project ? canManageProject(project) : false;
  const existingApp = project ? getUserApplicationForProject(project.id) : undefined;
  const projectApps = project ? applications.filter((a) => a.projectId === project.id) : [];

  const handleClose = () => {
    setError('');
    setShowApplyForm(false);
    setMessage('');
    setPortfolioNote('');
    closeProjectDetail();
  };

  const handleApplySubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!project) return;
    if (message.trim().length < 15) {
      setError('Write at least 15 characters.');
      return;
    }
    const result = applyToProject({
      projectId: project.id,
      message,
      proposedTimeline: timeline,
      portfolioNote,
    });
    if (!result.ok) {
      setError(result.error || 'Could not submit application.');
      return;
    }
    setMessage('');
    setPortfolioNote('');
    setError('');
    setShowApplyForm(false);
  };

  const canApply =
    Boolean(project) &&
    !isManager &&
    !existingApp &&
    currentUser.role !== 'admin' &&
    project?.status !== 'Completed';

  return (
    <Modal
      open={Boolean(project)}
      onClose={handleClose}
      title={project?.title ?? 'Project'}
      subtitle={org ? `${org.name} · ${org.type}` : undefined}
      maxWidthClass="max-w-2xl"
      footer={
        project ? (
          <>
            <button
              type="button"
              onClick={handleClose}
              className="rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-2 text-sm font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
            >
              Close
            </button>
            {isManager && (
              <button
                type="button"
                onClick={() => {
                  handleClose();
                  navigate('/my-projects');
                }}
                className="inline-flex items-center gap-1.5 rounded-full bg-[var(--bg-pill-cta)] px-5 py-2 text-sm font-semibold text-[var(--fg-pill-cta)] hover:opacity-90"
              >
                Manage applicants ({projectApps.length})
                <ArrowRight className="h-4 w-4" />
              </button>
            )}
            {canApply && !showApplyForm && (
              <button
                type="button"
                onClick={() => setShowApplyForm(true)}
                className="inline-flex items-center gap-2 rounded-full bg-[var(--bg-pill-cta)] py-2 pl-5 pr-2 text-sm font-semibold text-[var(--fg-pill-cta)] hover:opacity-90"
              >
                Apply
                <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-[var(--bg-pill-cta-icon)] text-[var(--fg-pill-cta-icon)]">
                  <ArrowRight className="h-3.5 w-3.5" />
                </span>
              </button>
            )}
          </>
        ) : undefined
      }
    >
      {project && (
        <div className="space-y-5">
          {/* Organization + Compensation header */}
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-muted)]/60 p-4">
            <div className="flex items-center gap-3">
              <OrgLogo
                name={org?.name ?? 'Org'}
                logoUrl={org?.logoUrl}
                color={org?.logoColor}
                size="md"
              />
              <div>
                <p className="text-sm font-bold text-[var(--text-primary)]">{org?.name}</p>
                <div className="mt-1 flex flex-wrap items-center gap-1.5">
                  <CompensationBadge type={project.compensationType} />
                  <ProjectStatusBadge status={project.status} />
                </div>
              </div>
            </div>
            <p className="text-base font-bold text-[var(--text-primary)] tabular-nums">
              {project.compensationDisplay}
            </p>
          </div>

          {project.compensationType === 'Voluntary' && (
            <div className="flex items-center gap-2 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface-muted)] px-3.5 py-2 text-xs text-[var(--text-secondary)]">
              <Info className="h-4 w-4 shrink-0" />
              <span>Voluntary (unpaid) opportunity.</span>
            </div>
          )}

          {/* Meta */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div className="rounded-xl border border-[var(--border-subtle)] p-3">
              <span className="flex items-center gap-1.5 text-[11px] font-medium text-[var(--text-muted)]">
                <Calendar className="h-3.5 w-3.5" /> Deadline
              </span>
              <p className="mt-1 text-sm font-semibold tabular-nums">{formatDate(project.deadline)}</p>
            </div>
            <div className="rounded-xl border border-[var(--border-subtle)] p-3">
              <span className="flex items-center gap-1.5 text-[11px] font-medium text-[var(--text-muted)]">
                <Clock className="h-3.5 w-3.5" /> Workload
              </span>
              <p className="mt-1 text-sm font-semibold">{project.workload}</p>
            </div>
            <div className="rounded-xl border border-[var(--border-subtle)] p-3">
              <span className="flex items-center gap-1.5 text-[11px] font-medium text-[var(--text-muted)]">
                <Users className="h-3.5 w-3.5" /> Applicants
              </span>
              <p className="mt-1 text-sm font-semibold tabular-nums">{projectApps.length}</p>
            </div>
          </div>

          <div>
            <h2 className="font-display text-sm font-semibold">Overview</h2>
            <p className="mt-1.5 whitespace-pre-line text-sm leading-relaxed text-[var(--text-secondary)]">
              {project.description}
            </p>
          </div>

          {project.deliverables.length > 0 && (
            <div>
              <h2 className="flex items-center gap-1.5 font-display text-sm font-semibold">
                <ListChecks className="h-4 w-4 text-[var(--text-muted)]" /> Deliverables
              </h2>
              <ul className="mt-2 space-y-1.5">
                {project.deliverables.map((item) => (
                  <li key={item} className="flex items-start gap-2 text-sm text-[var(--text-secondary)]">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[var(--accent)]" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          <div>
            <h2 className="font-display text-sm font-semibold">Skills</h2>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {project.requiredSkills.map((skill) => (
                <SkillTag key={skill} label={skill} />
              ))}
            </div>
          </div>

          {existingApp && (
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-emerald-200/80 bg-emerald-50/60 p-3.5 dark:border-lime-400/25 dark:bg-lime-400/8">
              <span className="inline-flex items-center gap-2 text-sm font-semibold text-emerald-800 dark:text-lime-300">
                <CheckCircle2 className="h-4 w-4" />
                Applied on {formatDate(existingApp.appliedAt)}
              </span>
              <ApplicationStatusBadge status={existingApp.status} />
            </div>
          )}

          {canApply && showApplyForm && (
            <form
              onSubmit={handleApplySubmit}
              className="space-y-3.5 rounded-xl border border-[var(--accent)]/40 bg-[var(--accent-soft)]/35 p-4"
            >
              <div className="flex items-center justify-between">
                <h3 className="font-display text-sm font-bold">Apply as {currentUser.name}</h3>
                <button
                  type="button"
                  onClick={() => setShowApplyForm(false)}
                  className="text-xs font-medium text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                >
                  Cancel
                </button>
              </div>
              <textarea
                rows={3}
                value={message}
                onChange={(e) => {
                  setMessage(e.target.value);
                  if (error) setError('');
                }}
                placeholder="Brief pitch & relevant experience..."
                className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2 text-sm focus:border-[var(--accent)] focus:outline-none"
                required
              />
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <input
                  type="text"
                  value={timeline}
                  onChange={(e) => setTimeline(e.target.value)}
                  placeholder="Timeline (e.g. 10 days)"
                  aria-label="Estimated timeline"
                  className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2 text-sm focus:border-[var(--accent)] focus:outline-none"
                />
                <input
                  type="text"
                  value={portfolioNote}
                  onChange={(e) => setPortfolioNote(e.target.value)}
                  placeholder="Portfolio link (optional)"
                  aria-label="Portfolio link"
                  className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2 text-sm focus:border-[var(--accent)] focus:outline-none"
                />
              </div>
              {error && <p className="text-xs font-medium text-rose-600 dark:text-rose-400">{error}</p>}
              <div className="flex justify-end">
                <button
                  type="submit"
                  className="inline-flex items-center gap-1.5 rounded-full bg-[var(--bg-pill-cta)] px-5 py-2 text-sm font-semibold text-[var(--fg-pill-cta)]"
                >
                  Submit application
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </form>
          )}
        </div>
      )}
    </Modal>
  );
}
