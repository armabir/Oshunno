import { useNavigate } from 'react-router-dom';
import {
  ArrowUpRight,
  Briefcase,
  GraduationCap,
  ShieldAlert,
  ShieldCheck,
  Star,
} from 'lucide-react';
import { useMarketplace } from '../context/MarketplaceContext';
import type { UserProfile } from '../types/marketplace';
import { getUserRatingStats } from '../utils/format';
import { Avatar } from './Avatar';
import { AvailabilityBadge, SkillTag, SuspendedBadge } from './Badge';

export function TalentCard({
  user,
  rank,
}: {
  user: UserProfile;
  rank?: number;
}) {
  const navigate = useNavigate();
  const { currentUser, projects, openSuspendModal } = useMarketplace();
  const stats = getUserRatingStats(user, projects);
  const isAdmin = currentUser.role === 'admin';
  const isSuspended = Boolean(user.suspension?.suspended);

  const openProfile = () => navigate(`/profile/${user.id}`);

  return (
    <article
      onClick={openProfile}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          openProfile();
        }
      }}
      className={`card-surface-interactive group flex h-full cursor-pointer flex-col rounded-2xl p-5 text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)] ${
        isSuspended ? 'opacity-80 ring-1 ring-rose-300/60 dark:ring-rose-500/40' : ''
      }`}
    >
      {/* Top row: Rank / Availability */}
      <div className="flex min-h-[24px] items-center justify-between gap-2">
        <div>
          {typeof rank === 'number' && rank <= 3 && !isSuspended && (
            <span className="rounded-full bg-[#B4F14C] px-2.5 py-0.5 text-[10px] font-bold text-[#0B0C0F] tabular-nums">
              #{rank} Top Rated
            </span>
          )}
        </div>
        {isSuspended ? (
          <SuspendedBadge />
        ) : (
          user.availability && <AvailabilityBadge status={user.availability} />
        )}
      </div>

      {/* Avatar + Name + Rating */}
      <div className="mt-4 flex items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3.5">
          <Avatar name={user.name} src={user.avatarUrl} color={user.avatarColor} size="lg" />
          <div className="min-w-0">
            <h3 className="truncate font-display text-base font-bold text-[var(--text-primary)] transition-colors group-hover:text-[var(--accent)]">
              {user.name}
            </h3>
            <p className="mt-0.5 truncate text-xs text-[var(--text-muted)]">
              {user.department || 'Member'}
            </p>
          </div>
        </div>
        <div className="inline-flex shrink-0 items-center gap-1 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface-muted)] px-2.5 py-1 text-xs font-bold text-[var(--text-primary)] tabular-nums">
          <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
          {stats.rating > 0 ? stats.rating.toFixed(1) : 'New'}
          {stats.reviewCount > 0 && (
            <span className="font-normal text-[var(--text-muted)]">({stats.reviewCount})</span>
          )}
        </div>
      </div>

      {user.university && (
        <p className="mt-3 flex items-center gap-1.5 text-xs font-medium text-[var(--text-secondary)]">
          <GraduationCap className="h-3.5 w-3.5 shrink-0 text-[var(--text-muted)]" />
          <span className="truncate">{user.university}</span>
        </p>
      )}

      <p className="mt-2.5 line-clamp-2 text-sm leading-relaxed text-[var(--text-secondary)]">
        {user.bio}
      </p>

      <div className="mt-3.5 flex flex-wrap gap-1.5">
        {user.skills.slice(0, 3).map((skill) => (
          <SkillTag key={skill} label={skill} />
        ))}
        {user.skills.length > 3 && (
          <span className="inline-flex items-center px-1 text-[11px] font-medium text-[var(--text-muted)]">
            +{user.skills.length - 3}
          </span>
        )}
      </div>

      <div className="mt-auto pt-4">
        <div className="flex items-center justify-between gap-2 border-t border-[var(--border-subtle)] pt-3.5 text-xs">
          <span className="inline-flex items-center gap-1.5 font-semibold text-[var(--text-primary)] tabular-nums">
            <Briefcase className="h-3.5 w-3.5 text-[var(--accent)]" />
            {stats.completedWork} {stats.completedWork === 1 ? 'project' : 'projects'} done
          </span>

          {isAdmin ? (
            <div className="flex items-center gap-1.5">
              <span className="rounded-full border border-[var(--border-subtle)] px-3 py-1 text-[11px] font-semibold text-[var(--text-primary)]">
                Details
              </span>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  openSuspendModal({
                    entityType: 'user',
                    entityId: user.id,
                    entityName: user.name,
                    currentlySuspended: isSuspended,
                  });
                }}
                className={`inline-flex cursor-pointer items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold ${
                  isSuspended
                    ? 'bg-[var(--bg-pill-cta)] text-[var(--fg-pill-cta)]'
                    : 'border border-rose-200 bg-rose-50 text-rose-700 hover:bg-rose-100 dark:border-rose-500/30 dark:bg-rose-500/15 dark:text-rose-300'
                }`}
              >
                {isSuspended ? <ShieldCheck className="h-3 w-3" /> : <ShieldAlert className="h-3 w-3" />}
                {isSuspended ? 'Restore' : 'Suspend'}
              </button>
            </div>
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
