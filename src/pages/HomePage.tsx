import { Link } from 'react-router-dom';
import { StatusCard } from '../components/StatusCard';
import { ProgressBar } from '../components/ProgressBar';
import { useAppData } from '../context/AppDataContext';
import { words } from '../data/wordList';
import type { Word } from '../types';
import './HomePage.css';

function pickWords(list: Word[], count: number): Word[] {
  return list.slice(0, count);
}

export default function HomePage(): JSX.Element {
  const { achievements, settings, wordProgress, testRecords } = useAppData();

  const totalWords = words.length;
  const progressValues = Object.values(wordProgress);
  const learnedWords = progressValues.filter((record) => record.reviewCount > 0).length;
  const masteredWords = progressValues.filter((record) => record.masteryLevel >= 4).length;
  const dueWords = progressValues.filter((record) => new Date(record.nextReviewTime) <= new Date()).length;
  const latestTest = testRecords[0];

  const dueWordDetails = pickWords(
    words.filter((word) => {
      const progress = wordProgress[word.id];
      return progress && new Date(progress.nextReviewTime) <= new Date();
    }),
    3,
  );

  const newWords = pickWords(
    words.filter((word) => !wordProgress[word.id]),
    3,
  );

  return (
    <div className="container" style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
      <section className="card" style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
        <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', gap: '1rem' }}>
          <div style={{ maxWidth: 520 }}>
            <span className="badge">词趣高考 · 离线背词力</span>
            <h2 style={{ fontSize: '2rem', margin: '1rem 0 0.5rem' }}>用游戏化方式点亮高考词汇力 ⚡️</h2>
            <p style={{ margin: 0, color: 'var(--color-text-secondary)' }}>
              根据你的掌握程度智能安排复习节奏，积分、成就、排行榜一应俱全。开启今天的词汇冒险吧！
            </p>
            <div style={{ marginTop: '1.5rem', display: 'flex', flexWrap: 'wrap', gap: '1rem' }}>
              <Link className="word-card__action word-card__action--primary" to="/learn">
                立即闯关
              </Link>
              <Link className="word-card__action" to="/test">
                开启挑战
              </Link>
            </div>
          </div>
          <div style={{ display: 'grid', gap: '1rem', flex: '1 1 240px', minWidth: 240 }}>
            <StatusCard
              title="掌握词汇"
              value={`${masteredWords}`}
              subtitle={`目标：${settings.dailyGoal} 词/天`}
              icon="🏆"
              accent="purple"
            />
            <StatusCard
              title="连续学习"
              value={`${achievements.currentStreak} 天`}
              subtitle={`历史最佳 ${achievements.longestStreak} 天`}
              icon="🔥"
              accent="orange"
            />
            <StatusCard title="学习积分" value={achievements.points} subtitle="刷题拿积分，解锁更多主题" icon="💎" accent="green" />
          </div>
        </div>
        <ProgressBar
          label="词库掌握进度"
          value={learnedWords}
          max={totalWords}
          helper={`已学习 ${learnedWords} / ${totalWords} 个核心词汇`}
        />
      </section>

      <section className="card" style={{ display: 'grid', gap: '1.5rem' }}>
        <div className="section-title">
          <span>🧭</span>
          学习路线规划
        </div>
        <div style={{ display: 'grid', gap: '1rem', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))' }}>
          <StatusCard title="待复习" value={dueWords} subtitle="根据遗忘曲线安排复习" icon="⏰" accent="blue" />
          <StatusCard
            title="词库总量"
            value={totalWords}
            subtitle="精选高考核心词汇"
            icon="📚"
            accent="purple"
          />
          <StatusCard
            title="最新测试"
            value={latestTest ? `${Math.round((latestTest.score / latestTest.totalQuestions) * 100)}%` : '尚未测试'}
            subtitle={latestTest ? new Date(latestTest.date).toLocaleString() : '快去参加一次挑战吧'}
            icon="📝"
            accent="orange"
          />
        </div>
        <div style={{ display: 'grid', gap: '1.5rem', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))' }}>
          <div className="mini-card">
            <h3>🔥 今日优先复习</h3>
            <p>根据复习计划，以下单词已进入复习窗口：</p>
            <ul>
              {dueWordDetails.length ? (
                dueWordDetails.map((word) => (
                  <li key={word.id}>
                    <strong>{word.term}</strong>
                    <span>{word.translation}</span>
                  </li>
                ))
              ) : (
                <li>太棒啦，没有待复习的单词 🎉</li>
              )}
            </ul>
          </div>
          <div className="mini-card">
            <h3>✨ 新关卡推荐</h3>
            <p>保持节奏，新增单词也不要错过：</p>
            <ul>
              {newWords.length ? (
                newWords.map((word) => (
                  <li key={word.id}>
                    <strong>{word.term}</strong>
                    <span>{word.translation}</span>
                  </li>
                ))
              ) : (
                <li>你已经解锁了全部单词，太厉害了！</li>
              )}
            </ul>
          </div>
        </div>
      </section>
    </div>
  );
}
