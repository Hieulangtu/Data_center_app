import { Hot } from './Hot.tsx';
import type { DiagramProps } from './Hot.tsx';
import s from './diagrams.module.css';

/** Máy biến áp: lõi thép, hai cuộn dây, bộ đổi nấc, làm mát, bảo vệ. */
export function TransformerDiagram(p: DiagramProps) {
  return (
    <svg viewBox="0 0 800 420" className={s.svg} role="group" aria-label="Sơ đồ máy biến áp: cuộn sơ cấp, lõi thép, cuộn thứ cấp">
      <g aria-hidden="true">
        {/* Khung lõi thép */}
        <path d="M300 100H500V330H300Z" className={s.line} />
        <path d="M340 130H460V300H340Z" className={s.line} />
        {/* Điện vào và ra */}
        <path d="M30 190H240" className={s.line} />
        <path d="M30 190H240" className={s.pulse} />
        <path d="M560 190H770" className={s.line} />
        <path d="M560 190H770" className={s.pulse} />
        <text x="30" y="176" className={s.tNote}>Trung thế vào</text>
        <text x="600" y="176" className={s.tNote}>Hạ thế ra (khoảng 400 V)</text>
        {/* Đường nối phụ */}
        <path d="M120 255V230" className={s.lineDash} />
        <path d="M650 255V215" className={s.lineDash} />
        <path d="M400 330V345" className={s.lineDash} />
        <text x="30" y="410" className={s.tNote}>Từ trường biến thiên chạy trong lõi thép từ cuộn sơ cấp sang cuộn thứ cấp.</text>
      </g>

      <Hot id="primary" box={{ x: 240, y: 140, w: 100, h: 150 }} {...p}>
        <path d="M262 160H318M262 180H318M262 200H318M262 220H318M262 240H318M262 260H318" className={s.part} />
        <text x="290" y="285" textAnchor="middle" className={s.tSmall}>Sơ cấp</text>
      </Hot>

      <Hot id="core" box={{ x: 340, y: 100, w: 120, h: 30 }} {...p}>
        <text x="400" y="121" textAnchor="middle" className={s.tSmall}>Lõi thép</text>
      </Hot>

      <Hot id="secondary" box={{ x: 460, y: 140, w: 100, h: 150 }} {...p}>
        <path d="M482 170H538M482 195H538M482 220H538M482 245H538" className={s.part} />
        <text x="510" y="285" textAnchor="middle" className={s.tSmall}>Thứ cấp</text>
      </Hot>

      <Hot id="tap" box={{ x: 50, y: 255, w: 140, h: 56 }} {...p}>
        <text x="120" y="280" textAnchor="middle" className={s.t}>Bộ đổi nấc</text>
        <text x="120" y="299" textAnchor="middle" className={s.tSmall}>chỉnh điện áp</text>
      </Hot>

      <Hot id="cooling" box={{ x: 580, y: 255, w: 170, h: 56 }} {...p}>
        <text x="665" y="280" textAnchor="middle" className={s.t}>Làm mát</text>
        <text x="665" y="299" textAnchor="middle" className={s.tSmall}>cánh tản, quạt</text>
      </Hot>

      <Hot id="protect" box={{ x: 300, y: 345, w: 200, h: 40 }} {...p}>
        <text x="400" y="371" textAnchor="middle" className={s.t}>Cảm biến nhiệt, rơ-le</text>
      </Hot>
    </svg>
  );
}

