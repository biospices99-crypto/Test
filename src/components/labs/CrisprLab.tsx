import { useEffect, useRef, useState } from 'react';
import { Repeat, Scissors, Wrench } from 'lucide-react';
import { useLanguage } from '../../i18n/LanguageContext';
import { useSession } from '../../state/SessionContext';
import { CRISPR } from '../../data/labData';
import { COMPLEMENT, toBases } from '../../data/bases';
import { useIdlePause } from '../layout/KioskGuard';
import { Button } from '../ui/Button';
import { Disclaimer } from '../ui/Disclaimer';
import { Feedback } from '../ui/Feedback';
import { Panel } from '../ui/Panel';
import { LabLayout } from './LabLayout';
import { CompletionPanel } from './CompletionPanel';

type Repair = 'nhej' | 'hdr';
type CutState = 'idle' | 'binding' | 'cut';

const TOP = CRISPR.flank5 + CRISPR.target + CRISPR.pam + CRISPR.flank3;
const TARGET_START = CRISPR.flank5.length;
const PAM_START = TARGET_START + CRISPR.target.length;
const CUT_INDEX = TARGET_START + CRISPR.cutAfterTarget;
const EDIT_LEN = CRISPR.nhejDeleted;
const BIND_MS = 1400;

const cell = 'grid w-[11px] place-items-center sm:w-5';

