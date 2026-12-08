import { useEffect, useState, type ReactNode } from 'react';
import { ArrowRight, ChevronLeft, Lightbulb, Timer } from 'lucide-react';
import { useLanguage, type TKey } from '../../i18n/LanguageContext';
import { useSession } from '../../state/SessionContext';
import { Button } from '../ui/Button';
import { formatTime } from '../../data/format';
import type { LabId } from '../../types';

interface LabLayoutProps {
  lab: LabId;
  step?: { current: number; total: number };
  title?: string;
  instruction?: string;
  children: ReactNode;
}

export function LabLayout({ lab, step, title, instruction, children }: LabLayoutProps) {
  const { t } = useLanguage();
  const { goTo, startLab } = useSession();
  const [started, setStarted] = useState(false);

  return (
    <section className="mx-auto max-w-5xl px-4 pt-4 sm:px-6 sm:pt-6">
      <div className="flex flex-wrap items-center gap-3">
        <Button variant="ghost" className="-ms-3" onClick={() => goTo('home')} icon={<ChevronLeft className="h-5 w-5 rtl:-scale-x-100" aria-hidden />}>
          {t('common.back')}
        </Button>
        <div className="ms-auto flex items-center gap-3 text-sm">
          {started && <LabTimer lab={lab} />}
          <span className="sci font-bold text-gold">{t(`labs.${lab}.number` as TKey)}</span>
          <span className="font-bold">{t(`labs.${lab}.title` as TKey)}</span>
        </div>
      </div>

      {!started ? (
        <LabIntro
          lab={lab}
          onStart={() => {
            startLab(lab);
            setStarted(true);
          }}
        />
      ) : (
        <div className="mt-4 animate-fade-up">
          {(step || title) && (
            <header className="mb-4">
              {step && (
                <div className="mb-2 flex items-center gap-3">
                  <ol className="flex gap-1.5" aria-hidden>
                    {Array.from({ length: step.total }, (_, i) => (
                      <li key={i} className={`h-1.5 w-8 rounded-full ${i < step.current ? 'bg-gold' : 'bg-white/15'}`} />
                    ))}
                  </ol>
                  <span className="text-sm text-ink-muted">{t('common.step', { n: step.current, total: step.total })}</span>
                </div>
              )}
              {title && <h1 className="text-2xl font-bold sm:text-3xl">{title}</h1>}
              {instruction && <p className="mt-1 text-lg text-gold-soft">{instruction}</p>}
            </header>
          )}
          {children}
        </div>
      )}
    </section>
  );
}

function LabIntro({ lab, onStart }: { lab: LabId; onStart: () => void }) {
  const { t } = useLanguage();
  const { field } = useSession();
  return (
    <div className="mx-auto mt-8 max-w-2xl animate-fade-up text-center sm:mt-14">
      <p className="text-sm font-bold uppercase ltr:tracking-widest text-gold">{t(`labs.${lab}.subtitle` as TKey)}</p>
      <h1 className="mt-3 text-3xl font-bold sm:text-5xl">{t(`labs.${lab}.challenge` as TKey)}</h1>
      <div className="mt-8 flex items-start gap-3 rounded-card border border-gold/25 bg-surface-raised p-5 text-start">
        <Lightbulb className="mt-1 h-6 w-6 shrink-0 text-gold" aria-hidden />
        <div>
          <p className="text-lg">{t(`hooks.${lab}` as TKey)}</p>
          {field && field !== 'other' && <p className="mt-2 text-ink-muted" data-testid="lens-line">{t(`lens.${lab}.${field}` as TKey)}</p>}
        </div>
      </div>
      <Button className="mt-8 px-10 text-lg" onClick={onStart} data-testid="lab-start" icon={<ArrowRight className="h-5 w-5 rtl:-scale-x-100" aria-hidden />}>
        {t('common.start')}
      </Button>
    </div>
  );
}

function LabTimer({ lab }: { lab: LabId }) {
  const { t } = useLanguage();
  const { labTimes } = useSession();
  const [begin] = useState(Date.now);
  const [now, setNow] = useState(Date.now);
  const final = labTimes[lab];

  useEffect(() => {
    if (final !== undefined) return;
    const id = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, [final]);

  return (
    <span className="sci inline-flex items-center gap-1.5 rounded-full border border-gold/30 bg-surface-base/60 px-3 py-1 font-bold text-gold" data-testid="lab-timer" title={t('common.time')}>
      <Timer className="h-4 w-4" aria-hidden />
      {formatTime(final ?? (now - begin) / 1000)}
    </span>
  );
}
