import { useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  Banknote,
  Building2,
  HeartHandshake,
  Layers,
  Plus,
  Repeat2,
} from 'lucide-react';
import { useMarketplace } from '../context/MarketplaceContext';
import { PROJECT_CATEGORIES } from '../data/seed';
import type { CompensationType, ProjectCategory } from '../types/marketplace';
import { Modal } from './Modal';
import { OrgLogo } from './OrgLogo';

const COMP_OPTIONS: Array<{
  value: CompensationType;
  label: string;
  icon: typeof Banknote;
}> = [
  { value: 'Monetary', label: 'Monetary', icon: Banknote },
  { value: 'Barter', label: 'Barter', icon: Repeat2 },
  { value: 'Hybrid', label: 'Hybrid', icon: Layers },
  { value: 'Voluntary', label: 'Voluntary', icon: HeartHandshake },
];

export function PostProjectModal() {
  const { isPostProjectOpen, postProjectDefaultOrgId, closePostProject, myOrganizations } =
    useMarketplace();

  return (
    <Modal
      open={isPostProjectOpen}
      onClose={closePostProject}
      title="Post a Project"
      maxWidthClass="max-w-2xl"
    >
      <PostProjectInner
        key={`${isPostProjectOpen ? 'open' : 'closed'}-${postProjectDefaultOrgId ?? ''}-${myOrganizations.length}`}
        defaultOrgId={postProjectDefaultOrgId ?? myOrganizations[0]?.id ?? ''}
        onClose={closePostProject}
      />
    </Modal>
  );
}

