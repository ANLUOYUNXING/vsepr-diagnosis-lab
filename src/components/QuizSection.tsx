import {
  ArrowRight,
  ArrowUpRight,
  Award,
  Check,
  CircleCheck,
  Lightbulb,
  Orbit,
  RotateCcw,
  X,
} from 'lucide-react';
import { MOLECULE_BY_ID, type MoleculeId } from '../data/molecules';
import { QUIZ_QUESTIONS } from '../data/quiz';
import { PAGE_HASH } from '../lib/appRoutes';
import { BackLink } from './BackLink';

const OPTION_LETTERS = ['A', 'B', 'C', 'D'];

interface QuizSectionProps {
  onOpenMolecule: (id: MoleculeId) => void;
  /** Lifted above the route switch so returning from a 3D check keeps this run. */
  progress: QuizProgress;
  onProgressChange: (update: (current: QuizProgress) => QuizProgress) => void;
}

export interface QuizProgress {
  answers: Array<number | null>;
  current: number;
  finished: boolean;
}

export function createQuizProgress(): QuizProgress {
  return {
    answers: QUIZ_QUESTIONS.map(() => null),
    current: 0,
    finished: false,
  };
}

function resultMessage(score: number, total: number): string {
  if (score === total) {
    return '全对！你已经抓住了电子域、孤对和键角之间的关键联系。';
  }
  if (score === total - 1) {
    return '很接近满分。回看错题，再用 3D 模型验证一次就稳了。';
  }
  return '线索已经出现了。去 3D 诊断台转一转，再试一次会清楚很多。';
}

