import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import {
  addTestRecord,
  bulkUpsertWordProgress,
  clearTestRecords,
  clearWordProgress,
  getAllTestRecords,
  getAllWordProgress,
  resetDatabase,
  upsertWordProgress,
} from '../storage/database';
import type {
  AchievementState,
  AppDataExport,
  Settings,
  TestRecord,
  Word,
  WordProgress,
} from '../types';
import { generateId } from '../utils/id';
import { buildInitialProgress, updateProgressRecord } from '../utils/spacedRepetition';

interface AppDataContextValue {
  loading: boolean;
  settings: Settings;
  updateSettings: (value: Partial<Settings>) => void;
  achievements: AchievementState;
  updateAchievements: (value: Partial<AchievementState>) => void;
  wordProgress: Record<string, WordProgress>;
  ensureWordProgress: (word: Word) => WordProgress;
  recordLearning: (word: Word, correct: boolean) => void;
  testRecords: TestRecord[];
  addNewTestRecord: (record: Omit<TestRecord, 'testId' | 'date'> & { date?: string }) => Promise<TestRecord>;
  exportData: () => Promise<void>;
  importData: (data: AppDataExport) => Promise<void>;
  resetAllData: () => Promise<void>;
}

const SETTINGS_KEY = 'yingyubeidanzi-settings';
const ACHIEVEMENTS_KEY = 'yingyubeidanzi-achievements';
const APP_VERSION = '0.1.0';

const DEFAULT_SETTINGS: Settings = {
  dailyGoal: 20,
  theme: 'light',
  reminderEnabled: false,
  reminderTime: '20:00',
};

const DEFAULT_ACHIEVEMENTS: AchievementState = {
  achievements: {
    firstSession: false,
    sevenDayStreak: false,
    master100Words: false,
  },
  points: 0,
  badges: [],
  longestStreak: 0,
  currentStreak: 0,
  lastStudyDate: undefined,
};

const AppDataContext = createContext<AppDataContextValue | undefined>(undefined);

function loadSettingsFromStorage(): Settings {
  if (typeof window === 'undefined') {
    return DEFAULT_SETTINGS;
  }

  try {
    const stored = window.localStorage.getItem(SETTINGS_KEY);
    if (stored) {
      return { ...DEFAULT_SETTINGS, ...JSON.parse(stored) } as Settings;
    }
  } catch (error) {
    console.error('Failed to parse settings from localStorage', error);
  }

  return DEFAULT_SETTINGS;
}

function loadAchievementsFromStorage(): AchievementState {
  if (typeof window === 'undefined') {
    return DEFAULT_ACHIEVEMENTS;
  }

  try {
    const stored = window.localStorage.getItem(ACHIEVEMENTS_KEY);
    if (stored) {
      const parsed = JSON.parse(stored) as AchievementState;
      return {
        ...DEFAULT_ACHIEVEMENTS,
        ...parsed,
        achievements: {
          ...DEFAULT_ACHIEVEMENTS.achievements,
          ...parsed.achievements,
        },
      };
    }
  } catch (error) {
    console.error('Failed to parse achievements from localStorage', error);
  }

  return DEFAULT_ACHIEVEMENTS;
}

function daysBetween(a: string | undefined, b: string): number | undefined {
  if (!a) return undefined;
  const dateA = new Date(a);
  const dateB = new Date(b);
  const diff = dateB.getTime() - dateA.getTime();
  return Math.floor(diff / (1000 * 60 * 60 * 24));
}

function updateBodyTheme(theme: 'light' | 'dark') {
  if (typeof document === 'undefined') return;
  document.body.dataset.theme = theme;
}

