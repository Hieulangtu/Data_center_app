import { Hot } from './Hot.tsx';
import type { DiagramProps } from './Hot.tsx';
import s from './diagrams.module.css';

export function UpsDiagram(p: DiagramProps) {
  return (
    <svg viewBox="0 0 760 400" className={s.svg} role="group" aria-label="Sơ đồ khối UPS online hai lần biến đổi">
      {/* Đường chính: vào, chỉnh lưu, DC, nghịch lưu, ra */}
      <g aria-hidden="true">
        <path d="M110 180H160M270 180H400M510 180H560M650 180H740" className={s.line} />
        <path d="M110 180H160M270 180H400M510 180H560M650 180H740" className={s.pulse} />
        <path d="M335 180V255" className={s.line} />
        {/* Bypass tĩnh */}
        <path d="M60 150V70H290M440 70H605V150" className={s.lineDash} />
        {/* Bypass bảo dưỡng */}
        <path d="M60 210V350H470M610 350H605V210" className={s.lineDash} />
        <circle cx="60" cy="180" r="4" className={s.fill} />
        <circle cx="605" cy="180" r="4" className={s.fill} />
        <path d="M735 174L745 180L735 186" className={s.line} />
      </g>

      <Hot id="input" box={{ x: 20, y: 150, w: 90, h: 60 }} {...p}>
        <text x="65" y="176" textAnchor="middle" className={s.t}>Cầu dao</text>
        <text x="65" y="195" textAnchor="middle" className={s.t}>đầu vào</text>
      </Hot>

      <Hot id="rectifier" box={{ x: 160, y: 150, w: 110, h: 60 }} {...p}>
        <text x="215" y="176" textAnchor="middle" className={s.t}>Chỉnh lưu</text>
        <text x="215" y="195" textAnchor="middle" className={s.tSmall}>AC thành DC</text>
      </Hot>

      <Hot id="inverter" box={{ x: 400, y: 150, w: 110, h: 60 }} {...p}>
        <text x="455" y="176" textAnchor="middle" className={s.t}>Nghịch lưu</text>
        <text x="455" y="195" textAnchor="middle" className={s.tSmall}>DC thành AC</text>
      </Hot>

      <Hot id="output" box={{ x: 560, y: 150, w: 90, h: 60 }} {...p}>
        <text x="605" y="176" textAnchor="middle" className={s.t}>Cầu dao</text>
        <text x="605" y="195" textAnchor="middle" className={s.t}>đầu ra</text>
      </Hot>

      <Hot id="battery" box={{ x: 265, y: 255, w: 140, h: 70 }} {...p}>
        <text x="335" y="285" textAnchor="middle" className={s.t}>Ắc quy</text>
        <text x="335" y="304" textAnchor="middle" className={s.tSmall}>trên đường DC</text>
      </Hot>

      <Hot id="static-bypass" box={{ x: 290, y: 45, w: 150, h: 50 }} {...p}>
        <text x="365" y="68" textAnchor="middle" className={s.t}>Bypass tĩnh</text>
        <text x="365" y="85" textAnchor="middle" className={s.tSmall}>tự động, rất nhanh</text>
      </Hot>

      <Hot id="maint-bypass" box={{ x: 470, y: 325, w: 140, h: 50 }} {...p}>
        <text x="540" y="348" textAnchor="middle" className={s.t}>Bypass bảo dưỡng</text>
        <text x="540" y="365" textAnchor="middle" className={s.tSmall}>thao tác tay</text>
      </Hot>

      <Hot id="controls" box={{ x: 620, y: 20, w: 130, h: 60 }} {...p}>
        <text x="685" y="46" textAnchor="middle" className={s.t}>Bảng điều khiển</text>
        <text x="685" y="64" textAnchor="middle" className={s.tSmall}>chế độ, tải, ắc quy</text>
      </Hot>

      <text x="76" y="132" className={s.tNote}>Điện vào từ lưới hoặc máy phát</text>
      <text x="740" y="215" textAnchor="end" className={s.tNote}>Ra tải IT</text>
      <text x="20" y="390" className={s.tNote}>Nét đứt: đường vòng (bypass) khi cần bỏ qua UPS</text>
    </svg>
  );
}
