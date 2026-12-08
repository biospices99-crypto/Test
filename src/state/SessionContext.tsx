import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { inferField } from '../data/fieldInference';
import { addVisitor, updateVisitor } from '../data/visitorLog';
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
  visitor: { id: string; name: string; fieldText: string } | null;
  /** Lab "lens" inferred from the visitor's free-text field. */
  field: FieldId | null;
  login: (name: string, fieldText: string) => void;
  skipLogin: () => void;
  /** Awards points the first time a lab is completed; replays award nothing. */
  completeLab: (lab: LabId, mistakes: number) => number;
  resetSession: () => void;
}

const SessionContext = createContext<SessionValue | null>(null);

export function SessionProvider({ children }: { children: ReactNode }) {
  const { setLang } = useLanguage();
  const [screen, setScreen] = useState<Screen>(() => (window.location.hash === '#admin' ? 'admin' : 'welcome'));
  const [completedLabs, setCompletedLabs] = useState<ReadonlySet<LabId>>(new Set());
  const [points, setPoints] = useState(0);
  const [visitor, setVisitor] = useState<SessionValue['visitor']>(null);
  const field = useMemo(() => (visitor ? inferField(visitor.fieldText) : null), [visitor]);

  const goTo = useCallback((next: Screen) => {
    setScreen(next);
    window.scrollTo({ top: 0 });
  }, []);

  const login = useCallback(
    (name: string, fieldText: string) => {
      const id = addVisitor(name, fieldText);
      setVisitor({ id, name: name.trim(), fieldText: fieldText.trim() });
      goTo('home');
    },
    [goTo],
  );

  const skipLogin = useCallback(() => {
    setVisitor(null);
    goTo('home');
  }, [goTo]);

  useEffect(() => {
    if (visitor) updateVisitor(visitor.id, [...completedLabs], points);
  }, [visitor, completedLabs, points]);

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
    setVisitor(null);
    setLang(DEFAULT_LANG);
    goTo('welcome');
  }, [goTo, setLang]);

  const value = useMemo(
    () => ({ screen, goTo, completedLabs, points, visitor, field, login, skipLogin, completeLab, resetSession }),
    [screen, goTo, completedLabs, points, visitor, field, login, skipLogin, completeLab, resetSession],
  );

  return <SessionContext.Provider value={value}>{children}</SessionContext.Provider>;
}

export function useSession() {
  const ctx = useContext(SessionContext);
  if (!ctx) throw new Error('useSession must be used inside SessionProvider');
  return ctx;
}
