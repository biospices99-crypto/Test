import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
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
  /** seconds each completed lab took (first completion only) */
  labTimes: Readonly<Partial<Record<LabId, number>>>;
  totalSeconds: number;
  /** Called when the visitor presses Start in a lab; the lab's clock runs until it is completed. */
  startLab: (lab: LabId) => void;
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
  const [labTimes, setLabTimes] = useState<Partial<Record<LabId, number>>>({});
  const startedAt = useRef<Partial<Record<LabId, number>>>({});
  const totalSeconds = useMemo(() => Object.values(labTimes).reduce((a, b) => a + b, 0), [labTimes]);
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
    if (visitor) updateVisitor(visitor.id, [...completedLabs], points, totalSeconds);
  }, [visitor, completedLabs, points, totalSeconds]);

  const startLab = useCallback((lab: LabId) => {
    startedAt.current[lab] ??= Date.now();
  }, []);

  const completeLab = useCallback(
    (lab: LabId, mistakes: number) => {
      if (completedLabs.has(lab)) return 0;
      const earned = LAB_POINTS + (mistakes === 0 ? ACCURACY_BONUS : 0);
      const began = startedAt.current[lab] ?? Date.now();
      setLabTimes((prev) => ({ ...prev, [lab]: Math.max(1, Math.round((Date.now() - began) / 1000)) }));
      setCompletedLabs((prev) => new Set(prev).add(lab));
      setPoints((p) => p + earned);
      return earned;
    },
    [completedLabs],
  );

  const resetSession = useCallback(() => {
    setCompletedLabs(new Set());
    setPoints(0);
    setLabTimes({});
    startedAt.current = {};
    setVisitor(null);
    setLang(DEFAULT_LANG);
    goTo('welcome');
  }, [goTo, setLang]);

  const value = useMemo(
    () => ({ screen, goTo, completedLabs, points, labTimes, totalSeconds, startLab, visitor, field, login, skipLogin, completeLab, resetSession }),
    [screen, goTo, completedLabs, points, labTimes, totalSeconds, startLab, visitor, field, login, skipLogin, completeLab, resetSession],
  );

  return <SessionContext.Provider value={value}>{children}</SessionContext.Provider>;
}

export function useSession() {
  const ctx = useContext(SessionContext);
  if (!ctx) throw new Error('useSession must be used inside SessionProvider');
  return ctx;
}
