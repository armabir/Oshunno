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
import {
  ApplicationStatusBadge,
  CompensationBadge,
  ProjectStatusBadge,
} from '../components/Badge';
import { OrgLogo } from '../components/OrgLogo';
import { ProjectCard } from '../components/ProjectCard';
import { useMarketplace } from '../context/MarketplaceContext';
import {
  calculateOrganizationSetupCompletion,
  calculateTalentCompletion,
  formatShortDate,
} from '../utils/format';

function StatCard({
  label,
  value,
  icon: Icon,
}: {
  label: string;
  value: number | string;
  icon: typeof FileText;
}) {
  return (
    <div className="card-surface flex flex-col justify-between rounded-2xl p-5">
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-medium text-[var(--text-muted)]">{label}</span>
        <span className="flex h-8 w-8 items-center justify-center rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-muted)] text-[var(--text-secondary)]">
          <Icon className="h-4 w-4" />
        </span>
      </div>
      <p className="mt-4 font-display text-3xl font-bold tracking-tight text-[var(--text-primary)] tabular-nums">
        {value}
      </p>
    </div>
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
  const openOpportunities = projects
    .filter((p) => p.status === 'Open' && !canManageProject(p))
    .slice(0, 3);

  const talentCompletion = calculateTalentCompletion(currentUser);
  const orgCompletion = calculateOrganizationSetupCompletion(myOrganizations);

  return (
    <div className="space-y-6">
      {/* Compact Hero */}
      <section
        className="relative overflow-hidden rounded-3xl px-6 py-7 text-white sm:px-8"
        style={{ background: 'var(--hero-gradient)' }}
      >
        <div className="flex flex-col justify-between gap-5 lg:flex-row lg:items-end">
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
                  {regularUsers.length} users
                </span>
              </div>
            ) : (
              <>
                <Link
                  to="/explore"
                  className="inline-flex items-center gap-2 rounded-full bg-[#B4F14C] py-2.5 pl-5 pr-2 text-sm font-semibold text-[#0B0C0F] transition hover:bg-[#C2F568]"
                >
                  Explore Projects
                  <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-[#0B0C0F] text-[#B4F14C]">
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </span>
                </Link>
                <button
                  type="button"
                  onClick={() => openPostProject()}
                  className="inline-flex items-center gap-1.5 rounded-full border border-white/25 bg-white/10 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-white/18"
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
          {/* Key Metrics */}
          <section className="grid grid-cols-2 gap-4 xl:grid-cols-4">
            <StatCard label="My applications" value={myApps.length} icon={FileText} />
            <StatCard label="Active collaborations" value={activeCollabs.length} icon={FolderKanban} />
            <StatCard label="My organizations" value={myOrganizations.length} icon={Building2} />
            <StatCard label="Pending applicants" value={receivedPending} icon={Briefcase} />
          </section>

          {/* Split Independent Completion Indicators */}
          <section className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div className="card-surface rounded-2xl p-5">
              <div className="flex items-center justify-between gap-2">
                <h2 className="font-display text-sm font-bold text-[var(--text-primary)]">
                  Talent Profile Completion
                </h2>
                <span className="text-sm font-bold text-[var(--accent)] tabular-nums">
                  {talentCompletion.percent}%
                </span>
              </div>
              <div className="mt-2.5 h-2 overflow-hidden rounded-full bg-[var(--bg-surface-muted)]">
                <div
                  className="h-full rounded-full bg-[var(--accent)] transition-all"
                  style={{ width: `${talentCompletion.percent}%` }}
                />
              </div>
              <div className="mt-3 flex items-center justify-between gap-2 text-xs">
                <span className="truncate text-[var(--text-muted)]">
                  {talentCompletion.missing.length === 0
                    ? 'Ready to apply'
                    : talentCompletion.missing.slice(0, 2).join(', ')}
                </span>
                <Link
                  to="/profile"
                  className="shrink-0 font-semibold text-[var(--accent)] hover:underline"
                >
                  Open profile
                </Link>
              </div>
            </div>

            <div className="card-surface rounded-2xl p-5">
              <div className="flex items-center justify-between gap-2">
                <h2 className="font-display text-sm font-bold text-[var(--text-primary)]">
                  Organization Setup Completion
                </h2>
                <span className="text-sm font-bold text-[var(--accent)] tabular-nums">
                  {orgCompletion.percent}%
                </span>
              </div>
              <div className="mt-2.5 h-2 overflow-hidden rounded-full bg-[var(--bg-surface-muted)]">
                <div
                  className="h-full rounded-full bg-[var(--accent)] transition-all"
                  style={{ width: `${orgCompletion.percent}%` }}
                />
              </div>
              <div className="mt-3 flex items-center justify-between gap-2 text-xs">
                <span className="truncate text-[var(--text-muted)]">
                  {orgCompletion.missing.length === 0
                    ? 'Ready to publish'
                    : orgCompletion.missing.slice(0, 2).join(', ')}
                </span>
                <Link
                  to="/organizations"
                  className="shrink-0 font-semibold text-[var(--accent)] hover:underline"
                >
                  Organizations
                </Link>
              </div>
            </div>
          </section>

          <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
            {/* Open Projects */}
            <section className="space-y-4 xl:col-span-2">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-lg font-bold text-[var(--text-primary)]">
                  Open Projects
                </h2>
                <Link
                  to="/explore"
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--accent)] hover:underline"
                >
                  View all <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                {openOpportunities.slice(0, 2).map((project) => (
                  <ProjectCard key={project.id} project={project} />
                ))}
              </div>
              {openOpportunities[2] && <ProjectCard project={openOpportunities[2]} />}
            </section>

            {/* Recent Applications */}
            <aside className="card-surface rounded-2xl p-5">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-sm font-bold text-[var(--text-primary)]">
                  Recent Applications
                </h2>
                <Link
                  to="/applications"
                  className="text-xs font-semibold text-[var(--accent)] hover:underline"
                >
                  All
                </Link>
              </div>
              <div className="mt-3 space-y-2.5">
                {myApps.length === 0 ? (
                  <p className="py-4 text-xs text-[var(--text-muted)]">No applications yet.</p>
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
                        className="flex w-full items-center justify-between gap-2.5 rounded-xl border border-[var(--border-subtle)] p-3 text-left transition hover:border-[var(--border-strong)]"
                      >
                        <div className="flex min-w-0 items-center gap-2.5">
                          <OrgLogo
                            name={org?.name ?? 'Org'}
                            logoUrl={org?.logoUrl}
                            color={org?.logoColor}
                            size="xs"
                          />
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
            </aside>
          </div>
        </>
      ) : (
        <>
          {/* Admin Dashboard */}
          <section className="grid grid-cols-2 gap-4 xl:grid-cols-4">
            <StatCard label="Users" value={users.length} icon={Users} />
            <StatCard label="Organizations" value={organizations.length} icon={Building2} />
            <StatCard label="Projects" value={projects.length} icon={Briefcase} />
            <StatCard label="Applications" value={applications.length} icon={CheckCircle2} />
          </section>

          <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
            <section className="card-surface overflow-hidden rounded-2xl xl:col-span-2">
              <div className="flex items-center justify-between border-b border-[var(--border-subtle)] px-5 py-4">
                <h2 className="font-display text-base font-bold text-[var(--text-primary)]">
                  Projects
                </h2>
                <Link
                  to="/explore"
                  className="text-xs font-semibold text-[var(--accent)] hover:underline"
                >
                  Explore
                </Link>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="border-b border-[var(--border-subtle)] bg-[var(--bg-surface-muted)]/50 text-[11px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                    <tr>
                      <th className="px-5 py-3">Project</th>
                      <th className="px-4 py-3">Type</th>
                      <th className="px-4 py-3">Status</th>
                      <th className="px-5 py-3 text-right">Apps</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[var(--border-subtle)]">
                    {projects.map((p) => {
                      const org = getOrganizationById(p.organizationId);
                      const count = applications.filter((a) => a.projectId === p.id).length;
                      return (
                        <tr
                          key={p.id}
                          onClick={() => openProjectDetail(p.id)}
                          className="cursor-pointer transition hover:bg-[var(--bg-surface-muted)]/50"
                        >
                          <td className="px-5 py-3">
                            <p className="font-semibold text-[var(--text-primary)]">{p.title}</p>
                            <div className="mt-1 flex items-center gap-1.5 text-xs text-[var(--text-muted)]">
                              <OrgLogo
                                name={org?.name ?? 'Org'}
                                logoUrl={org?.logoUrl}
                                color={org?.logoColor}
                                size="xs"
                              />
                              <span>{org?.name}</span>
                            </div>
                          </td>
                          <td className="px-4 py-3">
                            <CompensationBadge type={p.compensationType} showIcon={false} />
                          </td>
                          <td className="px-4 py-3">
                            <ProjectStatusBadge status={p.status} />
                          </td>
                          <td className="px-5 py-3 text-right font-semibold tabular-nums">
                            {count}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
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
                {activities.slice(0, 6).map((act) => (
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
