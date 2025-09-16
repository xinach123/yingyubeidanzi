export type WordCategory = 'high-frequency' | 'basic' | 'advanced';

export interface Word {
  id: string;
  term: string;
  phonetic: string;
  definition: string;
  example: string;
  story?: string;
  roots?: string[];
  category: WordCategory;
  translation: string;
}

export interface WordProgress {
  wordId: string;
  word: string;
  nextReviewTime: string;
  reviewCount: number;
  correctCount: number;
  lastCorrect: boolean;
  masteryLevel: number;
  learnedTime: string;
}

export type TestType = 'multiple-choice' | 'spelling' | 'fill-in';

export interface TestRecord {
  testId: string;
  testType: TestType;
  date: string;
  score: number;
  totalQuestions: number;
  timeSpent: number;
  wrongWords: string[];
}

export interface Settings {
  dailyGoal: number;
  theme: 'light' | 'dark';
  reminderEnabled: boolean;
  reminderTime: string;
}

export interface AchievementState {
  achievements: Record<string, boolean>;
  points: number;
  badges: string[];
  longestStreak: number;
  currentStreak: number;
  lastStudyDate?: string;
}

export interface AppDataExport {
  version: string;
  exportedAt: string;
  settings: Settings;
  achievements: AchievementState;
  progress: WordProgress[];
  tests: TestRecord[];
}
