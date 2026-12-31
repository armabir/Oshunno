import { Link } from 'react-router-dom';
import {
  Activity,
  ArrowRight,
  ArrowUpRight,
  Briefcase,
  Building2,
  CheckCircle2,
  FileText,
  FolderKanban,
  Plus,
  Users,
} from 'lucide-react';
import { AvatarStack } from '../components/Avatar';
import { ApplicationStatusBadge } from '../components/Badge';
import { OrgLogo } from '../components/OrgLogo';
import { ProjectCard } from '../components/ProjectCard';
import { useMarketplace } from '../context/MarketplaceContext';
import {
  calculateOrganizationSetupCompletion,
  calculateTalentCompletion,
  formatShortDate,
} from '../utils/format';

function MetricCard({
  label,
  value,
  icon: Icon,
  to,
}: {
  label: string;
  value: number | string;
  icon: typeof FileText;
  to: string;
}) {
  return (
    <Link
      to={to}
      className="card-surface-interactive flex items-center justify-between gap-3 rounded-2xl p-4 sm:p-5"
    >
      <div>
        <p className="text-xs font-medium text-[var(--text-muted)]">{label}</p>
        <p className="mt-1.5 font-display text-2xl font-bold tracking-tight text-[var(--text-primary)] tabular-nums sm:text-3xl">
          {value}
        </p>
      </div>
      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-muted)] text-[var(--accent)]">
        <Icon className="h-4 w-4" />
      </span>
    </Link>
  );
}

