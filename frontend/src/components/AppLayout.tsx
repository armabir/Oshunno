import { useEffect, useRef, useState, type FormEvent } from 'react';
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
  ArrowUpRight,
  Bell,
  Building2,
  Check,
  ChevronDown,
  Compass,
  FileText,
  FolderKanban,
  LayoutDashboard,
  Menu,
  Moon,
  Plus,
  RotateCcw,
  Search,
  ShieldCheck,
  Sun,
  User,
  UserCircle2,
  Users,
  X,
} from 'lucide-react';
import { useMarketplace } from '../context/MarketplaceContext';
import { useTheme } from '../context/ThemeContext';
import type { UserRole } from '../types/marketplace';
import { formatShortDate } from '../utils/format';
import { Avatar } from './Avatar';
import { Logo } from './Logo';
import { OrganizationFormModal } from './OrganizationFormModal';
import { PostProjectModal } from './PostProjectModal';
import { ProjectDetailModal } from './ProjectDetailModal';
import { ToastContainer } from './ToastContainer';

const NAV_ITEMS = [
  { to: '/', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/explore', label: 'Explore Projects', icon: Compass },
  { to: '/talent', label: 'Discover Talent', icon: Users },
  { to: '/organizations', label: 'My Organizations', icon: Building2 },
  { to: '/my-projects', label: 'My Projects', icon: FolderKanban },
  { to: '/applications', label: 'My Applications', icon: FileText },
  { to: '/profile', label: 'My Profile', icon: UserCircle2 },
];

const DEMO_ROLES: Array<{
  role: UserRole;
  label: string;
  name: string;
  icon: typeof User;
}> = [
  { role: 'user', label: 'User', name: 'Abir Hasan', icon: User },
  { role: 'admin', label: 'Admin', name: 'Oshunno Admin', icon: ShieldCheck },
];

export function AppLayout() {
  const {
    currentUser,
    notifications,
    unreadNotificationCount,
    switchRole,
    openPostProject,
    markAllNotificationsRead,
    markNotificationRead,
    resetDemoData,
  } = useMarketplace();
  const { theme, toggleTheme } = useTheme();

  const navigate = useNavigate();
  const location = useLocation();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [searchValue, setSearchValue] = useState('');

  const [lastPath, setLastPath] = useState(location.pathname);
  if (location.pathname !== lastPath) {
    setLastPath(location.pathname);
    setMobileMenuOpen(false);
    setNotifOpen(false);
    setProfileOpen(false);
  }

  const notifRef = useRef<HTMLDivElement>(null);
  const profileRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) {
        setNotifOpen(false);
      }
      if (profileRef.current && !profileRef.current.contains(e.target as Node)) {
        setProfileOpen(false);
      }
    };
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setNotifOpen(false);
        setProfileOpen(false);
        setMobileMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleEsc);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleEsc);
    };
  }, []);

  const handleGlobalSearch = (e: FormEvent) => {
    e.preventDefault();
    const q = searchValue.trim();
    navigate(q ? `/explore?q=${encodeURIComponent(q)}` : '/explore');
  };

  const renderSidebarContent = () => (
    <div className="flex h-full flex-col">
      <div className="flex h-16 items-center justify-between px-5">
        <NavLink to="/" className="focus-visible:outline-2 focus-visible:outline-offset-4">
          <Logo />
        </NavLink>
        <button
          type="button"
          onClick={() => setMobileMenuOpen(false)}
          aria-label="Close navigation menu"
          className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-[var(--text-muted)] hover:bg-[var(--bg-surface-muted)] lg:hidden"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      {currentUser.role !== 'admin' && (
        <div className="px-4 pb-3 pt-1">
          <button
            type="button"
            onClick={() => openPostProject()}
            className="flex w-full items-center justify-between rounded-full bg-[var(--bg-pill-cta)] py-2.5 pl-4 pr-2 text-sm font-semibold text-[var(--fg-pill-cta)] transition hover:opacity-92"
          >
            <span className="inline-flex items-center gap-2">
              <Plus className="h-4 w-4" />
              Post a Project
            </span>
            <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-[var(--bg-pill-cta-icon)] text-[var(--fg-pill-cta-icon)]">
              <ArrowUpRight className="h-3.5 w-3.5" />
            </span>
          </button>
        </div>
      )}

      <nav aria-label="Main navigation" className="flex-1 space-y-1 overflow-y-auto px-3 py-2">
        {NAV_ITEMS.map(({ to, label, icon: Icon, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            className={({ isActive }) =>
              `group flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition ${
                isActive
                  ? 'bg-[var(--bg-nav-active)] font-semibold text-[var(--text-primary)]'
                  : 'text-[var(--text-secondary)] hover:bg-[var(--bg-surface-muted)]/70 hover:text-[var(--text-primary)]'
              }`
            }
          >
            {({ isActive }) => (
              <>
                <Icon
                  className={`h-4 w-4 shrink-0 ${
                    isActive
                      ? 'text-[var(--accent)]'
                      : 'text-[var(--text-muted)] group-hover:text-[var(--text-primary)]'
                  }`}
                />
                <span className="truncate">{label}</span>
                {isActive && (
                  <span
                    className="ml-auto h-1.5 w-1.5 rounded-full bg-[var(--accent)]"
                    aria-hidden="true"
                  />
                )}
              </>
            )}
          </NavLink>
        ))}
      </nav>

      {/* Two-role demo switcher: User / Admin */}
      <div className="border-t border-[var(--border-subtle)] p-3">
        <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-muted)]/60 p-2">
          <p className="px-1.5 pb-1.5 text-[10px] font-semibold uppercase tracking-[0.12em] text-[var(--text-muted)]">
            Demo account
          </p>
          <div className="grid grid-cols-2 gap-1">
            {DEMO_ROLES.map((item) => {
              const active = currentUser.role === item.role;
              return (
                <button
                  key={item.role}
                  type="button"
                  onClick={() => switchRole(item.role)}
                  className={`rounded-lg px-2 py-1.5 text-xs font-semibold transition ${
                    active
                      ? 'bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-xs ring-1 ring-[var(--border-strong)]'
                      : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-dvh bg-[var(--bg-canvas)] text-[var(--text-primary)]">
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-[252px] border-r border-[var(--border-subtle)] bg-[var(--bg-sidebar)] lg:block">
        {renderSidebarContent()}
      </aside>

      {mobileMenuOpen && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <div
            className="absolute inset-0 bg-black/50 backdrop-blur-[2px]"
            onClick={() => setMobileMenuOpen(false)}
          />
          <aside className="relative h-full w-[272px] max-w-[85vw] border-r border-[var(--border-subtle)] bg-[var(--bg-sidebar)] shadow-xl">
            {renderSidebarContent()}
          </aside>
        </div>
      )}

      <div className="flex min-h-dvh flex-col lg:pl-[252px]">
        <header className="sticky top-0 z-20 flex h-16 items-center justify-between gap-3 border-b border-[var(--border-subtle)] bg-[var(--bg-topbar)] px-4 backdrop-blur-md sm:px-6">
          <div className="flex min-w-0 flex-1 items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open navigation menu"
              className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] lg:hidden"
            >
              <Menu className="h-4 w-4" />
            </button>

            <form onSubmit={handleGlobalSearch} className="relative hidden w-full max-w-md sm:block">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]" />
              <input
                type="search"
                value={searchValue}
                onChange={(e) => setSearchValue(e.target.value)}
                placeholder="Search projects, skills, or organizations..."
                aria-label="Search projects"
                className="h-9 w-full rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface-muted)]/70 pl-9 pr-4 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] transition focus:border-[var(--accent)] focus:bg-[var(--bg-surface)] focus:outline-none"
              />
            </form>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
              className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)] transition hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]"
            >
              {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>

            <div ref={notifRef} className="relative">
              <button
                type="button"
                onClick={() => {
                  setNotifOpen((prev) => !prev);
                  setProfileOpen(false);
                }}
                aria-label="Notifications"
                aria-expanded={notifOpen}
                className="relative inline-flex h-9 w-9 items-center justify-center rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)] transition hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]"
              >
                <Bell className="h-4 w-4" />
                {unreadNotificationCount > 0 && (
                  <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-[var(--accent)] ring-2 ring-[var(--bg-surface)]" />
                )}
              </button>

              {notifOpen && (
                <div className="absolute right-0 mt-2 w-[320px] max-w-[calc(100vw-2rem)] overflow-hidden rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] shadow-[var(--shadow-popover)]">
                  <div className="flex items-center justify-between border-b border-[var(--border-subtle)] px-4 py-3">
                    <p className="text-sm font-semibold text-[var(--text-primary)]">Notifications</p>
                    {unreadNotificationCount > 0 && (
                      <button
                        type="button"
                        onClick={markAllNotificationsRead}
                        className="text-xs font-semibold text-[var(--accent)] hover:underline"
                      >
                        Mark all read
                      </button>
                    )}
                  </div>
                  <div className="max-h-72 divide-y divide-[var(--border-subtle)] overflow-y-auto">
                    {notifications.length === 0 ? (
                      <p className="px-4 py-8 text-center text-xs text-[var(--text-muted)]">
                        No notifications.
                      </p>
                    ) : (
                      notifications.map((n) => (
                        <button
                          key={n.id}
                          type="button"
                          onClick={() => {
                            markNotificationRead(n.id);
                            setNotifOpen(false);
                            if (n.link) navigate(n.link);
                          }}
                          className={`flex w-full items-start gap-2.5 px-4 py-3 text-left transition hover:bg-[var(--bg-surface-muted)]/60 ${
                            !n.read ? 'bg-[var(--accent-soft)]/30' : ''
                          }`}
                        >
                          <span
                            className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${
                              !n.read ? 'bg-[var(--accent)]' : 'bg-transparent'
                            }`}
                          />
                          <div className="min-w-0 flex-1">
                            <div className="flex items-baseline justify-between gap-2">
                              <p className="truncate text-xs font-semibold text-[var(--text-primary)]">
                                {n.title}
                              </p>
                              <span className="shrink-0 text-[10px] text-[var(--text-muted)] tabular-nums">
                                {formatShortDate(n.createdAt)}
                              </span>
                            </div>
                            <p className="mt-0.5 text-xs text-[var(--text-secondary)]">
                              {n.description}
                            </p>
                          </div>
                        </button>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>

            <div ref={profileRef} className="relative">
              <button
                type="button"
                onClick={() => {
                  setProfileOpen((prev) => !prev);
                  setNotifOpen(false);
                }}
                aria-expanded={profileOpen}
                className="flex items-center gap-2 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface)] py-1 pl-1 pr-2.5 transition hover:border-[var(--border-strong)]"
              >
                <Avatar name={currentUser.name} color={currentUser.avatarColor} size="sm" />
                <div className="hidden text-left sm:block">
                  <p className="max-w-[115px] truncate text-xs font-semibold leading-tight text-[var(--text-primary)]">
                    {currentUser.name}
                  </p>
                  <p className="text-[10px] capitalize leading-tight text-[var(--text-muted)]">
                    {currentUser.role}
                  </p>
                </div>
                <ChevronDown className="h-3.5 w-3.5 text-[var(--text-muted)]" />
              </button>

              {profileOpen && (
                <div className="absolute right-0 mt-2 w-64 overflow-hidden rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] shadow-[var(--shadow-popover)]">
                  <div className="border-b border-[var(--border-subtle)] px-4 py-3">
                    <p className="text-sm font-semibold text-[var(--text-primary)]">
                      {currentUser.name}
                    </p>
                    <p className="text-xs text-[var(--text-muted)]">{currentUser.email}</p>
                  </div>

                  <div className="border-b border-[var(--border-subtle)] p-2">
                    <p className="px-2 pb-1 pt-1 text-[10px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                      Switch account
                    </p>
                    {DEMO_ROLES.map((item) => {
                      const active = currentUser.role === item.role;
                      const Icon = item.icon;
                      return (
                        <button
                          key={item.role}
                          type="button"
                          onClick={() => {
                            switchRole(item.role);
                            setProfileOpen(false);
                          }}
                          className={`flex w-full items-center gap-2.5 rounded-xl px-2.5 py-2 text-left transition ${
                            active
                              ? 'bg-[var(--bg-nav-active)] text-[var(--text-primary)]'
                              : 'text-[var(--text-secondary)] hover:bg-[var(--bg-surface-muted)]'
                          }`}
                        >
                          <Icon className="h-4 w-4 shrink-0 text-[var(--text-muted)]" />
                          <div className="min-w-0 flex-1">
                            <p className="text-xs font-semibold text-[var(--text-primary)]">
                              {item.name}
                            </p>
                            <p className="text-[11px] text-[var(--text-muted)]">{item.label}</p>
                          </div>
                          {active && <Check className="h-4 w-4 shrink-0 text-[var(--accent)]" />}
                        </button>
                      );
                    })}
                  </div>

                  <div className="p-2">
                    <button
                      type="button"
                      onClick={() => {
                        setProfileOpen(false);
                        navigate('/profile');
                      }}
                      className="flex w-full items-center gap-2 rounded-xl px-2.5 py-2 text-xs font-medium text-[var(--text-secondary)] hover:bg-[var(--bg-surface-muted)] hover:text-[var(--text-primary)]"
                    >
                      <UserCircle2 className="h-4 w-4" />
                      My Profile
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setProfileOpen(false);
                        navigate('/organizations');
                      }}
                      className="flex w-full items-center gap-2 rounded-xl px-2.5 py-2 text-xs font-medium text-[var(--text-secondary)] hover:bg-[var(--bg-surface-muted)] hover:text-[var(--text-primary)]"
                    >
                      <Building2 className="h-4 w-4" />
                      My Organizations
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        resetDemoData();
                        setProfileOpen(false);
                      }}
                      className="flex w-full items-center gap-2 rounded-xl px-2.5 py-2 text-xs font-medium text-[var(--text-secondary)] hover:bg-[var(--bg-surface-muted)] hover:text-[var(--text-primary)]"
                    >
                      <RotateCcw className="h-4 w-4" />
                      Reset demo data
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </header>

        <main className="mx-auto w-full max-w-[1280px] flex-1 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
          <Outlet />
        </main>
      </div>

      <ProjectDetailModal />
      <PostProjectModal />
      <OrganizationFormModal />
      <ToastContainer />
    </div>
  );
}
