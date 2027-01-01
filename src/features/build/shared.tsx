import styles from './Build.module.css';

const nf = (n: number, d: number) => n.toFixed(d).replace('.', ',');

/** Thanh đo có số. mark: vạch mức lập kế hoạch (0-1). */
export function Meter({ label, value, max, unit, digits = 0, mark, bad }: { label: string; value: number; max: number; unit: string; digits?: number; mark?: number; bad?: boolean }) {
  const r = max > 0 ? value / max : 0;
  const lv = bad || r > 1 + 1e-9 ? 'bad' : r > (mark ?? 1) + 1e-9 ? 'warn' : 'ok';
  return (
    <div className={styles.meter} data-lv={lv}>
      <span>{label}</span><strong>{nf(value, digits)} / {nf(max, digits)} {unit}</strong>
      <div className={styles.bar}><i style={{ width: `${Math.min(100, r * 100)}%` }} />{mark !== undefined && <b style={{ left: `${mark * 100}%` }} />}</div>
    </div>
  );
}

export interface AnyIssue { id: string; level: 'err' | 'warn' | 'tip'; title: string; why: string; fix: string; uids: (string | number)[] }
const LV = { err: 'Lỗi', warn: 'Cảnh báo', tip: 'Gợi ý' } as const;

/** Danh sách lỗi: mở ra thấy vì sao và cách sửa. */
export function IssueList<T extends AnyIssue>({ issues, onPick, okText }: { issues: T[]; onPick?: (i: T) => void; okText: string }) {
  const order = { err: 0, warn: 1, tip: 2 };
  const list = [...issues].sort((a, b) => order[a.level] - order[b.level]);
  const blocking = list.filter((i) => i.level !== 'tip').length;
  return (
    <>
      {blocking === 0 && <p className={styles.good}>{okText}</p>}
      <ul className={styles.issues}>
        {list.map((i) => (
          <li key={i.id} data-lv={i.level}>
            <details onToggle={(e) => { if (e.currentTarget.open) onPick?.(i); }}>
              <summary><span className={styles.lv}>{LV[i.level]}</span>{i.title}</summary>
              <p>{i.why}</p>
              <p><strong>Cách sửa: </strong>{i.fix}</p>
            </details>
          </li>
        ))}
      </ul>
    </>
  );
}
