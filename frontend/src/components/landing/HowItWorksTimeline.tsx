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
    offset: ['start 80%', 'end 55%'],
  });
  const lineScale = useTransform(scrollYProgress, [0, 1], [0.1, 1]);

  return (
    <div ref={ref} className="relative">
      {/* Desktop horizontal connecting track */}
      <div className="pointer-events-none absolute left-0 right-0 top-[23px] hidden h-[2px] bg-[var(--border-subtle)] lg:block">
        <motion.div
          className="h-full origin-left bg-gradient-to-r from-[#B4F14C] via-[#A3E635] to-[#FB923C]"
          style={{ scaleX: lineScale }}
        />
      </div>

      {/* Mobile vertical connecting track */}
      <div className="pointer-events-none absolute bottom-4 left-[23px] top-4 w-[2px] bg-[var(--border-subtle)] lg:hidden">
        <motion.div
          className="h-full origin-top bg-gradient-to-b from-[#B4F14C] via-[#A3E635] to-[#FB923C]"
          style={{ scaleY: lineScale }}
        />
      </div>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-4 lg:gap-6">
        {STEPS.map((step, idx) => (
          <motion.div
            key={step.num}
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.35 }}
            transition={{ duration: 0.5, delay: idx * 0.1, ease: [0.22, 1, 0.36, 1] }}
            className="relative flex gap-5 lg:flex-col lg:gap-4"
          >
            <div className="relative z-10 flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-[var(--border-strong)] bg-[var(--bg-surface)] font-display text-sm font-bold text-[var(--accent)] shadow-xs">
              {step.num}
            </div>
            <div className="pt-1 lg:pt-0">
              <h3 className="font-display text-base font-bold text-[var(--text-primary)]">
                {step.title}
              </h3>
              <p className="mt-1.5 text-sm leading-relaxed text-[var(--text-secondary)]">
                {step.description}
              </p>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
}

