import { useLanguage } from '../i18n/LanguageContext';
import { LAB_IDS, MAX_POINTS, useSession } from '../state/SessionContext';

export function ResultsPage() {
  const { t } = useLanguage();
  const { completedLabs, points } = useSession();
  return (
    <section className="mx-auto max-w-3xl px-4 pt-12 sm:px-6">
      <h1 className="text-3xl font-bold">{t('results.title')}</h1>
      <dl className="mt-6 grid gap-4 sm:grid-cols-2">
        <div className="rounded-card border border-gold/25 bg-surface-raised p-5">
          <dt className="text-ink-muted">{t('results.labs')}</dt>
          <dd className="sci mt-1 text-4xl font-bold text-gold">
            {completedLabs.size} / {LAB_IDS.length}
          </dd>
        </div>
        <div className="rounded-card border border-gold/25 bg-surface-raised p-5">
          <dt className="text-ink-muted">{t('results.points')}</dt>
          <dd className="sci mt-1 text-4xl font-bold text-gold">
            {points} / {MAX_POINTS}
          </dd>
        </div>
      </dl>
    </section>
  );
}
