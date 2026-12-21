import { Hot } from './Hot.tsx';
import type { DiagramProps } from './Hot.tsx';
import s from './diagrams.module.css';

const DOWN = Array.from({ length: 48 }, (_, i) => ({ x: 176 + (i % 24) * 18, y: 64 + Math.floor(i / 24) * 22 }));
const UP = Array.from({ length: 6 }, (_, i) => ({ x: 636 + (i % 3) * 38, y: 62 + Math.floor(i / 3) * 30 }));

export function SwitchDiagram(p: DiagramProps) {
  return (
    <svg viewBox="0 0 800 400" className={s.svg} role="group" aria-label="Mặt trước và mặt sau của switch leaf 1U">
      <text x="40" y="30" className={s.tNote}>Mặt trước (phía cổng)</text>
      <rect x="30" y="40" width="740" height="104" className={s.part} aria-hidden="true" />

      <Hot id="console" box={{ x: 50, y: 52, w: 36, h: 30 }} pad={3} {...p}>
        <rect x="56" y="60" width="24" height="14" className={s.part} />
      </Hot>
      <Hot id="mgmt" box={{ x: 50, y: 98, w: 36, h: 36 }} pad={3} {...p}>
        <rect x="58" y="106" width="20" height="20" className={s.part} />
      </Hot>
      <Hot id="leds" box={{ x: 98, y: 52, w: 60, h: 82 }} pad={2} {...p}>
        <circle cx="116" cy="70" r="5" className={s.partSolid} />
        <circle cx="140" cy="70" r="5" className={s.part} />
        <circle cx="116" cy="94" r="5" className={s.part} />
        <circle cx="140" cy="94" r="5" className={s.partSolid} />
        <circle cx="128" cy="118" r="5" className={s.partSolid} />
      </Hot>

      <Hot id="downlinks" box={{ x: 170, y: 54, w: 440, h: 80 }} {...p}>
        {DOWN.map((d, i) => (<rect key={i} x={d.x} y={d.y} width="14" height="14" className={s.part} />))}
      </Hot>

      <Hot id="uplinks" box={{ x: 628, y: 54, w: 128, h: 80 }} {...p}>
        {UP.map((d, i) => (<rect key={i} x={d.x} y={d.y} width="30" height="24" className={s.part} />))}
      </Hot>

      <text x="40" y="190" className={s.tNote}>Mặt sau (nguồn và quạt)</text>
      <rect x="30" y="200" width="740" height="110" className={s.part} aria-hidden="true" />

      <Hot id="psu" box={{ x: 46, y: 212, w: 300, h: 86 }} {...p}>
        <rect x="58" y="224" width="130" height="62" className={s.part} />
        <rect x="204" y="224" width="130" height="62" className={s.part} />
        <text x="123" y="252" textAnchor="middle" className={s.t}>Nguồn</text>
        <text x="123" y="270" textAnchor="middle" className={s.tSmall}>nối đường A</text>
        <text x="269" y="252" textAnchor="middle" className={s.t}>Nguồn</text>
        <text x="269" y="270" textAnchor="middle" className={s.tSmall}>nối đường B</text>
      </Hot>

      <Hot id="fans" box={{ x: 370, y: 212, w: 384, h: 86 }} {...p}>
        {[0, 1, 2, 3].map((i) => (
          <g key={i}>
            <rect x={382 + i * 92} y="224" width="80" height="62" className={s.part} />
            <circle cx={422 + i * 92} cy="255" r="21" className={s.part} />
            <path d={`M${422 + i * 92} 255V237M${422 + i * 92} 255L${438 + i * 92} 264M${422 + i * 92} 255L${406 + i * 92} 264`} className={s.part} />
          </g>
        ))}
      </Hot>

      <text x="40" y="345" className={s.tNote}>Cổng xuống nối máy chủ (nhiều, tốc độ thấp hơn). Cổng lên nối spine (ít, tốc độ cao hơn).</text>
      <text x="40" y="368" className={s.tNote}>Gió thổi xuyên qua thân máy theo một hướng cố định; phải khớp với hướng hàng lạnh và hàng nóng.</text>
    </svg>
  );
}
