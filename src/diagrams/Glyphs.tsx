import type { ReactNode } from 'react';
import type { GlyphKind } from '../content/types.ts';
import styles from './Glyphs.module.css';

/*
 * Thư viện hình vẽ thiết bị nhỏ. Mỗi hình vẽ trong khung 100 x 70, được co giãn vừa ô.
 * Dùng cho cảnh trong phòng và hình thu nhỏ trên bản đồ tòa nhà. Chỉ nét vẽ, không chữ.
 */

const r = (x: number, y: number, w: number, h: number, rx = 0) => <rect x={x} y={y} width={w} height={h} rx={rx} />;
const l = (x1: number, y1: number, x2: number, y2: number) => <line x1={x1} y1={y1} x2={x2} y2={y2} />;
const c = (cx: number, cy: number, rad: number) => <circle cx={cx} cy={cy} r={rad} />;
const f = (n: ReactNode) => <g className={styles.fill}>{n}</g>;
const dot = (cx: number, cy: number, col?: string) => <circle cx={cx} cy={cy} r={2} className={col === 'g' ? styles.ok : col === 'r' ? styles.bad : styles.led} />;

/** Tủ điện nhiều cánh: số cánh, có màn hình, có tay gạt. */
function panel(doors: number, opts: { screen?: boolean; handles?: boolean; breakers?: boolean; wide?: boolean } = {}) {
  const x0 = 10, w = 80, y0 = 6, h = 58;
  const dw = w / doors;
  return (
    <>
      {r(x0, y0, w, h, 2)}
      {Array.from({ length: doors }, (_, i) => (
        <g key={i}>
          {i > 0 && l(x0 + dw * i, y0, x0 + dw * i, y0 + h)}
          {opts.screen && f(r(x0 + dw * i + dw * 0.2, y0 + 6, dw * 0.6, 9))}
          {opts.handles && l(x0 + dw * i + dw * 0.8, y0 + 28, x0 + dw * i + dw * 0.8, y0 + 40)}
          {opts.breakers && Array.from({ length: 3 }, (_, k) => <g key={k}>{r(x0 + dw * i + dw * 0.2, y0 + 20 + k * 11, dw * 0.6, 7)}{l(x0 + dw * i + dw * 0.3, y0 + 23.5 + k * 11, x0 + dw * i + dw * 0.7, y0 + 23.5 + k * 11)}</g>)}
          {dot(x0 + dw * i + dw * 0.5, y0 + h - 6, i % 2 ? 'g' : undefined)}
        </g>
      ))}
    </>
  );
}