/** ATS: hai nguồn, cơ cấu đóng cắt, bộ điều khiển, tải, bypass. */
export function AtsDiagram(p: DiagramProps) {
  return (
    <svg viewBox="0 0 800 420" className={s.svg} role="group" aria-label="Sơ đồ bộ chuyển nguồn tự động ATS giữa lưới và máy phát">
      <g aria-hidden="true">
        <path d="M170 100H250V190H330" className={s.line} />
        <path d="M170 100H250V190H330" className={s.pulse} />
        <path d="M170 280H250V230H330" className={s.line} />
        <path d="M470 210H630" className={s.line} />
        <path d="M470 210H630" className={s.pulse} />
        {/* Bypass */}
        <path d="M250 190V365H330M470 365H560V230" className={s.lineDash} />
        {/* Điều khiển */}
        <path d="M330 50H95V70" className={s.lineDash} />
        <path d="M330 62H10V280H20" className={s.lineDash} />
        <path d="M400 80V150" className={s.lineDash} />
        <text x="20" y="150" className={s.tNote}>Đo điện áp, tần số</text>
        <text x="20" y="338" className={s.tNote}>Lệnh khởi động máy phát</text>
      </g>

      <Hot id="normal" box={{ x: 20, y: 70, w: 150, h: 60 }} {...p}>
        <text x="95" y="96" textAnchor="middle" className={s.t}>Nguồn thường</text>
        <text x="95" y="116" textAnchor="middle" className={s.tSmall}>điện lưới</text>
      </Hot>

      <Hot id="emergency" box={{ x: 20, y: 250, w: 150, h: 60 }} {...p}>
        <text x="95" y="276" textAnchor="middle" className={s.t}>Nguồn dự phòng</text>
        <text x="95" y="296" textAnchor="middle" className={s.tSmall}>máy phát</text>
      </Hot>

      <Hot id="switch" box={{ x: 330, y: 140, w: 140, h: 120 }} {...p}>
        <path d="M345 190L420 172" className={s.line} />
        <circle cx="345" cy="190" r="4" className={s.fill} />
        <circle cx="345" cy="230" r="4" className={s.fill} />
        <circle cx="455" cy="210" r="4" className={s.fill} />
        <text x="400" y="158" textAnchor="middle" className={s.t}>Đóng cắt</text>
        <text x="400" y="250" textAnchor="middle" className={s.tSmall}>Khóa liên động</text>
      </Hot>

      <Hot id="controller" box={{ x: 330, y: 20, w: 140, h: 60 }} {...p}>
        <text x="400" y="46" textAnchor="middle" className={s.t}>Bộ điều khiển</text>
        <text x="400" y="66" textAnchor="middle" className={s.tSmall}>trễ, chuyển, quay về</text>
      </Hot>

      <Hot id="load" box={{ x: 630, y: 180, w: 150, h: 60 }} {...p}>
        <text x="705" y="206" textAnchor="middle" className={s.t}>Tải được bảo vệ</text>
        <text x="705" y="226" textAnchor="middle" className={s.tSmall}>UPS, hệ thống lạnh</text>
      </Hot>

      <Hot id="bypass" box={{ x: 330, y: 340, w: 140, h: 50 }} {...p}>
        <text x="400" y="370" textAnchor="middle" className={s.t}>Bypass bảo dưỡng</text>
      </Hot>
    </svg>
  );
}

