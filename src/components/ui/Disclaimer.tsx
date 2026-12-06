import { ShieldAlert } from 'lucide-react';

export function Disclaimer({ children }: { children: string }) {
  return (
    <p className="mt-6 flex items-start gap-2 text-sm text-ink-muted">
      <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-gold/80" aria-hidden />
      <span>{children}</span>
    </p>
  );
}
