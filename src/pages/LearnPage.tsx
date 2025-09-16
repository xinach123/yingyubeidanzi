import { useEffect, useMemo, useState } from 'react';
import { WordCard } from '../components/WordCard';
import { StatusCard } from '../components/StatusCard';
import { useAppData } from '../context/AppDataContext';
import { words } from '../data/wordList';
import type { Word, WordCategory } from '../types';
import './LearnPage.css';

type LearningMode = 'sequence' | 'review';

type CategoryOption = { label: string; value: 'all' | WordCategory };

const CATEGORY_OPTIONS: CategoryOption[] = [
  { label: '全部词汇', value: 'all' },
  { label: '高频词', value: 'high-frequency' },
  { label: '基础词', value: 'basic' },
  { label: '进阶词', value: 'advanced' },
];

const MODE_OPTIONS: { label: string; value: LearningMode; description: string }[] = [
  { label: '闯关模式', value: 'sequence', description: '系统根据掌握度智能排序，从易到难逐步突破' },
  { label: '复习优先', value: 'review', description: '优先安排进入遗忘窗口的单词，巩固记忆' },
];

function sortByMastery(wordList: Word[], progressMap: Record<string, number>): Word[] {
  return [...wordList].sort((a, b) => (progressMap[a.id] ?? -1) - (progressMap[b.id] ?? -1));
}

export default function LearnPage(): JSX.Element {
  const { wordProgress, recordLearning } = useAppData();
  const [category, setCategory] = useState<CategoryOption['value']>('all');
  const [mode, setMode] = useState<LearningMode>('sequence');
  const [currentIndex, setCurrentIndex] = useState(0);

  const masteryMap = useMemo(() => {
    const map: Record<string, number> = {};
    for (const [id, progress] of Object.entries(wordProgress)) {
      map[id] = progress.masteryLevel;
    }
    return map;
  }, [wordProgress]);

  const dueWords = useMemo(() => {
    const now = Date.now();
    return words.filter((word) => {
      const progress = wordProgress[word.id];
      if (!progress) return false;
      return new Date(progress.nextReviewTime).getTime() <= now;
    });
  }, [wordProgress]);

  const availableWords = useMemo(() => {
    const filtered = words.filter((word) => category === 'all' || word.category === category);

    if (mode === 'review') {
      const reviewList = filtered.filter((word) => dueWords.some((due) => due.id === word.id));
      return reviewList.length ? sortByMastery(reviewList, masteryMap) : sortByMastery(filtered, masteryMap);
    }

    return sortByMastery(filtered, masteryMap);
  }, [category, dueWords, masteryMap, mode]);

  const currentWord = availableWords[currentIndex];
  const progress = currentWord ? wordProgress[currentWord.id] : undefined;

  useEffect(() => {
    setCurrentIndex(0);
  }, [category, mode]);

  const handleAdvance = (word: Word, correct: boolean) => {
    recordLearning(word, correct);
    setCurrentIndex((prev) => (prev + 1) % Math.max(availableWords.length, 1));
  };

  const nextWords = availableWords.slice(currentIndex + 1, currentIndex + 4);

  return (
    <div className="container learn-page">
      <div className="learn-page__sidebar card">
        <div className="section-title">
          <span>🎯</span>
          学习偏好
        </div>
        <div className="learn-page__group">
          <h3>词汇分类</h3>
          <div className="chip-group">
            {CATEGORY_OPTIONS.map((option) => (
              <button
                key={option.value}
                type="button"
                className={`chip ${category === option.value ? 'chip--active' : ''}`}
                onClick={() => setCategory(option.value)}
              >
                {option.label}
              </button>
            ))}
          </div>
        </div>
        <div className="learn-page__group">
          <h3>学习模式</h3>
          <div className="mode-cards">
            {MODE_OPTIONS.map((option) => (
              <button
                key={option.value}
                type="button"
                className={`mode-card ${mode === option.value ? 'mode-card--active' : ''}`}
                onClick={() => setMode(option.value)}
              >
                <strong>{option.label}</strong>
                <span>{option.description}</span>
              </button>
            ))}
          </div>
        </div>
        <div className="learn-page__group">
          <h3>学习进度</h3>
          <div className="learn-page__stats">
            <StatusCard
              title="已解锁"
              value={`${availableWords.length}`}
              subtitle={category === 'all' ? '全部词库' : CATEGORY_OPTIONS.find((item) => item.value === category)?.label}
              icon="🔓"
            />
            <StatusCard
              title="待复习"
              value={`${dueWords.length}`}
              subtitle="复习优先模式将优先安排"
              icon="⏳"
              accent="orange"
            />
          </div>
        </div>
      </div>

      <div className="learn-page__main">
        {currentWord ? (
          <WordCard
            word={currentWord}
            progress={progress}
            onMarkMastered={() => handleAdvance(currentWord, true)}
            onNeedReview={() => handleAdvance(currentWord, false)}
          />
        ) : (
          <div className="card" style={{ padding: '3rem', textAlign: 'center' }}>
            <h2>暂无可学习的单词</h2>
            <p>试试更换分类或切换为闯关模式，开启新的词汇冒险！</p>
          </div>
        )}

        {nextWords.length ? (
          <div className="card learn-page__up-next">
            <h3>下一步预告</h3>
            <p>提前预览即将学习的单词，保持节奏不断档：</p>
            <div className="up-next-list">
              {nextWords.map((word) => (
                <div key={word.id} className="up-next-item">
                  <strong>{word.term}</strong>
                  <span>{word.translation}</span>
                  <small>{word.category === 'high-frequency' ? '高频词' : word.category === 'basic' ? '基础词' : '进阶词'}</small>
                </div>
              ))}
            </div>
          </div>
        ) : null}
      </div>
    </div>
  );
}
