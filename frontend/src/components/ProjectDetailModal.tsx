import { useState, type ChangeEvent, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  Calendar,
  CheckCircle2,
  Clock,
  ExternalLink,
  Info,
  ListChecks,
  Paperclip,
  RotateCcw,
  ShieldAlert,
  ShieldCheck,
  Star,
  Trash2,
  Upload,
  Users,
} from 'lucide-react';
import { useMarketplace } from '../context/MarketplaceContext';
import type { WorkAttachment } from '../types/marketplace';
import { formatDate, formatShortDate } from '../utils/format';
import {
  ApplicationStatusBadge,
  CompensationBadge,
  ProjectStatusBadge,
  SkillTag,
  SuspendedBadge,
} from './Badge';
import { Modal } from './Modal';
import { OrgLogo } from './OrgLogo';

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function ProjectDetailModal() {
  const navigate = useNavigate();
  const {
    selectedProjectId,
    closeProjectDetail,
    getProjectById,
    getOrganizationById,
    getUserById,
    currentUser,
    applications,
    getUserApplicationForProject,
    applyToProject,
    submitProjectWork,
    requestProjectRework,
    acceptAndCompleteProject,
    canManageProject,
    openSuspendModal,
    openOrganizationDetail,
  } = useMarketplace();

  // Apply form state
  const [message, setMessage] = useState('');
  const [timeline, setTimeline] = useState('1–2 weeks');
  const [portfolioNote, setPortfolioNote] = useState('');
  const [error, setError] = useState('');
  const [showApplyForm, setShowApplyForm] = useState(false);

  // Submission state (collaborator)
  const [workNote, setWorkNote] = useState('');
  const [attachments, setAttachments] = useState<WorkAttachment[]>([]);
  const [linkInput, setLinkInput] = useState('');
  const [workError, setWorkError] = useState('');

  // Review state (publisher)
  const [reviewMode, setReviewMode] = useState<'none' | 'accept' | 'rework'>('none');
  const [rating, setRating] = useState(5);
  const [reviewComment, setReviewComment] = useState('');
  const [reworkReason, setReworkReason] = useState('');
  const [reviewError, setReviewError] = useState('');

  const project = selectedProjectId ? getProjectById(selectedProjectId) : undefined;
  const org = project ? getOrganizationById(project.organizationId) : undefined;
  const isManager = project ? canManageProject(project) : false;
  const isCollaborator = project ? project.acceptedApplicantIds.includes(currentUser.id) : false;
  const isSuspended = Boolean(project?.suspension?.suspended);
  const existingApp = project ? getUserApplicationForProject(project.id) : undefined;
  const projectApps = project ? applications.filter((a) => a.projectId === project.id) : [];
  const submitter = project?.submission ? getUserById(project.submission.submittedByUserId) : undefined;

  const handleClose = () => {
    setError('');
    setWorkError('');
    setReviewError('');
    setShowApplyForm(false);
    setReviewMode('none');
    setMessage('');
    setPortfolioNote('');
    setWorkNote('');
    setAttachments([]);
    setLinkInput('');
    setReworkReason('');
    setReviewComment('');
    closeProjectDetail();
  };

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? []);
    if (files.length === 0) return;
    const mapped: WorkAttachment[] = files.map((file) => ({
      id: `att-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      name: file.name,
      sizeLabel: formatBytes(file.size),
    }));
    setAttachments((prev) => [...prev, ...mapped]);
    e.target.value = '';
  };

  const handleAddLink = () => {
    const raw = linkInput.trim();
    if (!raw) return;
    const url = raw.startsWith('http') ? raw : `https://${raw}`;
    setAttachments((prev) => [
      ...prev,
      {
        id: `att-${Date.now()}`,
        name: raw.replace(/^https?:\/\//, ''),
        url,
      },
    ]);
    setLinkInput('');
  };

  const handleSubmitWork = async (e: FormEvent) => {
    e.preventDefault();
    if (!project) return;
    const res = await submitProjectWork({
      projectId: project.id,
      note: workNote,
      attachments,
    });
    if (!res.ok) {
      setWorkError(res.error || 'Could not submit work.');
      return;
    }
    setWorkNote('');
    setAttachments([]);
    setLinkInput('');
    setWorkError('');
  };

  const handleApplySubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!project) return;
    if (message.trim().length < 15) {
      setError('Write at least 15 characters.');
      return;
    }
    const result = await applyToProject({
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

  const handleAcceptWork = async (e: FormEvent) => {
    e.preventDefault();
    if (!project) return;
    const res = await acceptAndCompleteProject(project.id, rating, reviewComment);
    if (!res.ok) {
      setReviewError(res.error || 'Failed to complete project.');
      return;
    }
    setReviewMode('none');
    setReviewComment('');
    setReviewError('');
  };

  const handleReworkSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!project) return;
    const res = await requestProjectRework(project.id, reworkReason);
    if (!res.ok) {
      setReviewError(res.error || 'Enter rework reason.');
      return;
    }
    setReviewMode('none');
    setReworkReason('');
    setReviewError('');
  };

  const canApply =
    Boolean(project) &&
    !isManager &&
    !existingApp &&
    !isSuspended &&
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
            {currentUser.role === 'admin' && (
              <button
                type="button"
                onClick={() => {
                  openSuspendModal({
                    entityType: 'project',
                    entityId: project.id,
                    entityName: project.title,
                    currentlySuspended: isSuspended,
                  });
                }}
                className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-sm font-semibold transition ${
                  isSuspended
                    ? 'bg-[var(--bg-pill-cta)] text-[var(--fg-pill-cta)]'
                    : 'bg-rose-600 text-white hover:bg-rose-700'
                }`}
              >
                {isSuspended ? <ShieldCheck className="h-4 w-4" /> : <ShieldAlert className="h-4 w-4" />}
                {isSuspended ? 'Restore' : 'Suspend'}
              </button>
            )}
            {isManager && currentUser.role !== 'admin' && (
              <button
                type="button"
                onClick={() => {
                  handleClose();
                  navigate('/applications');
                }}
                className="inline-flex items-center gap-1.5 rounded-full bg-[var(--bg-pill-cta)] px-5 py-2 text-sm font-semibold text-[var(--fg-pill-cta)] hover:opacity-90"
              >
                Applications ({projectApps.length})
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
          {isSuspended && (
            <div className="flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs text-rose-800 dark:border-rose-500/30 dark:bg-rose-500/15 dark:text-rose-200">
              <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0" />
              <span>
                <strong>Suspended:</strong> {project.suspension?.reason || 'Policy review'}
              </span>
            </div>
          )}

          {/* Organization + Compensation header */}
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-muted)] p-4">
            <div className="flex items-center gap-3">
              {org ? (
                <button
                  type="button"
                  onClick={() => openOrganizationDetail(org.id)}
                  className="shrink-0 cursor-pointer rounded-xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
                  aria-label={`View ${org.name} details`}
                >
                  <OrgLogo name={org.name} logoUrl={org.logoUrl} color={org.logoColor} size="md" />
                </button>
              ) : (
                <OrgLogo name="Org" size="md" />
              )}
              <div>
                {org ? (
                  <button
                    type="button"
                    onClick={() => openOrganizationDetail(org.id)}
                    className="cursor-pointer text-left text-sm font-bold text-[var(--text-primary)] underline-offset-2 transition hover:text-[var(--accent)] hover:underline"
                  >
                    {org.name}
                  </button>
                ) : (
                  <p className="text-sm font-bold text-[var(--text-primary)]">Organization</p>
                )}
                <div className="mt-1 flex flex-wrap items-center gap-1.5">
                  <CompensationBadge type={project.compensationType} />
                  <ProjectStatusBadge status={project.status} />
                  {isSuspended && <SuspendedBadge />}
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

          {/* ====== WORK SUBMISSION VIEW (Publisher, Collaborator, Admin) ====== */}
          {project.submission && (
            <section className="rounded-2xl border border-[var(--border-strong)] bg-[var(--bg-surface-muted)] p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Paperclip className="h-4 w-4 text-[var(--accent)]" />
                  <h3 className="font-display text-sm font-bold text-[var(--text-primary)]">
                    Submitted Work
                  </h3>
                </div>
                <span
                  className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${
                    project.submission.status === 'Approved'
                      ? 'border-[#B4F14C]/70 bg-[#ECF9D2] text-[#2B4A00] dark:border-lime-400/30 dark:bg-lime-400/15 dark:text-lime-300'
                      : project.submission.status === 'Rework Requested'
                        ? 'border-amber-200 bg-amber-50 text-amber-800 dark:border-amber-500/30 dark:bg-amber-500/15 dark:text-amber-300'
                        : 'border-[var(--border-strong)] bg-[var(--bg-surface)] text-[var(--text-primary)]'
                  }`}
                >
                  {project.submission.status}
                </span>
              </div>

              <p className="mt-1 text-xs text-[var(--text-muted)]">
                By {submitter?.name ?? 'Collaborator'} · {formatShortDate(project.submission.submittedAt)}
              </p>

              {project.submission.note && (
                <p className="mt-2.5 text-sm leading-relaxed text-[var(--text-secondary)]">
                  {project.submission.note}
                </p>
              )}

              {project.submission.attachments.length > 0 && (
                <div className="mt-3 space-y-1.5">
                  {project.submission.attachments.map((att) => (
                    <div
                      key={att.id}
                      className="flex items-center justify-between gap-2 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2 text-xs"
                    >
                      <span className="inline-flex min-w-0 items-center gap-2 truncate font-medium text-[var(--text-primary)]">
                        <Paperclip className="h-3.5 w-3.5 shrink-0 text-[var(--text-muted)]" />
                        <span className="truncate">{att.name}</span>
                        {att.sizeLabel && (
                          <span className="shrink-0 text-[var(--text-muted)]">{att.sizeLabel}</span>
                        )}
                      </span>
                      {att.url && (
                        <a
                          href={att.url}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex shrink-0 items-center gap-1 font-semibold text-[var(--accent)] hover:underline"
                        >
                          Open <ExternalLink className="h-3 w-3" />
                        </a>
                      )}
                    </div>
                  ))}
                </div>
              )}

              {project.submission.status === 'Rework Requested' && project.submission.reworkReason && (
                <div className="mt-3 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-900 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-200">
                  <strong>Rework note:</strong> {project.submission.reworkReason}
                </div>
              )}

              {project.submission.status === 'Approved' && typeof project.submission.rating === 'number' && (
                <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-lg border border-[#B4F14C]/60 bg-[#ECF9D2] px-3 py-2 text-xs text-[#2B4A00] dark:border-lime-400/25 dark:bg-lime-400/10 dark:text-lime-200">
                  <span className="inline-flex items-center gap-1 font-bold">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star
                        key={i}
                        className={`h-3.5 w-3.5 ${
                          i < (project.submission?.rating ?? 0)
                            ? 'fill-amber-400 text-amber-400'
                            : 'text-stone-400'
                        }`}
                      />
                    ))}
                    <span className="ml-1 tabular-nums">{project.submission.rating}/5</span>
                  </span>
                  {project.submission.reviewComment && (
                    <span>“{project.submission.reviewComment}”</span>
                  )}
                </div>
              )}

              {/* Publisher Review Actions */}
              {isManager &&
                currentUser.role !== 'admin' &&
                project.status !== 'Completed' &&
                project.submission.status === 'Submitted' && (
                  <div className="mt-4 border-t border-[var(--border-subtle)] pt-3">
                    {reviewMode === 'none' && (
                      <div className="flex flex-wrap gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            setReviewMode('accept');
                            setReviewError('');
                          }}
                          className="inline-flex items-center gap-1.5 rounded-full bg-[var(--bg-pill-cta)] px-4 py-1.5 text-xs font-semibold text-[var(--fg-pill-cta)] hover:opacity-90"
                        >
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          Accept & Complete
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setReviewMode('rework');
                            setReviewError('');
                          }}
                          className="inline-flex items-center gap-1.5 rounded-full border border-amber-300 bg-amber-50 px-4 py-1.5 text-xs font-semibold text-amber-800 hover:bg-amber-100 dark:border-amber-500/30 dark:bg-amber-500/15 dark:text-amber-300"
                        >
                          <RotateCcw className="h-3.5 w-3.5" />
                          Request Rework
                        </button>
                      </div>
                    )}

                    {reviewMode === 'accept' && (
                      <form onSubmit={handleAcceptWork} className="space-y-3">
                        <div>
                          <span className="block text-xs font-semibold text-[var(--text-primary)]">
                            Rate collaborator (out of 5)
                          </span>
                          <div className="mt-1.5 flex items-center gap-1">
                            {[1, 2, 3, 4, 5].map((starVal) => (
                              <button
                                key={starVal}
                                type="button"
                                onClick={() => setRating(starVal)}
                                aria-label={`Rate ${starVal} out of 5`}
                                className="rounded p-0.5 transition hover:scale-110"
                              >
                                <Star
                                  className={`h-6 w-6 ${
                                    starVal <= rating
                                      ? 'fill-amber-400 text-amber-400'
                                      : 'text-[var(--border-strong)]'
                                  }`}
                                />
                              </button>
                            ))}
                            <span className="ml-2 text-xs font-bold tabular-nums">{rating}/5</span>
                          </div>
                        </div>
                        <input
                          type="text"
                          value={reviewComment}
                          onChange={(e) => setReviewComment(e.target.value)}
                          placeholder="Short review comment (optional)"
                          className="h-9 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 text-xs focus:border-[var(--accent)] focus:outline-none"
                        />
                        {reviewError && <p className="text-xs text-rose-600">{reviewError}</p>}
                        <div className="flex gap-2">
                          <button
                            type="submit"
                            className="rounded-full bg-[var(--bg-pill-cta)] px-4 py-1.5 text-xs font-semibold text-[var(--fg-pill-cta)]"
                          >
                            Confirm & Complete
                          </button>
                          <button
                            type="button"
                            onClick={() => setReviewMode('none')}
                            className="rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-1.5 text-xs font-medium"
                          >
                            Cancel
                          </button>
                        </div>
                      </form>
                    )}

                    {reviewMode === 'rework' && (
                      <form onSubmit={handleReworkSubmit} className="space-y-2.5">
                        <textarea
                          rows={2}
                          value={reworkReason}
                          onChange={(e) => setReworkReason(e.target.value)}
                          placeholder="Explain what needs revision..."
                          className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2 text-xs focus:border-[var(--accent)] focus:outline-none"
                        />
                        {reviewError && <p className="text-xs text-rose-600">{reviewError}</p>}
                        <div className="flex gap-2">
                          <button
                            type="submit"
                            className="rounded-full bg-amber-600 px-4 py-1.5 text-xs font-semibold text-white hover:bg-amber-700"
                          >
                            Send rework request
                          </button>
                          <button
                            type="button"
                            onClick={() => setReviewMode('none')}
                            className="rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-1.5 text-xs font-medium"
                          >
                            Cancel
                          </button>
                        </div>
                      </form>
                    )}
                  </div>
                )}
            </section>
          )}

          {/* ====== COLLABORATOR SUBMISSION FORM ====== */}
          {isCollaborator &&
            project.status !== 'Completed' &&
            (!project.submission || project.submission.status === 'Rework Requested') && (
              <form
                onSubmit={handleSubmitWork}
                className="space-y-3 rounded-2xl border border-[var(--accent)]/40 bg-[var(--accent-soft)] p-4"
              >
                <div className="flex items-center gap-2">
                  <Upload className="h-4 w-4 text-[var(--accent)]" />
                  <h3 className="font-display text-sm font-bold text-[var(--text-primary)]">
                    {project.submission?.status === 'Rework Requested'
                      ? 'Resubmit deliverables'
                      : 'Submit deliverables'}
                  </h3>
                </div>

                <textarea
                  rows={2}
                  value={workNote}
                  onChange={(e) => {
                    setWorkNote(e.target.value);
                    if (workError) setWorkError('');
                  }}
                  placeholder="Delivery note or summary..."
                  className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2 text-sm text-[var(--text-primary)] focus:border-[var(--accent)] focus:outline-none"
                />

                <div className="flex flex-wrap items-center gap-2">
                  <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3.5 py-1.5 text-xs font-semibold text-[var(--text-primary)] hover:bg-[var(--bg-surface-muted)]">
                    <Paperclip className="h-3.5 w-3.5" />
                    Attach file
                    <input
                      type="file"
                      multiple
                      onChange={handleFileChange}
                      className="sr-only"
                    />
                  </label>
                  <div className="flex min-w-[180px] flex-1 gap-1.5">
                    <input
                      type="text"
                      value={linkInput}
                      onChange={(e) => setLinkInput(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          handleAddLink();
                        }
                      }}
                      placeholder="Or paste link (Drive / Figma / GitHub)"
                      className="h-8 flex-1 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 text-xs focus:border-[var(--accent)] focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={handleAddLink}
                      className="rounded-full border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3 text-xs font-semibold"
                    >
                      Add
                    </button>
                  </div>
                </div>

                {attachments.length > 0 && (
                  <div className="space-y-1.5">
                    {attachments.map((att) => (
                      <div
                        key={att.id}
                        className="flex items-center justify-between gap-2 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-1.5 text-xs"
                      >
                        <span className="truncate font-medium">
                          {att.name} {att.sizeLabel ? `(${att.sizeLabel})` : ''}
                        </span>
                        <button
                          type="button"
                          onClick={() => setAttachments((prev) => prev.filter((x) => x.id !== att.id))}
                          aria-label={`Remove ${att.name}`}
                          className="text-[var(--text-muted)] hover:text-rose-500"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}

                {workError && <p className="text-xs font-medium text-rose-600">{workError}</p>}

                <div className="flex justify-end">
                  <button
                    type="submit"
                    className="inline-flex items-center gap-1.5 rounded-full bg-[var(--bg-pill-cta)] px-5 py-2 text-xs font-semibold text-[var(--fg-pill-cta)] hover:opacity-90"
                  >
                    <Upload className="h-3.5 w-3.5" />
                    Submit work
                  </button>
                </div>
              </form>
            )}

          {existingApp && !isCollaborator && (
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#B4F14C]/60 bg-[#ECF9D2] p-3.5 dark:border-lime-400/25 dark:bg-lime-400/10">
              <span className="inline-flex items-center gap-2 text-sm font-semibold text-[#2B4A00] dark:text-lime-300">
                <CheckCircle2 className="h-4 w-4" />
                Applied on {formatDate(existingApp.appliedAt)}
              </span>
              <ApplicationStatusBadge status={existingApp.status} />
            </div>
          )}

          {canApply && showApplyForm && (
            <form
              onSubmit={handleApplySubmit}
              className="space-y-3.5 rounded-xl border border-[var(--accent)]/40 bg-[var(--accent-soft)] p-4"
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