/** Tổ máy phát: dầu, động cơ, đầu phát, làm mát, ắc quy, điều khiển, máy cắt. */
export function GensetDiagram(p: DiagramProps) {
  return (
    <svg viewBox="0 0 800 420" className={s.svg} role="group" aria-label="Sơ đồ tổ máy phát diesel">
      <g aria-hidden="true">
        {/* Dầu tới động cơ */}
        <path d="M180 60H260V140" className={s.line} />
        <path d="M180 60H260V140" className={s.pulse} />
        {/* Nước làm mát */}
        <path d="M170 190H200" className={s.water} />
        <path d="M200 230H170" className={s.waterBack} />
        {/* Ắc quy tới động cơ */}
        <path d="M285 320V270" className={s.lineDash} />
        {/* Điều khiển tới động cơ */}
        <path d="M440 90H360V140" className={s.lineDash} />
        {/* Điện ra */}
        <path d="M550 205H610" className={s.line} />
        <path d="M550 205H610" className={s.pulse} />
        <path d="M710 205H780" className={s.line} />
        <path d="M710 205H780" className={s.pulse} />
        <path d="M772 199L780 205L772 211" className={s.line} />
        {/* Trục quay */}
        <text x="715" y="190" className={s.tNote}>Điện ra</text>
        <text x="450" y="290" className={s.tNote}>Trục nối động cơ với đầu phát</text>
        <text x="20" y="395" className={s.tNote}>Khí thải đi ống xả ra ngoài; dầu cấp từ bồn dầu chính về bồn ngày.</text>
      </g>

      <Hot id="fuel" box={{ x: 40, y: 30, w: 140, h: 60 }} {...p}>
        <text x="110" y="57" textAnchor="middle" className={s.t}>Bồn dầu ngày</text>
        <text x="110" y="76" textAnchor="middle" className={s.tSmall}>nhiên liệu</text>
      </Hot>

      <Hot id="cooling" box={{ x: 50, y: 160, w: 120, h: 100 }} {...p}>
        <path d="M70 185H150M70 205H150M70 225H150" className={s.part} />
        <text x="110" y="250" textAnchor="middle" className={s.tSmall}>Két nước, quạt</text>
      </Hot>

      <Hot id="engine" box={{ x: 200, y: 140, w: 200, h: 130 }} {...p}>
        <text x="300" y="196" textAnchor="middle" className={s.t}>Động cơ diesel</text>
        <text x="300" y="216" textAnchor="middle" className={s.tSmall}>giữ 50 Hz nhờ điều tốc</text>
      </Hot>

      <Hot id="alternator" box={{ x: 400, y: 150, w: 150, h: 110 }} {...p}>
        <text x="475" y="200" textAnchor="middle" className={s.t}>Đầu phát</text>
        <text x="475" y="220" textAnchor="middle" className={s.tSmall}>AVR giữ điện áp</text>
      </Hot>

      <Hot id="battery" box={{ x: 230, y: 320, w: 110, h: 50 }} {...p}>
        <text x="285" y="342" textAnchor="middle" className={s.t}>Ắc quy</text>
        <text x="285" y="360" textAnchor="middle" className={s.tSmall}>khởi động</text>
      </Hot>

      <Hot id="controller" box={{ x: 440, y: 40, w: 150, h: 60 }} {...p}>
        <text x="515" y="66" textAnchor="middle" className={s.t}>Bộ điều khiển</text>
        <text x="515" y="85" textAnchor="middle" className={s.tSmall}>khởi động, bảo vệ</text>
      </Hot>

      <Hot id="breaker" box={{ x: 610, y: 175, w: 100, h: 60 }} {...p}>
        <text x="660" y="200" textAnchor="middle" className={s.t}>Máy cắt</text>
        <text x="660" y="219" textAnchor="middle" className={s.tSmall}>đầu ra</text>
      </Hot>
    </svg>
  );
}

