import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react';
import { DEFAULT_LANG, useLanguage } from '../i18n/LanguageContext';
import type { FieldId, LabId, Screen } from '../types';

export const LAB_IDS: LabId[] = ['builder', 'pcr', 'detective', 'crispr'];
export const LAB_POINTS = 100;
export const ACCURACY_BONUS = 25;
export const MAX_POINTS = LAB_IDS.length * (LAB_POINTS + ACCURACY_BONUS);

interface SessionValue {
  screen: Screen;
  goTo: (screen: Screen) => void;
  completedLabs: ReadonlySet<LabId>;
  points: number;
  field: FieldId | null;
  setField: (field: FieldId | null) => void;
  /** Awards points the first time a lab is completed; replays award nothing. */
  completeLab: (lab: LabId, mistakes: number) => number;
  resetSession: () => void;
}

const SessionContext = createContext<SessionValue | null>(null);

export function SessionProvider({ children }: { children: ReactNode }) {
  const { setLang } = useLanguage();
  const [screen, setScreen] = useState<Screen>('home');
  const [completedLabs, setCompletedLabs] = useState<ReadonlySet<LabId>>(new Set());
  const [points, setPoints] = useState(0);
  const [field, setField] = useState<FieldId | null>(null);

  const goTo = useCallback((next: Screen) => {
    setScreen(next);
    window.scrollTo({ top: 0 });
  }, []);

  const completeLab = useCallback(
    (lab: LabId, mistakes: number) => {
      if (completedLabs.has(lab)) return 0;
      const earned = LAB_POINTS + (mistakes === 0 ? ACCURACY_BONUS : 0);
      setCompletedLabs((prev) => new Set(prev).add(lab));
      setPoints((p) => p + earned);
      return earned;
    },
    [completedLabs],
  );

  const resetSession = useCallback(() => {
    setCompletedLabs(new Set());
    setPoints(0);
    setField(null);
    setLang(DEFAULT_LANG);
    goTo('home');
  }, [goTo, setLang]);

  const value = useMemo(
    () => ({ screen, goTo, completedLabs, points, field, setField, completeLab, resetSession }),
    [screen, goTo, completedLabs, points, field, completeLab, resetSession],
  );

  return <SessionContext.Provider value={value}>{children}</SessionContext.Provider>;
}

export function useSession() {
  const ctx = useContext(SessionContext);
  if (!ctx) throw new Error('useSession must be used inside SessionProvider');
  return ctx;
}
