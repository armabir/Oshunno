import { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  ArrowUpRight,
  Briefcase,
  Calendar,
  Menu,
  Moon,
  Star,
  Sun,
  X,
} from 'lucide-react';
import { Avatar } from '../components/Avatar';
import { AuthModal } from '../components/AuthModal';
import { CompensationBadge, SkillTag } from '../components/Badge';
import { CollaborationEngine } from '../components/landing/CollaborationEngine';
import { ExchangeVisualizer } from '../components/landing/ExchangeVisualizer';
import { HowItWorksTimeline } from '../components/landing/HowItWorksTimeline';
import { Logo } from '../components/Logo';
import { OrgLogo } from '../components/OrgLogo';
import { ToastContainer } from '../components/ToastContainer';
import { useMarketplace } from '../context/MarketplaceContext';
import { useTheme } from '../context/ThemeContext';
import type { CompensationType } from '../types/marketplace';
import { formatDeadlineLabel, getUserRatingStats } from '../utils/format';

const CURRENT_YEAR = new Date().getFullYear();

interface PreviewProject {
  id: string;
  title: string;
  orgName: string;
  orgColor: string;
  orgLogoUrl?: string;
  summary: string;
  skills: string[];
  compensationType: CompensationType;
  compensationDisplay: string;
  deadlineLabel: string;
}

const FALLBACK_PROJECTS: PreviewProject[] = [
  {
    id: 'lp-1',
    title: 'Landing Page Development',
    orgName: 'ThreadLab',
    orgColor: '#0F766E',
    orgLogoUrl: 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=200&h=200&fit=crop&auto=format',
    summary: 'Mobile-responsive launch page with lookbook grid and waitlist form.',
    skills: ['React', 'CSS', 'JavaScript'],
    compensationType: 'Monetary',
    compensationDisplay: '৳4,000',
    deadlineLabel: '14d left',
  },
  {
    id: 'lp-2',
    title: 'Product Photography for Summer Drop',
    orgName: 'ThreadLab',
    orgColor: '#0F766E',
    orgLogoUrl: 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=200&h=200&fit=crop&auto=format',
    summary: 'Clean lookbook and flatlay shots for our cotton T-shirt drop.',
    skills: ['Photography', 'Photo Editing'],
    compensationType: 'Barter',
    compensationDisplay: 'Two free T-shirts',
    deadlineLabel: '10d left',
  },
  {
    id: 'lp-3',
    title: 'Social Media Campaign Design',
    orgName: 'ThreadLab',
    orgColor: '#0F766E',
    orgLogoUrl: 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=200&h=200&fit=crop&auto=format',
    summary: 'Instagram carousels, launch teasers, and reusable story templates.',
    skills: ['Graphic Design', 'Social Media'],
    compensationType: 'Hybrid',
    compensationDisplay: '৳1,500 + free products',
    deadlineLabel: '9d left',
  },
  {
    id: 'lp-4',
    title: 'University Hackathon Promo Video',
    orgName: 'SEU Computer Club',
    orgColor: '#15803D',
    orgLogoUrl: 'https://images.unsplash.com/photo-1518770660439-4636190af475?w=200&h=200&fit=crop&auto=format',
    summary: 'High-energy 60-second teaser promoting our annual innovation sprint.',
    skills: ['Video Editing', 'Motion Graphics'],
    compensationType: 'Voluntary',
    compensationDisplay: 'Voluntary (unpaid)',
    deadlineLabel: '18d left',
  },
];