/** Chiller giải nhiệt nước: bốn bộ phận của chu trình lạnh cộng tủ điều khiển. */
export function ChillerDiagram(p: DiagramProps) {
  return (
    <svg viewBox="0 0 800 440" className={s.svg} role="group" aria-label="Sơ đồ chiller giải nhiệt nước với bình bay hơi, máy nén, bình ngưng, van tiết lưu">
      <g aria-hidden="true">
        {/* Hơi môi chất hút về máy nén, rồi nén sang bình ngưng */}
        <path d="M250 260V115H310" className={s.hotAir} />
        <path d="M490 115H590V260" className={s.hotAir} />
        {/* Môi chất lỏng qua van tiết lưu */}
        <path d="M490 300H470" className={s.coldAir} />
        <path d="M370 300H350" className={s.coldAir} />
        {/* Điều khiển */}
        <path d="M560 95H490" className={s.lineDash} />
        {/* Nước lạnh */}
        <path d="M20 285H150" className={s.waterBack} />
        <path d="M150 320H20" className={s.water} />
        <text x="14" y="270" className={s.tNote}>Nước hồi (ấm) vào</text>
        <text x="14" y="345" className={s.tNote}>Nước lạnh cấp ra</text>
        {/* Nước giải nhiệt */}
        <path d="M790 285H690" className={s.waterBack} />
        <path d="M690 320H790" className={s.water} />
        <text x="620" y="250" className={s.tNote}>Nước giải nhiệt</text>
        <text x="580" y="365" className={s.tNote}>lên tháp và quay về</text>
        <text x="40" y="415" className={s.tNote}>Đường đỏ: hơi môi chất nóng. Đường xanh: môi chất lạnh và nước. Môi chất đi vòng khép kín.</text>
      </g>

      <Hot id="panel" box={{ x: 560, y: 60, w: 170, h: 70 }} {...p}>
        <text x="645" y="90" textAnchor="middle" className={s.t}>Tủ điều khiển</text>
        <text x="645" y="110" textAnchor="middle" className={s.tSmall}>bảo vệ, BMS</text>
      </Hot>

      <Hot id="compressor" box={{ x: 310, y: 70, w: 180, h: 90 }} {...p}>
        <circle cx="365" cy="115" r="26" className={s.part} />
        <path d="M365 115V93M365 115L384 126M365 115L346 126" className={s.part} />
        <text x="480" y="121" textAnchor="end" className={s.t}>Máy nén</text>
      </Hot>

      <Hot id="evaporator" box={{ x: 150, y: 260, w: 200, h: 80 }} {...p}>
        <path d="M175 300H205L215 282L235 318L255 282L275 318L295 282L305 300H325" className={s.part} />
        <text x="250" y="332" textAnchor="middle" className={s.t}>Bình bay hơi</text>
      </Hot>

      <Hot id="expansion" box={{ x: 370, y: 280, w: 100, h: 40 }} {...p}>
        <text x="420" y="306" textAnchor="middle" className={s.t}>Van tiết lưu</text>
      </Hot>

      <Hot id="condenser" box={{ x: 490, y: 260, w: 200, h: 80 }} {...p}>
        <path d="M515 300H545L555 282L575 318L595 282L615 318L635 282L645 300H665" className={s.part} />
        <text x="590" y="332" textAnchor="middle" className={s.t}>Bình ngưng</text>
      </Hot>
    </svg>
  );
}

/** Tháp giải nhiệt cắt dọc: phun, tấm tản nhiệt, chắn giọt, quạt, bể, cấp bù. */
export function TowerDiagram(p: DiagramProps) {
  return (
    <svg viewBox="0 0 800 420" className={s.svg} role="group" aria-label="Mặt cắt tháp giải nhiệt: nước nóng phun xuống tấm tản nhiệt, quạt hút gió lên">
      <g aria-hidden="true">
        {/* Thân tháp */}
        <path d="M250 125V340M550 125V340" className={s.line} />
        <path d="M250 340H550" className={s.line} />
        {/* Nước nóng vào từ chiller */}
        <path d="M20 171H260" className={s.waterBack} />
        <text x="20" y="157" className={s.tNote}>Nước nóng từ chiller</text>
        {/* Nước mát ra */}
        <path d="M260 322H20" className={s.water} />
        <text x="20" y="348" className={s.tNote}>Nước mát về chiller</text>
        {/* Khí vào hai bên, khí ra trên */}
        <path d="M150 230H255" className={s.coldAir} />
        <path d="M650 230H545" className={s.coldAir} />
        <path d="M400 85V30" className={s.hotAir} />
        <text x="420" y="60" className={s.tNote}>Khí ẩm ra</text>
        <text x="140" y="220" className={s.tNote}>Khí vào</text>
        <text x="40" y="400" className={s.tNote}>Một phần nước bay hơi lấy nhiệt, phần còn lại nguội đi rồi rơi xuống bể.</text>
      </g>

      <Hot id="fan" box={{ x: 330, y: 85, w: 140, h: 36 }} {...p}>
        <text x="400" y="110" textAnchor="middle" className={s.t}>Quạt</text>
      </Hot>

      <Hot id="drift" box={{ x: 260, y: 125, w: 280, h: 28 }} {...p}>
        <text x="400" y="144" textAnchor="middle" className={s.tSmall}>Tấm chắn giọt nước</text>
      </Hot>

      <Hot id="spray" box={{ x: 260, y: 157, w: 280, h: 28 }} {...p}>
        <text x="400" y="176" textAnchor="middle" className={s.tSmall}>Hệ phun nước</text>
      </Hot>

      <Hot id="fill" box={{ x: 260, y: 189, w: 280, h: 82 }} {...p}>
        <path d="M290 196L310 258M340 196L360 258M390 196L410 258M440 196L460 258M490 196L510 258" className={s.part} />
        <text x="400" y="268" textAnchor="middle" className={s.tSmall}>Tấm tản nhiệt</text>
      </Hot>

      <Hot id="basin" box={{ x: 260, y: 296, w: 280, h: 40 }} {...p}>
        <text x="400" y="322" textAnchor="middle" className={s.t}>Bể chứa</text>
      </Hot>

      <Hot id="makeup" box={{ x: 600, y: 290, w: 170, h: 56 }} {...p}>
        <text x="685" y="314" textAnchor="middle" className={s.t}>Cấp bù, xả đáy</text>
        <text x="685" y="333" textAnchor="middle" className={s.tSmall}>xử lý nước</text>
      </Hot>
    </svg>
  );
}

