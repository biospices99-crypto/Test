import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { FastForward, Play, Thermometer } from 'lucide-react';
import { useLanguage } from '../../i18n/LanguageContext';
import { useSession } from '../../state/SessionContext';
import { PCR_FAST_FORWARD_CYCLES, PCR_MAX_GUIDED_CYCLES } from '../../data/labData';
import { useIdlePause } from '../layout/KioskGuard';
import { Button } from '../ui/Button';
import { Feedback } from '../ui/Feedback';
import { Panel } from '../ui/Panel';
import { LabLayout } from './LabLayout';
import { CompletionPanel } from './CompletionPanel';

type Stage = 'ready' | 'denature' | 'anneal' | 'extend';
type ActiveStage = Exclude<Stage, 'ready'>;

const TEMPS: Record<Stage, number> = { ready: 25, denature: 95, anneal: 58, extend: 72 };
const NEXT: Record<Stage, ActiveStage | null> = { ready: 'denature', denature: 'anneal', anneal: 'extend', extend: null };
const QUIZ_ORDER: ActiveStage[] = ['anneal', 'denature', 'extend'];
const STAGE_MS = 1000;
const FF_MS = 3500;

const fmt = (n: number) => n.toLocaleString('en-US');

export function PcrSimulatorLab() {
  const { t } = useLanguage();
  const { completeLab } = useSession();
  const [cycle, setCycle] = useState(0);
  const [stage, setStage] = useState<Stage>('ready');
  const [running, setRunning] = useState(false);
  const [hint, setHint] = useState<string | null>(null);
  const [mistakes, setMistakes] = useState(0);
  const [earned, setEarned] = useState<number | null>(null);
  const [ffStarted, setFfStarted] = useState(false);
  const [ffCycle, setFfCycle] = useState(PCR_MAX_GUIDED_CYCLES);
  const ffDone = ffCycle === PCR_FAST_FORWARD_CYCLES;
  const timers = useRef<number[]>([]);

  useEffect(() => () => timers.current.forEach((id) => window.clearTimeout(id)), []);
  useIdlePause('pcr', running || (ffStarted && !ffDone));

  const later = (fn: () => void, ms: number) => {
    timers.current.push(window.setTimeout(fn, ms));
  };

  const finishCycle = (completed: number) => {
    setCycle(completed);
    setRunning(false);
    if (completed === PCR_MAX_GUIDED_CYCLES) setEarned(completeLab('pcr', mistakes));
  };

  const chooseTemp = (choice: ActiveStage) => {
    if (running) return;
    const expected = NEXT[stage];
    if (choice !== expected) {
      setMistakes((m) => m + 1);
      setHint(expected ? t(`pcr.hints.${expected}`) : null);
      return;
    }
    setHint(null);
    setStage(choice);
    if (choice === 'extend') {
      setRunning(true);
      later(() => finishCycle(1), STAGE_MS + 200);
    }
  };

  const runCycle = () => {
    setRunning(true);
    setStage('ready');
    later(() => setStage('denature'), 150);
    later(() => setStage('anneal'), 150 + STAGE_MS);
    later(() => setStage('extend'), 150 + STAGE_MS * 2);
    later(() => finishCycle(cycle + 1), 350 + STAGE_MS * 3);
  };

  useEffect(() => {
    if (!ffStarted) return;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let frame = 0;
    const startAt = performance.now();
    const tick = (now: number) => {
      const p = reduce ? 1 : Math.min(1, (now - startAt) / FF_MS);
      const eased = 1 - Math.pow(1 - p, 2);
      const c = Math.round(PCR_MAX_GUIDED_CYCLES + (PCR_FAST_FORWARD_CYCLES - PCR_MAX_GUIDED_CYCLES) * eased);
      setFfCycle(c);
      if (p < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [ffStarted]);

  const shownCycle = ffStarted ? ffCycle : cycle;
  const copies = 2 ** shownCycle;
  const guided = cycle === 0;
  const step = guided ? 1 : cycle < PCR_MAX_GUIDED_CYCLES ? 2 : 3;
  const activeStage: ActiveStage | null = stage === 'ready' ? null : stage;

  return (
    <LabLayout
      lab="pcr"
      step={{ current: step, total: 3 }}
      title={t('pcr.cycle', { n: Math.min(cycle + 1, PCR_MAX_GUIDED_CYCLES) })}
      instruction={guided ? t('pcr.quizIntro') : undefined}
    >
      <div className="grid gap-4 lg:grid-cols-[1.3fr_1fr]">
        <div className="space-y-4">
          <Panel>
            <div className="mb-3 flex items-center justify-between gap-3">
              <h2 className="font-bold text-ink-muted">{t('pcr.chamber')}</h2>
              <span className="rounded-full bg-surface-base px-3 py-1 text-sm">
                {t('pcr.stage')}: <span className="font-bold text-gold">{activeStage ? t(`pcr.stages.${activeStage}.name`) : t('pcr.ready')}</span>
              </span>
            </div>
            <div className="flex items-stretch gap-3">
              <ThermometerGauge temp={TEMPS[stage]} label={t('pcr.temperature')} />
              <div className="min-w-0 flex-1 rounded-xl border border-gold/15 bg-surface-lab/60">
                <PcrChamber stage={stage} />
              </div>
            </div>
            <ul className="mt-3 flex flex-wrap justify-center gap-x-4 gap-y-1 text-xs text-ink-muted">
              <li className="flex items-center gap-1.5">
                <span className="h-1.5 w-5 rounded bg-ink-primary" aria-hidden />
                DNA
              </li>
              <li className="flex items-center gap-1.5">
                <span className="h-1.5 w-5 rounded bg-gold" aria-hidden />
                {t('pcr.primer')}
              </li>
              <li className="flex items-center gap-1.5">
                <span className="h-1.5 w-5 rounded bg-base-T" aria-hidden />
                {t('pcr.newStrand')}
              </li>
            </ul>
          </Panel>

          {activeStage && (
            <Feedback tone="info" key={activeStage}>
              <span className="font-bold">
                {t(`pcr.stages.${activeStage}.name`)} · <span className="sci">{TEMPS[activeStage]}°C</span>
              </span>
              <br />
              {t(`pcr.stages.${activeStage}.desc`)}
            </Feedback>
          )}

          {guided && (
            <div>
              <p className="mb-2 font-bold">{t('pcr.quizPrompt')}</p>
              <div className="grid gap-3 sm:grid-cols-3">
                {QUIZ_ORDER.map((s) => (
                  <Button
                    key={s}
                    variant="secondary"
                    disabled={running}
                    data-testid={`temp-${s}`}
                    onClick={() => chooseTemp(s)}
                    className="min-h-[3.5rem] rounded-2xl text-lg"
                    icon={<Thermometer className="h-5 w-5 text-gold" aria-hidden />}
                  >
                    {t(`pcr.options.${s}`)}
                  </Button>
                ))}
              </div>
              {hint && (
                <Feedback tone="error" className="mt-3">
                  {hint}
                </Feedback>
              )}
            </div>
          )}

          {!guided && (
            <Feedback tone="ok" key={`done-${cycle}`}>
              {t('pcr.cycleDone', { n: cycle, copies: fmt(2 ** cycle) })}
            </Feedback>
          )}

          {!guided && cycle < PCR_MAX_GUIDED_CYCLES && (
            <Button
              className="w-full text-lg sm:w-auto"
              disabled={running}
              onClick={runCycle}
              data-testid="run-cycle"
              icon={<Play className="h-5 w-5 rtl:-scale-x-100" aria-hidden />}
            >
              {running ? t('pcr.running') : t('pcr.runCycle', { n: cycle + 1 })}
            </Button>
          )}

          {earned !== null && (
            <div className="space-y-3">
              {!ffStarted && (
                <Button className="w-full text-lg" onClick={() => setFfStarted(true)} data-testid="fast-forward" icon={<FastForward className="h-5 w-5 rtl:-scale-x-100" aria-hidden />}>
                  {t('pcr.fastForward')}
                </Button>
              )}
              {ffDone && (
                <Feedback tone="ok">
                  <span className="text-lg font-bold">{t('pcr.fastForwardDone')}</span>
                </Feedback>
              )}
            </div>
          )}
        </div>

        <div className="space-y-4">
          <Panel className="text-center">
            <p className="text-sm text-ink-muted">{t('pcr.copies')}</p>
            <p className="sci mt-1 break-all text-4xl font-bold text-gold sm:text-5xl" data-testid="copy-counter" aria-live="polite">
              {fmt(copies)}
            </p>
            <p className="mt-1 text-sm text-ink-muted">{t('pcr.cycleShort', { n: shownCycle })}</p>
            <StrandGrid count={Math.min(2 ** cycle, 32)} />
          </Panel>

          <Panel>
            <h2 className="mb-2 font-bold">{t('pcr.table')}</h2>
            <table className="sci w-full text-center">
              <thead className="text-sm text-ink-muted">
                <tr>
                  <th className="py-1 font-medium">{t('pcr.tableCycle')}</th>
                  <th className="py-1 font-medium">{t('pcr.tableCopies')}</th>
                </tr>
              </thead>
              <tbody>
                {[0, 1, 2, 3, 4, 5, ...(ffStarted ? [PCR_FAST_FORWARD_CYCLES] : [])].map((c) => {
                  const reached = c <= shownCycle;
                  return (
                    <tr key={c} className={`border-t border-white/5 ${reached ? 'text-ink-primary' : 'text-ink-muted/50'} ${c === shownCycle ? 'bg-gold/15 font-bold text-gold' : ''}`}>
                      <td className="py-1.5">{c}</td>
                      <td className="py-1.5">{fmt(2 ** c)}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
            <div className="mt-4 rounded-xl bg-surface-base/60 p-3 text-center">
              <p className="sci text-xl font-bold">
                N = N<sub>0</sub> × 2<sup>n</sup>
              </p>
              <p className="sci mt-1 text-lg text-gold">
                N = 1 × 2<sup>{shownCycle}</sup> = {fmt(copies)}
              </p>
              <p className="mt-1 text-xs text-ink-muted">{t('pcr.formulaLegend')}</p>
            </div>
          </Panel>

          <p className="text-sm text-ink-muted">{t('pcr.note')}</p>
        </div>
      </div>

      {earned !== null && <CompletionPanel lab="pcr" earned={earned} />}
    </LabLayout>
  );
}

function ThermometerGauge({ temp, label }: { temp: number; label: string }) {
  const pct = Math.max(0, Math.min(100, temp));
  const hot = temp >= 90;
  return (
    <div className="flex w-14 shrink-0 flex-col items-center gap-2" role="img" aria-label={`${label}: ${temp}°C`}>
      <span className="sci text-sm font-bold">{temp}°C</span>
      <div className="relative w-4 flex-1 overflow-hidden rounded-full bg-surface-base">
        <div
          className={`absolute inset-x-0 bottom-0 rounded-full transition-all duration-700 ${hot ? 'bg-feedback-error' : temp > 30 ? 'bg-gold' : 'bg-base-T'}`}
          style={{ height: `${pct}%` }}
        />
      </div>
      <Thermometer className={`h-5 w-5 ${hot ? 'text-feedback-error' : 'text-gold'}`} aria-hidden />
    </div>
  );
}

const X0 = 30;
const X1 = 270;
const RUNG_XS = Array.from({ length: 16 }, (_, i) => X0 + 8 + i * 15);

function PcrChamber({ stage }: { stage: Stage }) {
  const apart = stage !== 'ready';
  const primed = stage === 'anneal' || stage === 'extend';
  const extended = stage === 'extend';
  const move = (dy: number): CSSProperties => ({ transform: `translateY(${dy}px)`, transition: 'transform 700ms ease-in-out' });
  const grow = (on: boolean, origin: 'left' | 'right'): CSSProperties => ({
    transform: `scaleX(${on ? 1 : 0})`,
    transformBox: 'fill-box',
    transformOrigin: origin,
    transition: 'transform 900ms ease-out',
  });
  const fade = (on: boolean): CSSProperties => ({ opacity: on ? 1 : 0, transition: 'opacity 400ms ease' });

  return (
    <svg viewBox="0 0 300 170" className="h-auto w-full" aria-hidden>
      <g style={fade(!apart)}>
        {RUNG_XS.map((x) => (
          <line key={x} x1={x} x2={x} y1={77} y2={93} stroke="#B8C7C4" strokeOpacity={0.6} strokeWidth={2} />
        ))}
      </g>
      <g style={move(apart ? -30 : 0)}>
        <rect x={X0} y={72} width={X1 - X0} height={6} rx={3} fill="#F5F0E4" />
        <text x={X0 - 4} y={78} textAnchor="end" fontSize={9} fill="#D4B779" fontFamily="monospace">5′</text>
        <text x={X1 + 4} y={78} fontSize={9} fill="#D4B779" fontFamily="monospace">3′</text>
        <rect x={X1 - 40} y={84} width={40} height={6} rx={3} fill="#D4B779" style={fade(primed)} />
        <rect x={X0} y={84} width={X1 - X0 - 40} height={6} rx={3} fill="#56B4E9" style={grow(extended, 'right')} />
      </g>
      <g style={move(apart ? 30 : 0)}>
        <rect x={X0} y={92} width={X1 - X0} height={6} rx={3} fill="#B8C7C4" />
        <text x={X0 - 4} y={98} textAnchor="end" fontSize={9} fill="#D4B779" fontFamily="monospace">3′</text>
        <text x={X1 + 4} y={98} fontSize={9} fill="#D4B779" fontFamily="monospace">5′</text>
        <rect x={X0} y={80} width={40} height={6} rx={3} fill="#D4B779" style={fade(primed)} />
        <rect x={X0 + 40} y={80} width={X1 - X0 - 40} height={6} rx={3} fill="#56B4E9" style={grow(extended, 'left')} />
      </g>
    </svg>
  );
}

function StrandGrid({ count }: { count: number }) {
  return (
    <div className="mx-auto mt-4 grid max-w-[16rem] grid-cols-8 gap-1.5" aria-hidden>
      {Array.from({ length: count }, (_, i) => (
        <svg key={i} viewBox="0 0 24 12" className="h-auto w-full animate-fade-up">
          <rect x={1} y={2} width={22} height={3} rx={1.5} fill="#F5F0E4" />
          <rect x={1} y={7} width={22} height={3} rx={1.5} fill={i === 0 ? '#B8C7C4' : '#56B4E9'} />
        </svg>
      ))}
    </div>
  );
}