export function CrisprLab() {
  const { t } = useLanguage();
  const { completeLab } = useSession();
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [guideMessage, setGuideMessage] = useState<{ tone: 'ok' | 'error'; text: string } | null>(null);
  const [mistakes, setMistakes] = useState(0);
  const [cutState, setCutState] = useState<CutState>('idle');
  const [repair, setRepair] = useState<Repair | null>(null);
  const [earned, setEarned] = useState<number | null>(null);
  const timer = useRef<number | undefined>(undefined);

  useEffect(() => () => window.clearTimeout(timer.current), []);
  useIdlePause('crispr', cutState === 'binding');

  const chooseGuide = (index: number) => {
    const guide = CRISPR.guides[index];
    if (guide.kind === 'correct') {
      setGuideMessage({ tone: 'ok', text: t('crispr.correctGuide') });
      setStep(2);
      return;
    }
    setMistakes((m) => m + 1);
    setGuideMessage({
      tone: 'error',
      text: guide.kind === 'wrongStrand' ? t('crispr.wrongStrand') : t('crispr.wrongMismatch', { n: guide.mismatches }),
    });
  };

  const activate = () => {
    setCutState('binding');
    timer.current = window.setTimeout(() => {
      setCutState('cut');
      setStep(3);
    }, BIND_MS);
  };

  const chooseRepair = (choice: Repair) => {
    setRepair(choice);
    if (earned === null) setEarned(completeLab('crispr', mistakes));
  };

  const titles = { 1: t('crispr.step1Title'), 2: t('crispr.step2Title'), 3: t('crispr.step3Title') };
  const instructions = { 1: t('crispr.step1Instr'), 2: t('crispr.step2Instr'), 3: t('crispr.step3Instr') };

  return (
    <LabLayout lab="crispr" step={{ current: step, total: 3 }} title={titles[step]} instruction={repair ? undefined : instructions[step]}>
      <Panel>
        {cutState !== 'idle' && (
          <p className="mb-2 text-center">
            <span className={`inline-flex items-center gap-2 rounded-full px-3 py-1 text-sm font-bold ${cutState === 'binding' ? 'animate-pulse bg-base-U/25 text-ink-primary' : 'bg-feedback-error/15 text-feedback-error'}`}>
              <Scissors className="h-4 w-4" aria-hidden />
              {cutState === 'binding' ? t('crispr.cutting') : 'Cas9'}
            </span>
          </p>
        )}
        <DnaView cutState={cutState} />
        <div className="mt-4 flex flex-wrap justify-center gap-x-5 gap-y-2 text-sm">
          <span className="flex items-center gap-2">
            <span className="h-3 w-6 rounded bg-gold/80" aria-hidden />
            {t('crispr.target')} <span className="sci">(20)</span>
          </span>
          <span className="flex items-center gap-2">
            <span className="h-3 w-6 rounded border-2 border-feedback-ok" aria-hidden />
            {t('crispr.pam')} <span className="sci">(NGG)</span>
          </span>
        </div>
      </Panel>

      {step === 1 && (
        <div className="mt-4">
          <Feedback tone="info">
            {t('crispr.pamNote')} {t('crispr.rnaNote')}
          </Feedback>
          <div className="mt-4 grid gap-3">
            {CRISPR.guides.map((g, i) => (
              <button
                key={g.rna}
                type="button"
                data-testid={`guide-${i}`}
                data-correct={g.kind === 'correct'}
                onClick={() => chooseGuide(i)}
                className="flex min-h-touch flex-wrap items-center gap-x-4 gap-y-1 rounded-2xl border-2 border-gold/20 bg-surface-raised px-4 py-3 text-start transition hover:border-gold/60 active:scale-[0.98]"
              >
                <span className="font-bold">{t('crispr.option', { n: i + 1 })}</span>
                <span className="sci font-mono text-sm tracking-wider sm:text-base">
                  <span className="text-ink-muted">5′-</span>
                  {g.rna}
                  <span className="text-ink-muted">-3′</span>
                </span>
              </button>
            ))}
          </div>
        </div>
      )}

      {guideMessage && (
        <Feedback tone={guideMessage.tone} className="mt-4" key={guideMessage.text}>
          {guideMessage.text}
        </Feedback>
      )}

      {step === 2 && cutState !== 'cut' && (
        <Button className="mt-4 w-full text-lg sm:w-auto" onClick={activate} disabled={cutState === 'binding'} data-testid="activate-cas9" icon={<Scissors className="h-5 w-5" aria-hidden />}>
          {cutState === 'binding' ? t('crispr.cutting') : t('crispr.activate')}
        </Button>
      )}

      {step === 3 && (
        <>
          <Feedback tone="ok" className="mt-4">
            {t('crispr.cutDone')}
          </Feedback>

          {!repair && (
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              <RepairOption testId="repair-nhej" title={t('crispr.nhej')} desc={t('crispr.nhejDesc')} onClick={() => chooseRepair('nhej')} />
              <RepairOption testId="repair-hdr" title={t('crispr.hdr')} desc={t('crispr.hdrDesc')} onClick={() => chooseRepair('hdr')} />
            </div>
          )}

          {repair && (
            <Panel className="mt-4">
              <h2 className="text-xl font-bold">{repair === 'nhej' ? t('crispr.nhej') : t('crispr.hdr')}</h2>
              <div className="sci mx-auto mt-4 w-fit space-y-3">
                <OutcomeRow label={t('crispr.before')} repair={repair} variant="before" />
                <OutcomeRow label={t('crispr.after')} repair={repair} variant="after" />
              </div>
              <Feedback tone={repair === 'nhej' ? 'error' : 'ok'} className="mt-4">
                {repair === 'nhej' ? t('crispr.nhejResult') : t('crispr.hdrResult')}
              </Feedback>
              <Button
                variant="secondary"
                className="mt-4"
                onClick={() => setRepair(repair === 'nhej' ? 'hdr' : 'nhej')}
                icon={<Repeat className="h-5 w-5" aria-hidden />}
              >
                {t('crispr.tryOther')}
              </Button>
            </Panel>
          )}
        </>
      )}

      {earned !== null && <CompletionPanel lab="crispr" earned={earned} />}

      <Disclaimer>{t('crispr.disclaimer')}</Disclaimer>
    </LabLayout>
  );
}