const FALLBACK_TALENT = [
  {
    id: 'user-rafid',
    name: 'Rafid Ahmed',
    avatarColor: '#D97706',
    avatarUrl: 'https://randomuser.me/api/portraits/men/75.jpg',
    university: 'North South University',
    department: 'ECE',
    skills: ['React', 'TypeScript', 'CSS'],
    rating: 5.0,
    completed: 14,
  },
  {
    id: 'user-nafis',
    name: 'Nafis Karim',
    avatarColor: '#059669',
    avatarUrl: 'https://randomuser.me/api/portraits/men/52.jpg',
    university: 'BUET',
    department: 'Architecture',
    skills: ['Photography', 'Lightroom'],
    rating: 4.9,
    completed: 11,
  },
  {
    id: 'user-abir',
    name: 'Abir Hasan',
    avatarColor: '#3F6212',
    avatarUrl: 'https://randomuser.me/api/portraits/men/32.jpg',
    university: 'Southeast University',
    department: 'CSE',
    skills: ['React', 'TypeScript', 'UI/UX'],
    rating: 4.9,
    completed: 7,
  },
  {
    id: 'user-tasnim',
    name: 'Tasnim Chowdhury',
    avatarColor: '#BE185D',
    avatarUrl: 'https://randomuser.me/api/portraits/women/68.jpg',
    university: 'BRAC University',
    department: 'Media',
    skills: ['Graphic Design', 'Motion'],
    rating: 4.8,
    completed: 8,
  },
];