function draw(kind: GlyphKind): ReactNode {
  switch (kind) {
    case 'pylon':
      return <>{l(50, 6, 28, 66)}{l(50, 6, 72, 66)}{l(38, 40, 62, 40)}{l(32, 56, 68, 56)}{l(14, 18, 86, 18)}{l(20, 30, 80, 30)}{l(38, 40, 68, 56)}{l(62, 40, 32, 56)}{c(14, 22, 2)}{c(86, 22, 2)}{c(20, 34, 2)}{c(80, 34, 2)}</>;
    case 'meter':
      return <>{r(26, 6, 48, 58, 3)}{f(c(50, 26, 14))}{l(50, 26, 58, 18)}{r(34, 46, 32, 10)}{dot(40, 60)}</>;
    case 'earth':
      return <>{l(50, 8, 50, 34)}{l(26, 34, 74, 34)}{l(34, 44, 66, 44)}{l(42, 54, 58, 54)}{l(48, 62, 52, 62)}</>;
    case 'mv':
      return panel(4, { screen: true, handles: true });
    case 'cabinet':
      return panel(3, { handles: true });
    case 'acb':
      return <>{r(18, 6, 64, 58, 3)}{f(r(26, 12, 48, 12))}{l(30, 30, 70, 30)}{r(30, 36, 18, 14)}{r(52, 36, 18, 14)}{l(40, 50, 40, 58)}{l(60, 50, 60, 58)}{dot(24, 60, 'g')}</>;
    case 'capbank':
      return <>{r(8, 8, 84, 56, 2)}{[0, 1, 2, 3, 4].map((i) => <g key={i}>{r(14 + i * 15, 16, 10, 24, 5)}{l(19 + i * 15, 40, 19 + i * 15, 52)}</g>)}{l(14, 52, 86, 52)}</>;
    case 'xfmr':
      return <>{r(22, 22, 56, 38, 2)}{[0, 1, 2, 3, 4, 5].map((i) => l(28 + i * 9, 26, 28 + i * 9, 56))}{l(34, 22, 34, 10)}{l(50, 22, 50, 10)}{l(66, 22, 66, 10)}{c(34, 8, 3)}{c(50, 8, 3)}{c(66, 8, 3)}{l(10, 60, 90, 60)}</>;
    case 'relay':
      return <>{r(16, 10, 68, 50, 3)}{f(r(24, 16, 52, 14))}{c(34, 44, 6)}{c(66, 44, 6)}{dot(50, 44, 'r')}</>;
    case 'dcpanel':
      return <>{r(14, 8, 72, 54, 3)}{f(r(22, 14, 56, 10))}{[0, 1, 2].map((i) => c(30 + i * 20, 42, 6))}{l(24, 56, 76, 56)}</>;
    case 'syncpanel':
      return <>{panel(3, { screen: true })}{l(18, 32, 82, 32)}{c(34, 40, 4)}{c(66, 40, 4)}</>;
    case 'esdb':
      return panel(3, { breakers: true });
    case 'sts':
      return <>{r(14, 6, 72, 58, 3)}{f(r(22, 12, 56, 10))}{l(26, 34, 50, 44)}{l(74, 34, 50, 44)}{l(50, 44, 50, 58)}{c(26, 34, 2.5)}{c(74, 34, 2.5)}</>;
    case 'feeder':
      return <>{l(6, 22, 94, 22)}{l(6, 35, 94, 35)}{l(6, 48, 94, 48)}{r(40, 12, 8, 46)}{r(66, 12, 8, 46)}</>;
    case 'gen':
      return <>{r(8, 20, 46, 36, 2)}{l(18, 20, 18, 12)}{r(14, 8, 12, 5)}{r(54, 26, 30, 24, 4)}{l(60, 26, 60, 50)}{l(66, 26, 66, 50)}{l(72, 26, 72, 50)}{l(8, 60, 92, 60)}{l(30, 8, 30, 20)}</>;
    case 'tank':
      return <>{<ellipse cx="50" cy="16" rx="30" ry="7" />}{l(20, 16, 20, 54)}{l(80, 16, 80, 54)}{<path d="M20 54A30 7 0 0 0 80 54" />}{l(20, 34, 80, 34)}{f(r(58, 28, 14, 14))}</>;
    case 'bund':
      return <>{r(6, 30, 88, 34)}{<ellipse cx="50" cy="30" rx="24" ry="6" />}{l(26, 30, 26, 52)}{l(74, 30, 74, 52)}{<path d="M26 52A24 6 0 0 0 74 52" />}{l(6, 24, 94, 24)}</>;
    case 'level':
      return <>{r(26, 6, 30, 58, 3)}{f(r(26, 34, 30, 30))}{l(64, 10, 64, 60)}{[0, 1, 2, 3, 4].map((i) => l(64, 14 + i * 11, 72, 14 + i * 11))}</>;
    case 'pump':
      return <>{c(42, 36, 18)}{c(42, 36, 8)}{l(42, 28, 42, 44)}{l(34, 36, 50, 36)}{r(60, 26, 26, 20, 3)}{l(6, 36, 24, 36)}{l(42, 8, 42, 18)}{l(6, 30, 6, 42)}{l(36, 8, 48, 8)}</>;
    case 'pipes':
      return <>{l(4, 22, 96, 22)}{l(4, 30, 96, 30)}{l(4, 44, 96, 44)}{l(4, 52, 96, 52)}{<path d="M30 18l0 38M70 18l0 38" />}{f(<path d="M26 26l8 0l-8 -8l8 0z" />)}{c(30, 37, 5)}{c(70, 37, 5)}</>;
    case 'valve':
      return <>{l(6, 40, 94, 40)}{f(<path d="M38 28L62 52M62 28L38 52" />)}{l(50, 40, 50, 14)}{l(40, 14, 60, 14)}</>;
    case 'hx':
      return <>{r(26, 8, 48, 54, 2)}{[0, 1, 2, 3, 4, 5, 6].map((i) => l(32 + i * 6, 10, 32 + i * 6, 60))}{l(6, 18, 26, 18)}{l(74, 18, 94, 18)}{l(6, 52, 26, 52)}{l(74, 52, 94, 52)}</>;
    case 'chiller':
      return <>{<path d="M8 22h60a8 8 0 0 1 0 16H8a8 8 0 0 1 0 -16z" />}{<path d="M8 42h60a8 8 0 0 1 0 16H8a8 8 0 0 1 0 -16z" />}{r(72, 20, 20, 34, 3)}{c(82, 37, 6)}{l(20, 22, 20, 38)}{l(36, 22, 36, 38)}</>;
    case 'tower':
      return <>{r(14, 22, 72, 40, 2)}{[0, 1, 2, 3, 4, 5].map((i) => l(20 + i * 12, 34, 28 + i * 12, 58))}{c(50, 14, 14)}{l(36, 14, 64, 14)}{l(50, 6, 50, 22)}</>;
    case 'chem':
      return <>{r(14, 16, 28, 44, 4)}{r(56, 24, 28, 36, 4)}{l(42, 30, 56, 30)}{l(28, 8, 28, 16)}{f(r(18, 42, 20, 14))}{f(r(60, 46, 20, 10))}</>;
    case 'crah':
      return <>{r(18, 6, 64, 58, 2)}{c(50, 22, 12)}{l(50, 12, 50, 32)}{l(40, 22, 60, 22)}{[0, 1, 2, 3, 4, 5].map((i) => l(24, 42 + i * 3.5, 76, 42 + i * 3.5))}{<path d="M50 64v6M42 66l8 4 8 -4" />}</>;
    case 'dehum':
      return <>{r(18, 8, 64, 54, 3)}{[0, 1, 2, 3].map((i) => l(26, 16 + i * 5, 52, 16 + i * 5))}{<path d="M66 28c-5 7-5 10 0 10s5-3 0-10z" />}{<path d="M66 44c-4 6-4 8 0 8s4-2 0-8z" />}{dot(30, 54, 'g')}</>;
    case 'humid':
      return <>{r(18, 30, 64, 32, 3)}{<path d="M34 24c-4-6 4-8 0-14M50 24c-4-6 4-8 0-14M66 24c-4-6 4-8 0-14" />}{l(26, 46, 74, 46)}</>;
    case 'leak':
      return <>{<path d="M6 46c20-18 40 18 60 0s22-8 28-4" />}{<path d="M60 52c-5 7-5 10 0 10s5-3 0-10z" />}{f(c(30, 30, 3))}</>;
    case 'filter':
      return <>{r(16, 10, 68, 50, 2)}{[0, 1, 2, 3, 4, 5, 6, 7].map((i) => <path key={i} d={`M${22 + i * 7} 14l4 26l4 -26`} />)}</>;
    case 'ups':
      return <>{r(14, 6, 72, 58, 3)}{f(r(22, 12, 30, 12))}{dot(66, 16, 'g')}{dot(74, 16)}{[0, 1, 2, 3, 4].map((i) => l(24, 36 + i * 5, 76, 36 + i * 5))}</>;
    case 'battery':
      return <>{r(6, 8, 88, 54, 2)}{l(6, 30, 94, 30)}{l(6, 46, 94, 46)}{[0, 1, 2, 3, 4, 5].map((i) => <g key={i}>{r(10 + i * 14, 12, 10, 14, 1)}{r(10 + i * 14, 34, 10, 10, 1)}{r(10 + i * 14, 50, 10, 10, 1)}</g>)}</>;
    case 'racks':
      return <>{[0, 1, 2].map((i) => <g key={i}>{r(10 + i * 28, 6, 24, 58, 1)}{[0, 1, 2, 3, 4, 5].map((k) => l(13 + i * 28, 12 + k * 8, 31 + i * 28, 12 + k * 8))}</g>)}</>;
    case 'server':
      return <>{[0, 1, 2, 3].map((i) => <g key={i}>{r(10, 8 + i * 14, 80, 11, 1)}{dot(16, 13.5 + i * 14, 'g')}{l(30, 13.5 + i * 14, 60, 13.5 + i * 14)}</g>)}</>;
    case 'pdu':
      return <>{r(38, 4, 24, 62, 3)}{[0, 1, 2, 3, 4, 5].map((i) => <g key={i}>{r(44, 10 + i * 9, 12, 6, 1)}</g>)}{l(50, 66, 50, 70)}</>;
    case 'busway':
      return <>{r(6, 22, 88, 12, 1)}{l(6, 28, 94, 28)}{[0, 1, 2].map((i) => <g key={i}>{r(20 + i * 28, 34, 10, 8, 1)}{l(25 + i * 28, 42, 25 + i * 28, 62)}</g>)}</>;
    case 'rpp':
      return <>{r(18, 6, 64, 58, 3)}{[0, 1, 2, 3].map((i) => <g key={i}>{r(26, 14 + i * 12, 20, 8)}{r(54, 14 + i * 12, 20, 8)}</g>)}</>;
    case 'sensor':
      return <>{c(50, 40, 10)}{<path d="M34 30a22 22 0 0 1 32 0M28 22a32 32 0 0 1 44 0" />}{l(50, 50, 50, 64)}</>;
    case 'tray':
      return <>{l(6, 24, 94, 24)}{l(6, 46, 94, 46)}{[0, 1, 2, 3, 4, 5, 6, 7].map((i) => l(12 + i * 11, 24, 12 + i * 11, 46))}{<path d="M10 35c20-8 30 8 50 0s20-4 30 0" />}</>;
    case 'contain':
      return <>{r(8, 8, 18, 56, 1)}{r(74, 8, 18, 56, 1)}{l(8, 8, 92, 8)}{l(26, 8, 74, 8)}{<path d="M30 34h40M62 28l8 6l-8 6" />}{<path d="M70 52H30M38 46l-8 6l8 6" />}</>;
    case 'router':
      return <>{r(8, 20, 84, 30, 3)}{[0, 1, 2, 3, 4, 5].map((i) => r(16 + i * 12, 38, 8, 6, 1))}{dot(16, 28, 'g')}{dot(24, 28, 'g')}{dot(32, 28)}{<path d="M50 20V10M42 12l8 -6l8 6" />}</>;
    case 'switch':
      return <>{r(6, 22, 88, 26, 2)}{[0, 1, 2, 3, 4, 5, 6, 7].map((i) => <g key={i}>{r(12 + i * 10, 34, 7, 8, 1)}{r(12 + i * 10, 26, 7, 5, 1)}</g>)}</>;
    case 'odf':
      return <>{r(10, 6, 80, 58, 2)}{[0, 1, 2, 3].map((i) => <g key={i}>{l(16, 14 + i * 13, 84, 14 + i * 13)}{[0, 1, 2, 3, 4, 5].map((k) => c(22 + k * 11, 19 + i * 13, 2))}</g>)}</>;
    case 'firewall':
      return <>{r(10, 16, 80, 38, 2)}{[0, 1, 2, 3].map((i) => l(10, 22 + i * 8, 90, 22 + i * 8))}{[0, 1, 2].map((i) => l(24 + i * 22, 16, 24 + i * 22, 22))}{[0, 1, 2].map((i) => l(36 + i * 22, 30, 36 + i * 22, 38))}{[0, 1, 2].map((i) => l(24 + i * 22, 46, 24 + i * 22, 54))}</>;
    case 'cylinder':
      return <>{[0, 1, 2].map((i) => <g key={i}>{r(14 + i * 26, 14, 20, 50, 9)}{r(20 + i * 26, 6, 8, 8)}{l(14 + i * 26, 28, 34 + i * 26, 28)}</g>)}{l(6, 64, 94, 64)}</>;
    case 'facp':
      return <>{r(14, 6, 72, 58, 3)}{f(r(22, 12, 56, 14))}{[0, 1, 2, 3, 4, 5].map((i) => <g key={i}>{c(26 + (i % 3) * 20, 38 + Math.floor(i / 3) * 12, 3)}</g>)}{dot(72, 56, 'r')}</>;
    case 'detector':
      return <>{<ellipse cx="50" cy="30" rx="26" ry="10" />}{<ellipse cx="50" cy="30" rx="12" ry="4" />}{l(50, 40, 50, 62)}{<path d="M28 18c4-6 10-6 14 0M58 18c4-6 10-6 14 0" />}</>;
    case 'desk':
      return <>{r(8, 38, 84, 8, 1)}{l(16, 46, 16, 64)}{l(84, 46, 84, 64)}{r(20, 14, 26, 18, 1)}{r(54, 14, 26, 18, 1)}{l(33, 32, 33, 38)}{l(67, 32, 67, 38)}</>;
    case 'wall':
      return <>{[0, 1, 2, 3, 4, 5].map((i) => <g key={i}>{r(8 + (i % 3) * 29, 8 + Math.floor(i / 3) * 26, 26, 22, 1)}{f(r(11 + (i % 3) * 29, 11 + Math.floor(i / 3) * 26, 10, 6))}</g>)}</>;
    case 'phone':
      return <>{r(26, 20, 48, 32, 5)}{r(34, 28, 32, 12, 2)}{c(40, 46, 2)}{c(50, 46, 2)}{c(60, 46, 2)}{<path d="M26 20c-8 -12 48 -12 48 0" />}</>;
    case 'camera':
      return <>{r(20, 22, 44, 20, 4)}{c(66, 32, 8)}{c(66, 32, 3)}{l(30, 42, 30, 60)}{l(20, 60, 40, 60)}</>;
    case 'gate':
      return <>{l(14, 10, 14, 64)}{l(86, 10, 86, 64)}{r(14, 20, 72, 10, 1)}{l(40, 30, 40, 60)}{l(60, 30, 60, 60)}{dot(20, 40, 'g')}</>;
    case 'forklift':
      return <>{r(34, 26, 30, 22, 2)}{l(34, 26, 40, 12)}{l(40, 12, 62, 12)}{l(24, 10, 24, 54)}{l(10, 54, 24, 54)}{c(42, 52, 6)}{c(60, 52, 6)}{r(6, 34, 14, 6)}</>;
    case 'bench':
      return <>{r(8, 32, 84, 8, 1)}{l(14, 40, 14, 64)}{l(86, 40, 86, 64)}{r(22, 14, 24, 18, 1)}{r(56, 22, 24, 10, 1)}{l(28, 24, 40, 24)}</>;
    case 'dock':
      return <>{r(14, 8, 72, 56, 1)}{l(14, 22, 86, 22)}{[0, 1, 2, 3, 4].map((i) => l(14, 22 + i * 8, 86, 22 + i * 8))}{r(40, 40, 20, 24)}</>;
    case 'box':
    default:
      return <>{r(18, 12, 64, 46, 3)}{l(18, 28, 82, 28)}{dot(30, 44, 'g')}</>;
  }
}

/** Vẽ một hình trong ô (x, y, w, h), căn giữa và giữ tỷ lệ. */
export function Glyph({ kind, x, y, w, h }: { kind: GlyphKind; x: number; y: number; w: number; h: number }) {
  return (
    <svg x={x} y={y} width={w} height={h} viewBox="0 0 100 70" preserveAspectRatio="xMidYMid meet" className={styles.glyph} aria-hidden="true">
      {draw(kind)}
    </svg>
  );
}