export function QuizSection({ onOpenMolecule, progress, onProgressChange }: QuizSectionProps) {
  const total = QUIZ_QUESTIONS.length;
  const { answers, current, finished } = progress;

  const question = QUIZ_QUESTIONS[current];
  const selected = answers[current];
  const answered = selected !== null;
  const selectedCorrect = selected === question.correctIndex;
  const answeredCount = answers.filter((answer) => answer !== null).length;
  const correctCount = answers.reduce<number>(
    (sum, answer, index) =>
      sum + (answer !== null && answer === QUIZ_QUESTIONS[index].correctIndex ? 1 : 0),
    0,
  );
  const progressPercent = Math.round((answeredCount / total) * 100);

  const selectAnswer = (index: number) => {
    if (answered) return;
    onProgressChange((previous) => ({
      ...previous,
      answers: previous.answers.map((answer, answerIndex) =>
        answerIndex === current ? index : answer,
      ),
    }));
  };

  const goNext = () => {
    onProgressChange((previous) =>
      previous.current < total - 1
        ? { ...previous, current: previous.current + 1 }
        : { ...previous, finished: true },
    );
  };

  const restartQuiz = () => {
    onProgressChange(() => createQuizProgress());
  };

  const reviewQuestion = (index: number) => {
    onProgressChange((previous) => ({ ...previous, current: index, finished: false }));
  };

  return (
    <section className="quiz-section" id="quiz" aria-labelledby="quiz-heading">
      <div className="container quiz-layout">
        <div className="quiz-intro">
          <BackLink href={PAGE_HASH.home}>返回学习总览</BackLink>
          <span className="eyebrow">
            <span className="eyebrow-number">03</span>
            即时诊断
            <span className="eyebrow-en">QUICK CHECK</span>
          </span>
          <h1 className="section-title" id="quiz-heading">
            别只看懂，
            <br />
            来诊断一道。
          </h1>
          <p className="section-lede">
            每道题都对应一个高频易错点。选完立即看解析，还能把相关分子送去 3D 诊断台，亲眼验证刚才的推理。
          </p>

          <div className="progress-card" aria-label="答题进度">
            <div className="progress-top">
              <span>本次诊断进度</span>
              <strong>
                {String(answeredCount).padStart(2, '0')}
                <span> / {String(total).padStart(2, '0')}</span>
              </strong>
            </div>
            <div className="progress-bars" aria-hidden="true">
              {QUIZ_QUESTIONS.map((item, index) => {
                const answer = answers[index];
                const stateClass =
                  answer === null
                    ? index === current && !finished
                      ? 'is-current'
                      : ''
                    : answer === item.correctIndex
                      ? 'is-correct'
                      : 'is-wrong';
                return (
                  <span
                    key={item.id}
                    className={`progress-segment ${stateClass}${answer !== null ? ' is-answered' : ''}`}
                  />
                );
              })}
            </div>
            <div className="progress-foot">
              <span>
                <CircleCheck size={16} aria-hidden="true" />
                已答对 <strong>{correctCount}</strong> 题
              </span>
              <span>{finished ? '已完成' : `${progressPercent}%`}</span>
            </div>
          </div>

          <p className="quiz-side-note">
            <Lightbulb size={16} aria-hidden="true" />
            答错不扣分，看懂才重要。每组 5 题，可以反复练。
          </p>
        </div>

        {finished ? (
          <article className="quiz-card quiz-card--result" aria-live="polite">
            <div className="result-medal" aria-hidden="true">
              <Award size={32} strokeWidth={1.8} />
            </div>
            <span className="result-kicker">DIAGNOSIS COMPLETE</span>
            <h2 className="result-title">
              {correctCount}
              <span> / {total}</span>
            </h2>
            <p className="result-message">{resultMessage(correctCount, total)}</p>

            <div className="result-breakdown" aria-label="本次答题结果">
              {QUIZ_QUESTIONS.map((item, index) => {
                const ok = answers[index] === item.correctIndex;
                return (
                  <div className={`result-row${ok ? ' is-correct' : ' is-wrong'}`} key={item.id}>
                    <span className="result-row-index">{String(index + 1).padStart(2, '0')}</span>
                    <div className="result-row-text">
                      <strong>{item.topic}</strong>
                      <small>{ok ? '已掌握' : '这题还可以再看一眼'}</small>
                    </div>
                    {ok ? (
                      <span className="result-row-status">
                        <Check size={16} aria-hidden="true" />
                        正确
                      </span>
                    ) : (
                      <button
                        type="button"
                        className="result-review"
                        onClick={() => reviewQuestion(index)}
                      >
                        回看解析
                        <ArrowRight size={14} aria-hidden="true" />
                      </button>
                    )}
                  </div>
                );
              })}
            </div>

            <div className="result-actions">
              <button type="button" className="button button--primary" onClick={restartQuiz}>
                <span>再练一遍</span>
                <span className="button-icon">
                  <RotateCcw size={16} aria-hidden="true" />
                </span>
              </button>
              <a className="button button--outline" href={PAGE_HASH.lab}>
                去 3D 诊断台
                <ArrowUpRight size={16} aria-hidden="true" />
              </a>
            </div>
          </article>
        ) : (
          <article className="quiz-card">
            <div className="quiz-topline">
              <span className="quiz-index">
                第 {String(current + 1).padStart(2, '0')} 题
                <small> / 共 {String(total).padStart(2, '0')} 题</small>
              </span>
              <span className="quiz-topic">{question.topic}</span>
            </div>

            <h2 className="quiz-question">{question.prompt}</h2>

            <div className="quiz-options" role="group" aria-label="选择题选项">
              {question.options.map((option, index) => {
                const isSelected = selected === index;
                const isCorrectOption = index === question.correctIndex;
                let stateClass = '';
                if (answered) {
                  if (isCorrectOption) stateClass = ' is-correct';
                  else if (isSelected) stateClass = ' is-wrong';
                  else stateClass = ' is-muted';
                }
                return (
                  <button
                    key={`${question.id}-${index}`}
                    type="button"
                    className={`option${stateClass}`}
                    disabled={answered}
                    aria-pressed={isSelected}
                    onClick={() => selectAnswer(index)}
                  >
                    <span className="option-key">{OPTION_LETTERS[index]}</span>
                    <span className="option-text">{option}</span>
                    {answered && isCorrectOption && (
                      <Check className="option-mark" size={18} aria-hidden="true" />
                    )}
                    {answered && isSelected && !isCorrectOption && (
                      <X className="option-mark" size={18} aria-hidden="true" />
                    )}
                  </button>
                );
              })}
            </div>

            {answered && (
              <div
                className={`answer-panel answer-panel--${selectedCorrect ? 'correct' : 'wrong'}`}
                aria-live="polite"
              >
                <div className="answer-head">
                  <span className="answer-icon" aria-hidden="true">
                    {selectedCorrect ? <Check size={17} /> : <Lightbulb size={17} />}
                  </span>
                  <div>
                    <strong>{selectedCorrect ? '回答正确' : '还差一点'}</strong>
                    <span>
                      {selectedCorrect
                        ? '推理链对上了，继续保持。'
                        : `正确答案是 ${OPTION_LETTERS[question.correctIndex]} · ${
                            question.options[question.correctIndex]
                          }`}
                    </span>
                  </div>
                </div>
                <p className="answer-explanation">{question.explanation}</p>
                <div className="answer-actions">
                  <button
                    type="button"
                    className="related-molecule"
                    onClick={() => onOpenMolecule(question.moleculeId)}
                  >
                    <Orbit size={16} aria-hidden="true" />
                    在 3D 中查看 {MOLECULE_BY_ID[question.moleculeId].formula}
                    <ArrowUpRight size={15} aria-hidden="true" />
                  </button>
                  <button type="button" className="next-question" onClick={goNext}>
                    {current === total - 1 ? '查看诊断结果' : '下一题'}
                    <ArrowRight size={16} aria-hidden="true" />
                  </button>
                </div>
              </div>
            )}

            {!answered && (
              <p className="quiz-hint">
                <span aria-hidden="true">↳</span> 选一个答案。答完会出现解析和下一步。
              </p>
            )}
          </article>
        )}
      </div>
    </section>
  );
}