export function DashboardPage() {
  const {
    currentUser,
    users,
    organizations,
    myOrganizations,
    projects,
    applications,
    activities,
    openProjectDetail,
    openPostProject,
    getProjectById,
    getOrganizationById,
    canManageProject,
  } = useMarketplace();

  const regularUsers = users.filter((u) => u.role === 'user');
  const firstName = currentUser.name.split(' ')[0];

  /* User metrics */
  const myApps = applications.filter((a) => a.applicantId === currentUser.id);
  const myOrgProjects = projects.filter((p) => canManageProject(p));
  const myOrgProjectIds = new Set(myOrgProjects.map((p) => p.id));
  const receivedPending = applications.filter(
    (a) => myOrgProjectIds.has(a.projectId) && a.status === 'Pending'
  ).length;
  const activeCollabs = projects.filter(
    (p) => p.acceptedApplicantIds.includes(currentUser.id) && p.status !== 'Completed'
  );
  const myOwnProjects = projects.filter(
    (p) =>
      p.acceptedApplicantIds.includes(currentUser.id) || canManageProject(p)
  );

  const talentCompletion = calculateTalentCompletion(currentUser);
  const orgCompletion = calculateOrganizationSetupCompletion(myOrganizations);

  const suspendedCount =
    users.filter((u) => u.suspension?.suspended).length +
    organizations.filter((o) => o.suspension?.suspended).length +
    projects.filter((p) => p.suspension?.suspended).length;

  return (
    <div className="space-y-6">
      {/* Compact Hero */}
      <section
        className="relative overflow-hidden rounded-3xl px-6 py-6 text-white sm:px-8 sm:py-7"
        style={{ background: 'var(--hero-gradient)' }}
      >
        <div className="flex flex-col justify-between gap-5 lg:flex-row lg:items-center">
          <div>
            <h1 className="font-display text-2xl font-bold tracking-tight sm:text-3xl">
              {currentUser.role === 'admin' ? (
                <>
                  Oshunno{' '}
                  <span className="font-serif-accent text-[1.18em] font-normal italic">
                    Admin
                  </span>
                </>
              ) : (
                <>
                  Welcome back,{' '}
                  <span className="font-serif-accent text-[1.18em] font-normal italic">
                    {firstName}.
                  </span>
                </>
              )}
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {currentUser.role === 'admin' ? (
              <div className="flex items-center gap-3 rounded-2xl border border-white/15 bg-white/10 px-4 py-2">
                <AvatarStack users={regularUsers} max={4} />
                <span className="text-xs font-semibold text-white tabular-nums">
                  {regularUsers.length} users · {suspendedCount} suspended
                </span>
              </div>
            ) : (
              <>
                <Link
                  to="/explore"
                  className="inline-flex items-center gap-2 rounded-full bg-[#B4F14C] py-2 pl-5 pr-2 text-sm font-semibold text-[#0B0C0F] transition hover:bg-[#C2F568]"
                >
                  Explore Projects
                  <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-[#0B0C0F] text-[#B4F14C]">
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </span>
                </Link>
                <button
                  type="button"
                  onClick={() => openPostProject()}
                  className="inline-flex items-center gap-1.5 rounded-full border border-white/25 bg-white/10 px-4 py-2 text-sm font-medium text-white transition hover:bg-white/18"
                >
                  <Plus className="h-4 w-4" />
                  Post a Project
                </button>
              </>
            )}
          </div>
        </div>
      </section>

      {currentUser.role === 'user' ? (
        <>
          {/* Metrics Row */}
          <section className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
            <MetricCard label="Applications" value={myApps.length} icon={FileText} to="/applications" />
            <MetricCard label="Collaborations" value={activeCollabs.length} icon={FolderKanban} to="/my-projects" />
            <MetricCard label="Organizations" value={myOrganizations.length} icon={Building2} to="/organizations" />
            <MetricCard label="Pending review" value={receivedPending} icon={Briefcase} to="/applications" />
          </section>

          {/* Balanced 2-Column Main Grid */}
          <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
            {/* Left: User's own projects only (empty for new users) */}
            <section className="space-y-4 xl:col-span-2">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-lg font-bold text-[var(--text-primary)]">
                  My Projects
                </h2>
                <Link
                  to={myOwnProjects.length > 0 ? '/my-projects' : '/explore'}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--accent)] hover:underline"
                >
                  {myOwnProjects.length > 0 ? 'View all' : 'Explore marketplace'}{' '}
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
              {myOwnProjects.length === 0 ? (
                <div className="card-surface flex flex-col items-center justify-center rounded-2xl px-6 py-14 text-center">
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-muted)] text-[var(--text-muted)]">
                    <FolderKanban className="h-5 w-5" />
                  </div>
                  <h3 className="mt-4 font-display text-base font-bold text-[var(--text-primary)]">
                    No projects yet
                  </h3>
                  <p className="mt-1 max-w-xs text-xs text-[var(--text-muted)]">
                    Apply to an opportunity or publish a project under an organization to see it here.
                  </p>
                  <div className="mt-5 flex flex-wrap justify-center gap-2">
                    <Link
                      to="/explore"
                      className="rounded-full bg-[var(--bg-pill-cta)] px-5 py-2 text-xs font-semibold text-[var(--fg-pill-cta)]"
                    >
                      Explore Projects
                    </Link>
                    <button
                      type="button"
                      onClick={() => openPostProject()}
                      className="cursor-pointer rounded-full border border-[var(--border-subtle)] px-4 py-2 text-xs font-semibold text-[var(--text-primary)] hover:border-[var(--border-strong)]"
                    >
                      Post a Project
                    </button>
                  </div>
                </div>
              ) : (
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                  {myOwnProjects.slice(0, 4).map((project) => (
                    <ProjectCard key={project.id} project={project} />
                  ))}
                </div>
              )}
            </section>

            {/* Right Rail */}
            <aside className="space-y-5">
              {/* Compact Split Setup Status */}
              <div className="card-surface space-y-3 rounded-2xl p-5">
                <h2 className="font-display text-sm font-bold text-[var(--text-primary)]">
                  Setup Progress
                </h2>
                <div className="space-y-2.5">
                  <div>
                    <div className="flex items-center justify-between text-xs">
                      <Link to="/profile" className="font-medium text-[var(--text-secondary)] hover:text-[var(--accent)]">
                        Talent profile
                      </Link>
                      <span className="font-bold text-[var(--accent)] tabular-nums">
                        {talentCompletion.percent}%
                      </span>
                    </div>
                    <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-[var(--bg-surface-muted)]">
                      <div
                        className="h-full rounded-full bg-[var(--accent)]"
                        style={{ width: `${talentCompletion.percent}%` }}
                      />
                    </div>
                  </div>
                  <div>
                    <div className="flex items-center justify-between text-xs">
                      <Link to="/organizations" className="font-medium text-[var(--text-secondary)] hover:text-[var(--accent)]">
                        Organization setup
                      </Link>
                      <span className="font-bold text-[var(--accent)] tabular-nums">
                        {orgCompletion.percent}%
                      </span>
                    </div>
                    <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-[var(--bg-surface-muted)]">
                      <div
                        className="h-full rounded-full bg-[var(--accent)]"
                        style={{ width: `${orgCompletion.percent}%` }}
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* Recent Applications */}
              <div className="card-surface rounded-2xl p-5">
                <div className="flex items-center justify-between">
                  <h2 className="font-display text-sm font-bold text-[var(--text-primary)]">
                    Recent Applications
                  </h2>
                  <Link to="/applications" className="text-xs font-semibold text-[var(--accent)] hover:underline">
                    All
                  </Link>
                </div>
                <div className="mt-3 space-y-2">
                  {myApps.length === 0 ? (
                    <p className="py-3 text-xs text-[var(--text-muted)]">No applications yet.</p>
                  ) : (
                    myApps.slice(0, 4).map((app) => {
                      const proj = getProjectById(app.projectId);
                      if (!proj) return null;
                      const org = getOrganizationById(proj.organizationId);
                      return (
                        <button
                          key={app.id}
                          type="button"
                          onClick={() => openProjectDetail(proj.id)}
                          className="flex w-full cursor-pointer items-center justify-between gap-2.5 rounded-xl border border-[var(--border-subtle)] p-2.5 text-left transition hover:border-[var(--border-strong)]"
                        >
                          <div className="flex min-w-0 items-center gap-2">
                            <OrgLogo name={org?.name ?? 'Org'} logoUrl={org?.logoUrl} color={org?.logoColor} size="xs" />
                            <div className="min-w-0">
                              <p className="truncate text-xs font-semibold text-[var(--text-primary)]">
                                {proj.title}
                              </p>
                              <p className="text-[11px] text-[var(--text-muted)] tabular-nums">
                                {formatShortDate(app.appliedAt)}
                              </p>
                            </div>
                          </div>
                          <ApplicationStatusBadge status={app.status} />
                        </button>
                      );
                    })
                  )}
                </div>
              </div>
            </aside>
          </div>
        </>
      ) : (
        <>
          {/* Admin Dashboard */}
          <section className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
            <MetricCard label="People" value={regularUsers.length} icon={Users} to="/talent" />
            <MetricCard label="Organizations" value={organizations.length} icon={Building2} to="/organizations" />
            <MetricCard label="Projects" value={projects.length} icon={Briefcase} to="/explore" />
            <MetricCard label="Applications" value={applications.length} icon={CheckCircle2} to="/applications" />
          </section>

          <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
            <section className="space-y-4 xl:col-span-2">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-lg font-bold text-[var(--text-primary)]">
                  Recent Projects
                </h2>
                <Link to="/explore" className="text-xs font-semibold text-[var(--accent)] hover:underline">
                  View all
                </Link>
              </div>
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                {projects.slice(0, 4).map((project) => (
                  <ProjectCard key={project.id} project={project} />
                ))}
              </div>
            </section>

            <aside className="card-surface rounded-2xl p-5">
              <div className="flex items-center gap-2">
                <Activity className="h-4 w-4 text-[var(--accent)]" />
                <h2 className="font-display text-sm font-bold text-[var(--text-primary)]">
                  Recent Activity
                </h2>
              </div>
              <div className="mt-4 space-y-3">
                {activities.slice(0, 7).map((act) => (
                  <div key={act.id} className="flex items-start gap-2.5 text-xs">
                    <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--accent)]" />
                    <div className="min-w-0 flex-1">
                      <p className="text-[var(--text-secondary)]">
                        <strong className="font-semibold text-[var(--text-primary)]">
                          {act.actorName}
                        </strong>{' '}
                        {act.action}{' '}
                        <span className="font-medium text-[var(--text-primary)]">{act.target}</span>
                      </p>
                      <p className="mt-0.5 text-[11px] text-[var(--text-muted)] tabular-nums">
                        {formatShortDate(act.timestamp)}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </aside>
          </div>
        </>
      )}
    </div>
  );
}
