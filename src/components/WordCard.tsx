import type { Word, WordProgress } from '../types';
import './WordCard.css';

interface WordCardProps {
  word: Word;
  progress?: WordProgress;
  onMarkMastered: () => void;
  onNeedReview: () => void;
}

const masteryLabels = ['初识', '熟悉', '巩固', '强化', '精通', '无敌'];

export function WordCard({ word, progress, onMarkMastered, onNeedReview }: WordCardProps): JSX.Element {
  const masteryLevel = progress?.masteryLevel ?? 0;
  const nextReview = progress?.nextReviewTime ? new Date(progress.nextReviewTime) : undefined;

  return (
    <div className="word-card">
      <div className="word-card__head">
        <div>
          <h2>{word.term}</h2>
          <div className="word-card__phonetic">{word.phonetic}</div>
        </div>
        <div className="word-card__mastery">
          <span className="badge">掌握等级 · {masteryLabels[masteryLevel]}</span>
          <span className="word-card__level">Lv.{masteryLevel}</span>
        </div>
      </div>

      <div className="word-card__translation">{word.translation}</div>
      <p className="word-card__definition">{word.definition}</p>

      <div className="word-card__story">
        <span>记忆小剧场：</span>
        <p>{word.story}</p>
      </div>

      <div className="word-card__example">
        <span>例句：</span>
        <p>{word.example}</p>
      </div>

      {word.roots?.length ? (
        <div className="word-card__tags" aria-label="词根词缀">
          {word.roots.map((root) => (
            <span key={root}>{root}</span>
          ))}
        </div>
      ) : null}

      <div className="word-card__actions">
        <button type="button" className="word-card__action word-card__action--primary" onClick={onMarkMastered}>
          ✅ 记住啦
        </button>
        <button type="button" className="word-card__action" onClick={onNeedReview}>
          🔁 需要复习
        </button>
      </div>

      <div className="word-card__meta">
        <span>复习次数：{progress?.reviewCount ?? 0}</span>
        <span>正确率：
          {progress && progress.reviewCount > 0
            ? ` ${(Math.round((progress.correctCount / progress.reviewCount) * 1000) / 10).toFixed(1)}%`
            : ' 0%'}
        </span>
        {nextReview ? <span>下次复习：{nextReview.toLocaleString()}</span> : null}
      </div>
    </div>
  );
}
