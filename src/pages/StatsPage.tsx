import { StatusCard } from '../components/StatusCard';
import { ProgressBar } from '../components/ProgressBar';
import { useAppData } from '../context/AppDataContext';
import { words } from '../data/wordList';
import './StatsPage.css';

const ACHIEVEMENT_LABELS: Record<string, string> = {
  firstSession: '完成首次学习',
  sevenDayStreak: '连续学习 7 天',
  master100Words: '掌握 100 个单词',
};

export default function StatsPage(): JSX.Element {
  const { wordProgress, achievements, testRecords } = useAppData();
  const progressValues = Object.values(wordProgress);

  const learnedCount = progressValues.filter((record) => record.reviewCount > 0).length;
  const masteredCount = progressValues.filter((record) => record.masteryLevel >= 4).length;
  const totalReviews = progressValues.reduce((sum, record) => sum + record.reviewCount, 0);
  const totalCorrect = progressValues.reduce((sum, record) => sum + record.correctCount, 0);
  const accuracy = totalReviews ? Math.round((totalCorrect / totalReviews) * 100) : 0;

  const masteryDistribution = Array.from({ length: 6 }, () => 0);
  for (const record of progressValues) {
    masteryDistribution[record.masteryLevel] += 1;
  }

  const upcomingReviews = progressValues
    .filter((record) => new Date(record.nextReviewTime) <= new Date(Date.now() + 24 * 60 * 60 * 1000))
    .sort((a, b) => new Date(a.nextReviewTime).getTime() - new Date(b.nextReviewTime).getTime())
    .slice(0, 6);

  const recentTests = testRecords.slice(0, 6);

  return (
    <div className="container stats-page">
      <section className="card stats-page__grid">
        <StatusCard title="累计学习" value={`${learnedCount}`} subtitle={`占词库 ${(Math.round((learnedCount / words.length) * 1000) / 10).toFixed(1)}%`} icon="📘" />
        <StatusCard title="掌握词汇" value={`${masteredCount}`} subtitle="掌握度 ≥ Lv.4" icon="🌟" accent="purple" />
        <StatusCard title="复习次数" value={`${totalReviews}`} subtitle="坚持复习才能保持记忆" icon="🔁" accent="orange" />
        <StatusCard title="平均正确率" value={`${accuracy}%`} subtitle="综合学习与测试表现" icon="🎯" accent="green" />
      </section>

      <section className="card">
        <div className="section-title">
          <span>📊</span>
          掌握度分布
        </div>
        <div className="mastery-grid">
          {masteryDistribution.map((count, index) => (
            <ProgressBar
              key={index}
              label={`Lv.${index}`}
              value={count}
              max={words.length}
              color={index >= 4 ? 'success' : index === 0 ? 'warning' : 'accent'}
              helper={`${count} 个单词处于 ${index === 0 ? '初识' : index === 1 ? '熟悉' : index === 2 ? '巩固' : index === 3 ? '强化' : index === 4 ? '精通' : '无敌'} 阶段`}
            />
          ))}
        </div>
      </section>

      <section className="card stats-page__section-grid">
        <div>
          <div className="section-title">
            <span>⏰</span>
            未来 24 小时复习提醒
          </div>
          <ul className="review-list">
            {upcomingReviews.length ? (
              upcomingReviews.map((record) => {
                const word = words.find((item) => item.id === record.wordId);
                if (!word) return null;
                return (
                  <li key={record.wordId}>
                    <div>
                      <strong>{word.term}</strong>
                      <span>{word.translation}</span>
                    </div>
                    <time>{new Date(record.nextReviewTime).toLocaleString()}</time>
                  </li>
                );
              })
            ) : (
              <li className="review-list__empty">暂无需要复习的单词，继续保持！</li>
            )}
          </ul>
        </div>
        <div>
          <div className="section-title">
            <span>🏅</span>
            成就与徽章
          </div>
          <div className="achievement-panel">
            <div className="badge-group">
              {achievements.badges.length ? (
                achievements.badges.map((badge) => (
                  <span key={badge} className="badge badge--solid">
                    {badge}
                  </span>
                ))
              ) : (
                <span className="badge badge--outline">完成任务即可解锁专属徽章</span>
              )}
            </div>
            <ul>
              {Object.entries(ACHIEVEMENT_LABELS).map(([key, label]) => (
                <li key={key} className={achievements.achievements[key] ? 'achievement--done' : ''}>
                  <span>{label}</span>
                  <span>{achievements.achievements[key] ? '✅ 已达成' : '⏳ 继续努力'}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <section className="card">
        <div className="section-title">
          <span>📝</span>
          最近测试表现
        </div>
        <div className="test-table">
          <div className="test-table__row test-table__row--head">
            <span>日期</span>
            <span>题型</span>
            <span>正确率</span>
            <span>用时</span>
            <span>错题数</span>
          </div>
          {recentTests.length ? (
            recentTests.map((record) => (
              <div key={record.testId} className="test-table__row">
                <span>{new Date(record.date).toLocaleString()}</span>
                <span>{record.testType === 'multiple-choice' ? '选择题' : record.testType === 'spelling' ? '拼写' : '填空'}</span>
                <span>{Math.round((record.score / Math.max(1, record.totalQuestions)) * 100)}%</span>
                <span>{record.timeSpent} 秒</span>
                <span>{record.wrongWords.length}</span>
              </div>
            ))
          ) : (
            <div className="test-table__empty">暂无测试记录，快去挑战一次吧！</div>
          )}
        </div>
      </section>
    </div>
  );
}
