import { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Plus, Search, X } from 'lucide-react';
import { EmptyState } from '../components/EmptyState';
import { ProjectCard } from '../components/ProjectCard';
import { useMarketplace } from '../context/MarketplaceContext';
import { PROJECT_CATEGORIES } from '../data/seed';
import type { CompensationType } from '../types/marketplace';

type SortOption = 'newest' | 'deadline' | 'budget-desc';

const COMP_FILTERS: Array<{ value: CompensationType | 'All'; label: string }> = [
  { value: 'All', label: 'All' },
  { value: 'Monetary', label: 'Monetary' },
  { value: 'Barter', label: 'Barter' },
  { value: 'Hybrid', label: 'Hybrid' },
  { value: 'Voluntary', label: 'Voluntary' },
];

export function ExploreProjectsPage() {
  const { projects, currentUser, getOrganizationById, openPostProject } = useMarketplace();
  const [searchParams, setSearchParams] = useSearchParams();

  const urlQuery = searchParams.get('q') ?? '';
  const [query, setQuery] = useState(urlQuery);
  const [lastUrlQuery, setLastUrlQuery] = useState(urlQuery);
  if (urlQuery !== lastUrlQuery) {
    setLastUrlQuery(urlQuery);
    setQuery(urlQuery);
  }
  const [categoryFilter, setCategoryFilter] = useState<string>('All');
  const [compFilter, setCompFilter] = useState<CompensationType | 'All'>('All');
  const [statusFilter, setStatusFilter] = useState<'All' | 'Open' | 'In Progress' | 'Completed'>('All');
  const [sortBy, setSortBy] = useState<SortOption>('newest');

  const filteredProjects = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = projects.filter((p) => {
      if (categoryFilter !== 'All' && p.category !== categoryFilter) return false;
      if (compFilter !== 'All' && p.compensationType !== compFilter) return false;
      if (statusFilter !== 'All' && p.status !== statusFilter) return false;
      if (q) {
        const org = getOrganizationById(p.organizationId);
        const hay = [
          p.title,
          p.summary,
          org?.name ?? '',
          p.category,
          p.compensationDisplay,
          ...p.requiredSkills,
        ]
          .join(' ')
          .toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    return [...list].sort((a, b) => {
      if (sortBy === 'deadline') return a.deadline.localeCompare(b.deadline);
      if (sortBy === 'budget-desc') return (b.compensationAmount ?? 0) - (a.compensationAmount ?? 0);
      return b.createdAt.localeCompare(a.createdAt);
    });
  }, [projects, query, categoryFilter, compFilter, statusFilter, sortBy, getOrganizationById]);

  const hasFilters =
    query.trim() !== '' ||
    categoryFilter !== 'All' ||
    compFilter !== 'All' ||
    statusFilter !== 'All';

  const clearFilters = () => {
    setQuery('');
    setCategoryFilter('All');
    setCompFilter('All');
    setStatusFilter('All');
    setSearchParams({});
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <h1 className="font-display text-2xl font-bold tracking-tight text-[var(--text-primary)] sm:text-3xl">
          Explore Projects
        </h1>
        {currentUser.role !== 'admin' && (
          <button
            type="button"
            onClick={() => openPostProject()}
            className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-full bg-[var(--bg-pill-cta)] px-5 py-2.5 text-sm font-semibold text-[var(--fg-pill-cta)] transition hover:opacity-90"
          >
            <Plus className="h-4 w-4" />
            Post a Project
          </button>
        )}
      </div>

      <div className="card-surface space-y-3 rounded-2xl p-4">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search title, skill, or organization..."
              aria-label="Search projects"
              className="h-10 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] pl-9 pr-4 text-sm focus:border-[var(--accent)] focus:outline-none"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              aria-label="Filter by category"
              className="h-10 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 text-sm focus:border-[var(--accent)] focus:outline-none"
            >
              <option value="All">All categories</option>
              {PROJECT_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>

            <select
              value={statusFilter}
              onChange={(e) =>
                setStatusFilter(e.target.value as 'All' | 'Open' | 'In Progress' | 'Completed')
              }
              aria-label="Filter by status"
              className="h-10 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 text-sm focus:border-[var(--accent)] focus:outline-none"
            >
              <option value="All">All statuses</option>
              <option value="Open">Open</option>
              <option value="In Progress">In Progress</option>
              <option value="Completed">Completed</option>
            </select>

            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortOption)}
              aria-label="Sort projects"
              className="h-10 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 text-sm focus:border-[var(--accent)] focus:outline-none"
            >
              <option value="newest">Newest</option>
              <option value="deadline">Soonest deadline</option>
              <option value="budget-desc">Highest budget</option>
            </select>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--border-subtle)] pt-3">
          <div className="flex flex-wrap items-center gap-1.5">
            {COMP_FILTERS.map((f) => {
              const active = compFilter === f.value;
              return (
                <button
                  key={f.value}
                  type="button"
                  onClick={() => setCompFilter(f.value)}
                  className={`rounded-full border px-3 py-1 text-xs font-medium transition ${
                    active
                      ? 'border-[var(--accent)] bg-[var(--accent-soft)] font-semibold text-[var(--accent-soft-fg)]'
                      : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:border-[var(--border-strong)]'
                  }`}
                >
                  {f.label}
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-3 text-xs text-[var(--text-muted)] tabular-nums">
            <span>{filteredProjects.length} results</span>
            {hasFilters && (
              <button
                type="button"
                onClick={clearFilters}
                className="inline-flex items-center gap-1 font-semibold text-[var(--accent)] hover:underline"
              >
                <X className="h-3.5 w-3.5" /> Clear
              </button>
            )}
          </div>
        </div>
      </div>

      {filteredProjects.length === 0 ? (
        <EmptyState
          icon={Search}
          title="No projects found"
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
          {filteredProjects.map((project) => (
            <ProjectCard key={project.id} project={project} />
          ))}
        </div>
      )}
    </div>
  );
}
