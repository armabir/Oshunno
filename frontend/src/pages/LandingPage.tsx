import { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowDown,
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

const CURRENT_YEAR = new Date().getFullYear();

const FALLBACK_PROJECTS: PreviewProject[] = [
  {
    id: 'lp-1',
    title: 'E-commerce Website Development',
    orgName: 'ThreadLab',
    orgColor: '#0F766E',
    summary: 'Build a responsive storefront landing page with product filtering and checkout UI.',
    skills: ['React', 'UI Design', 'CSS'],
    compensationType: 'Monetary',
    compensationDisplay: '৳4,000',
    deadlineLabel: '14d left',
  },
  {
    id: 'lp-2',
    title: 'Brand Identity Design',
    orgName: 'Kanso Apparel',
    orgColor: '#1E293B',
    summary: 'Minimalist wordmark, packaging system, and social template kit for a new drop.',
    skills: ['Graphic Design', 'Branding'],
    compensationType: 'Barter',
    compensationDisplay: 'Two free T-shirts',
    deadlineLabel: '10d left',
  },
  {
    id: 'lp-3',
    title: 'Social Media Content Creation',
    orgName: 'BrewCraft Dhaka',
    orgColor: '#9A3412',
    summary: 'Produce two weeks of Instagram carousels, launch teasers, and story templates.',
    skills: ['Social Media', 'Design'],
    compensationType: 'Hybrid',
    compensationDisplay: '৳1,500 + vouchers',
    deadlineLabel: '9d left',
  },
  {
    id: 'lp-4',
    title: 'University Event Management',
    orgName: 'SEU Computer Club',
    orgColor: '#15803D',
    summary: 'Coordinate promotional schedule, stage cues, and participant check-ins for tech fest.',
    skills: ['Leadership', 'Event Ops'],
    compensationType: 'Voluntary',
    compensationDisplay: 'Voluntary (unpaid)',
    deadlineLabel: '18d left',
  },
  {
    id: 'lp-5',
    title: 'Mobile App UI Design',
    orgName: 'CampusLink',
    orgColor: '#3F6212',
    summary: 'Redesign shuttle tracking and course reminder screens in Figma with clean hierarchy.',
    skills: ['UI/UX', 'Figma', 'Prototyping'],
    compensationType: 'Monetary',
    compensationDisplay: '৳6,000',
    deadlineLabel: '21d left',
  },
];

const FALLBACK_TALENT: Array<{
  id: string;
  name: string;
  avatarColor: string;
  avatarUrl?: string;
  university: string;
  department: string;
  bio: string;
  skills: string[];
  rating: number;
  completed: number;
  portfolioTitle: string;
}> = [
  {
    id: 'user-rafid',
    name: 'Rafid Ahmed',
    avatarColor: '#D97706',
    avatarUrl: 'https://randomuser.me/api/portraits/men/75.jpg',
    university: 'North South University',
    department: 'ECE',
    bio: 'Frontend developer building fast, responsive React apps with clean accessibility.',
    skills: ['React', 'TypeScript', 'UI/UX'],
    rating: 5.0,
    completed: 14,
    portfolioTitle: 'NovaInvoice Dashboard',
  },
  {
    id: 'user-nafis',
    name: 'Nafis Karim',
    avatarColor: '#059669',
    avatarUrl: 'https://randomuser.me/api/portraits/men/52.jpg',
    university: 'BUET',
    department: 'Architecture',
    bio: 'Product and editorial photographer focused on clean studio lighting and retouching.',
    skills: ['Photography', 'Lightroom', 'Art Direction'],
    rating: 4.9,
    completed: 11,
    portfolioTitle: 'Monsoon Streetwear Lookbook',
  },
  {
    id: 'user-abir',
    name: 'Abir Hasan',
    avatarColor: '#3F6212',
    avatarUrl: 'https://randomuser.me/api/portraits/men/32.jpg',
    university: 'Southeast University',
    department: 'CSE',
    bio: 'Computer Science student building crisp digital products and brand visuals.',
    skills: ['React', 'Java', 'UI/UX Design'],
    rating: 4.9,
    completed: 7,
    portfolioTitle: 'SEU StudySync Planner',
  },
  {
    id: 'user-tasnim',
    name: 'Tasnim Chowdhury',
    avatarColor: '#BE185D',
    avatarUrl: 'https://randomuser.me/api/portraits/women/68.jpg',
    university: 'BRAC University',
    department: 'Media & Communication',
    bio: 'Visual storyteller creating social campaigns, carousels, and motion graphics.',
    skills: ['Graphic Design', 'Social Media', 'Motion'],
    rating: 4.8,
    completed: 8,
    portfolioTitle: 'Katha Bookshop Launch Kit',
  },
];

export function LandingPage() {
  const {
    isAuthenticated,
    projects,
    users,
    getOrganizationById,
    openAuthModal,
  } = useMarketplace();
  const { theme, toggleTheme } = useTheme();
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  const previewProjects: PreviewProject[] =
    projects.length >= 4
      ? projects
          .filter((p) => !p.suspension?.suspended)
          .slice(0, 5)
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
              university: u.university || 'University Member',
              department: u.department || 'Creative & Tech',
              bio: u.bio,
              skills: u.skills.slice(0, 3),
              rating: st.rating,
              completed: st.completedWork,
              portfolioTitle: u.portfolio[0]?.title || 'Featured Work',
            };
          })
      : FALLBACK_TALENT;

  return (
    <div className="min-h-dvh overflow-x-clip bg-[var(--bg-canvas)] text-[var(--text-primary)]">
      {/* ===== NAVBAR ===== */}
      <header className="sticky top-0 z-40 border-b border-[var(--border-subtle)] bg-[var(--bg-topbar)] backdrop-blur-lg">
        <div className="mx-auto flex h-16 max-w-[1280px] items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          <Link to="/" className="shrink-0">
            <Logo />
          </Link>

          <nav className="hidden items-center gap-7 text-sm font-medium text-[var(--text-secondary)] md:flex">
            <a href="#opportunities" className="transition hover:text-[var(--text-primary)]">
              Projects
            </a>
            <a href="#talent" className="transition hover:text-[var(--text-primary)]">
              Talent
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
              className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)] transition hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]"
            >
              {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>

            {isAuthenticated ? (
              <Link
                to="/dashboard"
                className="inline-flex items-center gap-1.5 rounded-full bg-[var(--bg-pill-cta)] px-4 py-2 text-xs font-semibold text-[var(--fg-pill-cta)] transition hover:opacity-90"
              >
                Dashboard
                <ArrowUpRight className="h-3.5 w-3.5" />
              </Link>
            ) : (
              <>
                <button
                  type="button"
                  onClick={() => openAuthModal('login')}
                  className="hidden cursor-pointer rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-2 text-xs font-semibold text-[var(--text-primary)] transition hover:border-[var(--border-strong)] sm:inline-flex"
                >
                  Sign in
                </button>
                <button
                  type="button"
                  onClick={() => openAuthModal('register')}
                  className="hidden cursor-pointer items-center gap-1.5 rounded-full bg-[var(--bg-pill-cta)] py-1.5 pl-4 pr-1.5 text-xs font-semibold text-[var(--fg-pill-cta)] transition hover:opacity-90 sm:inline-flex"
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
              <a href="#opportunities" onClick={() => setMobileNavOpen(false)}>Projects</a>
              <a href="#talent" onClick={() => setMobileNavOpen(false)}>Talent</a>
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

      {/* ===== HERO SECTION ===== */}
      <section className="relative overflow-hidden border-b border-[var(--border-subtle)]">
        {/* Atmospheric background grid & restrained ambient lighting */}
        <div
          className="pointer-events-none absolute inset-0 opacity-[0.045] dark:opacity-[0.07]"
          style={{
            backgroundImage:
              'linear-gradient(to right, currentColor 1px, transparent 1px), linear-gradient(to bottom, currentColor 1px, transparent 1px)',
            backgroundSize: '48px 48px',
          }}
        />
        <div
          className="pointer-events-none absolute -top-32 left-1/4 h-[520px] w-[520px] rounded-full opacity-40 blur-3xl"
          style={{
            background: 'radial-gradient(circle, rgba(180,241,76,0.28) 0%, transparent 70%)',
          }}
        />
        <div
          className="pointer-events-none absolute -bottom-24 right-0 h-[440px] w-[440px] rounded-full opacity-35 blur-3xl"
          style={{
            background: 'radial-gradient(circle, rgba(251,146,60,0.26) 0%, transparent 70%)',
          }}
        />

        <div className="relative mx-auto grid max-w-[1280px] grid-cols-1 items-center gap-12 px-4 pb-16 pt-12 sm:px-6 lg:grid-cols-12 lg:gap-10 lg:px-8 lg:pb-20 lg:pt-16">
          {/* Left editorial copy */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
            className="lg:col-span-5"
          >
            <span className="inline-flex items-center gap-2 rounded-full border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3.5 py-1.5 text-[10px] font-bold uppercase tracking-[0.14em] text-[var(--text-secondary)]">
              <span className="h-1.5 w-1.5 rounded-full bg-[#B4F14C]" />
              The University Collaboration Marketplace
            </span>

            <h1 className="mt-6 font-display text-4xl font-extrabold leading-[1.06] tracking-[-0.03em] text-[var(--text-primary)] sm:text-5xl xl:text-[62px]">
              Skills meet{' '}
              <span className="font-serif-accent font-normal italic text-[var(--accent)]">
                opportunities.
              </span>
            </h1>

            <p className="mt-5 max-w-md text-base leading-relaxed text-[var(--text-secondary)] sm:text-lg">
              Discover talented people, find meaningful projects, and turn ideas into real
              collaborations.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Link
                to="/explore"
                className="inline-flex items-center gap-2.5 rounded-full bg-[var(--bg-pill-cta)] py-3 pl-6 pr-2.5 text-sm font-semibold text-[var(--fg-pill-cta)] transition hover:opacity-92"
              >
                Explore Projects
                <span className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-[var(--bg-pill-cta-icon)] text-[var(--fg-pill-cta-icon)]">
                  <ArrowUpRight className="h-4 w-4" />
                </span>
              </Link>
              <Link
                to="/talent"
                className="inline-flex items-center gap-2 rounded-full border border-[var(--border-strong)] bg-[var(--bg-surface)] px-6 py-3 text-sm font-semibold text-[var(--text-primary)] transition hover:bg-[var(--bg-surface-muted)]"
              >
                Discover Talent
              </Link>
            </div>
          </motion.div>

          {/* Right signature Collaboration Engine */}
          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.75, delay: 0.12, ease: [0.22, 1, 0.36, 1] }}
            className="lg:col-span-7"
          >
            <CollaborationEngine />
          </motion.div>
        </div>

        {/* Scroll indicator */}
        <div className="relative flex justify-center pb-6">
          <a
            href="#intro"
            aria-label="Scroll down"
            className="inline-flex items-center gap-1.5 text-[11px] font-medium uppercase tracking-[0.14em] text-[var(--text-muted)] transition hover:text-[var(--text-primary)]"
          >
            Scroll
            <motion.span
              animate={{ y: [0, 4, 0] }}
              transition={{ duration: 1.8, repeat: Infinity, ease: 'easeInOut' }}
            >
              <ArrowDown className="h-3.5 w-3.5" />
            </motion.span>
          </a>
        </div>
      </section>

      {/* ===== MARKETPLACE INTRODUCTION ===== */}
      <section id="intro" className="mx-auto max-w-[1280px] px-4 py-20 sm:px-6 lg:px-8 lg:py-24">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.55 }}
          className="max-w-2xl"
        >
          <h2 className="font-display text-3xl font-bold tracking-tight sm:text-4xl">
            One platform. Two possibilities.
          </h2>
          <p className="mt-3 text-base leading-relaxed text-[var(--text-secondary)]">
            Whether you have skills to offer or a project to build, Oshunno brings the right people
            together.
          </p>
        </motion.div>

        <div className="mt-12 grid grid-cols-1 gap-6 lg:grid-cols-2">
          {/* Panel A */}
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.55 }}
            className="card-surface flex flex-col justify-between overflow-hidden rounded-3xl p-7 sm:p-8"
          >
            <div>
              <span className="text-[11px] font-bold uppercase tracking-[0.14em] text-[var(--accent)]">
                Offer your skills
              </span>
              <h3 className="mt-3 font-display text-2xl font-bold">
                Turn your skills into opportunities.
              </h3>
              <p className="mt-2.5 text-sm leading-relaxed text-[var(--text-secondary)]">
                Showcase your abilities, discover projects, gain experience, and build your
                portfolio.
              </p>

              {/* Miniature UI preview */}
              <div className="mt-6 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface-muted)] p-4">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <Avatar name="Abir Hasan" color="#3F6212" size="sm" />
                    <div>
                      <p className="text-xs font-bold">Abir Hasan</p>
                      <p className="text-[10px] text-[var(--text-muted)]">CSE · Southeast University</p>
                    </div>
                  </div>
                  <span className="rounded-full bg-[#ECF9D2] px-2 py-0.5 text-[10px] font-semibold text-[#2B4A00] dark:bg-lime-400/15 dark:text-lime-300">
                    4.9 ★
                  </span>
                </div>
                <div className="mt-3 flex flex-wrap gap-1.5">
                  <SkillTag label="React" />
                  <SkillTag label="UI/UX Design" />
                  <SkillTag label="Java" />
                </div>
              </div>
            </div>

            <div className="mt-7">
              <Link
                to="/explore"
                className="inline-flex items-center gap-2 rounded-full bg-[var(--bg-pill-cta)] px-5 py-2.5 text-xs font-semibold text-[var(--fg-pill-cta)] transition hover:opacity-90"
              >
                Explore Projects
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </motion.div>

          {/* Panel B */}
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.55, delay: 0.1 }}
            className="card-surface flex flex-col justify-between overflow-hidden rounded-3xl p-7 sm:p-8"
          >
            <div>
              <span className="text-[11px] font-bold uppercase tracking-[0.14em] text-orange-600 dark:text-orange-400">
                Find your talent
              </span>
              <h3 className="mt-3 font-display text-2xl font-bold">
                Find the people who bring ideas to life.
              </h3>
              <p className="mt-2.5 text-sm leading-relaxed text-[var(--text-secondary)]">
                Discover talented students for your business, startup, club, or organization.
              </p>

              {/* Miniature matching stack */}
              <div className="mt-6 space-y-2 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface-muted)] p-4">
                {[
                  { name: 'Rafid Ahmed', role: 'React · TypeScript', color: '#D97706', rating: '5.0' },
                  { name: 'Nafis Karim', role: 'Photography · Editing', color: '#059669', rating: '4.9' },
                ].map((person) => (
                  <div
                    key={person.name}
                    className="flex items-center justify-between rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2"
                  >
                    <div className="flex items-center gap-2.5">
                      <Avatar name={person.name} color={person.color} size="xs" />
                      <div>
                        <p className="text-xs font-bold">{person.name}</p>
                        <p className="text-[10px] text-[var(--text-muted)]">{person.role}</p>
                      </div>
                    </div>
                    <span className="text-[11px] font-bold tabular-nums text-[var(--accent)]">
                      {person.rating} ★
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div className="mt-7">
              <Link
                to="/talent"
                className="inline-flex items-center gap-2 rounded-full border border-[var(--border-strong)] bg-[var(--bg-surface)] px-5 py-2.5 text-xs font-semibold text-[var(--text-primary)] transition hover:bg-[var(--bg-surface-muted)]"
              >
                Discover Talent
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </motion.div>
        </div>
      </section>

      {/* ===== PROJECT MARKETPLACE PREVIEW ===== */}
      <section
        id="opportunities"
        className="border-y border-[var(--border-subtle)] bg-[var(--bg-surface)]/45 py-20 lg:py-24"
      >
        <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div className="max-w-xl">
              <h2 className="font-display text-3xl font-bold tracking-tight sm:text-4xl">
                Opportunities worth exploring.
              </h2>
              <p className="mt-2.5 text-base text-[var(--text-secondary)]">
                Find projects that match your skills, interests, and ambitions.
              </p>
            </div>
            <Link
              to="/explore"
              className="inline-flex shrink-0 items-center gap-1.5 text-sm font-semibold text-[var(--accent)] hover:underline"
            >
              Explore All Projects <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
            {previewProjects.map((item, idx) => (
              <motion.article
                key={item.id}
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.45, delay: idx * 0.06 }}
                whileHover={{ y: -4 }}
                className="card-surface-interactive flex cursor-pointer flex-col rounded-2xl p-5"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex min-w-0 items-center gap-2.5">
                    <OrgLogo
                      name={item.orgName}
                      logoUrl={item.orgLogoUrl}
                      color={item.orgColor}
                      size="sm"
                    />
                    <span className="truncate text-xs font-bold text-[var(--text-primary)]">
                      {item.orgName}
                    </span>
                  </div>
                  <CompensationBadge type={item.compensationType} showIcon={false} />
                </div>

                <h3 className="mt-4 font-display text-base font-bold text-[var(--text-primary)]">
                  {item.title}
                </h3>
                <p className="mt-2 line-clamp-2 text-sm text-[var(--text-secondary)]">
                  {item.summary}
                </p>

                <div className="mt-4 flex flex-wrap gap-1.5">
                  {item.skills.map((sk) => (
                    <SkillTag key={sk} label={sk} />
                  ))}
                </div>

                <div className="mt-auto flex items-center justify-between border-t border-[var(--border-subtle)] pt-4 mt-5 text-xs">
                  <span className="font-bold text-[var(--text-primary)] tabular-nums">
                    {item.compensationDisplay}
                  </span>
                  <div className="flex items-center gap-3 text-[var(--text-muted)]">
                    <span className="inline-flex items-center gap-1 tabular-nums">
                      <Calendar className="h-3.5 w-3.5" />
                      {item.deadlineLabel}
                    </span>
                    <Link
                      to="/explore"
                      className="inline-flex items-center gap-0.5 font-semibold text-[var(--accent)] hover:underline"
                    >
                      View <ArrowUpRight className="h-3 w-3" />
                    </Link>
                  </div>
                </div>
              </motion.article>
            ))}
          </div>
        </div>
      </section>

      {/* ===== TALENT DISCOVERY PREVIEW ===== */}
      <section id="talent" className="mx-auto max-w-[1280px] px-4 py-20 sm:px-6 lg:px-8 lg:py-24">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div className="max-w-xl">
            <h2 className="font-display text-3xl font-bold tracking-tight sm:text-4xl">
              Talent is everywhere. Discover it.
            </h2>
            <p className="mt-2.5 text-base text-[var(--text-secondary)]">
              Find students with the creativity, technical knowledge, and skills your next project
              needs.
            </p>
          </div>
          <Link
            to="/talent"
            className="inline-flex shrink-0 items-center gap-1.5 text-sm font-semibold text-[var(--accent)] hover:underline"
          >
            Discover All Talent <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {previewTalent.map((person, idx) => (
            <motion.div
              key={person.id}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.25 }}
              transition={{ duration: 0.45, delay: idx * 0.08 }}
              whileHover={{ y: -5 }}
            >
              <Link
                to={`/profile/${person.id}`}
                className="card-surface-interactive group flex h-full flex-col rounded-2xl p-5"
              >
                <div className="flex items-center justify-between gap-2">
                  <Avatar
                    name={person.name}
                    src={person.avatarUrl}
                    color={person.avatarColor}
                    size="md"
                  />
                  <span className="inline-flex items-center gap-1 rounded-full bg-[var(--bg-surface-muted)] px-2.5 py-1 text-xs font-bold tabular-nums">
                    <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                    {person.rating.toFixed(1)}
                  </span>
                </div>

                <h3 className="mt-4 font-display text-base font-bold group-hover:text-[var(--accent)]">
                  {person.name}
                </h3>
                <p className="mt-0.5 text-xs text-[var(--text-muted)]">
                  {person.department} · {person.university}
                </p>

                <p className="mt-3 line-clamp-2 text-xs leading-relaxed text-[var(--text-secondary)]">
                  {person.bio}
                </p>

                <div className="mt-3 flex flex-wrap gap-1.5">
                  {person.skills.map((sk) => (
                    <SkillTag key={sk} label={sk} />
                  ))}
                </div>

                <div className="mt-4 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-muted)] px-3 py-2 text-[11px] transition group-hover:border-[var(--accent)]/50">
                  <span className="block text-[10px] text-[var(--text-muted)]">Portfolio</span>
                  <span className="truncate font-semibold text-[var(--text-primary)]">
                    {person.portfolioTitle}
                  </span>
                </div>

                <div className="mt-auto flex items-center justify-between pt-4 text-xs">
                  <span className="inline-flex items-center gap-1 font-medium text-[var(--text-muted)] tabular-nums">
                    <Briefcase className="h-3.5 w-3.5 text-[var(--accent)]" />
                    {person.completed} done
                  </span>
                  <span className="inline-flex items-center gap-0.5 font-semibold text-[var(--text-primary)] group-hover:text-[var(--accent)]">
                    View Profile <ArrowUpRight className="h-3.5 w-3.5" />
                  </span>
                </div>
              </Link>
            </motion.div>
          ))}
        </div>
      </section>

      {/* ===== FLEXIBLE COMPENSATION ===== */}
      <section
        id="compensation"
        className="border-y border-[var(--border-subtle)] bg-[var(--bg-surface)]/45 py-20 lg:py-24"
      >
        <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <h2 className="font-display text-3xl font-bold tracking-tight sm:text-4xl">
              Value comes in different forms.
            </h2>
            <p className="mt-2.5 text-base text-[var(--text-secondary)]">
              Great collaborations are not always about money. Find a way to exchange value that
              works for everyone.
            </p>
          </div>

          <div className="mt-10">
            <ExchangeVisualizer />
          </div>
        </div>
      </section>

      {/* ===== HOW IT WORKS ===== */}
      <section id="how-it-works" className="mx-auto max-w-[1280px] px-4 py-20 sm:px-6 lg:px-8 lg:py-24">
        <div className="max-w-xl">
          <h2 className="font-display text-3xl font-bold tracking-tight sm:text-4xl">
            From idea to collaboration.
          </h2>
        </div>
        <div className="mt-12">
          <HowItWorksTimeline />
        </div>
      </section>

      {/* ===== FINAL CTA ===== */}
      <section className="mx-auto max-w-[1280px] px-4 pb-20 sm:px-6 lg:px-8">
        <div
          className="relative overflow-hidden rounded-3xl px-6 py-16 text-center text-white sm:px-12 sm:py-20"
          style={{ background: 'var(--hero-gradient)' }}
        >
          <div
            className="pointer-events-none absolute inset-0 opacity-[0.07]"
            style={{
              backgroundImage:
                'linear-gradient(to right, #ffffff 1px, transparent 1px), linear-gradient(to bottom, #ffffff 1px, transparent 1px)',
              backgroundSize: '40px 40px',
            }}
          />
          <div className="relative z-10 mx-auto max-w-2xl">
            <h2 className="font-display text-3xl font-extrabold tracking-tight sm:text-5xl">
              Your next opportunity{' '}
              <span className="font-serif-accent font-normal italic text-[#B4F14C]">
                starts here.
              </span>
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-white/75 sm:text-base">
              Bring your skills, ideas, and ambitions. Find the people and projects that move them
              forward.
            </p>
            <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
              {isAuthenticated ? (
                <Link
                  to="/dashboard"
                  className="inline-flex items-center gap-2 rounded-full bg-[#B4F14C] py-3 pl-6 pr-2.5 text-sm font-semibold text-[#0B0C0F] transition hover:bg-[#C2F568]"
                >
                  Open Dashboard
                  <span className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-[#0B0C0F] text-[#B4F14C]">
                    <ArrowUpRight className="h-4 w-4" />
                  </span>
                </Link>
              ) : (
                <button
                  type="button"
                  onClick={() => openAuthModal('register')}
                  className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-[#B4F14C] py-3 pl-6 pr-2.5 text-sm font-semibold text-[#0B0C0F] transition hover:bg-[#C2F568]"
                >
                  Get Started
                  <span className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-[#0B0C0F] text-[#B4F14C]">
                    <ArrowUpRight className="h-4 w-4" />
                  </span>
                </button>
              )}
              <Link
                to="/explore"
                className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/10 px-6 py-3 text-sm font-semibold text-white transition hover:bg-white/20"
              >
                Explore Projects
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* ===== FOOTER ===== */}
      <footer className="border-t border-[var(--border-subtle)] py-12">
        <div className="mx-auto flex max-w-[1280px] flex-col justify-between gap-8 px-4 sm:px-6 md:flex-row md:items-center lg:px-8">
          <div className="max-w-xs">
            <Logo />
            <p className="mt-3 text-xs leading-relaxed text-[var(--text-muted)]">
              University-centered talent and project collaboration marketplace connecting skills
              with real opportunities.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-xs font-medium text-[var(--text-secondary)]">
            <Link to="/explore" className="hover:text-[var(--text-primary)]">
              Explore Projects
            </Link>
            <Link to="/talent" className="hover:text-[var(--text-primary)]">
              Discover Talent
            </Link>
            <a href="#intro" className="hover:text-[var(--text-primary)]">
              About
            </a>
            <a href="mailto:hello@oshunno.bd" className="hover:text-[var(--text-primary)]">
              Contact
            </a>
            <span className="text-[var(--text-muted)]">Privacy Policy</span>
            <span className="text-[var(--text-muted)]">Terms and Conditions</span>
          </div>
        </div>
        <div className="mx-auto mt-8 max-w-[1280px] border-t border-[var(--border-subtle)] px-4 pt-6 text-xs text-[var(--text-muted)] sm:px-6 lg:px-8">
          © {CURRENT_YEAR} Oshunno. All rights reserved.
        </div>
      </footer>

      <AuthModal />
      <ToastContainer />
    </div>
  );
}
