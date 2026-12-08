import { ArrowRight, House, PartyPopper, Trophy } from 'lucide-react';
import { useLanguage, type TKey } from '../../i18n/LanguageContext';
import { ACCURACY_BONUS, LAB_POINTS, useSession } from '../../state/SessionContext';
import { LAB_ORDER } from '../../data/labData';
import { formatTime } from '../../data/format';
import { Button } from '../ui/Button';
import type { LabId } from '../../types';

export function CompletionPanel({ lab, earned }: { lab: LabId; earned: number }) {
  const { t } = useLanguage();
  const { goTo, completedLabs, field, labTimes } = useSession();
  const start = LAB_ORDER.indexOf(lab);
  const nextLab = [...LAB_ORDER.slice(start + 1), ...LAB_ORDER.slice(0, start)].find((l) => !completedLabs.has(l));

  return (
    <div data-testid="lab-complete" className="mt-6 animate-fade-up rounded-card border-2 border-gold bg-surface-lab p-5 sm:p-7">
      <div className="flex flex-wrap items-center gap-3">
        <PartyPopper className="h-8 w-8 text-gold" aria-hidden />
        <h2 className="text-2xl font-bold">{t('common.labComplete')}</h2>
        <span className="sci ms-auto rounded-full bg-gold px-4 py-1 text-lg font-bold text-ink-onLight">
          {earned > 0 ? t('common.pointsEarned', { points: earned }) : '+0'}
        </span>
      </div>
      {labTimes[lab] !== undefined && (
        <p className="sci mt-2 text-sm text-ink-muted" data-testid="lab-time">
          {t('common.time')}: <span className="font-bold text-ink-primary">{formatTime(labTimes[lab]!)}</span>
        </p>
      )}
      {earned === LAB_POINTS + ACCURACY_BONUS && <p className="mt-2 text-sm text-gold-soft">{t('common.perfectBonus', { bonus: ACCURACY_BONUS })}</p>}
      {earned === 0 && <p className="mt-2 text-sm text-ink-muted">{t('common.replay')}</p>}

      <p className="mt-5 text-sm font-bold uppercase ltr:tracking-widest text-gold">{t('common.nowYouKnow')}</p>
      <p className="mt-1 text-lg">{t(`takeaways.${lab}` as TKey)}</p>
      {field && field !== 'other' && (
        <p className="mt-3 border-s-2 border-gold/50 ps-3 text-ink-muted">
          <span className="font-bold text-ink-primary">{t('common.forYourField')}: </span>
          {t(`lens.${lab}.${field}` as TKey)}
        </p>
      )}

      <div className="mt-6 flex flex-wrap gap-3">
        {nextLab ? (
          <Button onClick={() => goTo(nextLab)} data-testid="next-lab" icon={<ArrowRight className="h-5 w-5 rtl:-scale-x-100" aria-hidden />}>
            {t('common.nextLab')}: {t(`labs.${nextLab}.title` as TKey)}
          </Button>
        ) : (
          <Button onClick={() => goTo('results')} data-testid="see-results" icon={<Trophy className="h-5 w-5" aria-hidden />}>
            {t('common.seeResults')}
          </Button>
        )}
        <Button variant="secondary" onClick={() => goTo('home')} icon={<House className="h-5 w-5" aria-hidden />}>
          {t('common.home')}
        </Button>
      </div>
    </div>
  );
}