/** PDU rack: dây vào, cầu dao nhóm, ổ cắm, đồng hồ, cổng mạng. */
export function PduDiagram(p: DiagramProps) {
  const outlets = [0, 1, 2, 3, 4, 5, 6, 7];
  return (
    <svg viewBox="0 0 800 420" className={s.svg} role="group" aria-label="Sơ đồ PDU rack với dây vào, cầu dao, ổ cắm, đồng hồ và cổng mạng">
      <g aria-hidden="true">
                <text x="20" y="160" className={s.tNote}>Từ RPP,</text>
        <text x="20" y="177" className={s.tNote}>busway</text>
        <text x="8" y="268" className={s.tNote}>nhánh A hoặc B</text>
        {/* Thân PDU */}
        <rect x="120" y="140" width="580" height="150" rx="8" className={s.line} />
        {/* Tới máy chủ */}
        <path d="M330 290V340M470 290V340" className={s.lineDash} />
        <rect x="270" y="340" width="260" height="50" className={s.part} />
        <text x="400" y="370" textAnchor="middle" className={s.tNote}>Máy chủ (hai bộ nguồn: A và B)</text>
      </g>

      <Hot id="input" box={{ x: 20, y: 185, w: 100, h: 60 }} {...p}>
        <text x="70" y="220" textAnchor="middle" className={s.tSmall}>Dây vào</text>
      </Hot>

      <Hot id="breaker" box={{ x: 140, y: 160, w: 100, h: 110 }} {...p}>
        <text x="190" y="205" textAnchor="middle" className={s.t}>Cầu dao</text>
        <text x="190" y="225" textAnchor="middle" className={s.tSmall}>theo nhóm</text>
      </Hot>

      <Hot id="outlets" box={{ x: 260, y: 160, w: 260, h: 110 }} {...p}>
        {outlets.map((i) => (
          <rect key={i} x={278 + i * 30} y={185} width={22} height={28} className={s.part} />
        ))}
        <text x="390" y="245" textAnchor="middle" className={s.t}>Ổ cắm C13, C19</text>
      </Hot>

      <Hot id="meter" box={{ x: 540, y: 160, w: 140, h: 50 }} {...p}>
        <text x="610" y="190" textAnchor="middle" className={s.t}>Đồng hồ đo</text>
      </Hot>

      <Hot id="network" box={{ x: 540, y: 220, w: 140, h: 50 }} {...p}>
        <text x="610" y="244" textAnchor="middle" className={s.t}>Cổng mạng</text>
        <text x="610" y="261" textAnchor="middle" className={s.tSmall}>SNMP, web</text>
      </Hot>
    </svg>
  );
}
