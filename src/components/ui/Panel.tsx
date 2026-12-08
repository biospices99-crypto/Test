import type { ReactNode } from 'react';

export function Panel({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <div className={`rounded-card border border-gold/25 bg-surface-raised/85 p-4 backdrop-blur-sm sm:p-6 ${className}`}>{children}</div>;
}
