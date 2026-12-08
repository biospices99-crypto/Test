import { useState } from 'react';
import { Award, Camera, CheckCircle2, Dna, Printer, RotateCcw } from 'lucide-react';
import { useLanguage, type TKey } from '../i18n/LanguageContext';
import { LAB_IDS, MAX_POINTS, useSession } from '../state/SessionContext';
import { LAB_ORDER } from '../data/labData';
import { formatTime } from '../data/format';
import { Button } from '../components/ui/Button';
import { Panel } from '../components/ui/Panel';

const NAME_MAX = 40;

export function ResultsPage() {
  const { t, lang } = useLanguage();
  const { completedLabs, points, totalSeconds, goTo, resetSession } = useSession();
  const [name, setName] = useState('');
  const done = LAB_ORDER.filter((l) => completedLabs.has(l));
  const date = new Intl.DateTimeFormat(lang === 'ar' ? 'ar-BH-u-nu-latn' : 'en-GB', { dateStyle: 'long' }).format(new Date());
  const shownName = name.trim() || t('certificate.defaultName');

  return (
    <section className="mx-auto max-w-4xl px-4 pt-8 sm:px-6">
      <h1 className="text-3xl font-bold print:hidden">{t('results.title')}</h1>

      <dl className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3 print:hidden">
        <Panel>
          <dt className="text-sm text-ink-muted">{t('results.labs')}</dt>
          <dd className="sci mt-1 text-3xl font-bold text-gold sm:text-4xl" data-testid="results-labs">
            {completedLabs.size} / {LAB_IDS.length}
          </dd>
        </Panel>
        <Panel>
          <dt className="text-sm text-ink-muted">{t('results.points')}</dt>
          <dd className="sci mt-1 text-3xl font-bold text-gold sm:text-4xl" data-testid="results-points">
            {points} / {MAX_POINTS}
          </dd>
        </Panel>
        <Panel className="col-span-2 sm:col-span-1">
          <dt className="text-sm text-ink-muted">{t('results.time')}</dt>
          <dd className="sci mt-1 text-3xl font-bold text-gold sm:text-4xl" data-testid="results-time">
            {formatTime(totalSeconds)}
          </dd>
        </Panel>
      </dl>

      {done.length === 0 ? (
        <Panel className="mt-5 text-center print:hidden">
          <p className="text-lg">{t('results.none')}</p>
          <Button className="mt-4" onClick={() => goTo('home')}>
            {t('results.chooseLab')}
          </Button>
        </Panel>
      ) : (
        <div className="mt-6 print:hidden">
          <h2 className="text-xl font-bold">{t('results.completedList')}</h2>
          <ul className="mt-3 space-y-2">
            {done.map((lab) => (
              <li key={lab} className="flex gap-3 rounded-xl border border-gold/15 bg-surface-raised/60 p-3">
                <CheckCircle2 className="mt-1 h-5 w-5 shrink-0 text-feedback-ok" aria-hidden />
                <div>
                  <p className="font-bold">{t(`labs.${lab}.title` as TKey)}</p>
                  <p className="text-ink-muted">{t(`takeaways.${lab}` as TKey)}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      )}

      <label className="mt-8 block print:hidden">
        <span className="font-bold">{t('certificate.nameLabel')}</span>
        <input
          type="text"
          value={name}
          maxLength={NAME_MAX}
          autoComplete="off"
          placeholder={t('certificate.defaultName')}
          onChange={(e) => setName(e.target.value)}
          data-testid="cert-name"
          className="mt-2 block min-h-touch w-full rounded-xl border border-gold/40 bg-surface-base px-4 text-lg text-ink-primary placeholder:text-ink-muted/60 focus:border-gold focus:outline-none"
        />
      </label>

      <article
        data-testid="certificate"
        className="relative mt-5 overflow-hidden rounded-card border-4 border-double border-gold bg-surface-raised p-6 text-center [print-color-adjust:exact] sm:p-10"
      >
        <Dna className="pointer-events-none absolute -end-6 -top-6 h-40 w-40 rotate-12 text-gold/10" aria-hidden />
        <Award className="mx-auto h-12 w-12 text-gold" aria-hidden />
        <p className="mt-2 text-xs font-bold uppercase ltr:tracking-[0.2em] text-gold">{t('meta.tagline')}</p>
        <h2 className="mt-3 text-2xl font-bold sm:text-4xl">{t('certificate.title')}</h2>
        <p className="mt-5 text-ink-muted">{t('certificate.awardedTo')}</p>
        <p className="mt-1 break-words text-3xl font-bold text-gold-soft sm:text-5xl" data-testid="cert-shown-name">
          {shownName}
        </p>
        <p className="mx-auto mt-4 max-w-lg text-ink-muted">{t('certificate.body')}</p>

        {done.length > 0 && (
          <ul className="mt-5 flex flex-wrap justify-center gap-2">
            {done.map((lab) => (
              <li key={lab} className="rounded-full border border-gold/40 px-3 py-1 text-sm">
                {t(`labs.${lab}.title` as TKey)}
              </li>
            ))}
          </ul>
        )}

        <dl className="mx-auto mt-6 grid max-w-xl grid-cols-2 gap-3 sm:grid-cols-4 border-t border-gold/25 pt-4 text-sm">
          <div>
            <dt className="text-ink-muted">{t('certificate.labs')}</dt>
            <dd className="sci font-bold">
              {completedLabs.size}/{LAB_IDS.length}
            </dd>
          </div>
          <div>
            <dt className="text-ink-muted">{t('certificate.points')}</dt>
            <dd className="sci font-bold">
              {points}/{MAX_POINTS}
            </dd>
          </div>
          <div>
            <dt className="text-ink-muted">{t('certificate.time')}</dt>
            <dd className="sci font-bold">{formatTime(totalSeconds)}</dd>
          </div>
          <div>
            <dt className="text-ink-muted">{t('certificate.date')}</dt>
            <dd className="font-bold">{date}</dd>
          </div>
        </dl>
      </article>

      <p className="mt-3 flex items-center justify-center gap-2 text-gold-soft print:hidden">
        <Camera className="h-5 w-5" aria-hidden />
        {t('certificate.photoHint')}
      </p>

      <div className="mt-6 flex flex-wrap justify-center gap-3 print:hidden">
        <Button variant="secondary" onClick={() => window.print()} icon={<Printer className="h-5 w-5" aria-hidden />}>
          {t('certificate.print')}
        </Button>
        <Button onClick={resetSession} data-testid="finish-reset" icon={<RotateCcw className="h-5 w-5" aria-hidden />}>
          {t('certificate.finish')}
        </Button>
      </div>
    </section>
  );
}
