import { useMemo, useState } from 'react';
import type { Question } from '../../content/index.ts';
import styles from './Practice.module.css';

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

interface Props {
  question: Question;
  onAnswered?: (correct: boolean) => void;
  /** Nút bước tiếp theo do trang cha vẽ */
  footer?: React.ReactNode;
}

/** Câu trắc nghiệm một lựa chọn, có giải thích sau khi chọn. */
export function QuizCard({ question, onAnswered, footer }: Props) {
  const order = useMemo(() => shuffle((question.options ?? []).map((_, i) => i)), [question]);
  const [picked, setPicked] = useState<number | null>(null);
  const done = picked !== null;
  const correct = picked === question.answer;

  const choose = (i: number) => {
    if (done) return;
    setPicked(i);
    onAnswered?.(i === question.answer);
  };

  return (
    <div className={styles.quiz}>
      <p className={styles.qText}>{question.q}</p>
      <ul className={styles.options} role="list">
        {order.map((i) => {
          const isRight = i === question.answer;
          const isPicked = picked === i;
          const state = !done ? '' : isRight ? styles.optRight : isPicked ? styles.optWrong : styles.optDim;
          return (
            <li key={i}>
              <button type="button" className={`${styles.option} ${state}`} onClick={() => choose(i)} disabled={done && !isPicked && !isRight} aria-pressed={isPicked}>
                <span>{question.options![i]}</span>
                {done && isRight && <span className={styles.tag}>Đáp án đúng</span>}
                {done && isPicked && !isRight && <span className={styles.tag}>Bạn chọn</span>}
              </button>
            </li>
          );
        })}
      </ul>
      {done && (
        <div className={`${styles.explain} ${correct ? styles.explainOk : styles.explainBad}`} role="status">
          <strong>{correct ? 'Đúng.' : 'Chưa đúng.'}</strong> {question.shortAnswer}
          {question.needsVerify && <span className="verify">cần kiểm chứng</span>}
        </div>
      )}
      {done && footer}
    </div>
  );
}
