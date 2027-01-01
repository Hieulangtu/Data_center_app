import type { Job } from '../../lib/installLab.ts';
import styles from './InstallLab.module.css';

const U = 9; // px mỗi U
const TOP = 32, FLOOR = TOP + 42 * U + 14;
const RX = 250, RW = 150; // rack nhìn từ bên hông: mặt trước bên trái

/** Cảnh nhìn từ bên hông: thiết bị đi từ xe đẩy lên ray rồi vào rack. done: số bước đã xong (0-8). */
export function InstallScene({ job, done }: { job: Job; done: number }) {
  const h = job.h * U;
  const y = TOP + (42 - (job.u + job.h - 1)) * U;
  const depth = job.mount === 'rail' ? 124 : 74;
  const railsOut = job.mount === 'rail' && done >= 3 && done < 5;
  const pos = done < 4 ? { x: 62, y: FLOOR - 44 - h } : done < 5 ? { x: RX - depth - 2, y } : { x: RX + 8, y };
  // Switch quay cổng về lối nóng: thân máy nằm sát trụ trước, hút gió từ trước
  const live = done >= 7;
  const text = [
    'Thiết bị còn ở khu tháo dỡ', 'Đã chuẩn bị xong, xe đẩy tới trước rack', 'Rack đã được giữ chắc', job.mount === 'rail' ? 'Ray đã gắn đủ bốn trụ' : 'Ốc lồng đã gài đúng lỗ',
    'Thiết bị đã lên đúng độ cao', 'Thiết bị đã nằm trong rack', 'Đã đấu hai đường điện, hai đường mạng', 'Đang chạy, đã thử dự phòng', 'Đã dọn và ghi hồ sơ',
  ][Math.min(done, 8)];
  return (
    <figure className={styles.fig}>
      <svg viewBox={`0 0 470 ${FLOOR + 30}`} role="img" aria-label={`Rack nhìn từ bên hông. ${text}.`}>
        <text x="110" y="16" className={styles.t}>Lối lạnh</text><text x={RX + RW / 2} y="16" textAnchor="middle" className={styles.t}>Rack nhìn bên hông</text><text x="462" y="16" textAnchor="end" className={styles.t}>Lối nóng</text>
        <path d={`M8 ${FLOOR}H462`} className={styles.floor} />
        <rect x={RX} y={TOP - 8} width={RW} height={42 * U + 16} rx="3" className={styles.frame} />
        <path d={`M${RX + 8} ${TOP}V${TOP + 42 * U}M${RX + RW - 14} ${TOP}V${TOP + 42 * U}`} className={styles.rail} />
        {Array.from({ length: 42 }, (_, i) => <path key={i} d={`M${RX + 5} ${TOP + i * U}h6M${RX + RW - 17} ${TOP + i * U}h6`} className={styles.tick} />)}
        {[1, 10, 20, 30, 42].map((u) => <text key={u} x={RX - 5} y={TOP + (42 - u) * U + 8} textAnchor="end" className={styles.tiny}>U{u}</text>)}
        {/* Chân chống lật */}
        {done >= 2 && <path d={`M${RX} ${FLOOR - 8}h-46v6h46z`} className={styles.foot} />}
        <path d={`M${RX + 10} ${FLOOR - 6}v6M${RX + RW - 10} ${FLOOR - 6}v6`} className={styles.rail} />
        {/* Máy có sẵn trong rack */}
        {[8, 11, 14, 30, 33].filter((u) => u + 1 < job.u || u > job.u + job.h).map((u) => <rect key={u} x={RX + 8} y={TOP + (42 - u - 1) * U} width="116" height={U * 2 - 1.5} rx="1.5" className={styles.old} />)}
        {/* Ô đích */}
        {done < 5 && <rect x={RX + 8} y={y} width={RW - 22} height={h} className={styles.target} />}
        {railsOut && <path d={`M${RX + RW - 14} ${y + h - 2}H${RX - depth}`} className={styles.slide} />}
        {job.mount === 'rail' && done >= 3 && !railsOut && <path d={`M${RX + RW - 14} ${y + h - 1}H${RX + 8}`} className={styles.slide} />}
        {job.mount === 'ears' && done >= 3 && <><circle cx={RX + 8} cy={y + 1.3} r="1.8" className={styles.nut} /><circle cx={RX + 8} cy={y + h - 1.3} r="1.8" className={styles.nut} /></>}
        {/* Xe đẩy hoặc xe nâng */}
        {done < 5 && (done < 4
          ? <g className={styles.cart}><path d={`M50 ${FLOOR - 42}H196M58 ${FLOOR - 42}v30M188 ${FLOOR - 42}v30M50 ${FLOOR - 12}H196`} /><circle cx="66" cy={FLOOR - 6} r="5.5" /><circle cx="180" cy={FLOOR - 6} r="5.5" /></g>
          : <g className={styles.cart}><path d={`M88 ${Math.min(y, FLOOR - 90) - 6}V${FLOOR - 12}M70 ${FLOOR - 12}h86M88 ${y + h + 2}h${RX - 92}`} /><circle cx="80" cy={FLOOR - 6} r="5.5" /><circle cx="148" cy={FLOOR - 6} r="5.5" /></g>)}
        <g style={{ transform: `translate(${pos.x}px, ${pos.y}px)` }} className={styles.dev}>
          <rect width={depth} height={h - 1} rx="1.5" />
          <circle cx="5" cy={Math.min(h / 2, 6)} r="1.9" data-on={live} />
        </g>
        {done >= 6 && (
          <>
            <path d={`M${RX + 8 + depth} ${y + h * 0.3}H${RX + RW + 14}V${TOP + 90}`} className={styles.wa} />
            <path d={`M${RX + 8 + depth} ${y + h * 0.5}H${RX + RW + 24}V${TOP + 90}`} className={styles.wb} />
            <path d={`M${RX + 8 + depth} ${y + h * 0.75}H${RX + RW + 34}V${TOP + 20}`} className={styles.wn} />
            <text x={RX + RW + 8} y={FLOOR - 20} className={styles.tiny}>A, B, mạng</text>
          </>
        )}
      </svg>
      <figcaption>{text}.</figcaption>
    </figure>
  );
}
