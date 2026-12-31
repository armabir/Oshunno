import { useState, type FormEvent } from 'react';
import { ArrowRight } from 'lucide-react';
import { useMarketplace } from '../context/MarketplaceContext';
import { ORGANIZATION_TYPES } from '../data/seed';
import type { Organization, OrganizationType } from '../types/marketplace';
import { Modal } from './Modal';
import { OrgLogo } from './OrgLogo';

const LOGO_COLORS = [
  '#15803D',
  '#0F766E',
  '#1E293B',
  '#3F6212',
  '#BE185D',
  '#9A3412',
  '#4D7C0F',
  '#059669',
];

export function OrganizationFormModal() {
  const { isOrgModalOpen, editingOrganizationId, getOrganizationById, closeOrgModal } =
    useMarketplace();
  const editingOrg = editingOrganizationId ? getOrganizationById(editingOrganizationId) : undefined;

  return (
    <Modal
      open={isOrgModalOpen}
      onClose={closeOrgModal}
      title={editingOrg ? 'Edit Organization' : 'Create Organization'}
      maxWidthClass="max-w-xl"
    >
      <OrganizationFormInner
        key={editingOrg?.id ?? (isOrgModalOpen ? 'create-open' : 'create-closed')}
        existing={editingOrg}
        onDone={closeOrgModal}
      />
    </Modal>
  );
}

function OrganizationFormInner({
  existing,
  onDone,
}: {
  existing?: Organization;
  onDone: () => void;
}) {
  const { currentUser, createOrganization, updateOrganization } = useMarketplace();

  const [name, setName] = useState(existing?.name ?? '');
  const [type, setType] = useState<OrganizationType>(existing?.type ?? ORGANIZATION_TYPES[0]);
  const [logoUrl, setLogoUrl] = useState(existing?.logoUrl ?? '');
  const [logoColor, setLogoColor] = useState(existing?.logoColor ?? '#15803D');
  const [description, setDescription] = useState(existing?.description ?? '');
  const [website, setWebsite] = useState(existing?.website ?? '');
  const [socialLink, setSocialLink] = useState(existing?.socialLink ?? '');
  const [universityAffiliation, setUniversityAffiliation] = useState(
    existing?.universityAffiliation ?? ''
  );
  const [location, setLocation] = useState(existing?.location ?? currentUser.location);
  const [contactEmail, setContactEmail] = useState(existing?.contactEmail ?? currentUser.email);
  const [error, setError] = useState('');

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (name.trim().length < 2) {
      setError('Enter an organization name.');
      return;
    }
    if (description.trim().length < 10) {
      setError('Add a short description.');
      return;
    }

    const payload = {
      name,
      type,
      logoUrl,
      logoColor,
      description,
      website,
      socialLink,
      universityAffiliation,
      location,
      contactEmail,
    };

    const res = existing
      ? await updateOrganization(existing.id, payload)
      : await createOrganization(payload);
    if (!res.ok) {
      setError(res.error || 'Could not save organization.');
      return;
    }
    onDone();
  };

  const inputClass =
    'mt-1.5 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent)] focus:outline-none';

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="flex items-center gap-4 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-muted)]/50 p-3.5">
        <OrgLogo name={name || 'Org'} logoUrl={logoUrl.trim() || undefined} color={logoColor} size="lg" />
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap gap-1.5">
            {LOGO_COLORS.map((hex) => (
              <button
                key={hex}
                type="button"
                aria-label={`Select color ${hex}`}
                onClick={() => setLogoColor(hex)}
                className={`h-6 w-6 rounded-full border-2 transition ${
                  logoColor === hex ? 'scale-110 border-[var(--text-primary)]' : 'border-transparent'
                }`}
                style={{ backgroundColor: hex }}
              />
            ))}
          </div>
          <input
            type="url"
            value={logoUrl}
            onChange={(e) => setLogoUrl(e.target.value)}
            placeholder="Logo image URL (optional)"
            className="mt-2 h-8 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 text-xs text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent)] focus:outline-none"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
        <div>
          <label htmlFor="org-name" className="block text-xs font-semibold text-[var(--text-primary)]">
            Organization name *
          </label>
          <input
            id="org-name"
            type="text"
            autoFocus
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g. ThreadLab"
            className={inputClass}
          />
        </div>

        <div>
          <label htmlFor="org-type" className="block text-xs font-semibold text-[var(--text-primary)]">
            Type *
          </label>
          <select
            id="org-type"
            value={type}
            onChange={(e) => setType(e.target.value as OrganizationType)}
            className={inputClass}
          >
            {ORGANIZATION_TYPES.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div>
        <label htmlFor="org-desc" className="block text-xs font-semibold text-[var(--text-primary)]">
          Description *
        </label>
        <textarea
          id="org-desc"
          rows={3}
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="What does this organization do?"
          className={inputClass}
        />
      </div>

      <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
        <div>
          <label htmlFor="org-web" className="block text-xs font-semibold text-[var(--text-primary)]">
            Website
          </label>
          <input
            id="org-web"
            type="text"
            value={website}
            onChange={(e) => setWebsite(e.target.value)}
            placeholder="https://..."
            className={inputClass}
          />
        </div>

        <div>
          <label htmlFor="org-social" className="block text-xs font-semibold text-[var(--text-primary)]">
            Social link
          </label>
          <input
            id="org-social"
            type="text"
            value={socialLink}
            onChange={(e) => setSocialLink(e.target.value)}
            placeholder="Instagram / Facebook URL"
            className={inputClass}
          />
        </div>

        <div>
          <label htmlFor="org-email" className="block text-xs font-semibold text-[var(--text-primary)]">
            Contact email
          </label>
          <input
            id="org-email"
            type="email"
            value={contactEmail}
            onChange={(e) => setContactEmail(e.target.value)}
            className={inputClass}
          />
        </div>

        <div>
          <label htmlFor="org-loc" className="block text-xs font-semibold text-[var(--text-primary)]">
            Location
          </label>
          <input
            id="org-loc"
            type="text"
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            className={inputClass}
          />
        </div>
      </div>

      <div>
        <label htmlFor="org-uni" className="block text-xs font-semibold text-[var(--text-primary)]">
          University affiliation
        </label>
        <input
          id="org-uni"
          type="text"
          value={universityAffiliation}
          onChange={(e) => setUniversityAffiliation(e.target.value)}
          placeholder="Optional"
          className={inputClass}
        />
      </div>

      {error && (
        <p className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-300">
          {error}
        </p>
      )}

      <div className="flex items-center justify-end gap-2.5 border-t border-[var(--border-subtle)] pt-4">
        <button
          type="button"
          onClick={onDone}
          className="rounded-full border border-[var(--border-subtle)] px-4 py-2 text-sm font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
        >
          Cancel
        </button>
        <button
          type="submit"
          className="inline-flex items-center gap-2 rounded-full bg-[var(--bg-pill-cta)] py-2 pl-5 pr-2 text-sm font-semibold text-[var(--fg-pill-cta)] transition hover:opacity-90"
        >
          {existing ? 'Save changes' : 'Create organization'}
          <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-[var(--bg-pill-cta-icon)] text-[var(--fg-pill-cta-icon)]">
            <ArrowRight className="h-3.5 w-3.5" />
          </span>
        </button>
      </div>
    </form>
  );
}

