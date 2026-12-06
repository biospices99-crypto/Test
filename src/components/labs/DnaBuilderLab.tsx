import { useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { useLanguage } from '../../i18n/LanguageContext';
import { useSession } from '../../state/SessionContext';
import { BUILDER_LEVELS } from '../../data/labData';
import { BASES, BASE_BG, COMPLEMENT, hydrogenBonds, toBases } from '../../data/bases';
import { BaseTile, BaseTileButton } from '../ui/BaseTile';
import { Button } from '../ui/Button';
import { Feedback } from '../ui/Feedback';
import { Panel } from '../ui/Panel';
import { LabLayout } from './LabLayout';
import { CompletionPanel } from './CompletionPanel';
import type { Base } from '../../types';

type Message = { tone: 'ok' | 'error' | 'info'; text: string } | null;

function initialStrand(level: 0 | 1): (Base | null)[] {
  const { template, gaps } = BUILDER_LEVELS[level];
  return toBases(template).map((b, i) => (gaps === 'all' || gaps.includes(i) ? null : COMPLEMENT[b]));
}

function nextEmpty(strand: (Base | null)[], from: number) {
  for (let k = 0; k < strand.length; k++) {
    const i = (from + k) % strand.length;
    if (strand[i] === null) return i;
  }
  return -1;
}

export function DnaBuilderLab() {
  const { t, dir } = useLanguage();
  const { completeLab } = useSession();
  const [level, setLevel] = useState<0 | 1>(0);
  const [strand, setStrand] = useState(() => initialStrand(0));
  const [selected, setSelected] = useState(() => nextEmpty(initialStrand(0), 0));
  const [message, setMessage] = useState<Message>(null);
  const [mistakes, setMistakes] = useState(0);
  const [shake, setShake] = useState(0);
  const [earned, setEarned] = useState<number | null>(null);

  const template = toBases(BUILDER_LEVELS[level].template);
  const levelDone = selected === -1;
  const interactiveSlots = level === 0;

  const place = (base: Base) => {
    if (levelDone) return;
    const needed = COMPLEMENT[template[selected]];
    if (base !== needed) {
      setMistakes((m) => m + 1);
      setShake((s) => s + 1);
      setMessage({ tone: 'error', text: t('builder.wrong', { template: template[selected], partner: needed }) });
      return;
    }
    const next = strand.map((b, i) => (i === selected ? base : b));
    const following = nextEmpty(next, selected + 1);
    setStrand(next);
    setSelected(following);
    if (following === -1) {
      if (level === 0) {
        setMessage({ tone: 'ok', text: t('builder.level1Done') });
      } else {
        setMessage(null);
        setEarned(completeLab('builder', mistakes));
      }
    } else {
      setMessage({ tone: 'ok', text: t('builder.correct', { a: template[selected], b: base }) });
    }
  };

  const goLevel2 = () => {
    const fresh = initialStrand(1);
    setLevel(1);
    setStrand(fresh);
    setSelected(nextEmpty(fresh, 0));
    setMessage(null);
  };

  const tileSize = level === 0 ? 'touch' : 'sm';

  return (
    <LabLayout
      lab="builder"
      step={{ current: level + 1, total: 2 }}
      title={level === 0 ? t('builder.level1Title') : t('builder.level2Title')}
      instruction={levelDone ? undefined : level === 0 ? t('builder.level1Instr') : t('builder.level2Instr')}
    >
      <Panel>
        <p className="mb-4 text-center text-sm text-ink-muted">
          <span className="font-bold text-gold">{t('builder.rule')}</span>
        </p>

        <div className="sci mx-auto w-fit" data-testid="builder-strands">
          <div className="mb-1 flex justify-between text-sm text-gold">
            <span className="font-mono">5′</span>
            <span className="text-ink-muted" dir={dir}>{t('builder.template')}</span>
            <span className="font-mono">3′</span>
          </div>
          <div className="flex gap-1 sm:gap-2">
            {template.map((base, i) => {
              const partner = strand[i];
              const bonds = partner ? hydrogenBonds(base) : 0;
              const isSelected = i === selected;
              return (
                <div key={i} className="flex flex-col items-center">
                  <BaseTile base={base} size={tileSize} />
                  <div className="flex h-8 items-center justify-center gap-1" aria-hidden>
                    {Array.from({ length: bonds }, (_, k) => (
                      <span key={k} className="h-full w-0.5 animate-fade-up bg-ink-primary/60" />
                    ))}
                  </div>
                  {interactiveSlots && partner === null ? (
                    <BaseTileButton
                      key={isSelected ? `sel-${shake}` : 'slot'}
                      base={null}
                      size={tileSize}
                      state={isSelected ? 'selected' : 'empty'}
                      className={isSelected && shake > 0 ? 'animate-shake' : ''}
                      aria-label={t('builder.gap', { n: i + 1 })}
                      aria-pressed={isSelected}
                      data-answer={COMPLEMENT[base]}
                      onClick={() => setSelected(i)}
                    />
                  ) : (
                    <BaseTile
                      key={isSelected ? `sel-${shake}` : 'tile'}
                      base={partner}
                      size={tileSize}
                      state={partner ? 'filled' : isSelected ? 'selected' : 'empty'}
                      className={isSelected && shake > 0 ? 'animate-shake' : ''}
                    />
                  )}
                </div>
              );
            })}
          </div>
          <div className="mt-1 flex justify-between text-sm text-gold">
            <span className="font-mono">3′</span>
            <span className="text-ink-muted" dir={dir}>{t('builder.yours')}</span>
            <span className="font-mono">5′</span>
          </div>
        </div>

        <p className="mt-4 text-center text-sm text-ink-muted">{t('builder.bonds')}</p>
      </Panel>

      {!levelDone && (
        <div className="mt-5 grid grid-cols-4 gap-3 sm:mx-auto sm:max-w-xl" role="group">
          {BASES.map((b) => (
            <button
              key={b}
              type="button"
              data-testid={`base-${b}`}
              onClick={() => place(b)}
              className={`flex min-h-[4.5rem] flex-col items-center justify-center rounded-2xl ${BASE_BG[b]} text-ink-onLight shadow-lg shadow-black/25 transition active:scale-95`}
            >
              <span className="text-3xl font-bold">{b}</span>
              <span className="text-xs font-medium">{t(`bases.${b}`)}</span>
            </button>
          ))}
        </div>
      )}

      {message && (
        <Feedback tone={message.tone} className="mt-4">
          {message.text}
        </Feedback>
      )}

      {level === 0 && levelDone && (
        <Button className="mt-4" onClick={goLevel2} data-testid="to-level-2" icon={<ArrowRight className="h-5 w-5 rtl:-scale-x-100" aria-hidden />}>
          {t('builder.toLevel2')}
        </Button>
      )}

      {earned !== null && (
        <>
          <Feedback tone="info" className="mt-4">
            {t('builder.antiparallel')}
          </Feedback>
          <CompletionPanel lab="builder" earned={earned} />
        </>
      )}
    </LabLayout>
  );
}