export function LandingPage() {
  const { isAuthenticated, projects, users, getOrganizationById, openAuthModal } = useMarketplace();
  const { theme, toggleTheme } = useTheme();
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [previewTab, setPreviewTab] = useState<'projects' | 'talent'>('projects');

  const previewProjects: PreviewProject[] =
    projects.length >= 3
      ? projects
          .filter((p) => !p.suspension?.suspended)
          .slice(0, 4)
          .map((p) => {
            const org = getOrganizationById(p.organizationId);
            return {
              id: p.id,
              title: p.title,
              orgName: org?.name ?? 'Organization',
              orgColor: org?.logoColor ?? '#15803D',
              orgLogoUrl: org?.logoUrl,
              summary: p.summary,
              skills: p.requiredSkills.slice(0, 3),
              compensationType: p.compensationType,
              compensationDisplay: p.compensationDisplay,
              deadlineLabel: formatDeadlineLabel(p.deadline),
            };
          })
      : FALLBACK_PROJECTS;

  const previewTalent =
    users.filter((u) => u.role === 'user' && !u.suspension?.suspended).length >= 3
      ? [...users]
          .filter((u) => u.role === 'user' && !u.suspension?.suspended)
          .sort((a, b) => getUserRatingStats(b, projects).rating - getUserRatingStats(a, projects).rating)
          .slice(0, 4)
          .map((u) => {
            const st = getUserRatingStats(u, projects);
            return {
              id: u.id,
              name: u.name,
              avatarColor: u.avatarColor,
              avatarUrl: u.avatarUrl,
              university: u.university || 'University',
              department: u.department || 'Member',
              skills: u.skills.slice(0, 3),
              rating: st.rating,
              completed: st.completedWork,
            };
          })
      : FALLBACK_TALENT;

  return (
    <div className="min-h-dvh overflow-x-clip bg-[var(--bg-canvas)] text-[var(--text-primary)]">
      {/* Minimal Sticky Navbar */}
      <header className="sticky top-0 z-40 border-b border-[var(--border-subtle)] bg-[var(--bg-topbar)] backdrop-blur-lg">
        <div className="mx-auto flex h-16 max-w-[1200px] items-center justify-between gap-4 px-4 sm:px-6">
          <Link to="/" className="shrink-0">
            <Logo />
          </Link>

          <nav className="hidden items-center gap-7 text-sm font-medium text-[var(--text-secondary)] md:flex">
            <a href="#preview" className="transition hover:text-[var(--text-primary)]">
              Marketplace
            </a>
            <a href="#compensation" className="transition hover:text-[var(--text-primary)]">
              Compensation
            </a>
            <a href="#how-it-works" className="transition hover:text-[var(--text-primary)]">
              How it works
            </a>
          </nav>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
              className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]"
            >
              {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>

            {isAuthenticated ? (
              <Link
                to="/dashboard"
                className="inline-flex items-center gap-1.5 rounded-full bg-[var(--bg-pill-cta)] px-4 py-2 text-xs font-semibold text-[var(--fg-pill-cta)] hover:opacity-90"
              >
                Dashboard <ArrowUpRight className="h-3.5 w-3.5" />
              </Link>
            ) : (
              <>
                <button
                  type="button"
                  onClick={() => openAuthModal('login')}
                  className="hidden cursor-pointer rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-2 text-xs font-semibold text-[var(--text-primary)] hover:border-[var(--border-strong)] sm:inline-flex"
                >
                  Sign in
                </button>
                <button
                  type="button"
                  onClick={() => openAuthModal('register')}
                  className="hidden cursor-pointer items-center gap-1.5 rounded-full bg-[var(--bg-pill-cta)] py-1.5 pl-4 pr-1.5 text-xs font-semibold text-[var(--fg-pill-cta)] hover:opacity-90 sm:inline-flex"
                >
                  Get Started
                  <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-[var(--bg-pill-cta-icon)] text-[var(--fg-pill-cta-icon)]">
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </span>
                </button>
              </>
            )}

            <button
              type="button"
              onClick={() => setMobileNavOpen((prev) => !prev)}
              aria-label="Toggle menu"
              className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface)] md:hidden"
            >
              {mobileNavOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </button>
          </div>
        </div>

        {mobileNavOpen && (
          <div className="border-t border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-4 md:hidden">
            <div className="flex flex-col gap-3 text-sm font-medium">
              <a href="#preview" onClick={() => setMobileNavOpen(false)}>Marketplace</a>
              <a href="#compensation" onClick={() => setMobileNavOpen(false)}>Compensation</a>
              <a href="#how-it-works" onClick={() => setMobileNavOpen(false)}>How it works</a>
              {!isAuthenticated && (
                <div className="mt-2 flex gap-2 border-t border-[var(--border-subtle)] pt-3">
                  <button
                    type="button"
                    onClick={() => {
                      setMobileNavOpen(false);
                      openAuthModal('login');
                    }}
                    className="flex-1 rounded-full border border-[var(--border-subtle)] py-2 text-xs font-semibold"
                  >
                    Sign in
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setMobileNavOpen(false);
                      openAuthModal('register');
                    }}
                    className="flex-1 rounded-full bg-[var(--bg-pill-cta)] py-2 text-xs font-semibold text-[var(--fg-pill-cta)]"
                  >
                    Get Started
                  </button>
                </div>
              )}
            </div>
          </div>
        )}
      </header>

      {/* Hero + Signature Collaboration Engine */}
      <section className="relative overflow-hidden border-b border-[var(--border-subtle)]">
        <div
          className="pointer-events-none absolute inset-0 opacity-[0.04] dark:opacity-[0.06]"
          style={{
            backgroundImage:
              'linear-gradient(to right, currentColor 1px, transparent 1px), linear-gradient(to bottom, currentColor 1px, transparent 1px)',
            backgroundSize: '48px 48px',
          }}
        />
        <div
          className="pointer-events-none absolute -top-28 left-1/4 h-[460px] w-[460px] rounded-full opacity-35 blur-3xl"
          style={{ background: 'radial-gradient(circle, rgba(180,241,76,0.28) 0%, transparent 70%)' }}
        />

        <div className="relative mx-auto grid max-w-[1200px] grid-cols-1 items-center gap-10 px-4 py-12 sm:px-6 lg:grid-cols-12 lg:py-16">
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
            className="lg:col-span-5"
          >
            <span className="inline-flex items-center gap-2 rounded-full border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3 py-1 text-[10px] font-bold uppercase tracking-[0.14em] text-[var(--text-secondary)]">
              <span className="h-1.5 w-1.5 rounded-full bg-[#B4F14C]" />
              University Collaboration Marketplace
            </span>

            <h1 className="mt-5 font-display text-4xl font-extrabold leading-[1.06] tracking-[-0.03em] sm:text-5xl xl:text-[58px]">
              Skills meet{' '}
              <span className="font-serif-accent font-normal italic text-[var(--accent)]">
                opportunities.
              </span>
            </h1>

            <p className="mt-4 max-w-md text-base leading-relaxed text-[var(--text-secondary)]">
              Showcase student talent, publish projects through organizations, and build real
              collaborations.
            </p>

            <div className="mt-7 flex flex-wrap items-center gap-3">
              <Link
                to="/explore"
                className="inline-flex items-center gap-2 rounded-full bg-[var(--bg-pill-cta)] py-2.5 pl-5 pr-2 text-sm font-semibold text-[var(--fg-pill-cta)] transition hover:opacity-92"
              >
                Explore Projects
                <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-[var(--bg-pill-cta-icon)] text-[var(--fg-pill-cta-icon)]">
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </span>
              </Link>
              <Link
                to="/talent"
                className="inline-flex items-center rounded-full border border-[var(--border-strong)] bg-[var(--bg-surface)] px-5 py-2.5 text-sm font-semibold transition hover:bg-[var(--bg-surface-muted)]"
              >
                Discover Talent
              </Link>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.97 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.7, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
            className="lg:col-span-7"
          >
            <CollaborationEngine />
          </motion.div>
        </div>
      </section>

      {/* Compact Tabbed Marketplace Preview */}
      <section id="preview" className="mx-auto max-w-[1200px] px-4 py-16 sm:px-6 lg:py-20">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <h2 className="font-display text-2xl font-bold tracking-tight sm:text-3xl">
              Explore Oshunno
            </h2>
            <p className="mt-1.5 text-sm text-[var(--text-secondary)]">
              Live projects and university talent on one platform.
            </p>
          </div>

          <div className="inline-flex w-fit rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-1">
            <button
              type="button"
              onClick={() => setPreviewTab('projects')}
              className={`cursor-pointer rounded-full px-4 py-1.5 text-xs font-semibold transition ${
                previewTab === 'projects'
                  ? 'bg-[var(--bg-pill-cta)] text-[var(--fg-pill-cta)]'
                  : 'text-[var(--text-secondary)]'
              }`}
            >
              Projects
            </button>
            <button
              type="button"
              onClick={() => setPreviewTab('talent')}
              className={`cursor-pointer rounded-full px-4 py-1.5 text-xs font-semibold transition ${
                previewTab === 'talent'
                  ? 'bg-[var(--bg-pill-cta)] text-[var(--fg-pill-cta)]'
                  : 'text-[var(--text-secondary)]'
              }`}
            >
              Talent
            </button>
          </div>
        </div>

        {previewTab === 'projects' ? (
          <>
            <div className="mt-8 grid grid-cols-1 gap-4 md:grid-cols-2">
              {previewProjects.map((item) => (
                <Link
                  key={item.id}
                  to="/explore"
                  className="card-surface-interactive flex flex-col rounded-2xl p-5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex min-w-0 items-center gap-2.5">
                      <OrgLogo
                        name={item.orgName}
                        logoUrl={item.orgLogoUrl}
                        color={item.orgColor}
                        size="sm"
                      />
                      <span className="truncate text-xs font-bold">{item.orgName}</span>
                    </div>
                    <CompensationBadge type={item.compensationType} showIcon={false} />
                  </div>
                  <h3 className="mt-3.5 font-display text-base font-bold">{item.title}</h3>
                  <p className="mt-1.5 line-clamp-2 text-sm text-[var(--text-secondary)]">
                    {item.summary}
                  </p>
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {item.skills.map((sk) => (
                      <SkillTag key={sk} label={sk} />
                    ))}
                  </div>
                  <div className="mt-auto flex items-center justify-between border-t border-[var(--border-subtle)] pt-3.5 mt-4 text-xs">
                    <span className="font-bold tabular-nums">{item.compensationDisplay}</span>
                    <span className="inline-flex items-center gap-1 text-[var(--text-muted)] tabular-nums">
                      <Calendar className="h-3.5 w-3.5" /> {item.deadlineLabel}
                    </span>
                  </div>
                </Link>
              ))}
            </div>
            <div className="mt-6 flex justify-center">
              <Link
                to="/explore"
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--accent)] hover:underline"
              >
                Explore all projects <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </>
        ) : (
          <>
            <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {previewTalent.map((person) => (
                <Link
                  key={person.id}
                  to={`/profile/${person.id}`}
                  className="card-surface-interactive flex flex-col rounded-2xl p-5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <Avatar
                      name={person.name}
                      src={person.avatarUrl}
                      color={person.avatarColor}
                      size="md"
                    />
                    <span className="inline-flex items-center gap-1 rounded-full bg-[var(--bg-surface-muted)] px-2.5 py-0.5 text-xs font-bold tabular-nums">
                      <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                      {person.rating.toFixed(1)}
                    </span>
                  </div>
                  <h3 className="mt-3.5 font-display text-sm font-bold">{person.name}</h3>
                  <p className="mt-0.5 truncate text-xs text-[var(--text-muted)]">
                    {person.university}
                  </p>
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {person.skills.map((sk) => (
                      <SkillTag key={sk} label={sk} />
                    ))}
                  </div>
                  <div className="mt-auto flex items-center justify-between border-t border-[var(--border-subtle)] pt-3 mt-4 text-xs">
                    <span className="inline-flex items-center gap-1 text-[var(--text-muted)] tabular-nums">
                      <Briefcase className="h-3.5 w-3.5 text-[var(--accent)]" />
                      {person.completed} done
                    </span>
                    <span className="font-semibold text-[var(--accent)]">Profile →</span>
                  </div>
                </Link>
              ))}
            </div>
            <div className="mt-6 flex justify-center">
              <Link
                to="/talent"
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--accent)] hover:underline"
              >
                Discover all talent <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </>
        )}
      </section>

      {/* Flexible Compensation */}
      <section
        id="compensation"
        className="border-y border-[var(--border-subtle)] bg-[var(--bg-surface)]/50 py-16 lg:py-20"
      >
        <div className="mx-auto max-w-[1200px] px-4 sm:px-6">
          <h2 className="font-display text-2xl font-bold tracking-tight sm:text-3xl">
            Value comes in different forms.
          </h2>
          <div className="mt-8">
            <ExchangeVisualizer />
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section id="how-it-works" className="mx-auto max-w-[1200px] px-4 py-16 sm:px-6 lg:py-20">
        <h2 className="font-display text-2xl font-bold tracking-tight sm:text-3xl">
          From idea to collaboration.
        </h2>
        <div className="mt-10">
          <HowItWorksTimeline />
        </div>
      </section>

      {/* Compact Final CTA */}
      <section className="mx-auto max-w-[1200px] px-4 pb-16 sm:px-6">
        <div
          className="rounded-3xl px-6 py-12 text-center text-white sm:px-10 sm:py-14"
          style={{ background: 'var(--hero-gradient)' }}
        >
          <h2 className="font-display text-2xl font-extrabold tracking-tight sm:text-4xl">
            Your next opportunity{' '}
            <span className="font-serif-accent font-normal italic text-[#B4F14C]">
              starts here.
            </span>
          </h2>
          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            {isAuthenticated ? (
              <Link
                to="/dashboard"
                className="inline-flex items-center gap-2 rounded-full bg-[#B4F14C] px-6 py-2.5 text-sm font-semibold text-[#0B0C0F] hover:bg-[#C2F568]"
              >
                Open Dashboard <ArrowUpRight className="h-4 w-4" />
              </Link>
            ) : (
              <button
                type="button"
                onClick={() => openAuthModal('register')}
                className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-[#B4F14C] px-6 py-2.5 text-sm font-semibold text-[#0B0C0F] hover:bg-[#C2F568]"
              >
                Get Started <ArrowUpRight className="h-4 w-4" />
              </button>
            )}
            <Link
              to="/explore"
              className="rounded-full border border-white/25 bg-white/10 px-6 py-2.5 text-sm font-semibold text-white hover:bg-white/20"
            >
              Explore Projects
            </Link>
          </div>
        </div>
      </section>

      {/* Minimal Footer */}
      <footer className="border-t border-[var(--border-subtle)] py-8">
        <div className="mx-auto flex max-w-[1200px] flex-col items-start justify-between gap-4 px-4 sm:flex-row sm:items-center sm:px-6">
          <div className="flex items-center gap-3">
            <Logo compact />
            <span className="text-xs text-[var(--text-muted)]">
              © {CURRENT_YEAR} Oshunno
            </span>
          </div>
          <div className="flex flex-wrap items-center gap-5 text-xs font-medium text-[var(--text-secondary)]">
            <Link to="/explore" className="hover:text-[var(--text-primary)]">Projects</Link>
            <Link to="/talent" className="hover:text-[var(--text-primary)]">Talent</Link>
            <Link to="/docs" className="hover:text-[var(--text-primary)]">Docs</Link>
            <a href="mailto:hello@oshunno.bd" className="hover:text-[var(--text-primary)]">Contact</a>
          </div>
        </div>
      </footer>

      <AuthModal />
      <ToastContainer />
    </div>
  );
}
