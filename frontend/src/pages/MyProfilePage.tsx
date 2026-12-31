import { useState } from 'react';
import { Link, Navigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Briefcase,
  Building2,
  ExternalLink,
  Globe,
  GraduationCap,
  Mail,
  MapPin,
  Pencil,
  Plus,
  ShieldAlert,
  ShieldCheck,
} from 'lucide-react';
import { Avatar } from '../components/Avatar';
import {
  AvailabilityBadge,
  RatingBadge,
  SkillTag,
  SuspendedBadge,
} from '../components/Badge';
import { EditProfileModal } from '../components/EditProfileModal';
import { EmptyState } from '../components/EmptyState';
import { OrgLogo } from '../components/OrgLogo';
import { useMarketplace } from '../context/MarketplaceContext';
import {
  calculateOrganizationSetupCompletion,
  calculateTalentCompletion,
  canManageOrganization,
  getUserRatingStats,
} from '../utils/format';

export function MyProfilePage() {
  const { userId } = useParams<{ userId?: string }>();
  const {
    currentUser,
    organizations,
    projects,
    getUserById,
    openCreateOrganization,
    openSuspendModal,
  } = useMarketplace();
  const [editOpen, setEditOpen] = useState(false);

  // Admin has no own profile page
  if (!userId && currentUser.role === 'admin') {
    return <Navigate to="/dashboard" replace />;
  }

  const profileUser = userId ? getUserById(userId) : currentUser;

  if (!profileUser) {
    return (
      <EmptyState
        icon={GraduationCap}
        title="Profile not found"
        description="This user does not exist."
        action={
          <Link
            to="/talent"
            className="inline-flex items-center gap-1.5 rounded-full bg-[var(--bg-pill-cta)] px-5 py-2 text-sm font-semibold text-[var(--fg-pill-cta)]"
          >
            Back to Discover Talent
          </Link>
        }
      />
    );
  }

  const isOwner = profileUser.id === currentUser.id;
  const isAdminViewer = currentUser.role === 'admin' && !isOwner;
  const isSuspended = Boolean(profileUser.suspension?.suspended);
  const userOrgs = organizations.filter((o) => canManageOrganization(o, profileUser.id));
  const stats = getUserRatingStats(profileUser, projects);

  const talentCompletion = calculateTalentCompletion(profileUser);
  const orgCompletion = calculateOrganizationSetupCompletion(userOrgs);

  return (
    <div className="space-y-6">
      {!isOwner && (
        <Link
          to="/talent"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--text-muted)] hover:text-[var(--text-primary)]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Discover Talent
        </Link>
      )}

      {isSuspended && (
        <div className="flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs text-rose-800 dark:border-rose-500/30 dark:bg-rose-500/15 dark:text-rose-200">
          <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0" />
          <span>
            <strong>Account suspended:</strong> {profileUser.suspension?.reason || 'Policy review'}
          </span>
        </div>
      )}

      {/* Unified Profile Header — balanced 2-column layout with no dead space */}
      <section className="card-surface rounded-2xl p-6">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-start">
          {/* Left column: identity + bio + links */}
          <div className="min-w-0 flex-1 space-y-4">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
              <Avatar
                name={profileUser.name}
                src={profileUser.avatarUrl}
                color={profileUser.avatarColor}
                size="xl"
              />
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2.5">
                  <h1 className="font-display text-2xl font-bold tracking-tight text-[var(--text-primary)]">
                    {profileUser.name}
                  </h1>
                  {isSuspended ? (
                    <SuspendedBadge />
                  ) : (
                    profileUser.availability && <AvailabilityBadge status={profileUser.availability} />
                  )}
                </div>

                {(profileUser.department || profileUser.university) && (
                  <p className="mt-1 flex flex-wrap items-center gap-1.5 text-sm text-[var(--text-secondary)]">
                    <GraduationCap className="h-4 w-4 text-[var(--text-muted)]" />
                    <span>
                      {[profileUser.department, profileUser.university, profileUser.yearOfStudy]
                        .filter(Boolean)
                        .join(' · ')}
                    </span>
                  </p>
                )}

                <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-[var(--text-muted)]">
                  <RatingBadge rating={stats.rating} count={stats.reviewCount} />
                  <span className="inline-flex items-center gap-1 font-medium text-[var(--text-secondary)] tabular-nums">
                    <Briefcase className="h-3.5 w-3.5 text-[var(--accent)]" />
                    {stats.completedWork} completed
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="h-3.5 w-3.5" />
                    {profileUser.location}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Mail className="h-3.5 w-3.5" />
                    {profileUser.email}
                  </span>
                </div>
              </div>
            </div>

            <p className="max-w-2xl text-sm leading-relaxed text-[var(--text-secondary)]">
              {profileUser.bio}
            </p>

            {profileUser.socialLinks.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {profileUser.socialLinks.map((link) => (
                  <a
                    key={link.url}
                    href={link.url}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-1 text-xs font-medium text-[var(--text-secondary)] transition hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]"
                  >
                    <Globe className="h-3 w-3" />
                    {link.label}
                    <ExternalLink className="h-3 w-3" />
                  </a>
                ))}
              </div>
            )}
          </div>

          {/* Right column: Edit button + SMALL completion bars underneath (owner only) */}
          {isOwner && (
            <div className="flex w-full shrink-0 flex-col gap-3 md:w-52 md:items-end">
              <button
                type="button"
                onClick={() => setEditOpen(true)}
                className="inline-flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-full bg-[var(--bg-pill-cta)] px-5 py-2 text-sm font-semibold text-[var(--fg-pill-cta)] transition hover:opacity-90"
              >
                <Pencil className="h-3.5 w-3.5" />
                Edit Profile
              </button>

              <div className="w-full space-y-2.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-muted)] p-3">
                <div>
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="font-medium text-[var(--text-secondary)]">Talent</span>
                    <span className="font-bold text-[var(--accent)] tabular-nums">
                      {talentCompletion.percent}%
                    </span>
                  </div>
                  <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-[var(--bg-surface)]">
                    <div
                      className="h-full rounded-full bg-[var(--accent)] transition-all"
                      style={{ width: `${talentCompletion.percent}%` }}
                    />
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between text-[11px]">
                    <Link
                      to="/organizations"
                      className="font-medium text-[var(--text-secondary)] hover:text-[var(--accent)]"
                    >
                      Org setup
                    </Link>
                    <span className="font-bold text-[var(--accent)] tabular-nums">
                      {orgCompletion.percent}%
                    </span>
                  </div>
                  <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-[var(--bg-surface)]">
                    <div
                      className="h-full rounded-full bg-[var(--accent)] transition-all"
                      style={{ width: `${orgCompletion.percent}%` }}
                    />
                  </div>
                </div>
              </div>
            </div>
          )}

          {isAdminViewer && (
            <button
              type="button"
              onClick={() =>
                openSuspendModal({
                  entityType: 'user',
                  entityId: profileUser.id,
                  entityName: profileUser.name,
                  currentlySuspended: isSuspended,
                })
              }
              className={`inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold transition ${
                isSuspended
                  ? 'bg-[var(--bg-pill-cta)] text-[var(--fg-pill-cta)]'
                  : 'bg-rose-600 text-white hover:bg-rose-700'
              }`}
            >
              {isSuspended ? <ShieldCheck className="h-4 w-4" /> : <ShieldAlert className="h-4 w-4" />}
              {isSuspended ? 'Restore Account' : 'Suspend Account'}
            </button>
          )}
        </div>
      </section>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <section className="card-surface rounded-2xl p-6">
            <h2 className="font-display text-base font-bold text-[var(--text-primary)]">Skills</h2>
            {profileUser.skills.length === 0 ? (
              <p className="mt-2 text-sm text-[var(--text-muted)]">No skills added.</p>
            ) : (
              <div className="mt-3 flex flex-wrap gap-2">
                {profileUser.skills.map((skill) => (
                  <SkillTag key={skill} label={skill} />
                ))}
              </div>
            )}
          </section>

          <section className="card-surface rounded-2xl p-6">
            <h2 className="font-display text-base font-bold text-[var(--text-primary)]">
              Portfolio
            </h2>
            {profileUser.portfolio.length === 0 ? (
              <p className="mt-2 text-sm text-[var(--text-muted)]">No portfolio links added.</p>
            ) : (
              <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
                {profileUser.portfolio.map((item) => (
                  <a
                    key={item.id}
                    href={item.url}
                    target="_blank"
                    rel="noreferrer"
                    className="group rounded-xl border border-[var(--border-subtle)] p-4 transition hover:border-[var(--border-strong)] hover:bg-[var(--bg-surface-muted)]"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[10px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                        {item.category}
                      </span>
                      <ExternalLink className="h-3.5 w-3.5 text-[var(--text-muted)] group-hover:text-[var(--accent)]" />
                    </div>
                    <p className="mt-1.5 text-sm font-semibold text-[var(--text-primary)] group-hover:text-[var(--accent)]">
                      {item.title}
                    </p>
                    {item.description && (
                      <p className="mt-1 line-clamp-2 text-xs text-[var(--text-secondary)]">
                        {item.description}
                      </p>
                    )}
                  </a>
                ))}
              </div>
            )}
          </section>

          <section className="card-surface rounded-2xl p-6">
            <h2 className="flex items-center gap-2 font-display text-base font-bold text-[var(--text-primary)]">
              <Briefcase className="h-4 w-4 text-[var(--text-muted)]" />
              Experience
            </h2>
            {profileUser.experience.length === 0 ? (
              <p className="mt-2 text-sm text-[var(--text-muted)]">No experience added.</p>
            ) : (
              <div className="mt-3 space-y-3">
                {profileUser.experience.map((exp) => (
                  <div
                    key={exp.id}
                    className="rounded-xl border border-[var(--border-subtle)] p-4"
                  >
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <p className="text-sm font-semibold text-[var(--text-primary)]">
                        {exp.title} · {exp.organization}
                      </p>
                      <span className="text-xs text-[var(--text-muted)] tabular-nums">
                        {exp.period}
                      </span>
                    </div>
                    {exp.summary && (
                      <p className="mt-1 text-xs leading-relaxed text-[var(--text-secondary)]">
                        {exp.summary}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>

        <aside className="space-y-6">
          <section className="card-surface rounded-2xl p-6">
            <div className="flex items-center justify-between gap-2">
              <h2 className="flex items-center gap-2 font-display text-base font-bold text-[var(--text-primary)]">
                <Building2 className="h-4 w-4 text-[var(--text-muted)]" />
                Organizations
              </h2>
              {isOwner && (
                <button
                  type="button"
                  onClick={openCreateOrganization}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--accent)] hover:underline"
                >
                  <Plus className="h-3.5 w-3.5" /> Add
                </button>
              )}
            </div>

            {userOrgs.length === 0 ? (
              <p className="mt-3 text-sm text-[var(--text-muted)]">No organizations yet.</p>
            ) : (
              <div className="mt-3 space-y-2.5">
                {userOrgs.map((org) => (
                  <div
                    key={org.id}
                    className="flex items-center gap-3 rounded-xl border border-[var(--border-subtle)] p-3"
                  >
                    <OrgLogo name={org.name} logoUrl={org.logoUrl} color={org.logoColor} size="sm" />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold text-[var(--text-primary)]">
                        {org.name}
                      </p>
                      <p className="truncate text-xs text-[var(--text-muted)]">{org.type}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {isOwner && userOrgs.length > 0 && (
              <Link
                to="/organizations"
                className="mt-4 inline-block text-xs font-semibold text-[var(--accent)] hover:underline"
              >
                Manage organizations →
              </Link>
            )}
          </section>
        </aside>
      </div>

      {isOwner && (
        <EditProfileModal open={editOpen} onClose={() => setEditOpen(false)} user={profileUser} />
      )}
    </div>
  );
}
