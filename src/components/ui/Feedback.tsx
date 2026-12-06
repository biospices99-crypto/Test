import { CheckCircle2, Info, XCircle } from 'lucide-react';
import type { ReactNode } from 'react';

type Tone = 'ok' | 'error' | 'info';

const tones: Record<Tone, string> = {
  ok: 'border-feedback-ok/50 bg-feedback-ok/10 text-ink-primary',
  error: 'border-feedback-error/50 bg-feedback-error/10 text-ink-primary',
  info: 'border-gold/30 bg-surface-base/50 text-ink-primary',
};

const icons: Record<Tone, ReactNode> = {
  ok: <CheckCircle2 className="h-5 w-5 shrink-0 text-feedback-ok" aria-hidden />,
  error: <XCircle className="h-5 w-5 shrink-0 text-feedback-error" aria-hidden />,
  info: <Info className="h-5 w-5 shrink-0 text-gold" aria-hidden />,
};

export function Feedback({ tone, children, className = '' }: { tone: Tone; children: ReactNode; className?: string }) {
  return (
    <div role="status" aria-live="polite" className={`flex items-start gap-3 rounded-xl border px-4 py-3 animate-fade-up ${tones[tone]} ${className}`}>
      <span className="mt-0.5">{icons[tone]}</span>
      <div>{children}</div>
    </div>
  );
}