function PostProjectInner({
  defaultOrgId,
  onClose,
}: {
  defaultOrgId: string;
  onClose: () => void;
}) {
  const navigate = useNavigate();
  const { myOrganizations, createProject, openCreateOrganization } = useMarketplace();

  const [organizationId, setOrganizationId] = useState(defaultOrgId);
  const [title, setTitle] = useState('');
  const [summary, setSummary] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState<ProjectCategory>('Web Development');
  const [skillsInput, setSkillsInput] = useState('');
  const [deliverablesInput, setDeliverablesInput] = useState('');
  const [deadline, setDeadline] = useState('2027-01-30');
  const [workload, setWorkload] = useState('~10–15 hours over 2 weeks');
  const [compType, setCompType] = useState<CompensationType>('Monetary');
  const [compAmount, setCompAmount] = useState('3500');
  const [compExchange, setCompExchange] = useState('');
  const [error, setError] = useState('');

  if (myOrganizations.length === 0) {
    return (
      <div className="flex flex-col items-center py-8 text-center">
        <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface-muted)] text-[var(--text-muted)]">
          <Building2 className="h-5 w-5" />
        </div>
        <h2 className="mt-4 font-display text-base font-bold text-[var(--text-primary)]">
          Create an organization first
        </h2>
        <p className="mt-1 max-w-xs text-sm text-[var(--text-muted)]">
          Projects must be published under an organization.
        </p>
        <div className="mt-5 flex items-center gap-2.5">
          <button
            type="button"
            onClick={onClose}
            className="rounded-full border border-[var(--border-subtle)] px-4 py-2 text-sm font-medium text-[var(--text-secondary)]"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={() => {
              onClose();
              openCreateOrganization();
            }}
            className="inline-flex items-center gap-1.5 rounded-full bg-[var(--bg-pill-cta)] px-5 py-2 text-sm font-semibold text-[var(--fg-pill-cta)]"
          >
            <Plus className="h-4 w-4" />
            Create organization
          </button>
        </div>
      </div>
    );
  }

  const selectedOrg = myOrganizations.find((o) => o.id === organizationId) ?? myOrganizations[0];

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!selectedOrg) {
      setError('Select an organization.');
      return;
    }
    if (title.trim().length < 5) {
      setError('Enter a project title (at least 5 characters).');
      return;
    }
    if (description.trim().length < 15) {
      setError('Add a project description.');
      return;
    }
    const skills = skillsInput
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    if (skills.length === 0) {
      setError('Add at least one skill.');
      return;
    }
    if (compType === 'Monetary' && (!Number(compAmount) || Number(compAmount) <= 0)) {
      setError('Enter a valid BDT amount.');
      return;
    }
    if (compType === 'Barter' && compExchange.trim().length < 3) {
      setError('Describe the exchange offered.');
      return;
    }
    if (
      compType === 'Hybrid' &&
      (!Number(compAmount) || Number(compAmount) <= 0 || compExchange.trim().length < 3)
    ) {
      setError('Enter both cash amount and exchange perk.');
      return;
    }

    const deliverables = deliverablesInput
      .split('\n')
      .map((d) => d.trim())
      .filter(Boolean);

    const res = await createProject({
      title,
      organizationId: selectedOrg.id,
      summary: summary.trim() || description.trim().slice(0, 110),
      description,
      category,
      requiredSkills: skills,
      deliverables: deliverables.length > 0 ? deliverables : ['Final agreed deliverables'],
      deadline,
      workload,
      compensationType: compType,
      compensationAmount: compType === 'Monetary' || compType === 'Hybrid' ? Number(compAmount) : undefined,
      compensationExchange: compType === 'Barter' || compType === 'Hybrid' ? compExchange : undefined,
    });

    if (!res.ok) {
      setError(res.error || 'Could not publish project.');
      return;
    }

    onClose();
    navigate('/explore');
  };

  const inputClass =
    'mt-1.5 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent)] focus:outline-none';

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {/* Organization Selector */}
      <div>
        <span className="block text-xs font-semibold text-[var(--text-primary)]">
          Publish under organization *
        </span>
        <div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-2">
          {myOrganizations.map((org) => {
            const active = selectedOrg?.id === org.id;
            return (
              <button
                key={org.id}
                type="button"
                onClick={() => setOrganizationId(org.id)}
                className={`flex items-center gap-2.5 rounded-xl border p-2.5 text-left transition ${
                  active
                    ? 'border-[var(--accent)] bg-[var(--accent-soft)]'
                    : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] hover:border-[var(--border-strong)]'
                }`}
              >
                <OrgLogo name={org.name} logoUrl={org.logoUrl} color={org.logoColor} size="sm" />
                <div className="min-w-0">
                  <p className="truncate text-xs font-bold text-[var(--text-primary)]">{org.name}</p>
                  <p className="truncate text-[11px] text-[var(--text-muted)]">{org.type}</p>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      <div>
        <label htmlFor="pp-title" className="block text-xs font-semibold text-[var(--text-primary)]">
          Title *
        </label>
        <input
          id="pp-title"
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="e.g. Campus Apparel Product Shoot"
          className={inputClass}
        />
      </div>

      <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
        <div>
          <label htmlFor="pp-category" className="block text-xs font-semibold text-[var(--text-primary)]">
            Category
          </label>
          <select
            id="pp-category"
            value={category}
            onChange={(e) => setCategory(e.target.value as ProjectCategory)}
            className={inputClass}
          >
            {PROJECT_CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="pp-deadline" className="block text-xs font-semibold text-[var(--text-primary)]">
            Deadline *
          </label>
          <input
            id="pp-deadline"
            type="date"
            value={deadline}
            onChange={(e) => setDeadline(e.target.value)}
            className={inputClass}
          />
        </div>
      </div>

      <div>
        <label htmlFor="pp-desc" className="block text-xs font-semibold text-[var(--text-primary)]">
          Description *
        </label>
        <textarea
          id="pp-desc"
          rows={3}
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          className={inputClass}
        />
      </div>

      <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
        <div>
          <label htmlFor="pp-skills" className="block text-xs font-semibold text-[var(--text-primary)]">
            Skills * (comma-separated)
          </label>
          <input
            id="pp-skills"
            type="text"
            value={skillsInput}
            onChange={(e) => setSkillsInput(e.target.value)}
            placeholder="React, UI/UX"
            className={inputClass}
          />
        </div>
        <div>
          <label htmlFor="pp-workload" className="block text-xs font-semibold text-[var(--text-primary)]">
            Workload
          </label>
          <input
            id="pp-workload"
            type="text"
            value={workload}
            onChange={(e) => setWorkload(e.target.value)}
            className={inputClass}
          />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
        <div>
          <label htmlFor="pp-summary" className="block text-xs font-semibold text-[var(--text-primary)]">
            Card summary
          </label>
          <input
            id="pp-summary"
            type="text"
            value={summary}
            onChange={(e) => setSummary(e.target.value)}
            placeholder="Optional"
            className={inputClass}
          />
        </div>
        <div>
          <label htmlFor="pp-deliv" className="block text-xs font-semibold text-[var(--text-primary)]">
            Deliverables (one per line)
          </label>
          <textarea
            id="pp-deliv"
            rows={1}
            value={deliverablesInput}
            onChange={(e) => setDeliverablesInput(e.target.value)}
            placeholder="Optional"
            className={inputClass}
          />
        </div>
      </div>

      <div>
        <span className="block text-xs font-semibold text-[var(--text-primary)]">Compensation *</span>
        <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-4">
          {COMP_OPTIONS.map((opt) => {
            const Icon = opt.icon;
            const active = compType === opt.value;
            return (
              <button
                key={opt.value}
                type="button"
                onClick={() => {
                  setCompType(opt.value);
                  setError('');
                }}
                className={`flex items-center justify-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-semibold transition ${
                  active
                    ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent-soft-fg)]'
                    : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:border-[var(--border-strong)]'
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                {opt.label}
              </button>
            );
          })}
        </div>

        <div className="mt-2.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-muted)] p-3">
          {compType === 'Monetary' && (
            <div className="relative sm:w-56">
              <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-xs font-bold text-[var(--text-muted)]">
                BDT ৳
              </span>
              <input
                type="number"
                min={100}
                step={100}
                value={compAmount}
                onChange={(e) => setCompAmount(e.target.value)}
                placeholder="Amount"
                aria-label="Budget amount in BDT"
                className="h-9 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] pl-14 pr-3 text-sm tabular-nums focus:border-[var(--accent)] focus:outline-none"
              />
            </div>
          )}
          {compType === 'Barter' && (
            <input
              type="text"
              value={compExchange}
              onChange={(e) => setCompExchange(e.target.value)}
              placeholder="Product or service offered"
              aria-label="Product or service exchange"
              className="h-9 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 text-sm focus:border-[var(--accent)] focus:outline-none"
            />
          )}
          {compType === 'Hybrid' && (
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              <div className="relative">
                <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-xs font-bold text-[var(--text-muted)]">
                  BDT ৳
                </span>
                <input
                  type="number"
                  min={100}
                  step={100}
                  value={compAmount}
                  onChange={(e) => setCompAmount(e.target.value)}
                  placeholder="Amount"
                  aria-label="Cash amount in BDT"
                  className="h-9 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] pl-14 pr-3 text-sm tabular-nums focus:border-[var(--accent)] focus:outline-none"
                />
              </div>
              <input
                type="text"
                value={compExchange}
                onChange={(e) => setCompExchange(e.target.value)}
                placeholder="Product or perk"
                aria-label="Additional product or perk"
                className="h-9 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 text-sm focus:border-[var(--accent)] focus:outline-none"
              />
            </div>
          )}
          {compType === 'Voluntary' && (
            <p className="text-xs text-[var(--text-secondary)]">Unpaid / voluntary project.</p>
          )}
        </div>
      </div>

      {error && (
        <p className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-300">
          {error}
        </p>
      )}

      <div className="flex justify-end gap-2.5 border-t border-[var(--border-subtle)] pt-4">
        <button
          type="button"
          onClick={onClose}
          className="rounded-full border border-[var(--border-subtle)] px-4 py-2 text-sm font-medium text-[var(--text-secondary)]"
        >
          Cancel
        </button>
        <button
          type="submit"
          className="inline-flex items-center gap-2 rounded-full bg-[var(--bg-pill-cta)] py-2 pl-5 pr-2 text-sm font-semibold text-[var(--fg-pill-cta)] transition hover:opacity-90"
        >
          Publish
          <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-[var(--bg-pill-cta-icon)] text-[var(--fg-pill-cta-icon)]">
            <ArrowRight className="h-3.5 w-3.5" />
          </span>
        </button>
      </div>
    </form>
  );
}
