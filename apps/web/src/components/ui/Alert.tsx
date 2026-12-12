interface AlertProps {
  variant?: 'error' | 'success' | 'info' | 'warning';
  children: React.ReactNode;
  className?: string;
}

const VARIANT_CLASSES: Record<NonNullable<AlertProps['variant']>, string> = {
  error: 'border-[var(--ep-danger)]/45 bg-[var(--ep-danger)]/10 text-[var(--ep-danger)]',
  success: 'border-[var(--ep-success)]/45 bg-[var(--ep-success)]/10 text-[var(--ep-success)]',
  warning:
    'border-[var(--ep-accent-gold)]/50 bg-[var(--ep-accent-gold)]/10 text-[var(--ep-accent-gold)]',
  info: 'border-[var(--ep-border-strong)] bg-[var(--ep-bg-elevated)] text-[var(--ep-text-primary)]',
};

export function Alert({ variant = 'info', children, className = '' }: AlertProps) {
  return (
    <div
      role={variant === 'error' ? 'alert' : 'status'}
      className={`rounded-sm border px-4 py-3 text-sm leading-relaxed ${VARIANT_CLASSES[variant]} ${className}`}
    >
      {children}
    </div>
  );
}
