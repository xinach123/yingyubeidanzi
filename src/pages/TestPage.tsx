import { useEffect, useMemo, useState } from 'react';
import { StatusCard } from '../components/StatusCard';
import { useAppData } from '../context/AppDataContext';
import { words } from '../data/wordList';
import type { Word } from '../types';
import { sampleSize, shuffleArray } from '../utils/random';
import './TestPage.css';

interface QuizQuestion {
  word: Word;
  options: string[];
  correctIndex: number;
  userAnswer?: number;
}

const QUESTION_COUNT = 6;

function createQuiz(): QuizQuestion[] {
  const selectedWords = sampleSize(words, QUESTION_COUNT);
  return selectedWords.map((word) => {
    const otherOptions = sampleSize(
      words.filter((candidate) => candidate.id !== word.id),
      3,
    ).map((candidate) => candidate.translation);
    const options = shuffleArray([word.translation, ...otherOptions]);
    const correctIndex = options.findIndex((option) => option === word.translation);
    return {
      word,
      options,
      correctIndex,
    };
  });
}

export default function TestPage(): JSX.Element {
  const { addNewTestRecord, recordLearning } = useAppData();
  const [questions, setQuestions] = useState<QuizQuestion[]>(() => createQuiz());
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [completed, setCompleted] = useState(false);
  const [startedAt, setStartedAt] = useState(() => Date.now());
  const [timeSpent, setTimeSpent] = useState(0);

  useEffect(() => {
    if (completed) return;
    const timer = window.setInterval(() => {
      setTimeSpent(Math.round((Date.now() - startedAt) / 1000));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [completed, startedAt]);

  const currentQuestion = questions[currentIndex];

  const correctCount = useMemo(
    () => questions.filter((question) => question.userAnswer === question.correctIndex).length,
    [questions],
  );

  const accuracy = questions.length ? Math.round((correctCount / questions.length) * 100) : 0;

  const handleSubmitAnswer = async () => {
    if (selectedOption === null || !currentQuestion) return;

    let updatedQuestions: QuizQuestion[] = questions;
    setQuestions((prev) => {
      updatedQuestions = prev.map((question, index) =>
        index === currentIndex ? { ...question, userAnswer: selectedOption } : question,
      );
      return updatedQuestions;
    });

    if (currentIndex < questions.length - 1) {
      setCurrentIndex((prev) => prev + 1);
      setSelectedOption(null);
      return;
    }

    const finalQuestions = updatedQuestions;
    const finalCorrect = finalQuestions.filter((question) => question.userAnswer === question.correctIndex).length;
    const spent = Math.round((Date.now() - startedAt) / 1000);

    await addNewTestRecord({
      testType: 'multiple-choice',
      score: finalCorrect,
      totalQuestions: finalQuestions.length,
      timeSpent: spent,
      wrongWords: finalQuestions
        .filter((question) => question.userAnswer !== question.correctIndex)
        .map((question) => question.word.id),
    });

    finalQuestions.forEach((question) => {
      const isCorrect = question.userAnswer === question.correctIndex;
      recordLearning(question.word, Boolean(isCorrect));
    });

    setTimeSpent(spent);
    setCompleted(true);
  };

  const handleRestart = () => {
    setQuestions(createQuiz());
    setCurrentIndex(0);
    setSelectedOption(null);
    setCompleted(false);
    const now = Date.now();
    setStartedAt(now);
    setTimeSpent(0);
  };

  return (
    <div className="container test-page">
      <div className="card">
        <div className="section-title">
          <span>🚀</span>
          限时闯关挑战
        </div>
        {!completed && currentQuestion ? (
          <>
            <div className="test-page__progress">
              <span>
                第 {currentIndex + 1} / {questions.length} 题
              </span>
              <span>用时：{timeSpent} 秒</span>
            </div>

            <div className="test-question">
              <h2>{currentQuestion.word.term}</h2>
              <p>请选择与该单词意思相符的中文释义：</p>
              <div className="test-options">
                {currentQuestion.options.map((option, index) => {
                  const isSelected = selectedOption === index;
                  const letters = String.fromCharCode(65 + index);
                  return (
                    <button
                      key={option}
                      type="button"
                      className={`test-option ${isSelected ? 'test-option--selected' : ''}`}
                      onClick={() => setSelectedOption(index)}
                    >
                      <span className="test-option__label">{letters}</span>
                      <span>{option}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="test-actions">
              <button
                type="button"
                className="word-card__action word-card__action--primary"
                onClick={handleSubmitAnswer}
                disabled={selectedOption === null}
              >
                {currentIndex === questions.length - 1 ? '提交成绩' : '下一题'}
              </button>
            </div>
          </>
        ) : (
          <div className="test-result">
            <h2>挑战完成！</h2>
            <p>保持热度，连续挑战可累积积分与成就徽章。</p>
            <div className="test-result__cards">
              <StatusCard title="正确题数" value={`${correctCount}/${questions.length}`} icon="✅" accent="green" />
              <StatusCard title="准确率" value={`${accuracy}%`} icon="🎯" accent="purple" />
              <StatusCard title="用时" value={`${timeSpent} 秒`} icon="⏱️" accent="orange" />
            </div>
            <button type="button" className="word-card__action" onClick={handleRestart}>
              再来一套
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
