import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowDown,
  Banknote,
  HeartHandshake,
  Layers,
  Repeat2,
} from 'lucide-react';

const MODES = [
  {
    id: 'Monetary',
    label: 'Monetary',
    summary: 'Earn money through your skills.',
    rightLabel: 'Money',
    example: '৳4,000 for React landing page',
    icon: Banknote,
    accent: 'text-[#4D8000] dark:text-[#B4F14C]',
    borderActive: 'border-[#84CC16] bg-[#ECF9D2] dark:border-[#B4F14C]/70 dark:bg-lime-400/12',
  },
  {
    id: 'Barter',
    label: 'Barter',
    summary: 'Exchange products or services.',
    rightLabel: 'Product Exchange',
    example: 'Two free T-shirts for shoot',
    icon: Repeat2,
    accent: 'text-teal-700 dark:text-teal-300',
    borderActive: 'border-teal-500/70 bg-teal-50 dark:bg-teal-400/12',
  },
  {
    id: 'Hybrid',
    label: 'Hybrid',
    summary: 'Combine monetary and non-monetary rewards.',
    rightLabel: 'Money + Services',
    example: '৳1,500 + free products',
    icon: Layers,
    accent: 'text-orange-700 dark:text-orange-300',
    borderActive: 'border-orange-400/80 bg-orange-50 dark:bg-orange-400/12',
  },
  {
    id: 'Voluntary',
    label: 'Voluntary',
    summary: 'Contribute to meaningful projects and communities.',
    rightLabel: 'Community Contribution',
    example: 'Club certificate & portfolio credit',
    icon: HeartHandshake,
    accent: 'text-stone-700 dark:text-stone-300',
    borderActive: 'border-[var(--border-strong)] bg-[var(--bg-surface-muted)]',
  },
];

export function ExchangeVisualizer() {
  const [activeIdx, setActiveIdx] = useState(0);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setActiveIdx((prev) => (prev + 1) % MODES.length);
    }, 3400);
    return () => window.clearInterval(timer);
  }, []);

  const current = MODES[activeIdx];
  const Icon = current.icon;

  return (
    <div className="space-y-6">
      {/* Four distinct equal-height cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {MODES.map((m, idx) => {
          const ModeIcon = m.icon;
          const active = idx === activeIdx;
          return (
            <button
              key={m.id}
              type="button"
              onClick={() => setActiveIdx(idx)}
              className={`flex h-full cursor-pointer flex-col rounded-2xl border p-5 text-left transition-all duration-300 ${
                active
                  ? m.borderActive
                  : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] hover:border-[var(--border-strong)]'
              }`}
            >
              <ModeIcon className={`h-5 w-5 ${m.accent}`} />
              <p className="mt-3 font-display text-sm font-bold uppercase tracking-wider text-[var(--text-primary)]">
                {m.label}
              </p>
              <p className="mt-1.5 text-sm leading-relaxed text-[var(--text-secondary)]">
                {m.summary}
              </p>
            </button>
          );
        })}
      </div>

      {/* Symmetric Animated Exchange Visualization */}
      <div className="overflow-hidden rounded-3xl border border-[var(--border-strong)] bg-[var(--bg-surface)] p-5 sm:p-7 dark:bg-[#101311]">
        <div className="grid grid-cols-1 items-center gap-4 md:grid-cols-[minmax(0,280px)_1fr_minmax(0,280px)] md:gap-6">
          {/* Left node */}
          <div className="flex h-full min-h-[104px] flex-col items-center justify-center rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface-muted)] px-5 py-4 text-center">
            <span className="text-[10px] font-bold uppercase tracking-[0.14em] text-[var(--text-muted)]">
              You Contribute
            </span>
            <p className="mt-1.5 font-display text-sm font-bold text-[var(--text-primary)]">
              Skills &amp; Effort
            </p>
            <p className="mt-1 text-xs text-[var(--text-muted)]">
              Code, design, media, or strategy
            </p>
          </div>

          {/* Flowing animated line */}
          <div className="flex items-center justify-center">
            <svg
              viewBox="0 0 220 32"
              preserveAspectRatio="xMidYMid meet"
              className="hidden h-8 w-full md:block"
              fill="none"
              aria-hidden="true"
            >
              <defs>
                <linearGradient id="exchange-flow" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#B4F14C" />
                  <stop offset="100%" stopColor="#FB923C" />
                </linearGradient>
              </defs>
              <path
                d="M 8 16 H 212"
                stroke="currentColor"
                strokeOpacity="0.16"
                strokeWidth="2"
                strokeDasharray="4 6"
              />
              <motion.path
                key={current.id}
                d="M 8 16 H 212"
                stroke="url(#exchange-flow)"
                strokeWidth="2.5"
                strokeLinecap="round"
                initial={{ pathLength: 0 }}
                animate={{ pathLength: 1 }}
                transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
              />
              <circle cx="8" cy="16" r="3" fill="#B4F14C" />
              <circle cx="212" cy="16" r="3" fill="#FB923C" />
              <circle r="4" fill="#B4F14C">
                <animateMotion dur="1.6s" repeatCount="indefinite" path="M 8 16 H 212" />
              </circle>
            </svg>
            <div className="flex h-8 w-8 items-center justify-center rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface-muted)] text-[var(--accent)] md:hidden">
              <ArrowDown className="h-4 w-4" />
            </div>
          </div>

          {/* Right animated node */}
          <div className="flex h-full min-h-[104px] flex-col items-center justify-center rounded-2xl border border-[#84CC16]/60 bg-[var(--bg-surface-muted)] px-5 py-4 text-center dark:border-[#B4F14C]/45">
            <span className="text-[10px] font-bold uppercase tracking-[0.14em] text-[var(--text-muted)]">
              Value &amp; Rewards
            </span>
            <div className="mt-1.5 flex min-h-[42px] flex-col items-center justify-center">
              <AnimatePresence mode="wait">
                <motion.div
                  key={current.id}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.28 }}
                >
                  <p className={`inline-flex items-center gap-1.5 font-display text-sm font-bold ${current.accent}`}>
                    <Icon className="h-4 w-4 shrink-0" />
                    {current.rightLabel}
                  </p>
                  <p className="mt-1 text-xs text-[var(--text-muted)]">{current.example}</p>
                </motion.div>
              </AnimatePresence>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