export function AppDataProvider({ children }: { children: ReactNode }): JSX.Element {
  const [loading, setLoading] = useState(true);
  const [settings, setSettings] = useState<Settings>(() => loadSettingsFromStorage());
  const [achievements, setAchievements] = useState<AchievementState>(() => loadAchievementsFromStorage());
  const [wordProgress, setWordProgress] = useState<Record<string, WordProgress>>({});
  const [testRecords, setTestRecords] = useState<TestRecord[]>([]);

  useEffect(() => {
    updateBodyTheme(settings.theme);
  }, [settings.theme]);

  useEffect(() => {
    if (typeof window === 'undefined') {
      return;
    }

    let cancelled = false;

    async function loadPersistentData() {
      try {
        const [progressList, tests] = await Promise.all([
          getAllWordProgress(),
          getAllTestRecords(),
        ]);

        if (cancelled) return;

        const progressMap: Record<string, WordProgress> = {};
        for (const progress of progressList) {
          progressMap[progress.wordId] = progress;
        }

        setWordProgress(progressMap);
        setTestRecords(
          tests.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()),
        );
      } catch (error) {
        console.error('Failed to load data from IndexedDB', error);
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    void loadPersistentData();

    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    window.localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
  }, [settings]);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    window.localStorage.setItem(ACHIEVEMENTS_KEY, JSON.stringify(achievements));
  }, [achievements]);

  const updateSettings = useCallback((value: Partial<Settings>) => {
    setSettings((prev) => ({ ...prev, ...value }));
  }, []);

  const updateAchievements = useCallback((value: Partial<AchievementState>) => {
    setAchievements((prev) => ({ ...prev, ...value }));
  }, []);

  const ensureWordProgress = useCallback(
    (word: Word) => {
      if (wordProgress[word.id]) {
        return wordProgress[word.id];
      }

      const initial = buildInitialProgress(word);
      void upsertWordProgress(initial);
      setWordProgress((prev) => ({ ...prev, [word.id]: initial }));
      return initial;
    },
    [wordProgress],
  );

  const updateAchievementsAfterStudy = useCallback(
    (nextState: Record<string, WordProgress>, correct: boolean) => {
      setAchievements((prev) => {
        const today = new Date();
        const todayKey = today.toISOString().slice(0, 10);
        const diff = daysBetween(prev.lastStudyDate, todayKey);

        let currentStreak = prev.currentStreak;
        if (diff === undefined) {
          currentStreak = 1;
        } else if (diff === 0) {
          currentStreak = Math.max(1, currentStreak);
        } else if (diff === 1) {
          currentStreak = currentStreak + 1;
        } else if (diff && diff > 1) {
          currentStreak = 1;
        }

        const longestStreak = Math.max(prev.longestStreak, currentStreak);
        const achievementsMap = { ...prev.achievements };
        const badges = new Set(prev.badges);

        if (!achievementsMap.firstSession) {
          achievementsMap.firstSession = true;
          badges.add('词场新秀');
        }

        if (currentStreak >= 7) {
          achievementsMap.sevenDayStreak = true;
          badges.add('坚持之星');
        }

        const masteredCount = Object.values(nextState).filter((record) => record.masteryLevel >= 4).length;
        if (masteredCount >= 100) {
          achievementsMap.master100Words = true;
          badges.add('百词达人');
        }

        const pointsEarned = correct ? 2 : 1;

        return {
          ...prev,
          achievements: achievementsMap,
          points: prev.points + pointsEarned,
          badges: Array.from(badges),
          currentStreak,
          longestStreak,
          lastStudyDate: todayKey,
        };
      });
    },
    [],
  );

  const recordLearning = useCallback(
    (word: Word, correct: boolean) => {
      let updatedRecord: WordProgress | undefined;
      let nextState: Record<string, WordProgress> = {};

      setWordProgress((prev) => {
        const current = prev[word.id];
        updatedRecord = updateProgressRecord(word, current, correct);
        nextState = { ...prev, [word.id]: updatedRecord };
        return nextState;
      });

      if (updatedRecord) {
        void upsertWordProgress(updatedRecord);
        updateAchievementsAfterStudy(nextState, correct);
      }
    },
    [updateAchievementsAfterStudy],
  );

  const addNewTestRecord = useCallback(
    async (record: Omit<TestRecord, 'testId' | 'date'> & { date?: string }) => {
      const newRecord: TestRecord = {
        ...record,
        testId: generateId('test'),
        date: record.date ?? new Date().toISOString(),
      };

      setTestRecords((prev) => [newRecord, ...prev]);
      await addTestRecord(newRecord);

      const correctRate = newRecord.score / Math.max(1, newRecord.totalQuestions);
      const earnedPoints = Math.round(correctRate * 5);

      setAchievements((prev) => ({
        ...prev,
        points: prev.points + earnedPoints,
      }));

      return newRecord;
    },
    [],
  );

  const exportData = useCallback(async () => {
    if (typeof window === 'undefined') return;
    const payload: AppDataExport = {
      version: APP_VERSION,
      exportedAt: new Date().toISOString(),
      settings,
      achievements,
      progress: Object.values(wordProgress),
      tests: testRecords,
    };

    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = `yingyubeidanzi-backup-${Date.now()}.json`;
    anchor.click();
    URL.revokeObjectURL(url);
  }, [achievements, settings, testRecords, wordProgress]);

  const importData = useCallback(async (data: AppDataExport) => {
    setSettings(data.settings ?? DEFAULT_SETTINGS);
    setAchievements(data.achievements ?? DEFAULT_ACHIEVEMENTS);

    const progressMap: Record<string, WordProgress> = {};
    for (const record of data.progress ?? []) {
      progressMap[record.wordId] = record;
    }
    setWordProgress(progressMap);
    setTestRecords(data.tests ?? []);

    await clearWordProgress();
    await clearTestRecords();
    if (data.progress?.length) {
      await bulkUpsertWordProgress(data.progress);
    }
    if (data.tests?.length) {
      await Promise.all(data.tests.map((record) => addTestRecord(record)));
    }
  }, []);

  const resetAllData = useCallback(async () => {
    setSettings(DEFAULT_SETTINGS);
    setAchievements(DEFAULT_ACHIEVEMENTS);
    setWordProgress({});
    setTestRecords([]);

    if (typeof window !== 'undefined') {
      window.localStorage.removeItem(SETTINGS_KEY);
      window.localStorage.removeItem(ACHIEVEMENTS_KEY);
    }

    await resetDatabase();
  }, []);

  const value = useMemo(
    () => ({
      loading,
      settings,
      updateSettings,
      achievements,
      updateAchievements,
      wordProgress,
      ensureWordProgress,
      recordLearning,
      testRecords,
      addNewTestRecord,
      exportData,
      importData,
      resetAllData,
    }),
    [
      achievements,
      addNewTestRecord,
      ensureWordProgress,
      exportData,
      importData,
      loading,
      recordLearning,
      resetAllData,
      settings,
      testRecords,
      updateAchievements,
      updateSettings,
      wordProgress,
    ],
  );

  return <AppDataContext.Provider value={value}>{children}</AppDataContext.Provider>;
}

export function useAppData(): AppDataContextValue {
  const context = useContext(AppDataContext);
  if (!context) {
    throw new Error('useAppData must be used within an AppDataProvider');
  }
  return context;
}
