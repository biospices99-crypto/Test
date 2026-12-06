import { ChevronLeft, Hammer } from 'lucide-react';
import { useLanguage, type TKey } from '../i18n/LanguageContext';
import { useSession } from '../state/SessionContext';
import { Button } from '../components/ui/Button';
import type { LabId } from '../types';

export function LabPlaceholder({ lab }: { lab: LabId }) {
  const { t } = useLanguage();
  const { goTo } = useSession();
  return (
    <section className="mx-auto max-w-3xl px-4 pt-12 text-center sm:px-6">
      <p className="text-gold">{t(`labs.${lab}.title` as TKey)}</p>
      <p className="mx-auto mt-6 max-w-xl text-xl">{t(`hooks.${lab}` as TKey)}</p>
      <div className="mx-auto mt-10 max-w-md rounded-card border border-gold/25 bg-surface-raised p-6">
        <Hammer className="mx-auto h-8 w-8 text-gold" aria-hidden />
        <h1 className="mt-3 text-2xl font-bold">{t('placeholder.title')}</h1>
        <p className="mt-2 text-ink-muted">{t('placeholder.body')}</p>
      </div>
      <Button variant="secondary" className="mt-8" onClick={() => goTo('home')} icon={<ChevronLeft className="h-5 w-5 rtl:-scale-x-100" aria-hidden />}>
        {t('placeholder.back')}
      </Button>
    </section>
  );
}