function DnaView({ cutState }: { cutState: CutState }) {
  const top = toBases(TOP);
  const cut = cutState === 'cut';
  const binding = cutState === 'binding';

  const strandRow = (bases: string[], end5: string, end3: string, isTop: boolean) => (
    <div className="flex items-center font-mono text-xs font-bold sm:text-base">
      <span className="w-5 text-[10px] text-gold sm:w-7 sm:text-xs">{end5}</span>
      {bases.map((b, i) => {
        const inTarget = isTop && i >= TARGET_START && i < PAM_START;
        const pamEnd = PAM_START + CRISPR.pam.length - 1;
        const inPam = isTop && i >= PAM_START && i <= pamEnd;
        const tone = inTarget
          ? `${binding ? 'animate-pulse bg-base-U/40' : 'bg-gold/80'} text-ink-onLight`
          : inPam
            ? `border-y-2 border-feedback-ok text-feedback-ok ${i === PAM_START ? 'rounded-s border-s-2' : ''} ${i === pamEnd ? 'rounded-e border-e-2' : ''}`
            : isTop
              ? 'text-ink-primary'
              : 'text-ink-muted';
        const shift = cut && i >= CUT_INDEX ? 'translate-x-1.5 sm:translate-x-2' : '';
        return (
          <span key={i} className={`${cell} h-6 transition-transform duration-500 sm:h-8 ${tone} ${shift}`}>
            {b}
          </span>
        );
      })}
      <span className="w-5 text-end text-[10px] text-gold sm:w-7 sm:text-xs">{end3}</span>
    </div>
  );

  return (
    <div className="sci relative mx-auto w-fit [--cell:11px] [--lead:1.25rem] sm:[--cell:1.25rem] sm:[--lead:1.75rem]" data-testid="crispr-dna">
      {strandRow(top, '5′', '3′', true)}
      {strandRow(top.map((b) => COMPLEMENT[b]), '3′', '5′', false)}
      {cut && (
        <span
          className="absolute inset-y-0 w-0.5 animate-fade-up border-s-2 border-dashed border-feedback-error"
          style={{ insetInlineStart: `calc(var(--lead) + ${CUT_INDEX} * var(--cell))` }}
          aria-hidden
        />
      )}
    </div>
  );
}

function OutcomeRow({ label, repair, variant }: { label: string; repair: Repair; variant: 'before' | 'after' }) {
  const { dir } = useLanguage();
  const top = toBases(TOP);
  const edited = (i: number) => i >= CUT_INDEX && i < CUT_INDEX + EDIT_LEN;
  const cells = top.map((b, i) => {
    if (!edited(i)) return { ch: b, tone: 'text-ink-primary' };
    if (variant === 'before') return { ch: b, tone: repair === 'nhej' ? 'text-feedback-error line-through' : 'outline outline-2 -outline-offset-2 outline-gold text-gold' };
    if (repair === 'nhej') return { ch: '–', tone: 'text-feedback-error' };
    return { ch: CRISPR.hdrReplacement[i - CUT_INDEX], tone: 'bg-feedback-ok text-ink-onLight' };
  });
  return (
    <div>
      <p className="mb-1 text-xs font-bold text-ink-muted" dir={dir}>
        {label}
      </p>
      <div className="flex font-mono text-xs font-bold sm:text-base">
        {cells.map((c, i) => (
          <span key={i} className={`${cell} h-6 sm:h-8 ${c.tone}`}>
            {c.ch}
          </span>
        ))}
      </div>
    </div>
  );
}

function RepairOption({ title, desc, onClick, testId }: { title: string; desc: string; onClick: () => void; testId: string }) {
  return (
    <button
      type="button"
      data-testid={testId}
      onClick={onClick}
      className="flex min-h-touch items-start gap-3 rounded-2xl border-2 border-gold/30 bg-surface-raised p-4 text-start transition hover:border-gold active:scale-[0.98]"
    >
      <Wrench className="mt-1 h-5 w-5 shrink-0 text-gold" aria-hidden />
      <span>
        <span className="block text-lg font-bold">{title}</span>
        <span className="mt-1 block text-ink-muted">{desc}</span>
      </span>
    </button>
  );
}
