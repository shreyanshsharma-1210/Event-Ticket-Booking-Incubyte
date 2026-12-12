import type { ReactNode } from 'react';

interface EmptyStateProps {
  title: string;
  description: string;
  action?: ReactNode;
}

export function EmptyState({ title, description, action }: EmptyStateProps) {
  return (
    <div className="border border-dashed border-[var(--ep-border-strong)] bg-[var(--ep-bg-elevated)] px-6 py-14 text-center">
      <div className="mx-auto max-w-md space-y-3">
        <p className="text-[11px] uppercase tracking-[0.26em] text-[var(--ep-accent-gold)]">
          Nothing Scheduled
        </p>
        <h3 className="font-display text-2xl font-medium text-[var(--ep-text-primary)]">{title}</h3>
        <p className="text-sm leading-relaxed text-[var(--ep-text-secondary)]">{description}</p>
        {action && <div className="pt-3">{action}</div>}
      </div>
    </div>
  );
}
