import { Hot } from './Hot.tsx';
import type { DiagramProps } from './Hot.tsx';
import s from './diagrams.module.css';

export function CrahDiagram(p: DiagramProps) {
  return (
    <svg viewBox="0 0 800 440" className={s.svg} role="group" aria-label="Mặt cắt ngang CRAH thổi xuống sàn nâng, khí lạnh lên qua ô sàn vào rack">
      <g aria-hidden="true">
        {/* Sàn nâng: có một đoạn ô sàn thoáng (nét đứt) */}
        <path d="M20 300H300M560 300H610M670 300H790" className={s.line} />
        <path d="M610 300H670" className={s.lineDash} />
        <path d="M20 400H790" className={s.line} />

        {/* Thân tủ, hở đáy xuống khoang sàn */}
        <path d="M300 300V80H560V300" className={s.line} />

        {/* Rack */}
        <rect x="700" y="150" width="80" height="150" className={s.part} />
        <path d="M710 182H770M710 214H770M710 246H770M710 278H770" className={s.lineThin} />
        <text x="740" y="140" textAnchor="middle" className={s.tNote}>Rack</text>

        {/* Đường nước (trái): hồi ở trên, cấp ở dưới */}
        <path d="M316 150H20" className={s.waterBack} />
        <path d="M20 191H215M265 191H316" className={s.water} />
        <text x="20" y="140" className={s.tNote}>Nước hồi (về chiller)</text>
        <text x="20" y="178" className={s.tNote}>Nước lạnh cấp (từ chiller)</text>

        {/* Điều khiển nối với thân tủ */}
        <path d="M560 128H580" className={s.lineDash} />

        {/* Khí lạnh: từ cửa cấp, chạy dưới sàn, lên ô sàn thoáng, vào mặt trước rack */}
        <path d="M544 329H640V230H694" className={s.coldAir} />
        <text x="566" y="320" className={s.tNote}>Khí lạnh</text>

        {/* Khí nóng: sau rack, vòng lên trên, về cửa khí hồi */}
        <path d="M788 215V34H430V44" className={s.hotAir} />
        <text x="450" y="26" className={s.tNote}>Khí nóng quay về</text>

        <text x="20" y="424" className={s.tNote}>Khoang dưới sàn nâng: khí lạnh chạy trong đây, rồi lên qua ô sàn thoáng.</text>
      </g>

      <Hot id="return-air" box={{ x: 316, y: 44, w: 228, h: 32 }} {...p}>
        <text x="430" y="66" textAnchor="middle" className={s.t}>Cửa khí hồi</text>
      </Hot>

      <Hot id="filter" box={{ x: 316, y: 92, w: 228, h: 24 }} {...p}>
        <text x="430" y="109" textAnchor="middle" className={s.tSmall}>Lọc bụi</text>
      </Hot>

      <Hot id="coil" box={{ x: 316, y: 126, w: 228, h: 84 }} {...p}>
        <path d="M330 158H350L360 140L380 176L400 140L420 176L440 140L460 176L480 140L500 176L510 158H530" className={s.part} />
        <text x="430" y="200" textAnchor="middle" className={s.t}>Dàn nước lạnh</text>
      </Hot>

      <Hot id="valve" box={{ x: 215, y: 172, w: 50, h: 38 }} {...p}>
        <path d="M225 180L255 202M225 202L255 180" className={s.part} />
      </Hot>
      <text x="240" y="232" textAnchor="middle" className={s.tNote}>Van</text>

      <Hot id="fan" box={{ x: 346, y: 222, w: 168, h: 70 }} {...p}>
        <circle cx="400" cy="257" r="24" className={s.part} />
        <path d="M400 257V237M400 257L417 267M400 257L383 267" className={s.part} />
        <text x="446" y="262" className={s.t}>Quạt</text>
      </Hot>

      <Hot id="supply-air" box={{ x: 316, y: 312, w: 228, h: 34 }} {...p}>
        <text x="430" y="335" textAnchor="middle" className={s.t}>Cửa khí cấp</text>
      </Hot>

      <Hot id="controller" box={{ x: 580, y: 100, w: 100, h: 56 }} {...p}>
        <text x="630" y="124" textAnchor="middle" className={s.t}>Bộ điều</text>
        <text x="630" y="144" textAnchor="middle" className={s.t}>khiển</text>
      </Hot>
    </svg>
  );
}
