import type { KeyboardEvent, ReactNode } from 'react';
import styles from './diagrams.module.css';

export interface DiagramProps {
  active: string | null;
  onSelect: (id: string) => void;
  /** Tên các bộ phận để đặt aria-label */
  labels: Record<string, string>;
}

interface HotProps extends DiagramProps {
  id: string;
  box: { x: number; y: number; w: number; h: number };
  pad?: number;
  children?: ReactNode;
}

/** Vùng bấm được trong sơ đồ: hộp nền đổi màu khi chọn, nội dung vẽ lên trên. */
export function Hot({ id, box, pad = 0, active, onSelect, labels, children }: HotProps) {
  const on = active === id;
  const act = () => onSelect(id);
  const onKey = (e: KeyboardEvent) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      act();
    }
  };
  return (
    <g
      role="button"
      tabIndex={0}
      aria-label={labels[id] ?? id}
      aria-pressed={on}
      className={`${styles.hot} ${on ? styles.hotOn : ''}`}
      onClick={act}
      onKeyDown={onKey}
    >
      <rect
        x={box.x - pad}
        y={box.y - pad}
        width={box.w + pad * 2}
        height={box.h + pad * 2}
        className={styles.hit}
      />
      {children}
    </g>
  );
}
