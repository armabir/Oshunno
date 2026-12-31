import { Link } from 'react-router-dom';
import { ExternalLink, Mail, MapPin, ShieldAlert, ShieldCheck } from 'lucide-react';
import { useMarketplace } from '../context/MarketplaceContext';
import { ProjectStatusBadge, SuspendedBadge } from './Badge';
import { Modal } from './Modal';
import { OrgLogo } from './OrgLogo';

export function OrganizationDetailsModal() {
  const {
    currentUser,
    selectedOrgId,
    closeOrganizationDetail,
    getOrganizationById,
    getUserById,
    projects,
    openProjectDetail,
    openSuspendModal,
  } = useMarketplace();

  const org = selectedOrgId ? getOrganizationById(selectedOrgId) : undefined;
  const isAdmin = currentUser.role === 'admin';
  const isSuspended = Boolean(org?.suspension?.suspended);
  const orgProjects = org ? projects.filter((p) => p.organizationId === org.id) : [];

  return (
    <Modal
      open={Boolean(org)}
      onClose={closeOrganizationDetail}
      title={org?.name ?? 'Organization'}
      subtitle={org?.type}
      maxWidthClass="max-w-lg"
      footer={
        org ? (
          <>
            <button
              type="button"
              onClick={closeOrganizationDetail}
              className="rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-2 text-sm font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
            >
              Close
            </button>
            {isAdmin && (
              <button
                type="button"
                onClick={() =>
                  openSuspendModal({
                    entityType: 'organization',
                    entityId: org.id,
                    entityName: org.name,
                    currentlySuspended: isSuspended,
                  })
                }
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
          </>
        ) : undefined
      }
    >
      {org && (
        <div className="space-y-4">
          {isSuspended && (
            <div className="flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-800 dark:border-rose-500/30 dark:bg-rose-500/15 dark:text-rose-200">
              <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0" />
              <span>
                <strong>Suspended:</strong> {org.suspension?.reason || 'Policy review'}
              </span>
            </div>
          )}

          <div className="flex items-center gap-3.5">
            <OrgLogo name={org.name} logoUrl={org.logoUrl} color={org.logoColor} size="lg" />
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <p className="font-display text-base font-bold text-[var(--text-primary)]">
                  {org.name}
                </p>
                {isSuspended && <SuspendedBadge />}
              </div>
              <p className="mt-0.5 text-xs text-[var(--text-muted)]">
                Owner:{' '}
                <Link
                  to={`/profile/${org.ownerId}`}
                  onClick={closeOrganizationDetail}
                  className="font-semibold text-[var(--accent)] hover:underline"
                >
                  {getUserById(org.ownerId)?.name ?? 'Member'}
                </Link>
              </p>
            </div>
          </div>

          <p className="text-sm leading-relaxed text-[var(--text-secondary)]">{org.description}</p>

          <div className="space-y-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-muted)] p-3.5 text-xs text-[var(--text-secondary)]">
            <p className="flex items-center gap-2">
              <MapPin className="h-3.5 w-3.5 text-[var(--text-muted)]" /> {org.location}
            </p>
            <p className="flex items-center gap-2">
              <Mail className="h-3.5 w-3.5 text-[var(--text-muted)]" /> {org.contactEmail}
            </p>
            {org.website && (
              <a
                href={org.website}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 text-[var(--accent)] hover:underline"
              >
                {org.website} <ExternalLink className="h-3 w-3" />
              </a>
            )}
            {org.socialLink && (
              <div>
                <a
                  href={org.socialLink}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 text-[var(--accent)] hover:underline"
                >
                  {org.socialLink} <ExternalLink className="h-3 w-3" />
                </a>
              </div>
            )}
          </div>

          {orgProjects.length > 0 && (
            <div className="space-y-2">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                Projects ({orgProjects.length})
              </h3>
              <div className="space-y-1.5">
                {orgProjects.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => {
                      closeOrganizationDetail();
                      openProjectDetail(p.id);
                    }}
                    className="flex w-full cursor-pointer items-center justify-between gap-2 rounded-lg border border-[var(--border-subtle)] px-3 py-2 text-left text-xs transition hover:border-[var(--border-strong)] hover:bg-[var(--bg-surface-muted)]"
                  >
                    <span className="truncate font-semibold text-[var(--text-primary)]">
                      {p.title}
                    </span>
                    <ProjectStatusBadge status={p.status} />
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </Modal>
  );
}

