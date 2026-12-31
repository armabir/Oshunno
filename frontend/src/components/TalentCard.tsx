import { Link } from 'react-router-dom';
import { ArrowUpRight, Briefcase, GraduationCap, Link2 } from 'lucide-react';
import type { UserProfile } from '../types/marketplace';
import { Avatar } from './Avatar';
import { AvailabilityBadge, SkillTag } from './Badge';

export function TalentCard({ user }: { user: UserProfile }) {
  return (
    <Link
      to={`/profile/${user.id}`}
      className="card-surface-interactive group flex h-full flex-col rounded-2xl p-5 text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          <Avatar name={user.name} color={user.avatarColor} size="lg" />
          <div className="min-w-0">
            <h3 className="truncate font-display text-base font-bold text-[var(--text-primary)] transition-colors group-hover:text-[var(--accent)]">
              {user.name}
            </h3>
            <p className="mt-0.5 truncate text-xs text-[var(--text-muted)]">
              {user.department || 'Member'}
            </p>
          </div>
        </div>
        {user.availability && <AvailabilityBadge status={user.availability} />}
      </div>

      {user.university && (
        <div className="mt-3 flex items-center gap-1.5 text-xs font-medium text-[var(--text-secondary)]">
          <GraduationCap className="h-3.5 w-3.5 shrink-0 text-[var(--text-muted)]" />
          <span className="truncate">{user.university}</span>
        </div>
      )}

      <p className="mt-3 line-clamp-2 text-sm leading-relaxed text-[var(--text-secondary)]">
        {user.bio}
      </p>

      <div className="mt-4 flex flex-wrap gap-1.5">
        {user.skills.slice(0, 4).map((skill) => (
          <SkillTag key={skill} label={skill} />
        ))}
        {user.skills.length > 4 && (
          <span className="inline-flex items-center px-1.5 text-[11px] font-medium text-[var(--text-muted)]">
            +{user.skills.length - 4}
          </span>
        )}
      </div>

      {user.portfolio.length > 0 && (
        <div className="mt-4 flex items-center gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-muted)]/60 px-3 py-2 text-xs">
          <Link2 className="h-3.5 w-3.5 shrink-0 text-[var(--text-muted)]" />
          <span className="truncate font-semibold text-[var(--text-primary)]">
            {user.portfolio[0].title}
          </span>
        </div>
      )}

      <div className="mt-auto pt-4">
        <div className="flex items-center justify-between border-t border-[var(--border-subtle)] pt-3.5 text-xs">
          <span className="inline-flex items-center gap-1.5 text-[var(--text-muted)] tabular-nums">
            <Briefcase className="h-3.5 w-3.5" />
            {user.completedDemoProjects ?? 0} demo
          </span>
          <span className="inline-flex items-center gap-0.5 font-semibold text-[var(--text-primary)] group-hover:text-[var(--accent)]">
            View profile
            <ArrowUpRight className="h-3.5 w-3.5" />
          </span>
        </div>
      </div>
    </Link>
  );
}
