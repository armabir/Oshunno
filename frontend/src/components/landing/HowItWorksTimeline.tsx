import { useRef } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';

const STEPS = [
  {
    num: '01',
    title: 'Create Your Profile',
    description: 'Showcase your skills and experience.',
  },
  {
    num: '02',
    title: 'Discover Opportunities',
    description: 'Find projects or discover talented people.',
  },
  {
    num: '03',
    title: 'Connect and Collaborate',
    description: 'Bring the right people together.',
  },
  {
    num: '04',
    title: 'Build Your Experience',
    description: 'Complete projects and grow your portfolio.',
  },
];

export function HowItWorksTimeline() {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start 82%', 'end 58%'],
  });
  const lineScale = useTransform(scrollYProgress, [0, 1], [0.08, 1]);

  return (
    <div ref={ref} className="relative">
      {/* Desktop horizontal connecting track: exact center of badge 01 to center of badge 04 */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-6 right-[calc(25%-2.625rem)] top-[23px] hidden h-[2px] rounded-full bg-[var(--border-subtle)] lg:block"
      >
        <motion.div
          className="h-full origin-left rounded-full bg-gradient-to-r from-[#B4F14C] via-[#A3E635] to-[#FB923C]"
          style={{ scaleX: lineScale }}
        />
      </div>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-4 lg:gap-6">
        {STEPS.map((step, idx) => {
          const isLast = idx === STEPS.length - 1;
          return (
            <motion.div
              key={step.num}
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.35 }}
              transition={{ duration: 0.45, delay: idx * 0.08, ease: [0.22, 1, 0.36, 1] }}
              className="relative flex gap-5 lg:flex-col lg:gap-4"
            >
              {/* Per-step vertical connector on mobile/tablet so it never overshoots step 04 */}
              {!isLast && (
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -bottom-8 left-[23px] top-12 w-[2px] bg-[var(--border-subtle)] lg:hidden"
                >
                  <div className="h-full w-full bg-gradient-to-b from-[#B4F14C]/70 to-[#FB923C]/40" />
                </div>
              )}

              <div className="relative z-10 flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-[var(--border-strong)] bg-[var(--bg-surface)] font-display text-sm font-bold text-[var(--accent)] shadow-xs">
                {step.num}
              </div>
              <div className="pt-0.5 lg:pt-0">
                <h3 className="font-display text-base font-bold text-[var(--text-primary)]">
                  {step.title}
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-[var(--text-secondary)]">
                  {step.description}
                </p>
              </div>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}
