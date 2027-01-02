// Sơ đồ minh họa trong bài học. Hai loại:
//  - sơ đồ dựng từ dữ liệu (flow, lanes, stack, timeline, compare, bars, hub, steps): chỉ cần khai báo nội dung;
//  - sơ đồ vẽ tay bằng SVG (kind 'custom'): tên nằm trong CUSTOM_FIGURE_IDS, bản vẽ ở src/features/lesson/DiagramsCustom.tsx.
// Số liệu nào chưa chắc thì không đưa vào hình; nếu cần thì ghi rõ "ví dụ minh họa" trong chú thích.
import { FIGURES_M0 } from './figures-m0.ts';
import { FIGURES_OPS } from './figures-ops.ts';
import { FIGURES_TECH } from './figures-tech.ts';
import { FIGURES_SOC } from './figures-soc.ts';
import { FIGURES_CERT } from './figures-cert.ts';
import { FIGURES_CERT2 } from './figures-cert2.ts';
import { FIGURES_HOME } from './figures-home.ts';
import { FIGURES_CCNA2 } from './figures-ccna2.ts';
import { FIGURES_GAP } from './figures-gap.ts';

export type Tone = 'power' | 'cooling' | 'network' | 'ok' | 'alert' | 'primary' | 'neutral';

export interface FNode { t: string; s?: string; tone?: Tone }

export type FigureSpec =
  | { kind: 'flow'; nodes: FNode[]; loop?: string }
  | { kind: 'lanes'; lanes: { label: string; tone: Tone; nodes: FNode[] }[] }
  | { kind: 'stack'; layers: FNode[]; side?: string }
  | { kind: 'timeline'; items: (FNode & { when: string })[] }
  | { kind: 'compare'; cols: { t: string; s?: string; tone?: Tone; rows: { k: string; v: string }[] }[] }
  | { kind: 'bars'; unit?: string; max: number; items: { t: string; v: number; label?: string; tone?: Tone }[] }
  | { kind: 'hub'; center: FNode; around: FNode[] }
  | { kind: 'steps'; steps: { t: string; s?: string }[] }
  | { kind: 'graph'; w: number; h: number; nodes: GNode[]; edges: GEdge[]; groups?: GGroup[]; notes?: GNote[] }
  | { kind: 'custom'; id: CustomFigureId };

/** Đồ thị tự bố trí tay: tọa độ theo viewBox w x h. Cạnh nối tâm hai nút và tự cắt theo viền hộp. */
export interface GNode { id: string; x: number; y: number; w?: number; h?: number; t: string; s?: string; tone?: Tone; shape?: 'box' | 'pill' | 'cloud' }
export interface GEdge { a: string; b: string; label?: string; tone?: Tone; dash?: boolean; arrow?: 'end' | 'both'; bad?: boolean }
export interface GGroup { x: number; y: number; w: number; h: number; t: string; tone?: Tone }
export interface GNote { x: number; y: number; t: string; align?: 'start' | 'middle' | 'end'; tone?: Tone }

export const CUSTOM_FIGURE_IDS = [
  'building-section', 'rack-elevation', 'floor-plan', 'tier-paths', 'redundancy-ladder', 'pue-split', 'label-anatomy',
  'defense-rings', 'fishbone',
] as const;
export type CustomFigureId = (typeof CUSTOM_FIGURE_IDS)[number];

export interface Figure {
  /** Mô tả ngắn cho trình đọc màn hình */
  alt: string;
  /** Chú thích hiển thị dưới hình */
  caption: string;
  spec: FigureSpec;
}

export const FIGURES: Record<string, Figure> = { ...FIGURES_M0, ...FIGURES_OPS, ...FIGURES_TECH, ...FIGURES_SOC, ...FIGURES_CERT, ...FIGURES_CERT2, ...FIGURES_HOME, ...FIGURES_CCNA2, ...FIGURES_GAP };
