import { useState, type FormEvent } from 'react';
import { ArrowRight, Dna, Lock } from 'lucide-react';
import { useLanguage } from '../i18n/LanguageContext';
import { useSession } from '../state/SessionContext';
import { Button } from '../components/ui/Button';

const input =
  'mt-2 block min-h-touch w-full rounded-xl border border-gold/40 bg-surface-base/70 px-4 py-3 text-lg text-ink-primary placeholder:text-ink-muted/60 focus:border-gold focus:outline-none';

export function WelcomePage() {
  const { t } = useLanguage();
  const { login, skipLogin } = useSession();
  const [name, setName] = useState('');
  const [fieldText, setFieldText] = useState('');

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim() && !fieldText.trim()) skipLogin();
    else login(name, fieldText);
  };

  return (
    <section className="mx-auto grid min-h-[calc(100dvh-9rem)] max-w-5xl place-items-center px-4 py-8 sm:px-6">
      <div className="w-full max-w-xl animate-fade-up rounded-card border border-gold/30 bg-surface-raised/70 p-6 shadow-2xl shadow-black/40 backdrop-blur-md sm:p-9">
        <span className="grid h-14 w-14 place-items-center rounded-full border border-gold/50 bg-surface-base/60">
          <Dna className="h-8 w-8 text-gold" aria-hidden />
        </span>
        <p className="mt-4 text-sm text-gold">{t('welcome.badge')}</p>
        <h1 className="mt-2 bg-gradient-to-r from-gold-soft via-white to-sky-300 bg-clip-text text-3xl font-bold leading-tight text-transparent sm:text-4xl">
          {t('welcome.title')}
        </h1>
        <p className="mt-3 text-ink-muted">{t('welcome.sub')}</p>

        <form onSubmit={submit} className="mt-6 space-y-5" data-testid="welcome-form">
          <label className="block">
            <span className="font-bold">{t('welcome.nameLabel')}</span>
            <input
              type="text"
              value={name}
              maxLength={60}
              autoComplete="off"
              enterKeyHint="next"
              placeholder={t('welcome.namePh')}
              onChange={(e) => setName(e.target.value)}
              data-testid="visitor-name"
              className={input}
            />
          </label>
          <label className="block">
            <span className="font-bold">{t('welcome.fieldLabel')}</span>
            <textarea
              value={fieldText}
              maxLength={60}
              rows={2}
              autoComplete="off"
              placeholder={t('welcome.fieldPh')}
              onChange={(e) => setFieldText(e.target.value)}
              data-testid="visitor-field"
              className={`${input} resize-none`}
            />
          </label>
          <p className="flex items-start gap-2 text-sm text-ink-muted">
            <Lock className="mt-0.5 h-4 w-4 shrink-0 text-gold" aria-hidden />
            {t('welcome.privacy')}
          </p>
          <div className="flex flex-wrap items-center gap-3">
            <Button type="submit" className="px-8 text-lg" data-testid="welcome-start" icon={<ArrowRight className="h-5 w-5 rtl:-scale-x-100" aria-hidden />}>
              {t('welcome.start')}
            </Button>
            <Button variant="ghost" onClick={skipLogin} data-testid="welcome-skip">
              {t('welcome.skip')}
            </Button>
          </div>
        </form>
      </div>
    </section>
  );
}
