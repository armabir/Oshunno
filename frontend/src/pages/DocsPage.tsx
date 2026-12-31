import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  CheckCircle2,
  Database,
  Globe,
  Info,
  Layers,
  Lock,
  Menu,
  Moon,
  Server,
  ShieldCheck,
  Sun,
  X,
} from 'lucide-react';
import { CodeBlock } from '../components/docs/CodeBlock';
import { Logo } from '../components/Logo';
import { useTheme } from '../context/ThemeContext';

const SECTIONS = [
  { id: 'overview', label: 'A. Project Overview' },
  { id: 'problem-sdg', label: 'B. Problem & SDG Alignment' },
  { id: 'features', label: 'C. Features & Workflows' },
  { id: 'architecture', label: 'D. Tech Stack & Architecture' },
  { id: 'setup', label: 'E. Installation & Local Setup' },
  { id: 'credentials', label: 'F. Demo Credentials & Roles' },
  { id: 'testing', label: 'G. Testing Guide' },
  { id: 'ai-disclosure', label: 'H. AI & Third-Party Services' },
  { id: 'team', label: 'I. Team & Contributions' },
  { id: 'limitations', label: 'J. Limitations & Roadmap' },
] as const;

const API_ENDPOINTS = [
  { method: 'GET', path: '/api/health', auth: 'Public', desc: 'Service health check' },
  { method: 'GET', path: '/api/bootstrap', auth: 'Optional JWT', desc: 'Initial hydration (scoped per user/admin)' },
  { method: 'POST', path: '/api/auth/register', auth: 'Public', desc: 'Create a regular user account (bcrypt hashed)' },
  { method: 'POST', path: '/api/auth/login', auth: 'Public', desc: 'Authenticate and receive signed JWT' },
  { method: 'GET', path: '/api/auth/me', auth: 'JWT', desc: 'Fetch current authenticated profile' },
  { method: 'GET', path: '/api/users', auth: 'Public', desc: 'List marketplace member profiles' },
  { method: 'GET', path: '/api/users/:id', auth: 'Public', desc: 'Fetch a public user profile' },
  { method: 'PATCH', path: '/api/users/me', auth: 'JWT', desc: 'Update own profile, avatar URL, skills, portfolio' },
  { method: 'GET', path: '/api/organizations', auth: 'Public', desc: 'List organizations' },
  { method: 'POST', path: '/api/organizations', auth: 'User JWT', desc: 'Create an organization' },
  { method: 'PATCH', path: '/api/organizations/:id', auth: 'Owner / Manager', desc: 'Update organization details' },
  { method: 'GET', path: '/api/projects', auth: 'Public', desc: 'List all marketplace projects' },
  { method: 'POST', path: '/api/projects', auth: 'Owner / Manager', desc: 'Publish a project under an organization' },
  { method: 'POST', path: '/api/projects/:id/apply', auth: 'User JWT', desc: 'Apply (blocks self-org & duplicates)' },
  { method: 'PATCH', path: '/api/applications/:id/status', auth: 'Owner / Manager', desc: 'Accept or reject an application' },
  { method: 'POST', path: '/api/projects/:id/submit', auth: 'Collaborator JWT', desc: 'Submit deliverable note and attachments' },
  { method: 'POST', path: '/api/projects/:id/rework', auth: 'Owner / Manager', desc: 'Request revisions with feedback' },
  { method: 'POST', path: '/api/projects/:id/complete', auth: 'Owner / Manager', desc: 'Approve work, complete project & rate 1–5' },
  { method: 'GET', path: '/api/notifications', auth: 'JWT', desc: 'Fetch user/admin notifications' },
  { method: 'PATCH', path: '/api/notifications/read-all', auth: 'JWT', desc: 'Mark all notifications as read' },
  { method: 'PATCH', path: '/api/admin/suspend', auth: 'Admin JWT', desc: 'Suspend or restore user, org, or project' },
];

