interface StatusBadgeProps {
  tone: 'gold' | 'success' | 'danger' | 'neutral';
  children: React.ReactNode;
}

const TONE_MAP: Record<StatusBadgeProps['tone'], string> = {
  gold: 'border-[var(--ep-border-strong)] bg-[var(--ep-accent-tint)] text-[var(--ep-accent)]',
  success:
    'border-[var(--ep-badge-avail-border)] bg-[var(--ep-badge-avail-bg)] text-[var(--ep-badge-avail-text)]',
  danger:
    'border-[var(--ep-badge-sold-border)] bg-[var(--ep-badge-sold-bg)] text-[var(--ep-badge-sold-text)]',
  neutral:
    'border-[var(--ep-border-neutral)] bg-[var(--ep-bg-subtle)] text-[var(--ep-text-secondary)]',
};

export function StatusBadge({ tone, children }: StatusBadgeProps) {
  return (
    <span
      className={`font-mono-meta inline-flex shrink-0 items-center rounded-full border px-2.5 py-0.5 text-[10px] font-medium uppercase tracking-[0.1em] ${TONE_MAP[tone]}`}
    >
      {children}
    </span>
  );
}
