import { Hot } from './Hot.tsx';
import type { DiagramProps } from './Hot.tsx';
import { Glyph } from './Glyphs.tsx';
import type { DiagramSpec } from './specs.ts';
import s from './diagrams.module.css';

const LINE_CLASS: Record<string, string> = {
  line: s.line,
  dash: s.lineDash,
  power: s.pulse,
  water: s.water,
  waterBack: s.waterBack,
  packet: s.packet,
};

/** Vẽ một sơ đồ thiết bị từ dữ liệu khai báo (xem specs.ts). */
export function SpecDiagram({ spec, ...p }: DiagramProps & { spec: DiagramSpec }) {
  return (
    <svg viewBox={`0 0 ${spec.w} ${spec.h}`} className={s.svg} role="group" aria-label={spec.label}>
      <g aria-hidden="true">
        {spec.lines.map((l, i) => (
          <g key={i}>
            {(l.k === 'power' || l.k === 'water' || l.k === 'waterBack' || l.k === 'packet') && <path d={l.d} className={s.lineThin} />}
            <path d={l.d} className={LINE_CLASS[l.k]} />
          </g>
        ))}
        {spec.notes?.map((n, i) => (
          <text key={i} x={n.x} y={n.y} textAnchor={n.anchor ?? 'start'} className={s.tNote}>{n.t}</text>
        ))}
      </g>
      {spec.boxes.map((b) => {
        const textH = b.s ? 40 : 24;
        const gh = Math.max(24, b.h - textH - 14);
        const gw = Math.min(gh * (100 / 70), b.w - 20);
        const gx = b.x + (b.w - gw) / 2;
        const showGlyph = gh >= 30;
        return (
          <Hot key={b.id} id={b.id} box={{ x: b.x, y: b.y, w: b.w, h: b.h }} {...p}>
            {showGlyph && <Glyph kind={b.glyph} x={gx} y={b.y + 8} w={gw} h={gw * 0.7} />}
            <text x={b.x + b.w / 2} y={b.y + b.h - (b.s ? 24 : 9)} textAnchor="middle" className={s.t}>{b.t}</text>
            {b.s && <text x={b.x + b.w / 2} y={b.y + b.h - 7} textAnchor="middle" className={s.tSmall}>{b.s}</text>}
          </Hot>
        );
      })}
    </svg>
  );
}
