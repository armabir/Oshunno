import { useEffect, useRef, useState } from 'react';
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useSpring,
  useTransform,
} from 'framer-motion';
import {
  Check,
  GraduationCap,
  Layers,
  Sparkles,
} from 'lucide-react';

type Phase = 'discovery' | 'connection' | 'matching' | 'collaboration' | 'reset';

const PHASE_TIMINGS: Array<{ phase: Phase; ms: number }> = [
  { phase: 'discovery', ms: 2000 },
  { phase: 'connection', ms: 2300 },
  { phase: 'matching', ms: 1800 },
  { phase: 'collaboration', ms: 2900 },
  { phase: 'reset', ms: 800 },
];

const PHASE_LABELS: Array<{ phase: Phase; label: string }> = [
  { phase: 'discovery', label: 'Discover' },
  { phase: 'connection', label: 'Connect' },
  { phase: 'matching', label: 'Match' },
  { phase: 'collaboration', label: 'Collaborate' },
];

const MATCH_CHIPS = ['React', 'UI Design', 'JavaScript', 'Development', 'Creativity'];

export function CollaborationEngine() {
  const containerRef = useRef<HTMLDivElement>(null);
  const [phase, setPhase] = useState<Phase>('discovery');

  // Subtle pointer parallax applied to dedicated wrapper layers
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);
  const smoothX = useSpring(mouseX, { stiffness: 120, damping: 24, mass: 0.6 });
  const smoothY = useSpring(mouseY, { stiffness: 120, damping: 24, mass: 0.6 });

  const leftParallaxX = useTransform(smoothX, [-1, 1], [-4, 4]);
  const leftParallaxY = useTransform(smoothY, [-1, 1], [-3, 3]);
  const rightParallaxX = useTransform(smoothX, [-1, 1], [4, -4]);
  const rightParallaxY = useTransform(smoothY, [-1, 1], [3, -3]);

  useEffect(() => {
    let idx = 0;
    let timer: number;
    const step = () => {
      const current = PHASE_TIMINGS[idx];
      setPhase(current.phase);
      timer = window.setTimeout(() => {
        idx = (idx + 1) % PHASE_TIMINGS.length;
        step();
      }, current.ms);
    };
    step();
    return () => window.clearTimeout(timer);
  }, []);

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const rect = containerRef.current?.getBoundingClientRect();
    if (!rect) return;
    const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    const ny = ((e.clientY - rect.top) / rect.height) * 2 - 1;
    mouseX.set(nx);
    mouseY.set(ny);
  };

  const handlePointerLeave = () => {
    mouseX.set(0);
    mouseY.set(0);
  };

  const isConnecting = phase === 'connection' || phase === 'matching' || phase === 'collaboration';
  const isMatching = phase === 'matching' || phase === 'collaboration';
  const isCollaborating = phase === 'collaboration';

  return (
    <div
      ref={containerRef}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      className="relative mx-auto w-full select-none"
    >
      {/* Outer ambient halo */}
      <div
        className="pointer-events-none absolute -inset-3 rounded-[32px] opacity-80 blur-2xl"
        style={{
          background:
            'radial-gradient(45% 45% at 22% 28%, rgba(180,241,76,0.18) 0%, transparent 72%), radial-gradient(45% 45% at 80% 70%, rgba(251,146,60,0.14) 0%, transparent 72%)',
        }}
      />

      {/* Main composition stage */}
      <div className="relative rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-surface)]/95 p-4 shadow-[var(--shadow-card-hover)] sm:p-6 dark:border-white/10 dark:bg-[#0E1110]/95">
        {/* Clipped decorative grid background */}
        <div className="pointer-events-none absolute inset-0 overflow-hidden rounded-3xl">
          <div
            className="absolute inset-0 opacity-[0.045] dark:opacity-[0.07]"
            style={{
              backgroundImage:
                'radial-gradient(circle, currentColor 1px, transparent 1px)',
              backgroundSize: '20px 20px',
            }}
          />
          <div
            className="absolute inset-x-0 top-0 h-32 opacity-60"
            style={{
              background:
                'radial-gradient(70% 100% at 50% 0%, rgba(180,241,76,0.16) 0%, transparent 75%)',
            }}
          />
        </div>

        <div className="relative z-10 flex flex-col">
          {/* Phase status rail (never overlaps cards) */}
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-subtle)] pb-3.5">
            <span className="inline-flex items-center gap-2 text-[11px] font-semibold text-[var(--text-secondary)]">
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#B4F14C] opacity-70" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-[#7EC800] dark:bg-[#B4F14C]" />
              </span>
              Live match flow
            </span>

            <div className="flex flex-wrap items-center gap-1">
              {PHASE_LABELS.map((item) => {
                const active = phase === item.phase;
                return (
                  <span
                    key={item.phase}
                    className={`rounded-full px-2.5 py-0.5 text-[10px] font-semibold transition-all duration-300 ${
                      active
                        ? 'bg-[#B4F14C] text-[#0B0C0F]'
                        : 'bg-[var(--bg-surface-muted)] text-[var(--text-muted)]'
                    }`}
                  >
                    {item.label}
                  </span>
                );
              })}
            </div>
          </div>

          {/* Two side-by-side equal-height cards — zero collision at any width */}
          <div className="grid grid-cols-1 items-stretch gap-3.5 sm:grid-cols-2 sm:gap-4">
            {/* A. TALENT PROFILE CARD */}
            <motion.div
              style={{ x: leftParallaxX, y: leftParallaxY }}
              className="flex h-full flex-col"
            >
              <motion.div
                animate={{ opacity: phase === 'reset' ? 0.65 : 1 }}
                transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                className={`relative flex h-full flex-col rounded-2xl border bg-[var(--bg-surface-elevated)] p-4 transition-all duration-500 dark:bg-[#141816] ${
                  isCollaborating
                    ? 'border-[#84CC16] shadow-[0_0_0_1px_rgba(180,241,76,0.28),0_12px_28px_rgba(132,204,22,0.12)]'
                    : 'border-[var(--border-strong)] shadow-[0_4px_14px_rgba(0,0,0,0.06)]'
                }`}
              >
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#3F6212] font-display text-xs font-bold text-white ring-2 ring-[#B4F14C]/45">
                    AH
                  </div>
                  <div className="min-w-0">
                    <p className="truncate font-display text-sm font-bold text-[var(--text-primary)]">
                      Abir Hasan
                    </p>
                    <p className="flex items-center gap-1 truncate text-[11px] text-[var(--text-muted)]">
                      <GraduationCap className="h-3 w-3 shrink-0" />
                      Southeast University
                    </p>
                  </div>
                </div>

                <p className="mt-2.5 text-[11px] font-medium text-[var(--text-secondary)]">
                  Computer Science &amp; Engineering
                </p>

                <div className="mt-3 flex flex-wrap gap-1.5">
                  {['React', 'Java', 'UI/UX Design'].map((skill) => {
                    const matched =
                      isMatching && (skill === 'React' || skill === 'UI/UX Design');
                    return (
                      <motion.span
                        key={skill}
                        animate={{
                          backgroundColor: matched
                            ? 'rgba(180, 241, 76, 0.24)'
                            : 'rgba(128, 128, 128, 0.1)',
                          borderColor: matched
                            ? 'rgba(132, 204, 22, 0.78)'
                            : 'rgba(128, 128, 128, 0.22)',
                        }}
                        transition={{ duration: 0.3 }}
                        className={`rounded-md border px-2 py-0.5 text-[10px] font-semibold ${
                          matched
                            ? 'text-[#2B4A00] dark:text-[#C5F56F]'
                            : 'text-[var(--text-secondary)]'
                        }`}
                      >
                        {skill}
                      </motion.span>
                    );
                  })}
                </div>

                <div className="mt-auto flex items-center justify-between border-t border-[var(--border-subtle)] pt-3 text-[10px] font-semibold">
                  <span className="inline-flex items-center gap-1.5 text-[#4D8000] dark:text-[#B4F14C]">
                    <span className="h-1.5 w-1.5 rounded-full bg-[#7EC800] dark:bg-[#B4F14C]" />
                    Available
                  </span>
                  <span className="text-[var(--text-muted)]">Talent</span>
                </div>

                {/* Port dot (desktop) */}
                <span
                  aria-hidden="true"
                  className={`absolute -bottom-1.5 left-1/2 hidden h-3 w-3 -translate-x-1/2 rounded-full border-2 border-[var(--bg-surface)] transition-colors duration-300 dark:border-[#0E1110] sm:block ${
                    isConnecting ? 'bg-[#B4F14C]' : 'bg-[var(--border-strong)]'
                  }`}
                />
              </motion.div>
            </motion.div>

            {/* Mobile vertical divider connector */}
            <div className="flex justify-center sm:hidden" aria-hidden="true">
              <div
                className={`h-4 w-px transition-colors duration-300 ${
                  isConnecting
                    ? 'bg-gradient-to-b from-[#B4F14C] to-[#FB923C]'
                    : 'bg-[var(--border-strong)]'
                }`}
              />
            </div>

            {/* B. PROJECT OPPORTUNITY CARD */}
            <motion.div
              style={{ x: rightParallaxX, y: rightParallaxY }}
              className="flex h-full flex-col"
            >
              <motion.div
                animate={{ opacity: phase === 'reset' ? 0.65 : 1 }}
                transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                className={`relative flex h-full flex-col rounded-2xl border bg-[var(--bg-surface-elevated)] p-4 transition-all duration-500 dark:bg-[#141816] ${
                  isCollaborating
                    ? 'border-orange-400 shadow-[0_0_0_1px_rgba(251,146,60,0.28),0_12px_28px_rgba(251,146,60,0.12)]'
                    : 'border-[var(--border-strong)] shadow-[0_4px_14px_rgba(0,0,0,0.06)]'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex min-w-0 items-center gap-2">
                    <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[#0F766E] font-display text-[10px] font-bold text-white">
                      TL
                    </div>
                    <span className="truncate text-xs font-bold text-[var(--text-primary)]">
                      ThreadLab
                    </span>
                  </div>
                  <span className="shrink-0 rounded-full bg-[#ECF9D2] px-2 py-0.5 text-[10px] font-semibold text-[#2B4A00] dark:bg-lime-400/15 dark:text-lime-300">
                    Open
                  </span>
                </div>

                <p className="mt-3 font-display text-sm font-bold text-[var(--text-primary)]">
                  E-commerce Website
                </p>
                <p className="mt-1 text-[11px] leading-relaxed text-[var(--text-secondary)]">
                  Looking for a frontend developer to build the launch storefront.
                </p>

                <div className="mt-3 flex flex-wrap gap-1.5">
                  {['React', 'UI Design'].map((skill) => {
                    const matched = isMatching;
                    return (
                      <motion.span
                        key={skill}
                        animate={{
                          backgroundColor: matched
                            ? 'rgba(251, 146, 60, 0.22)'
                            : 'rgba(128, 128, 128, 0.1)',
                          borderColor: matched
                            ? 'rgba(251, 146, 60, 0.8)'
                            : 'rgba(128, 128, 128, 0.22)',
                        }}
                        transition={{ duration: 0.3 }}
                        className={`rounded-md border px-2 py-0.5 text-[10px] font-semibold ${
                          matched
                            ? 'text-orange-800 dark:text-orange-300'
                            : 'text-[var(--text-secondary)]'
                        }`}
                      >
                        {skill}
                      </motion.span>
                    );
                  })}
                </div>

                <div className="mt-auto flex items-center justify-between border-t border-[var(--border-subtle)] pt-3 text-[10px] font-semibold">
                  <span className="inline-flex items-center gap-1 text-orange-600 dark:text-orange-300">
                    <Layers className="h-3 w-3" /> Hybrid
                  </span>
                  <span className="text-[var(--text-muted)]">Project</span>
                </div>

                {/* Port dot (desktop) */}
                <span
                  aria-hidden="true"
                  className={`absolute -bottom-1.5 left-1/2 hidden h-3 w-3 -translate-x-1/2 rounded-full border-2 border-[var(--bg-surface)] transition-colors duration-300 dark:border-[#0E1110] sm:block ${
                    isConnecting ? 'bg-[#FB923C]' : 'bg-[var(--border-strong)]'
                  }`}
                />
              </motion.div>
            </motion.div>
          </div>

          {/* Dedicated Curved SVG Connection Bridge (never collides with cards) */}
          <div className="relative hidden h-12 w-full sm:block" aria-hidden="true">
            <svg
              viewBox="0 0 600 48"
              preserveAspectRatio="none"
              className="h-full w-full"
              fill="none"
            >
              <defs>
                <linearGradient id="oshunno-bridge-left" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#B4F14C" stopOpacity="0.95" />
                  <stop offset="100%" stopColor="#84CC16" stopOpacity="0.95" />
                </linearGradient>
                <linearGradient id="oshunno-bridge-right" x1="100%" y1="0%" x2="0%" y2="100%">
                  <stop offset="0%" stopColor="#FB923C" stopOpacity="0.95" />
                  <stop offset="100%" stopColor="#B4F14C" stopOpacity="0.95" />
                </linearGradient>
                <filter id="oshunno-bridge-glow" x="-20%" y="-40%" width="140%" height="180%">
                  <feGaussianBlur stdDeviation="2.5" result="blur" />
                  <feMerge>
                    <feMergeNode in="blur" />
                    <feMergeNode in="SourceGraphic" />
                  </feMerge>
                </filter>
              </defs>

              {/* Dashed base guide rails */}
              <path
                d="M 148 0 C 148 28, 294 20, 298 48"
                stroke="currentColor"
                strokeOpacity="0.14"
                strokeWidth="1.5"
                strokeDasharray="4 4"
              />
              <path
                d="M 452 0 C 452 28, 306 20, 302 48"
                stroke="currentColor"
                strokeOpacity="0.14"
                strokeWidth="1.5"
                strokeDasharray="4 4"
              />

              {/* Animated illuminated paths */}
              <motion.path
                d="M 148 0 C 148 28, 294 20, 298 48"
                stroke="url(#oshunno-bridge-left)"
                strokeWidth="2.2"
                strokeLinecap="round"
                filter="url(#oshunno-bridge-glow)"
                initial={{ pathLength: 0, opacity: 0 }}
                animate={{
                  pathLength: isConnecting ? 1 : 0,
                  opacity: isConnecting ? 1 : 0,
                }}
                transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
              />
              <motion.path
                d="M 452 0 C 452 28, 306 20, 302 48"
                stroke="url(#oshunno-bridge-right)"
                strokeWidth="2.2"
                strokeLinecap="round"
                filter="url(#oshunno-bridge-glow)"
                initial={{ pathLength: 0, opacity: 0 }}
                animate={{
                  pathLength: isConnecting ? 1 : 0,
                  opacity: isConnecting ? 1 : 0,
                }}
                transition={{ duration: 0.75, delay: 0.12, ease: [0.22, 1, 0.36, 1] }}
              />

              {/* Traveling glowing signal dots */}
              {isConnecting && (
                <>
                  <circle r="3.8" fill="#B4F14C" filter="url(#oshunno-bridge-glow)">
                    <animateMotion
                      dur="1.7s"
                      repeatCount="indefinite"
                      path="M 148 0 C 148 28, 294 20, 298 48"
                    />
                  </circle>
                  <circle r="3.8" fill="#FB923C" filter="url(#oshunno-bridge-glow)">
                    <animateMotion
                      dur="1.7s"
                      begin="0.35s"
                      repeatCount="indefinite"
                      path="M 452 0 C 452 28, 306 20, 302 48"
                    />
                  </circle>
                </>
              )}
            </svg>
          </div>

          {/* Mobile short connector into hub */}
          <div className="flex justify-center py-1 sm:hidden" aria-hidden="true">
            <div
              className={`h-4 w-px transition-colors duration-300 ${
                isConnecting ? 'bg-[#B4F14C]' : 'bg-[var(--border-strong)]'
              }`}
            />
          </div>

          {/* Fixed-height Collaboration Hub Slot (CLS = 0 across all phases) */}
          <div className="flex h-[82px] items-center justify-center">
            <AnimatePresence mode="wait">
              {isCollaborating ? (
                <motion.div
                  key="collab"
                  initial={{ opacity: 0, y: 6, scale: 0.98 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -4, scale: 0.98 }}
                  transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                  className="flex w-full flex-col items-center justify-between gap-2 rounded-2xl border border-[#B4F14C]/80 bg-[#10130F] px-4 py-3 text-white shadow-[0_12px_32px_rgba(0,0,0,0.28)] sm:flex-row sm:px-5"
                >
                  <div className="flex items-center gap-2.5">
                    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#B4F14C] text-[#0B0C0F]">
                      <Check className="h-4 w-4 stroke-[3]" />
                    </span>
                    <div>
                      <p className="font-display text-[11px] font-extrabold tracking-[0.06em] text-[#B4F14C]">
                        COLLABORATION CREATED
                      </p>
                      <p className="text-[11px] text-white/70">Abir Hasan × ThreadLab</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3 text-[11px] font-medium text-white/90">
                    <span className="inline-flex items-center gap-1">
                      <Check className="h-3 w-3 text-[#B4F14C]" /> Talent
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Check className="h-3 w-3 text-orange-400" /> Project
                    </span>
                  </div>
                </motion.div>
              ) : phase === 'matching' ? (
                <motion.div
                  key="matching"
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -4 }}
                  transition={{ duration: 0.3 }}
                  className="flex w-full items-center justify-center gap-2.5 rounded-2xl border border-[#B4F14C]/70 bg-[#ECF9D2] px-4 py-3.5 text-[#2B4A00] dark:bg-lime-400/12 dark:text-[#C5F56F]"
                >
                  <Sparkles className="h-4 w-4 shrink-0" />
                  <span className="text-xs font-bold">
                    Skill match found — React &amp; UI Design
                  </span>
                </motion.div>
              ) : phase === 'connection' ? (
                <motion.div
                  key="connection"
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -4 }}
                  transition={{ duration: 0.3 }}
                  className="flex w-full items-center justify-center gap-2.5 rounded-2xl border border-[var(--border-strong)] bg-[var(--bg-surface-muted)] px-4 py-3.5 text-[var(--text-secondary)]"
                >
                  <span className="h-2 w-2 rounded-full bg-[#B4F14C]" />
                  <span className="text-xs font-medium">
                    Connecting talent skills to project requirements…
                  </span>
                </motion.div>
              ) : (
                <motion.div
                  key="idle"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.25 }}
                  className="flex w-full flex-wrap items-center justify-center gap-1.5 rounded-2xl border border-dashed border-[var(--border-strong)] bg-[var(--bg-surface-muted)]/60 px-3 py-3"
                >
                  {MATCH_CHIPS.map((label) => (
                    <span
                      key={label}
                      className="rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 py-0.5 text-[10px] font-medium text-[var(--text-muted)]"
                    >
                      {label}
                    </span>
                  ))}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </div>
  );
}
