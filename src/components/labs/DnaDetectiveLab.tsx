import { useState } from 'react';
import { ArrowRight, Check, Search, X } from 'lucide-react';
import { useLanguage } from '../../i18n/LanguageContext';
import { useSession } from '../../state/SessionContext';
import { DETECTIVE_ROUNDS, type SampleId } from '../../data/labData';
import { toBases } from '../../data/bases';
import { BaseTile, type TileSize } from '../ui/BaseTile';
import { Button } from '../ui/Button';
import { Disclaimer } from '../ui/Disclaimer';
import { Feedback } from '../ui/Feedback';
import { Panel } from '../ui/Panel';
import { LabLayout } from './LabLayout';
import { CompletionPanel } from './CompletionPanel';

const SAMPLE_IDS: SampleId[] = ['A', 'B', 'C'];

const countDiffs = (a: string, b: string) => a.split('').filter((ch, i) => ch !== b[i]).length;

type Message = { tone: 'ok' | 'error'; text: string } | null;

export function DnaDetectiveLab() {
  const { t } = useLanguage();
  const { completeLab } = useSession();
  const [round, setRound] = useState(0);
  const [selected, setSelected] = useState<SampleId | null>(null);
  const [message, setMessage] = useState<Message>(null);
  const [solved, setSolved] = useState(false);
  const [mistakes, setMistakes] = useState(0);
  const [earned, setEarned] = useState<number | null>(null);

  const data = DETECTIVE_ROUNDS[round];
  const reference = data.reference;
  const candidate = selected ? data.samples[selected] : null;
  const diffs = candidate ? countDiffs(reference, candidate) : 0;
  const identity = candidate ? Math.round(((reference.length - diffs) / reference.length) * 100) : 0;
  const tileSize: TileSize = reference.length > 8 ? 'xs' : 'sm';

  const pick = (id: SampleId) => {
    if (solved) return;
    setSelected(id);
    setMessage(null);
  };

  const confirm = () => {
    if (!selected || solved) return;
    if (selected === data.match) {
      setSolved(true);
      setMessage({ tone: 'ok', text: t('detective.correct') });
      if (round === DETECTIVE_ROUNDS.length - 1) setEarned(completeLab('detective', mistakes));
      return;
    }
    setMistakes((m) => m + 1);
    setMessage({ tone: 'error', text: diffs === 1 ? t('detective.wrongNear') : t('detective.wrong', { n: diffs }) });
  };

  const nextRound = () => {
    setRound((r) => r + 1);
    setSelected(null);
    setSolved(false);
    setMessage(null);
  };

  return (
    <LabLayout
      lab="detective"
      step={{ current: round + 1, total: DETECTIVE_ROUNDS.length }}
      title={t('detective.round', { n: round + 1 })}
      instruction={t('detective.tapToCompare')}
    >
      <p className="mb-4 text-ink-muted">{t('detective.scenario')}</p>

      <Panel>
        <div className="sci mx-auto w-fit space-y-2" data-testid="alignment">
          <AlignmentRow label={t('detective.reference')} seq={reference} size={tileSize} />
          {candidate ? (
            <>
              <AlignmentRow label={t('detective.sample', { id: selected! })} seq={candidate} compareTo={reference} size={tileSize} />
              <div className="flex gap-0.5 sm:gap-1.5" aria-hidden>
                {toBases(candidate).map((b, i) => (
                  <span key={i} className={`grid place-items-center ${tileSize === 'sm' ? 'w-8 sm:w-10' : 'w-6 sm:w-8'}`}>
                    {b === reference[i] ? <Check className="h-4 w-4 text-feedback-ok" /> : <X className="h-4 w-4 text-feedback-error" />}
                  </span>
                ))}
              </div>
            </>
          ) : (
            <div className="grid h-16 place-items-center rounded-lg border-2 border-dashed border-ink-muted/30 text-ink-muted">
              <Search className="h-6 w-6" aria-hidden />
            </div>
          )}
        </div>

        {candidate && (
          <div className="mt-4 flex flex-wrap items-center justify-center gap-x-6 gap-y-1 text-center">
            <span className={`text-2xl font-bold ${diffs === 0 ? 'text-feedback-ok' : 'text-gold'}`}>{t('detective.identity', { pct: identity })}</span>
            <span className="text-ink-muted">{t('detective.differences', { n: diffs })}</span>
          </div>
        )}

        <div className="mt-3 flex justify-center gap-4 text-xs text-ink-muted">
          <span className="flex items-center gap-1">
            <Check className="h-4 w-4 text-feedback-ok" aria-hidden />
            {t('common.match')}
          </span>
          <span className="flex items-center gap-1">
            <X className="h-4 w-4 text-feedback-error" aria-hidden />
            {t('common.different')}
          </span>
        </div>
      </Panel>

      <div className="mt-4 grid gap-3 sm:grid-cols-3" role="radiogroup" aria-label={t('detective.tapToCompare')}>
        {SAMPLE_IDS.map((id) => {
          const active = selected === id;
          return (
            <button
              key={id}
              type="button"
              role="radio"
              aria-checked={active}
              data-testid={`sample-${id}`}
              data-match={id === data.match}
              disabled={solved}
              onClick={() => pick(id)}
              className={`min-h-touch rounded-2xl border-2 p-3 text-start transition active:scale-[0.98] disabled:opacity-60 ${
                active ? 'border-gold bg-gold/10' : 'border-gold/20 bg-surface-raised hover:border-gold/60'
              }`}
            >
              <span className="block font-bold">{t('detective.sample', { id })}</span>
              <span className="sci mt-1 block font-mono text-sm tracking-wider text-ink-muted">{data.samples[id]}</span>
            </button>
          );
        })}
      </div>

      {!solved && (
        <Button className="mt-4 w-full text-lg sm:w-auto" disabled={!selected} onClick={confirm} data-testid="confirm-match" icon={<Check className="h-5 w-5" aria-hidden />}>
          {t('detective.confirm')}
        </Button>
      )}

      {message && (
        <Feedback tone={message.tone} className="mt-4">
          {message.text}
        </Feedback>
      )}

      {solved && round < DETECTIVE_ROUNDS.length - 1 && (
        <Button className="mt-4" onClick={nextRound} data-testid="next-round" icon={<ArrowRight className="h-5 w-5 rtl:-scale-x-100" aria-hidden />}>
          {t('detective.nextRound')}
        </Button>
      )}

      {earned !== null && <CompletionPanel lab="detective" earned={earned} />}

      <Disclaimer>{t('detective.disclaimer')}</Disclaimer>
    </LabLayout>
  );
}

function AlignmentRow({ label, seq, compareTo, size }: { label: string; seq: string; compareTo?: string; size: TileSize }) {
  const { dir } = useLanguage();
  return (
    <div>
      <p className="mb-1 text-xs font-bold text-ink-muted" dir={dir}>
        {label}
      </p>
      <div className="flex gap-0.5 sm:gap-1.5">
        {toBases(seq).map((b, i) => (
          <BaseTile key={i} base={b} size={size} state={compareTo ? (b === compareTo[i] ? 'match' : 'diff') : 'filled'} />
        ))}
      </div>
    </div>
  );
}