export function DocsPage() {
  const { theme, toggleTheme } = useTheme();
  const [activeId, setActiveId] = useState<string>(SECTIONS[0].id);
  const [mobileTocOpen, setMobileTocOpen] = useState(false);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible.length > 0) {
          setActiveId(visible[0].target.id);
        }
      },
      { rootMargin: '-96px 0px -65% 0px', threshold: 0 }
    );

    SECTIONS.forEach(({ id }) => {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    });

    return () => observer.disconnect();
  }, []);

  const scrollTo = (id: string) => {
    setMobileTocOpen(false);
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <div className="min-h-dvh bg-[var(--bg-canvas)] text-[var(--text-primary)]">
      {/* Sticky Top Header */}
      <header className="sticky top-0 z-30 border-b border-[var(--border-subtle)] bg-[var(--bg-topbar)] backdrop-blur-lg">
        <div className="mx-auto flex h-16 max-w-[1320px] items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileTocOpen((p) => !p)}
              aria-label="Toggle documentation menu"
              className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] lg:hidden"
            >
              {mobileTocOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </button>
            <Link to="/" className="flex items-center gap-3">
              <Logo />
              <span className="hidden rounded-full border border-[var(--border-strong)] bg-[var(--bg-surface-muted)] px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[var(--text-secondary)] sm:inline-flex">
                Docs
              </span>
            </Link>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
              className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)] transition hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]"
            >
              {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>
            <Link
              to="/explore"
              className="hidden items-center gap-1 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3.5 py-1.5 text-xs font-semibold text-[var(--text-primary)] hover:border-[var(--border-strong)] sm:inline-flex"
            >
              Explore App
            </Link>
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 rounded-full bg-[var(--bg-pill-cta)] px-4 py-1.5 text-xs font-semibold text-[var(--fg-pill-cta)] transition hover:opacity-90"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Home
            </Link>
          </div>
        </div>

        {/* Mobile TOC drawer */}
        {mobileTocOpen && (
          <nav
            aria-label="Documentation sections"
            className="border-t border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-3 lg:hidden"
          >
            <div className="grid grid-cols-1 gap-1 sm:grid-cols-2">
              {SECTIONS.map((s) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => scrollTo(s.id)}
                  className={`cursor-pointer rounded-lg px-3 py-2 text-left text-xs font-medium ${
                    activeId === s.id
                      ? 'bg-[var(--bg-nav-active)] font-semibold text-[var(--text-primary)]'
                      : 'text-[var(--text-secondary)]'
                  }`}
                >
                  {s.label}
                </button>
              ))}
            </div>
          </nav>
        )}
      </header>

      <div className="mx-auto grid max-w-[1320px] grid-cols-1 gap-8 px-4 py-10 sm:px-6 lg:grid-cols-12 lg:px-8">
        {/* Sticky Desktop Sidebar Navigation */}
        <aside className="hidden lg:col-span-3 lg:block">
          <nav
            aria-label="Documentation table of contents"
            className="sticky top-24 space-y-1 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3"
          >
            <p className="px-3 pb-2 pt-1 text-[10px] font-bold uppercase tracking-[0.14em] text-[var(--text-muted)]">
              On this page
            </p>
            {SECTIONS.map((s) => {
              const active = activeId === s.id;
              return (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => scrollTo(s.id)}
                  className={`flex w-full cursor-pointer items-center justify-between rounded-xl px-3 py-2 text-left text-xs transition ${
                    active
                      ? 'bg-[var(--bg-nav-active)] font-semibold text-[var(--text-primary)]'
                      : 'font-medium text-[var(--text-secondary)] hover:bg-[var(--bg-surface-muted)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  <span>{s.label}</span>
                  {active && <span className="h-1.5 w-1.5 rounded-full bg-[var(--accent)]" />}
                </button>
              );
            })}
            <div className="mt-3 border-t border-[var(--border-subtle)] px-3 pt-3">
              <a
                href="https://github.com/armabir/Oshunno"
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--accent)] hover:underline"
              >
                GitHub Repository
                <ArrowUpRight className="h-3.5 w-3.5" />
              </a>
            </div>
          </nav>
        </aside>

        {/* Main Documentation Content */}
        <main className="min-w-0 space-y-14 pb-20 lg:col-span-9">
          {/* Header Banner */}
          <div className="card-surface rounded-3xl p-7 sm:p-9">
            <span className="inline-flex items-center gap-2 rounded-full border border-[var(--border-strong)] bg-[var(--bg-surface-muted)] px-3 py-1 text-[10px] font-bold uppercase tracking-[0.14em] text-[var(--text-secondary)]">
              <span className="h-1.5 w-1.5 rounded-full bg-[#B4F14C]" />
              Hackathon Documentation
            </span>
            <h1 className="mt-4 font-display text-3xl font-extrabold tracking-tight sm:text-4xl">
              Oshunno Technical & Product Documentation
            </h1>
            <p className="mt-3 max-w-2xl text-sm leading-relaxed text-[var(--text-secondary)] sm:text-base">
              Complete guide for judges and developers evaluating <strong>Oshunno</strong> — a
              university-centered talent and project collaboration marketplace connecting skills with
              opportunities.
            </p>
            <div className="mt-6 flex flex-wrap gap-3 text-xs">
              <a
                href="https://oshunno.vercel.app"
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 rounded-full bg-[var(--bg-pill-cta)] px-4 py-2 font-semibold text-[var(--fg-pill-cta)]"
              >
                Live App <ArrowUpRight className="h-3.5 w-3.5" />
              </a>
              <a
                href="https://oshunno-backend.vercel.app/api/health"
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border-strong)] bg-[var(--bg-surface)] px-4 py-2 font-semibold text-[var(--text-primary)]"
              >
                API Health Check <ArrowUpRight className="h-3.5 w-3.5" />
              </a>
              <a
                href="https://github.com/armabir/Oshunno"
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border-strong)] bg-[var(--bg-surface)] px-4 py-2 font-semibold text-[var(--text-primary)]"
              >
                Source Code <ArrowUpRight className="h-3.5 w-3.5" />
              </a>
            </div>
          </div>

          {/* A. Project Overview */}
          <section id="overview" className="scroll-mt-24 space-y-4">
            <h2 className="font-display text-2xl font-bold tracking-tight">
              A. Project Overview
            </h2>
            <div className="card-surface space-y-4 rounded-2xl p-6 text-sm leading-relaxed text-[var(--text-secondary)]">
              <p>
                <strong className="text-[var(--text-primary)]">Oshunno</strong> is a full-stack,
                university-focused talent and collaboration marketplace. Instead of splitting people
                into rigid &ldquo;freelancer&rdquo; and &ldquo;client&rdquo; accounts, every regular
                user can both showcase their skills to apply for projects <em>and</em> create
                organizations to publish projects and hire peers.
              </p>
              <div className="grid grid-cols-1 gap-4 pt-2 sm:grid-cols-2">
                <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-muted)] p-4">
                  <h3 className="font-display text-xs font-bold uppercase tracking-wider text-[var(--text-primary)]">
                    The Problem
                  </h3>
                  <p className="mt-1.5 text-xs leading-relaxed">
                    University students struggle to find small, credible, skill-building projects
                    compatible with academic schedules. Meanwhile, student clubs, startups, and
                    local businesses struggle to find affordable creative or technical talent.
                  </p>
                </div>
                <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-muted)] p-4">
                  <h3 className="font-display text-xs font-bold uppercase tracking-wider text-[var(--text-primary)]">
                    The Solution
                  </h3>
                  <p className="mt-1.5 text-xs leading-relaxed">
                    A single campus marketplace supporting four flexible compensation models —
                    <strong> Monetary</strong>, <strong>Barter</strong>, <strong>Hybrid</strong>,
                    and <strong>Voluntary</strong> — paired with organization-based publishing,
                    deliverable submissions, rework requests, and 1–5 star ratings.
                  </p>
                </div>
              </div>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <h3 className="font-display text-xs font-bold uppercase tracking-wider text-[var(--text-primary)]">
                    Target Users
                  </h3>
                  <ul className="mt-1.5 list-disc space-y-1 pl-4 text-xs">
                    <li>University students seeking real-world experience, income, or portfolio work</li>
                    <li>Student-led startups, clubs, teams, and small local businesses</li>
                    <li>Platform administrators moderating content and accounts</li>
                  </ul>
                </div>
                <div>
                  <h3 className="font-display text-xs font-bold uppercase tracking-wider text-[var(--text-primary)]">
                    Core Value Proposition
                  </h3>
                  <p className="mt-1.5 text-xs leading-relaxed">
                    <em>&ldquo;Skills meet opportunities.&rdquo;</em> One account supports both
                    contributing and publishing, removing barriers to early-career collaboration
                    whether value is exchanged in cash, products, perks, or campus credit.
                  </p>
                </div>
              </div>
            </div>
          </section>

          {/* B. Problem Statement & SDG Alignment */}
          <section id="problem-sdg" className="scroll-mt-24 space-y-4">
            <h2 className="font-display text-2xl font-bold tracking-tight">
              B. Problem Statement &amp; UN SDG Alignment
            </h2>
            <div className="card-surface space-y-4 rounded-2xl p-6 text-sm leading-relaxed text-[var(--text-secondary)]">
              <p>
                Traditional freelance platforms favor established professionals with international
                payment access and lengthy review histories, leaving university students with few
                accessible ways to convert emerging skills into verified project work. On the
                demand side, campus clubs and small businesses often need focused help (a landing
                page, photo shoot, menu copy, or event video) that doesn&apos;t justify agency rates.
              </p>

              <div className="rounded-xl border border-[#B4F14C]/60 bg-[#ECF9D2] p-5 text-[#1F3500] dark:border-lime-400/25 dark:bg-lime-400/10 dark:text-lime-100">
                <p className="text-[11px] font-bold uppercase tracking-[0.12em]">
                  Selected UN Sustainable Development Goal
                </p>
                <h3 className="mt-1.5 font-display text-lg font-bold">
                  SDG 8 — Decent Work and Economic Growth
                </h3>
                <p className="mt-2 text-xs leading-relaxed">
                  <strong>Primary Target — Target 8.6:</strong> Promote youth employment, education,
                  and training by connecting students directly with structured, portfolio-building
                  project opportunities.
                </p>
                <p className="mt-1.5 text-xs leading-relaxed">
                  <strong>Supporting Link — Target 8.3:</strong> Support small businesses,
                  student-led startups, and clubs with accessible creative and technical
                  collaboration without requiring high upfront capital.
                </p>
              </div>
            </div>
          </section>

          {/* C. Features & Functionality */}
          <section id="features" className="scroll-mt-24 space-y-4">
            <h2 className="font-display text-2xl font-bold tracking-tight">
              C. Features &amp; Functionality
            </h2>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {[
                {
                  title: 'Authentication & Dual-Activity Accounts',
                  who: 'Visitors, Users, Admins',
                  desc: 'JWT-based Sign Up and Sign In with bcrypt password hashing. Two roles only: User and Admin. Every User can simultaneously apply to projects and manage organizations.',
                },
                {
                  title: 'Public Talent Profile & Edit Modal',
                  who: 'All Users (public view; owner edit)',
                  desc: 'Unified profile page (/profile and /profile/:userId) displaying avatar URL, university/department, availability, rating, completed count, skills, portfolio, experience, and organizations. Only the owner sees Edit Profile with compact Talent and Org setup completion bars.',
                },
                {
                  title: 'Organizations Management',
                  who: 'Users (manage own), Admins (moderate)',
                  desc: 'Create and edit multiple organizations (Business, Club, Team, Startup, Other) with logo URL/color, description, website, social link, location, and contact email. Clicking an org card or org name inside a project modal opens Organization Details.',
                },
                {
                  title: 'Organization-Linked Project Publishing',
                  who: 'Organization owners & managers',
                  desc: 'Every project must belong to an organization. Supports Monetary (BDT ৳), Barter, Hybrid, and Voluntary compensation types with conditional form fields. Users without an organization are guided to create one first.',
                },
                {
                  title: 'Explore Projects & Discover Talent',
                  who: 'Public & Authenticated',
                  desc: 'Search, filter by category/status/compensation/skill/university, and sort. Talent cards display star rating, review count, and total completed work, ranked by rating by default.',
                },
                {
                  title: 'Applications Hub (Applied & Received)',
                  who: 'Users & Admins',
                  desc: 'Toggle between Applied (submitted applications) and Received (incoming applications for owned/managed organizations). Includes search, project filter, status filters, sorting, and inline Accept / Reject actions.',
                },
                {
                  title: 'Work Submissions, Rework & Ratings',
                  who: 'Collaborators & Project Publishers',
                  desc: 'Accepted collaborators attach files/links and submit deliverables inside the Project Details modal. Publishers can either Accept & Complete with a 1–5 star rating (updating live profile ratings) or Request Rework with a reason that notifies the collaborator.',
                },
                {
                  title: 'Admin Moderation & Notifications',
                  who: 'Admin role only',
                  desc: 'Card-based oversight across People, Organizations, and Projects. Admins can suspend or restore any user, organization, or project with a required reason, automatically creating a notification for affected accounts.',
                },
              ].map((feat) => (
                <article key={feat.title} className="card-surface rounded-2xl p-5">
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="font-display text-sm font-bold text-[var(--text-primary)]">
                      {feat.title}
                    </h3>
                  </div>
                  <p className="mt-1 text-[11px] font-semibold text-[var(--accent)]">{feat.who}</p>
                  <p className="mt-2 text-xs leading-relaxed text-[var(--text-secondary)]">
                    {feat.desc}
                  </p>
                </article>
              ))}
            </div>

            <div className="card-surface rounded-2xl p-5">
              <h3 className="font-display text-sm font-bold text-[var(--text-primary)]">
                End-to-End Collaboration Workflow
              </h3>
              <div className="mt-3 flex flex-wrap items-center gap-2 text-xs font-medium text-[var(--text-secondary)]">
                {[
                  'Create Organization',
                  'Publish Project',
                  'Student Applies',
                  'Owner Accepts',
                  'Collaborator Submits Work',
                  'Rework or Approve + 1–5★ Rating',
                ].map((step, i, arr) => (
                  <span key={step} className="inline-flex items-center gap-2">
                    <span className="rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface-muted)] px-3 py-1 text-[var(--text-primary)]">
                      {step}
                    </span>
                    {i < arr.length - 1 && <ArrowRight className="h-3.5 w-3.5 text-[var(--accent)]" />}
                  </span>
                ))}
              </div>
            </div>
          </section>

          {/* D. Technology Stack & Architecture */}
          <section id="architecture" className="scroll-mt-24 space-y-5">
            <h2 className="font-display text-2xl font-bold tracking-tight">
              D. Technology Stack &amp; Architecture
            </h2>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {[
                {
                  icon: Globe,
                  title: 'Frontend',
                  items: [
                    'React 19 + TypeScript',
                    'Vite 8',
                    'Tailwind CSS v4 (@tailwindcss/vite)',
                    'React Router DOM v7',
                    'Framer Motion (animations)',
                    'Lucide React (icons)',
                  ],
                },
                {
                  icon: Server,
                  title: 'Backend',
                  items: [
                    'NestJS 11 (CommonJS)',
                    'TypeScript + Express 5',
                    'class-validator & class-transformer',
                    '@nestjs/jwt + bcryptjs',
                    '@nestjs/config',
                    'Vercel Serverless adapter',
                  ],
                },
                {
                  icon: Database,
                  title: 'Database & Hosting',
                  items: [
                    'PostgreSQL (Supabase)',
                    'Prisma ORM 7 + @prisma/adapter-pg',
                    'pg connection pooler (port 6543)',
                    'Frontend hosted on Vercel',
                    'Backend API hosted on Vercel',
                  ],
                },
              ].map(({ icon: Icon, title, items }) => (
                <div key={title} className="card-surface rounded-2xl p-5">
                  <div className="flex items-center gap-2">
                    <Icon className="h-4 w-4 text-[var(--accent)]" />
                    <h3 className="font-display text-sm font-bold">{title}</h3>
                  </div>
                  <ul className="mt-3 space-y-1.5 text-xs text-[var(--text-secondary)]">
                    {items.map((item) => (
                      <li key={item} className="flex items-center gap-2">
                        <span className="h-1 w-1 rounded-full bg-[var(--accent)]" />
                        {item}
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>

            {/* Simple Architecture Flow */}
            <div className="card-surface rounded-2xl p-6">
              <h3 className="font-display text-sm font-bold text-[var(--text-primary)]">
                System Communication Flow
              </h3>
              <div className="mt-4 grid grid-cols-1 items-center gap-3 md:grid-cols-5">
                <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-muted)] p-3.5 text-center md:col-span-1">
                  <Globe className="mx-auto h-5 w-5 text-[var(--accent)]" />
                  <p className="mt-1.5 text-xs font-bold">React SPA</p>
                  <p className="text-[10px] text-[var(--text-muted)]">Vercel Frontend</p>
                </div>
                <div className="flex items-center justify-center text-xs font-semibold text-[var(--text-muted)]">
                  HTTPS + JWT →
                </div>
                <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-muted)] p-3.5 text-center md:col-span-1">
                  <Server className="mx-auto h-5 w-5 text-[var(--accent)]" />
                  <p className="mt-1.5 text-xs font-bold">NestJS API</p>
                  <p className="text-[10px] text-[var(--text-muted)]">Vercel Serverless</p>
                </div>
                <div className="flex items-center justify-center text-xs font-semibold text-[var(--text-muted)]">
                  Prisma PG →
                </div>
                <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-muted)] p-3.5 text-center md:col-span-1">
                  <Database className="mx-auto h-5 w-5 text-[var(--accent)]" />
                  <p className="mt-1.5 text-xs font-bold">PostgreSQL</p>
                  <p className="text-[10px] text-[var(--text-muted)]">Supabase Pooler</p>
                </div>
              </div>
              <p className="mt-4 text-xs text-[var(--text-muted)]">
                Data models (7 tables): <code>users</code>, <code>organizations</code>,{' '}
                <code>projects</code>, <code>applications</code>, <code>work_submissions</code>,{' '}
                <code>notifications</code>, and <code>activities</code>.
              </p>
            </div>

            {/* Key REST Endpoints */}
            <div className="card-surface overflow-hidden rounded-2xl">
              <div className="border-b border-[var(--border-subtle)] px-5 py-3.5">
                <h3 className="flex items-center gap-2 font-display text-sm font-bold">
                  <Layers className="h-4 w-4 text-[var(--accent)]" />
                  REST API Reference
                </h3>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="border-b border-[var(--border-subtle)] bg-[var(--bg-surface-muted)] text-[10px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
                    <tr>
                      <th className="px-4 py-2.5">Method</th>
                      <th className="px-4 py-2.5">Endpoint</th>
                      <th className="px-4 py-2.5">Access</th>
                      <th className="px-4 py-2.5">Purpose</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[var(--border-subtle)]">
                    {API_ENDPOINTS.map((ep) => (
                      <tr key={`${ep.method}-${ep.path}`}>
                        <td className="px-4 py-2 font-mono font-bold text-[var(--accent)]">
                          {ep.method}
                        </td>
                        <td className="px-4 py-2 font-mono text-[var(--text-primary)]">{ep.path}</td>
                        <td className="px-4 py-2 text-[var(--text-muted)]">{ep.auth}</td>
                        <td className="px-4 py-2 text-[var(--text-secondary)]">{ep.desc}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </section>

          {/* E. Installation & Local Setup */}
          <section id="setup" className="scroll-mt-24 space-y-4">
            <h2 className="font-display text-2xl font-bold tracking-tight">
              E. Installation &amp; Local Setup
            </h2>

            <div className="card-surface space-y-5 rounded-2xl p-6 text-sm text-[var(--text-secondary)]">
              <div>
                <h3 className="font-display text-sm font-bold text-[var(--text-primary)]">
                  Prerequisites
                </h3>
                <ul className="mt-1.5 list-disc space-y-1 pl-5 text-xs">
                  <li>Node.js 20+ (recommended Node 22 LTS) and npm</li>
                  <li>A PostgreSQL database (Supabase recommended)</li>
                  <li>Git</li>
                </ul>
              </div>

              <div className="space-y-2">
                <h3 className="font-display text-sm font-bold text-[var(--text-primary)]">
                  1. Clone the repository
                </h3>
                <CodeBlock
                  label="terminal"
                  code={`git clone https://github.com/armabir/Oshunno.git
cd Oshunno`}
                />
              </div>

              <div className="space-y-2">
                <h3 className="font-display text-sm font-bold text-[var(--text-primary)]">
                  2. Configure Backend environment variables
                </h3>
                <p className="text-xs">
                  Copy <code>backend/.env.example</code> to <code>backend/.env</code> and supply
                  your own database URL and JWT secret (URL-encode special characters like{' '}
                  <code>@</code> as <code>%40</code> in PostgreSQL passwords):
                </p>
                <CodeBlock
                  label="backend/.env"
                  code={`PORT=4000
FRONTEND_URL="https://oshunno.vercel.app,http://localhost:5173"
JWT_SECRET="replace-with-strong-secret"
JWT_EXPIRES_IN="7d"

DATABASE_URL="postgresql://postgres.<ref>:<password>@<host>:6543/postgres?pgbouncer=true"
DIRECT_URL="postgresql://postgres.<ref>:<password>@<host>:5432/postgres"`}
                />
              </div>

              <div className="space-y-2">
                <h3 className="font-display text-sm font-bold text-[var(--text-primary)]">
                  3. Install dependencies, push schema &amp; seed database
                </h3>
                <CodeBlock
                  label="terminal (backend)"
                  code={`cd backend
npm install
npm run prisma:generate
npm run prisma:push
npm run prisma:seed
npm run dev`}
                />
                <p className="text-xs text-[var(--text-muted)]">
                  The NestJS API starts on <code>http://localhost:4000/api</code>.
                </p>
              </div>

              <div className="space-y-2">
                <h3 className="font-display text-sm font-bold text-[var(--text-primary)]">
                  4. Start the Frontend
                </h3>
                <p className="text-xs">
                  Open a second terminal from the repository root. The Vite dev server proxies{' '}
                  <code>/api</code> to <code>http://localhost:4000</code> automatically (or set{' '}
                  <code>VITE_API_URL</code> in <code>frontend/.env</code>).
                </p>
                <CodeBlock
                  label="terminal (frontend)"
                  code={`cd frontend
npm install
npm run dev`}
                />
              </div>

              <div className="space-y-2">
                <h3 className="font-display text-sm font-bold text-[var(--text-primary)]">
                  5. Production Build Check
                </h3>
                <CodeBlock
                  label="terminal"
                  code={`cd backend && npm run build
cd ../frontend && npm run build`}
                />
              </div>
            </div>
          </section>

          {/* F. Demo Credentials & User Roles */}
          <section id="credentials" className="scroll-mt-24 space-y-4">
            <h2 className="font-display text-2xl font-bold tracking-tight">
              F. Demo Credentials &amp; User Roles
            </h2>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <div className="card-surface rounded-2xl p-5">
                <div className="flex items-center gap-2">
                  <Lock className="h-4 w-4 text-[var(--accent)]" />
                  <h3 className="font-display text-base font-bold">Role: User</h3>
                </div>
                <p className="mt-2 text-xs text-[var(--text-secondary)]">
                  Every regular user shares one unified account capable of both offering talent and
                  publishing projects through organizations.
                </p>
                <ul className="mt-3 space-y-1 text-xs text-[var(--text-secondary)]">
                  <li>• Edit talent profile, avatar URL, skills, portfolio &amp; experience</li>
                  <li>• Create &amp; edit multiple organizations</li>
                  <li>• Publish projects under owned/managed organizations</li>
                  <li>• Apply to projects, accept/reject incoming applications</li>
                  <li>• Submit deliverables, request rework, and rate completed work (1–5★)</li>
                </ul>
                <div className="mt-4 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-muted)] p-3 font-mono text-xs">
                  <div>
                    <span className="text-[var(--text-muted)]">Email: </span>
                    <span className="font-semibold text-[var(--text-primary)]">armabir@gmail.com</span>
                  </div>
                  <div className="mt-1">
                    <span className="text-[var(--text-muted)]">Pass:  </span>
                    <span className="font-semibold text-[var(--text-primary)]">pass1234</span>
                  </div>
                </div>
              </div>

              <div className="card-surface rounded-2xl p-5">
                <div className="flex items-center gap-2">
                  <ShieldCheck className="h-4 w-4 text-[var(--accent)]" />
                  <h3 className="font-display text-base font-bold">Role: Admin</h3>
                </div>
                <p className="mt-2 text-xs text-[var(--text-secondary)]">
                  Platform administrator overseeing marketplace activity, accounts, organizations,
                  and project listings.
                </p>
                <ul className="mt-3 space-y-1 text-xs text-[var(--text-secondary)]">
                  <li>• View platform-wide metrics and activity feed</li>
                  <li>• Inspect People, Organizations, Projects &amp; Applications</li>
                  <li>• Suspend or restore users, organizations, and projects with a reason</li>
                  <li>• Automatically notify affected owners upon moderation actions</li>
                  <li>• No personal profile or project-application clutter</li>
                </ul>
                <div className="mt-4 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-muted)] p-3 font-mono text-xs">
                  <div>
                    <span className="text-[var(--text-muted)]">Email: </span>
                    <span className="font-semibold text-[var(--text-primary)]">admin@oshunno</span>
                  </div>
                  <div className="mt-1">
                    <span className="text-[var(--text-muted)]">Pass:  </span>
                    <span className="font-semibold text-[var(--text-primary)]">pass1234</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="flex items-start gap-2.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-muted)] px-4 py-3 text-xs text-[var(--text-secondary)]">
              <Info className="mt-0.5 h-4 w-4 shrink-0 text-[var(--accent)]" />
              <span>
                Other seeded test users sharing password <code>pass1234</code>:{' '}
                <code>sarah@threadlab.bd</code>, <code>rafid@nsu.edu</code>,{' '}
                <code>nafis@buet.ac.bd</code>, <code>tasnim@bracu.ac.bd</code>,{' '}
                <code>tanvir@seucc.org</code>.
              </span>
            </div>
          </section>

          {/* G. Testing Guide */}
          <section id="testing" className="scroll-mt-24 space-y-4">
            <h2 className="font-display text-2xl font-bold tracking-tight">G. Testing Guide</h2>
            <div className="card-surface space-y-4 rounded-2xl p-6 text-sm text-[var(--text-secondary)]">
              <ol className="space-y-3 text-xs leading-relaxed">
                {[
                  {
                    t: '1. Public Landing & Marketplace Browsing',
                    d: 'Open https://oshunno.vercel.app/ to explore the Collaboration Engine animation, switch between Projects and Talent previews, test the Light/Dark theme toggle, and browse /explore and /talent without signing in.',
                  },
                  {
                    t: '2. Sign Up as a New User',
                    d: 'Click Get Started → Sign up with any new email. Confirm the Dashboard shows an empty My Projects state with 0 projects until you apply or publish your own.',
                  },
                  {
                    t: '3. Sign In as Abir (armabir@gmail.com / pass1234)',
                    d: 'Open Projects → Collaborations → Menu Copywriting & Brand Story and test attaching a file/link and clicking Submit work. Open Applications → Received to accept/reject pending applicants on ThreadLab.',
                  },
                  {
                    t: '4. Review Work & Rate (1–5★)',
                    d: 'Open Social Media Campaign Design (ThreadLab) in Projects → Published or Explore Projects. Review Tasnim’s submitted files and test either Request Rework or Accept & Complete with a star rating.',
                  },
                  {
                    t: '5. Organization & Project Publishing',
                    d: 'Open Organizations to edit Kanso Studio or create a new organization (Business, Club, Team, Startup, Other). Click Post project and confirm the BDT ৳ field appears for Monetary/Hybrid types.',
                  },
                  {
                    t: '6. Admin Moderation (admin@oshunno / pass1234)',
                    d: 'Sign in as Admin. Note Profile and Projects are hidden from the sidebar. Visit Discover Talent, Organizations, or Explore Projects and test Suspend / Restore with a reason; sign back in as the affected user to verify the notification arrived.',
                  },
                ].map((step) => (
                  <li key={step.t} className="flex items-start gap-2.5">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[var(--accent)]" />
                    <div>
                      <p className="font-semibold text-[var(--text-primary)]">{step.t}</p>
                      <p className="mt-0.5">{step.d}</p>
                    </div>
                  </li>
                ))}
              </ol>

              <p className="border-t border-[var(--border-subtle)] pt-3 text-xs text-[var(--text-muted)]">
                <strong>Automated Tests:</strong> No unit/E2E test suite is configured in this
                hackathon release. Type safety and static checks are run with{' '}
                <code>npm run build</code> (both apps) and <code>npm run lint</code> (<code>oxlint</code> in frontend).
              </p>
            </div>
          </section>

          {/* H. AI & Third-Party Services Disclosure */}
          <section id="ai-disclosure" className="scroll-mt-24 space-y-4">
            <h2 className="font-display text-2xl font-bold tracking-tight">
              H. AI &amp; Third-Party Services Disclosure
            </h2>
            <div className="card-surface space-y-4 rounded-2xl p-6 text-sm text-[var(--text-secondary)]">
              <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-muted)] p-4 text-xs">
                <strong className="text-[var(--text-primary)]">Runtime AI Usage: None.</strong>{' '}
                Oshunno does <strong>not</strong> call any LLM, AI API, or ML recommendation model
                inside the application. Search, filtering, talent ranking, and matching are
                implemented with deterministic TypeScript and PostgreSQL queries.
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="border-b border-[var(--border-subtle)] text-[10px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
                    <tr>
                      <th className="py-2 pr-4">Service</th>
                      <th className="py-2 pr-4">Purpose</th>
                      <th className="py-2">Notes</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[var(--border-subtle)]">
                    <tr>
                      <td className="py-2.5 pr-4 font-semibold text-[var(--text-primary)]">Supabase</td>
                      <td className="py-2.5 pr-4">Managed PostgreSQL database &amp; connection pooler</td>
                      <td className="py-2.5 text-[var(--text-muted)]">Accessed via Prisma 7 + pg adapter</td>
                    </tr>
                    <tr>
                      <td className="py-2.5 pr-4 font-semibold text-[var(--text-primary)]">Vercel</td>
                      <td className="py-2.5 pr-4">Frontend static hosting &amp; serverless backend API</td>
                      <td className="py-2.5 text-[var(--text-muted)]">SPA rewrites + Node function</td>
                    </tr>
                    <tr>
                      <td className="py-2.5 pr-4 font-semibold text-[var(--text-primary)]">Google Fonts</td>
                      <td className="py-2.5 pr-4">Web typography (Inter, Plus Jakarta Sans, Instrument Serif)</td>
                      <td className="py-2.5 text-[var(--text-muted)]">System font fallback available</td>
                    </tr>
                    <tr>
                      <td className="py-2.5 pr-4 font-semibold text-[var(--text-primary)]">RandomUser &amp; Unsplash</td>
                      <td className="py-2.5 pr-4">Sample avatar &amp; organization logo URLs in seed data</td>
                      <td className="py-2.5 text-[var(--text-muted)]">Users can paste any HTTPS image URL</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          </section>

          {/* I. Team Members & Contributions */}
          <section id="team" className="scroll-mt-24 space-y-4">
            <h2 className="font-display text-2xl font-bold tracking-tight">
              I. Team Members &amp; Contributions
            </h2>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              <div className="card-surface rounded-2xl p-5">
                <p className="font-display text-sm font-bold text-[var(--text-primary)]">
                  Abir Hasan (@armabir)
                </p>
                <p className="mt-0.5 text-[11px] font-semibold text-[var(--accent)]">
                  Repository Owner
                </p>
                <p className="mt-2 text-xs text-[var(--text-secondary)]">
                  [Add final contribution summary before submission.]
                </p>
              </div>
              <div className="card-surface rounded-2xl p-5">
                <p className="font-display text-sm font-bold text-[var(--text-primary)]">
                  Rukaiya Sultana Mim
                </p>
                <p className="mt-0.5 text-[11px] font-semibold text-[var(--accent)]">
                  Team Member
                </p>
                <p className="mt-2 text-xs text-[var(--text-secondary)]">
                  [Add role &amp; contribution summary before submission.]
                </p>
              </div>
              <div className="card-surface rounded-2xl p-5">
                <p className="font-display text-sm font-bold text-[var(--text-primary)]">
                  Bithy Akter Neela
                </p>
                <p className="mt-0.5 text-[11px] font-semibold text-[var(--accent)]">
                  Team Member
                </p>
                <p className="mt-2 text-xs text-[var(--text-secondary)]">
                  [Add role &amp; contribution summary before submission.]
                </p>
              </div>
            </div>
          </section>

          {/* J. Known Limitations & Future Improvements */}
          <section id="limitations" className="scroll-mt-24 space-y-4">
            <h2 className="font-display text-2xl font-bold tracking-tight">
              J. Known Limitations &amp; Future Improvements
            </h2>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <div className="card-surface rounded-2xl p-5">
                <h3 className="font-display text-sm font-bold text-[var(--text-primary)]">
                  Current Limitations
                </h3>
                <ul className="mt-2.5 space-y-2 text-xs leading-relaxed text-[var(--text-secondary)]">
                  <li>• <strong>File uploads are metadata-only:</strong> attached deliverable files record file name/size locally (plus pasted external URLs) rather than uploading binaries to object storage.</li>
                  <li>• <strong>Images use external URLs:</strong> profile avatars and organization logos accept image URLs rather than binary image uploads.</li>
                  <li>• <strong>No payment gateway or escrow:</strong> Monetary/Hybrid compensation is agreed and displayed, not processed in-app.</li>
                  <li>• <strong>No email verification or password reset:</strong> auth is standard JWT login/signup without SMTP email flows.</li>
                  <li>• <strong>No automated test suite</strong> (unit/E2E tests) yet.</li>
                  <li>• <strong>Baseline rating values:</strong> seeded accounts include demo baseline review counts alongside live ratings from completed projects.</li>
                </ul>
              </div>
              <div className="card-surface rounded-2xl p-5">
                <h3 className="font-display text-sm font-bold text-[var(--text-primary)]">
                  Planned Future Improvements
                </h3>
                <ul className="mt-2.5 space-y-2 text-xs leading-relaxed text-[var(--text-secondary)]">
                  <li>• Direct file &amp; avatar uploads using Supabase Storage</li>
                  <li>• University email verification &amp; password reset flow</li>
                  <li>• In-app messaging between accepted collaborators and publishers</li>
                  <li>• Multi-manager invitation flow inside Organization settings</li>
                  <li>• Automated Jest / Playwright test coverage</li>
                  <li>• Real-time notifications via WebSockets / SSE</li>
                </ul>
              </div>
            </div>
          </section>
        </main>
      </div>
    </div>
  );
}

