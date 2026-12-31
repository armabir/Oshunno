import { useMemo, useState } from 'react';
import { Search, Users, X } from 'lucide-react';
import { EmptyState } from '../components/EmptyState';
import { TalentCard } from '../components/TalentCard';
import { useMarketplace } from '../context/MarketplaceContext';
import { getUserRatingStats } from '../utils/format';

type SortOption = 'rating' | 'work' | 'availability' | 'name';

export function DiscoverTalentPage() {
  const { users, projects } = useMarketplace();

  const [query, setQuery] = useState('');
  const [skillFilter, setSkillFilter] = useState('All');
  const [universityFilter, setUniversityFilter] = useState('All');
  const [sortBy, setSortBy] = useState<SortOption>('rating');

  const members = useMemo(() => users.filter((u) => u.role === 'user'), [users]);

  const allSkills = useMemo(() => {
    const set = new Set<string>();
    members.forEach((s) => s.skills.forEach((sk) => set.add(sk)));
    return Array.from(set).sort();
  }, [members]);

  const allUniversities = useMemo(() => {
    const set = new Set<string>();
    members.forEach((s) => {
      if (s.university) set.add(s.university);
    });
    return Array.from(set).sort();
  }, [members]);

  // Global rating rank so #1–#3 reflect true rating order
  const rankById = useMemo(() => {
    const ranked = [...members]
      .filter((m) => !m.suspension?.suspended)
      .sort((a, b) => {
        const sa = getUserRatingStats(a, projects);
        const sb = getUserRatingStats(b, projects);
        if (sb.rating !== sa.rating) return sb.rating - sa.rating;
        if (sb.reviewCount !== sa.reviewCount) return sb.reviewCount - sa.reviewCount;
        return sb.completedWork - sa.completedWork;
      });
    const map = new Map<string, number>();
    ranked.forEach((u, idx) => map.set(u.id, idx + 1));
    return map;
  }, [members, projects]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = members.filter((s) => {
      if (skillFilter !== 'All' && !s.skills.includes(skillFilter)) return false;
      if (universityFilter !== 'All' && s.university !== universityFilter) return false;
      if (q) {
        const hay = [s.name, s.university, s.department, s.bio, ...s.skills]
          .filter(Boolean)
          .join(' ')
          .toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    const availRank: Record<string, number> = { Available: 0, Limited: 1, Busy: 2 };

    return [...list].sort((a, b) => {
      const sa = getUserRatingStats(a, projects);
      const sb = getUserRatingStats(b, projects);
      if (sortBy === 'rating') {
        if (sb.rating !== sa.rating) return sb.rating - sa.rating;
        if (sb.reviewCount !== sa.reviewCount) return sb.reviewCount - sa.reviewCount;
        return sb.completedWork - sa.completedWork;
      }
      if (sortBy === 'work') {
        return sb.completedWork - sa.completedWork;
      }
      if (sortBy === 'availability') {
        return (availRank[a.availability ?? 'Busy'] ?? 3) - (availRank[b.availability ?? 'Busy'] ?? 3);
      }
      return a.name.localeCompare(b.name);
    });
  }, [members, projects, query, skillFilter, universityFilter, sortBy]);

  const hasFilters = query.trim() !== '' || skillFilter !== 'All' || universityFilter !== 'All';

  const clearFilters = () => {
    setQuery('');
    setSkillFilter('All');
    setUniversityFilter('All');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
        <h1 className="font-display text-2xl font-bold tracking-tight text-[var(--text-primary)] sm:text-3xl">
          Discover Talent
        </h1>
        <span className="text-xs text-[var(--text-muted)] tabular-nums">
          Ranked by rating · {filtered.length} profiles
        </span>
      </div>

      <div className="card-surface rounded-2xl p-4">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search name, skill, or department..."
              aria-label="Search talent"
              className="h-10 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] pl-9 pr-4 text-sm focus:border-[var(--accent)] focus:outline-none"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <select
              value={skillFilter}
              onChange={(e) => setSkillFilter(e.target.value)}
              aria-label="Filter by skill"
              className="h-10 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 text-sm focus:border-[var(--accent)] focus:outline-none"
            >
              <option value="All">All skills</option>
              {allSkills.map((sk) => (
                <option key={sk} value={sk}>
                  {sk}
                </option>
              ))}
            </select>

            <select
              value={universityFilter}
              onChange={(e) => setUniversityFilter(e.target.value)}
              aria-label="Filter by university"
              className="h-10 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 text-sm focus:border-[var(--accent)] focus:outline-none"
            >
              <option value="All">All universities</option>
              {allUniversities.map((uni) => (
                <option key={uni} value={uni}>
                  {uni}
                </option>
              ))}
            </select>

            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortOption)}
              aria-label="Sort talent"
              className="h-10 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 text-sm focus:border-[var(--accent)] focus:outline-none"
            >
              <option value="rating">Top rated</option>
              <option value="work">Most completed</option>
              <option value="availability">Availability</option>
              <option value="name">Name (A–Z)</option>
            </select>

            {hasFilters && (
              <button
                type="button"
                onClick={clearFilters}
                className="inline-flex h-10 items-center gap-1 rounded-xl border border-[var(--border-subtle)] px-3 text-xs font-semibold text-[var(--accent)] hover:bg-[var(--bg-surface-muted)]"
              >
                <X className="h-3.5 w-3.5" /> Clear
              </button>
            )}
          </div>
        </div>
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          icon={Users}
          title="No profiles found"
          description="Try clearing a filter."
          action={
            <button
              type="button"
              onClick={clearFilters}
              className="rounded-full border border-[var(--border-subtle)] px-4 py-2 text-sm font-medium"
            >
              Reset filters
            </button>
          }
        />
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {filtered.map((user) => (
            <TalentCard key={user.id} user={user} rank={rankById.get(user.id)} />
          ))}
        </div>
      )}
    </div>
  );
}
