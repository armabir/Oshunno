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
  { phase: 'connection', ms: 2400 },
  { phase: 'matching', ms: 1800 },
  { phase: 'collaboration', ms: 2900 },
  { phase: 'reset', ms: 900 },
];

const FLOATING_SKILLS = [
  { label: 'React', className: 'left-[8%] top-[6%]', delay: 0 },
  { label: 'UI Design', className: 'right-[6%] top-[4%]', delay: 0.4 },
  { label: 'JavaScript', className: 'left-[4%] bottom-[8%]', delay: 0.8 },
  { label: 'Development', className: 'left-[38%] top-[2%] hidden sm:inline-flex', delay: 1.1 },
  { label: 'Creativity', className: 'right-[32%] bottom-[4%] hidden sm:inline-flex', delay: 1.4 },
  { label: 'Problem Solving', className: 'right-[4%] bottom-[10%]', delay: 1.7 },
];

const PHASE_LABELS: Array<{ phase: Phase; label: string }> = [
  { phase: 'discovery', label: 'Discover' },
  { phase: 'connection', label: 'Connect' },
  { phase: 'matching', label: 'Match' },
  { phase: 'collaboration', label: 'Collaborate' },
];

export function CollaborationEngine() {
  const containerRef = useRef<HTMLDivElement>(null);
  const [phase, setPhase] = useState<Phase>('discovery');

  // Subtle pointer parallax
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);
  const smoothX = useSpring(mouseX, { stiffness: 120, damping: 24, mass: 0.6 });
  const smoothY = useSpring(mouseY, { stiffness: 120, damping: 24, mass: 0.6 });

  const leftX = useTransform(smoothX, [-1, 1], [-8, 8]);
  const leftY = useTransform(smoothY, [-1, 1], [-6, 6]);
  const rightX = useTransform(smoothX, [-1, 1], [10, -10]);
  const rightY = useTransform(smoothY, [-1, 1], [6, -6]);
  const pathShiftX = useTransform(smoothX, [-1, 1], [-5, 5]);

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
      className="relative mx-auto w-full max-w-[640px] select-none"
    >
      {/* Subtle atmospheric stage behind cards */}
      <div className="pointer-events-none absolute -inset-4 rounded-[32px] opacity-80">
        <div
          className="h-full w-full rounded-[32px]"
          style={{
            background:
              'radial-gradient(45% 45% at 24% 35%, rgba(180,241,76,0.16) 0%, transparent 72%), radial-gradient(45% 45% at 78% 60%, rgba(251,146,60,0.16) 0%, transparent 72%)',
          }}
        />
      </div>

      {/* Main composition stage */}
      <div className="relative min-h-[450px] overflow-hidden rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-surface)]/80 p-5 backdrop-blur-md sm:min-h-[490px] sm:p-7 dark:bg-[#101216]/85">
        {/* Fine grid inside stage */}
        <div
          className="pointer-events-none absolute inset-0 opacity-[0.06] dark:opacity-[0.08]"
          style={{
            backgroundImage:
              'linear-gradient(to right, currentColor 1px, transparent 1px), linear-gradient(to bottom, currentColor 1px, transparent 1px)',
            backgroundSize: '32px 32px',
          }}
        />

        {/* Floating skill particles */}
        {FLOATING_SKILLS.map((item, i) => (
          <motion.span
            key={item.label}
            initial={{ opacity: 0, y: 8 }}
            animate={{
              opacity: phase === 'reset' ? 0.25 : 0.9,
              y: [0, i % 2 === 0 ? -5 : 5, 0],
            }}
            transition={{
              opacity: { duration: 0.6, delay: item.delay * 0.25 },
              y: {
                duration: 4.2 + i * 0.5,
                repeat: Infinity,
                ease: 'easeInOut',
              },
            }}
            whileHover={{ scale: 1.08, borderColor: '#B4F14C' }}
            className={`absolute z-10 inline-flex items-center rounded-full border border-[var(--border-strong)] bg-[var(--bg-surface)] px-2.5 py-1 text-[10px] font-semibold tracking-tight text-[var(--text-secondary)] shadow-xs transition-colors ${item.className}`}
          >
            {item.label}
          </motion.span>
        ))}

        {/* Desktop Curved SVG Connection Paths + Glowing Particles */}
        <motion.svg
          viewBox="0 0 600 380"
          className="pointer-events-none absolute inset-0 hidden h-full w-full md:block"
          style={{ x: pathShiftX }}
          fill="none"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id="oshunno-path-lime" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#B4F14C" stopOpacity="0.95" />
              <stop offset="50%" stopColor="#FDE047" stopOpacity="0.85" />
              <stop offset="100%" stopColor="#FB923C" stopOpacity="0.95" />
            </linearGradient>
            <filter id="oshunno-glow" x="-40%" y="-40%" width="180%" height="180%">
              <feGaussianBlur stdDeviation="3.5" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>

          {/* Subtle base tracks */}
          <path
            d="M 190 150 C 260 95, 340 95, 410 150"
            stroke="currentColor"
            strokeOpacity="0.12"
            strokeWidth="1.5"
            strokeDasharray="4 5"
          />
          <path
            d="M 190 230 C 260 285, 340 285, 410 230"
            stroke="currentColor"
            strokeOpacity="0.12"
            strokeWidth="1.5"
            strokeDasharray="4 5"
          />

          {/* Illuminated animated connection paths */}
          <motion.path
            d="M 190 150 C 260 95, 340 95, 410 150"
            stroke="url(#oshunno-path-lime)"
            strokeWidth="2.5"
            strokeLinecap="round"
            filter="url(#oshunno-glow)"
            initial={{ pathLength: 0, opacity: 0 }}
            animate={{
              pathLength: isConnecting ? 1 : 0,
              opacity: isConnecting ? 1 : 0,
            }}
            transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
          />
          <motion.path
            d="M 410 230 C 340 285, 260 285, 190 230"
            stroke="url(#oshunno-path-lime)"
            strokeWidth="2.5"
            strokeLinecap="round"
            filter="url(#oshunno-glow)"
            initial={{ pathLength: 0, opacity: 0 }}
            animate={{
              pathLength: isConnecting ? 1 : 0,
              opacity: isConnecting ? 1 : 0,
            }}
            transition={{ duration: 0.9, delay: 0.15, ease: [0.22, 1, 0.36, 1] }}
          />

          {/* Traveling particles along both paths */}
          {isConnecting && (
            <>
              <circle r="4.5" fill="#B4F14C" filter="url(#oshunno-glow)">
                <animateMotion
                  dur="1.9s"
                  repeatCount="indefinite"
                  path="M 190 150 C 260 95, 340 95, 410 150"
                />
              </circle>
              <circle r="4.5" fill="#FB923C" filter="url(#oshunno-glow)">
                <animateMotion
                  dur="1.9s"
                  begin="0.4s"
                  repeatCount="indefinite"
                  path="M 410 230 C 340 285, 260 285, 190 230"
                />
              </circle>
            </>
          )}

          {/* Ambient nodes */}
          {[
            { cx: 190, cy: 150, color: '#B4F14C' },
            { cx: 410, cy: 150, color: '#FB923C' },
            { cx: 190, cy: 230, color: '#B4F14C' },
            { cx: 410, cy: 230, color: '#FB923C' },
          ].map((node) => (
            <motion.circle
              key={`${node.cx}-${node.cy}`}
              cx={node.cx}
              cy={node.cy}
              r={isConnecting ? 4.5 : 3}
              fill={node.color}
              animate={{
                opacity: isConnecting ? 1 : 0.4,
                scale: isMatching ? [1, 1.4, 1] : 1,
              }}
              transition={{ duration: 0.6 }}
            />
          ))}
        </motion.svg>

        {/* Cards Layout */}
        <div className="relative z-20 flex h-full min-h-[380px] flex-col items-center justify-center gap-4 py-8 md:flex-row md:items-center md:justify-between md:gap-5">
          {/* A. TALENT PROFILE CARD */}
          <motion.div
            style={{ x: leftX, y: leftY }}
            initial={{ opacity: 0, x: -34 }}
            animate={{
              opacity: phase === 'reset' ? 0.55 : 1,
              x: isConnecting ? 10 : 0,
              boxShadow: isCollaborating
                ? '0 0 0 1.5px rgba(180,241,76,0.75), 0 18px 42px rgba(180,241,76,0.12)'
                : '0 10px 28px rgba(0,0,0,0.14)',
            }}
            transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
            whileHover={{ y: -4 }}
            className="w-full max-w-[252px] rounded-2xl border border-[var(--border-strong)] bg-[var(--bg-surface)] p-4 dark:bg-[#14171D]"
          >
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#3F6212] font-display text-sm font-bold text-white ring-2 ring-[#B4F14C]/40">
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
              Computer Science
            </p>

            <div className="mt-2.5 flex flex-wrap gap-1.5">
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
                        ? 'rgba(180, 241, 76, 0.85)'
                        : 'rgba(128, 128, 128, 0.2)',
                    }}
                    transition={{ duration: 0.35 }}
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

            <div className="mt-3.5 flex items-center gap-1.5 border-t border-[var(--border-subtle)] pt-2.5 text-[10px] font-semibold text-[#4D8000] dark:text-[#B4F14C]">
              <span className="h-1.5 w-1.5 rounded-full bg-[#B4F14C]" />
              Available for Projects
            </div>
          </motion.div>

          {/* Mobile vertical connector */}
          <div className="flex h-6 w-px items-center justify-center bg-gradient-to-b from-[#B4F14C] to-[#FB923C] md:hidden" />

          {/* B. PROJECT OPPORTUNITY CARD */}
          <motion.div
            style={{ x: rightX, y: rightY }}
            initial={{ opacity: 0, x: 34 }}
            animate={{
              opacity: phase === 'reset' ? 0.55 : 1,
              x: isConnecting ? -10 : 0,
              boxShadow: isCollaborating
                ? '0 0 0 1.5px rgba(251,146,60,0.75), 0 18px 42px rgba(251,146,60,0.12)'
                : '0 10px 28px rgba(0,0,0,0.14)',
            }}
            transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
            whileHover={{ y: -4 }}
            className="w-full max-w-[252px] rounded-2xl border border-[var(--border-strong)] bg-[var(--bg-surface)] p-4 dark:bg-[#14171D]"
          >
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#0F766E] font-display text-[10px] font-bold text-white">
                  TL
                </div>
                <span className="text-xs font-bold text-[var(--text-primary)]">ThreadLab</span>
              </div>
              <span className="rounded-full bg-[#ECF9D2] px-2 py-0.5 text-[10px] font-semibold text-[#2B4A00] dark:bg-lime-400/15 dark:text-lime-300">
                Open
              </span>
            </div>

            <p className="mt-3 font-display text-sm font-bold text-[var(--text-primary)]">
              E-commerce Website
            </p>
            <p className="mt-1 text-[11px] leading-relaxed text-[var(--text-secondary)]">
              Looking for a frontend developer.
            </p>

            <div className="mt-2.5 flex flex-wrap gap-1.5">
              {['React', 'UI Design'].map((skill) => {
                const matched = isMatching;
                return (
                  <motion.span
                    key={skill}
                    animate={{
                      backgroundColor: matched
                        ? 'rgba(251, 146, 60, 0.2)'
                        : 'rgba(128, 128, 128, 0.1)',
                      borderColor: matched
                        ? 'rgba(251, 146, 60, 0.85)'
                        : 'rgba(128, 128, 128, 0.2)',
                    }}
                    transition={{ duration: 0.35 }}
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

            <div className="mt-3.5 flex items-center justify-between border-t border-[var(--border-subtle)] pt-2.5 text-[10px] font-semibold">
              <span className="inline-flex items-center gap-1 text-orange-600 dark:text-orange-300">
                <Layers className="h-3 w-3" /> Hybrid
              </span>
              <span className="text-[var(--text-muted)]">Project Listing</span>
            </div>
          </motion.div>

          {/* C. MATCH INDICATOR (Phase 3) */}
          <AnimatePresence>
            {phase === 'matching' && (
              <motion.div
                initial={{ opacity: 0, scale: 0.85, y: 10 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.9 }}
                transition={{ duration: 0.35, ease: 'easeOut' }}
                className="pointer-events-none absolute left-1/2 top-1/2 z-30 -translate-x-1/2 -translate-y-1/2 rounded-full border border-[#B4F14C]/70 bg-[#101216] px-3.5 py-1.5 text-[11px] font-bold text-[#B4F14C] shadow-lg"
              >
                <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
                  <Sparkles className="h-3.5 w-3.5" />
                  Skill match found
                </span>
              </motion.div>
            )}
          </AnimatePresence>

          {/* D. COLLABORATION CREATED CARD (Phase 4) */}
          <AnimatePresence>
            {isCollaborating && (
              <motion.div
                initial={{ opacity: 0, scale: 0.82, y: 12 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.9, y: -6 }}
                transition={{ type: 'spring', stiffness: 260, damping: 22 }}
                className="pointer-events-none absolute left-1/2 top-1/2 z-30 w-[224px] -translate-x-1/2 -translate-y-1/2 rounded-2xl border border-[#B4F14C]/80 bg-[#0F1215]/95 p-4 text-white shadow-[0_24px_60px_rgba(0,0,0,0.55)] backdrop-blur-md"
              >
                <div className="flex items-center gap-2">
                  <motion.span
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ type: 'spring', stiffness: 320, damping: 18, delay: 0.1 }}
                    className="flex h-6 w-6 items-center justify-center rounded-full bg-[#B4F14C] text-[#0B0C0F]"
                  >
                    <Check className="h-3.5 w-3.5 stroke-[3]" />
                  </motion.span>
                  <p className="font-display text-[11px] font-extrabold tracking-[0.06em] text-[#B4F14C]">
                    COLLABORATION CREATED
                  </p>
                </div>

                <div className="mt-3 space-y-1.5 text-xs">
                  <div className="flex items-center justify-between text-white/90">
                    <span>Talent Matched</span>
                    <Check className="h-3.5 w-3.5 text-[#B4F14C]" />
                  </div>
                  <div className="flex items-center justify-between text-white/90">
                    <span>Project Connected</span>
                    <Check className="h-3.5 w-3.5 text-orange-400" />
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Bottom phase rhythm bar */}
        <div className="relative z-20 mt-2 flex items-center justify-center gap-2">
          {PHASE_LABELS.map((item) => {
            const active = phase === item.phase;
            return (
              <span
                key={item.phase}
                className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[10px] font-semibold transition-all duration-300 ${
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
    </div>
  );
}

