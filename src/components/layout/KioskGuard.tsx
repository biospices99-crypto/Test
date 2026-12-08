import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { Hand } from 'lucide-react';
import { useLanguage, type TKey } from '../../i18n/LanguageContext';
import { useSession } from '../../state/SessionContext';
import { Dialog } from '../ui/Dialog';
import { Button } from '../ui/Button';
import { DoubleHelixSvg } from '../visuals/DoubleHelixSvg';

export const IDLE_MS = 60_000;
export const COUNTDOWN_S = 10;
const ATTRACT_LINES = ['a1', 'a2', 'a3', 'a4'] as const;
const ATTRACT_ROTATE_MS = 4000;
const ACTIVITY_EVENTS = ['pointerdown', 'pointermove', 'keydown', 'wheel', 'touchstart'] as const;

interface KioskValue {
  kiosk: boolean;
  /** Labs call this while an animation plays so the idle timer does not fire mid-animation. */
  setBusy: (key: string, busy: boolean) => void;
}

const KioskContext = createContext<KioskValue | null>(null);

const isKioskUrl = () => new URLSearchParams(window.location.search).get('kiosk') === 'true';

export function KioskGuard({ children }: { children: ReactNode }) {
  const { t } = useLanguage();
  const { screen, resetSession } = useSession();
  const [kiosk] = useState(isKioskUrl);
  const [countdown, setCountdown] = useState<number | null>(null);
  const [attract, setAttract] = useState(false);
  const lastActivity = useRef(Date.now());
  const busy = useRef(new Set<string>());

  const setBusy = useCallback((key: string, isBusy: boolean) => {
    if (isBusy) busy.current.add(key);
    else busy.current.delete(key);
    lastActivity.current = Date.now();
  }, []);

  useEffect(() => {
    const onActivity = () => {
      lastActivity.current = Date.now();
    };
    ACTIVITY_EVENTS.forEach((e) => window.addEventListener(e, onActivity, { passive: true }));
    return () => ACTIVITY_EVENTS.forEach((e) => window.removeEventListener(e, onActivity));
  }, []);

  useEffect(() => {
    const id = window.setInterval(() => {
      if (busy.current.size > 0) lastActivity.current = Date.now();
      const idle = Date.now() - lastActivity.current >= IDLE_MS;
      if (!idle) return;
      if (screen === 'home' || screen === 'welcome' || screen === 'admin') {
        if (kiosk) {
          setAttract(true);
          if (screen === 'home') resetSession();
        }
      } else {
        setCountdown((c) => c ?? COUNTDOWN_S);
      }
    }, 1000);
    return () => window.clearInterval(id);
  }, [screen, kiosk, resetSession]);

  useEffect(() => {
    if (countdown === null) return;
    if (countdown <= 0) {
      setCountdown(null);
      lastActivity.current = Date.now();
      resetSession();
      return;
    }
    const id = window.setTimeout(() => setCountdown((c) => (c === null ? null : c - 1)), 1000);
    return () => window.clearTimeout(id);
  }, [countdown, resetSession]);

  useEffect(() => {
    if (!kiosk) return;
    const root = document.documentElement;
    root.classList.add('kiosk');
    const viewport = document.querySelector('meta[name="viewport"]');
    const original = viewport?.getAttribute('content') ?? '';
    viewport?.setAttribute('content', `${original}, maximum-scale=1, user-scalable=no`);
    const block = (e: Event) => e.preventDefault();
    document.addEventListener('contextmenu', block);
    document.addEventListener('gesturestart', block);
    return () => {
      root.classList.remove('kiosk');
      viewport?.setAttribute('content', original);
      document.removeEventListener('contextmenu', block);
      document.removeEventListener('gesturestart', block);
    };
  }, [kiosk]);

  const keepExploring = () => {
    lastActivity.current = Date.now();
    setCountdown(null);
  };

  const value = useMemo(() => ({ kiosk, setBusy }), [kiosk, setBusy]);

  return (
    <KioskContext.Provider value={value}>
      {children}
      <Dialog
        open={countdown !== null}
        title={t('kiosk.idleTitle')}
        onClose={keepExploring}
        actions={
          <Button className="w-full text-lg" onClick={keepExploring} data-testid="keep-exploring">
            {t('kiosk.keep')}
          </Button>
        }
      >
        <p>{t('kiosk.idleBody', { s: countdown ?? 0 })}</p>
        <p className="sci mt-4 text-center text-6xl font-bold text-gold" aria-hidden>
          {countdown}
        </p>
      </Dialog>
      {attract && (
        <AttractLoop
          onDismiss={() => {
            lastActivity.current = Date.now();
            setAttract(false);
          }}
        />
      )}
    </KioskContext.Provider>
  );
}

function AttractLoop({ onDismiss }: { onDismiss: () => void }) {
  const { t } = useLanguage();
  const [index, setIndex] = useState(0);

  useEffect(() => {
    const id = window.setInterval(() => setIndex((i) => (i + 1) % ATTRACT_LINES.length), ATTRACT_ROTATE_MS);
    return () => window.clearInterval(id);
  }, []);

  return (
    <button
      type="button"
      data-testid="attract"
      onPointerDown={onDismiss}
      onKeyDown={onDismiss}
      className="fixed inset-0 z-50 flex flex-col items-center justify-center gap-8 bg-surface-base/95 px-6 text-center"
    >
      <DoubleHelixSvg className="h-[40vh] w-auto" />
      <p key={index} className="max-w-3xl animate-fade-up text-3xl font-bold sm:text-5xl">
        {t(`kiosk.attract.${ATTRACT_LINES[index]}` as TKey)}
      </p>
      <span className="inline-flex items-center gap-3 rounded-full bg-gold px-8 py-4 text-xl font-bold text-ink-onLight">
        <Hand className="h-6 w-6" aria-hidden />
        {t('kiosk.tap')}
      </span>
    </button>
  );
}

export function useKiosk() {
  const ctx = useContext(KioskContext);
  if (!ctx) throw new Error('useKiosk must be used inside KioskGuard');
  return ctx;
}

/** Keeps the idle timer from firing while `active` is true (e.g. during a lab animation). */
export function useIdlePause(key: string, active: boolean) {
  const { setBusy } = useKiosk();
  useEffect(() => {
    setBusy(key, active);
    return () => setBusy(key, false);
  }, [key, active, setBusy]);
}
