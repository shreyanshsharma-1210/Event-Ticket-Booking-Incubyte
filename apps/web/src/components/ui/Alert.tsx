import type { ReactNode } from 'react';

interface AlertProps {
  variant?: 'error' | 'success' | 'info';
  children: ReactNode;
}

const variantClasses: Record<NonNullable<AlertProps['variant']>, string> = {
  error: 'border-rose-500/40 bg-rose-950/60 text-rose-200',
  success: 'border-lime-400/40 bg-lime-950/40 text-lime-200',
  info: 'border-slate-700 bg-slate-800/80 text-slate-200',
};

export function Alert({ variant = 'info', children }: AlertProps) {
  return (
    <div
      role={variant === 'error' ? 'alert' : 'status'}
      className={`rounded-xl border px-4 py-3 text-sm ${variantClasses[variant]}`}
    >
      {children}
    </div>
  );
}
