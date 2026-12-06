import { useLanguage } from '../../i18n/LanguageContext';

export function Footer() {
  const { t } = useLanguage();
  return (
    <footer className="mt-16 print:hidden border-t border-gold/20">
      <div className="mx-auto flex max-w-7xl flex-col items-center gap-1 px-4 py-6 text-center text-sm text-ink-muted">
        <p>{t('footer.line')}</p>
        <p className="text-xs uppercase ltr:tracking-widest text-gold/80">{t('footer.note')}</p>
      </div>
    </footer>
  );
}
