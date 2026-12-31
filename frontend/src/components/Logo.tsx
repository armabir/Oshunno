export function Logo({ compact = false }: { compact?: boolean }) {
  return (
    <div className="flex items-center gap-2.5 select-none">
      <div
        className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl transition-colors"
        style={{
          backgroundColor: 'var(--bg-pill-cta)',
          color: 'var(--fg-pill-cta)',
        }}
      >
        <svg viewBox="0 0 28 28" className="h-5 w-5" fill="none" aria-hidden="true">
          <circle cx="14" cy="14" r="7.5" stroke="currentColor" strokeWidth="2.8" />
          <circle
            cx="19.5"
            cy="8.5"
            r="2.7"
            className="fill-[#0B0C0F]"
          />
        </svg>
      </div>
      {!compact && (
        <div className="flex flex-col leading-none">
          <span className="font-display text-[17px] font-bold tracking-tight text-[var(--text-primary)]">
            Oshunno
          </span>
          <span className="mt-0.5 text-[10px] font-medium uppercase tracking-[0.12em] text-[var(--text-muted)]">
            Campus Market
          </span>
        </div>
      )}
    </div>
  );
}

