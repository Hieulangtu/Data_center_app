/* oxlint-disable react/only-export-components -- tệp chỉ xuất bảng CUSTOM các hình SVG, không cần fast refresh */
import type { ComponentType, ReactElement } from 'react';
import type { CustomFigureId } from '../../content/figures.ts';
import s from './Diagrams.module.css';

/* Các bản vẽ SVG riêng. Kích thước theo viewBox; chữ dùng lớp trong Diagrams.module.css để đổi màu theo chế độ sáng và tối.
   Mũi tên dùng marker, mỗi hình có tiền tố id riêng để không trùng khi nhiều hình nằm cùng trang. */

function Markers({ p }: { p: string }) {
  const m = (id: string, color: string) => (
    <marker id={`${p}-${id}`} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto-start-reverse">
      <path d="M1 1.5L9 5L1 8.5z" fill={color} />
    </marker>
  );
  return <defs>{m('p', 'var(--power)')}{m('c', 'var(--cooling)')}{m('n', 'var(--network)')}{m('a', 'var(--alert)')}{m('i', 'var(--ink-faint)')}</defs>;
}

/* ------------------------------------------------------------------ */
/* 1. Mặt cắt tòa nhà: ba dòng điện, lạnh, dữ liệu                      */
/* ------------------------------------------------------------------ */
function BuildingSection() {
  const P = 'bs';
  return (
    <svg className={s.svg} viewBox="0 0 960 520" role="img" aria-label="Mặt cắt một data center: điện đi từ lưới qua máy biến áp, tủ hạ thế, UPS lên phòng máy; nước lạnh đi từ phòng chiller lên CRAH; cáp nhà mạng đi từ phòng MMR lên rack">
      <Markers p={P} />
      {/* đất và nền */}
      <rect x="0" y="430" width="960" height="90" className={s.soft} />
      <line x1="0" y1="430" x2="960" y2="430" className={s.draw} />
      <text x="12" y="452" className={`${s.tt}`}>dưới đất</text>
      {/* tòa nhà */}
      <rect x="220" y="130" width="550" height="300" className={s.solid} />
      <line x1="220" y1="282" x2="770" y2="282" className={s.line} />
      <text x="234" y="152" className={s.tb}>Phòng máy (white space)</text>
      <text x="234" y="425" className={s.tt}>tầng kỹ thuật</text>
      {/* sàn nâng */}
      <rect x="296" y="266" width="378" height="16" className={s.cooling} opacity="0.55" />
      <text x="486" y="277.5" className={`${s.tt} ${s.mid}`} style={{ fill: 'var(--ink)' }}>sàn nâng: khí lạnh và cáp đi bên dưới</text>
      {/* CRAH */}
      <rect x="234" y="180" width="58" height="102" rx="4" className={s.cooling} />
      <text x="263" y="224" className={`${s.tb} ${s.mid}`}>CRAH</text>
      <text x="263" y="240" className={`${s.tt} ${s.mid}`}>thổi khí lạnh</text>
      {/* rack */}
      {[0, 1, 2, 3, 4].map((i) => (
        <g key={i}>
          <rect x={332 + i * 68} y="196" width="44" height="70" rx="3" className={s.primary} />
          {[0, 1, 2, 3, 4].map((j) => <line key={j} x1={338 + i * 68} x2={370 + i * 68} y1={206 + j * 12} y2={206 + j * 12} stroke="var(--ink-faint)" strokeWidth="1.2" />)}
        </g>
      ))}
      <text x="494" y="190" className={`${s.ts} ${s.mid}`}>dãy rack (máy chủ, lưu trữ, switch)</text>
      {/* khí lạnh vào rack, khí nóng hồi */}
      {[0, 1, 2, 3].map((i) => <line key={i} x1={388 + i * 68} y1="264" x2={388 + i * 68} y2="226" className={s.flowC} markerEnd={`url(#${P}-c)`} strokeWidth="2.2" />)}
      <path d="M648 186 V168 H292 V184" className={s.dash} stroke="var(--alert)" markerEnd={`url(#${P}-a)`} />
      <text x="470" y="164" className={`${s.tt} ${s.mid}`} style={{ fill: 'var(--alert)' }}>khí nóng quay về CRAH</text>
      {/* ống nước lạnh từ phòng chiller lên CRAH */}
      <path d="M690 305 V146 H263 V180" className={s.flowC} markerEnd={`url(#${P}-c)`} />
      <text x="700" y="215" className={`${s.ts}`} style={{ fill: 'var(--cooling-ink)' }}>nước lạnh</text><text x="700" y="229" className={`${s.tt}`}>từ bơm lên CRAH</text>
      {/* chiller và tháp giải nhiệt trên mái */}
      <rect x="520" y="78" width="110" height="52" rx="5" className={s.cooling} />
      <text x="575" y="101" className={`${s.tb} ${s.mid}`}>Chiller</text>
      <text x="575" y="118" className={`${s.tt} ${s.mid}`}>làm nước lạnh</text>
      <rect x="660" y="78" width="100" height="52" rx="5" className={s.cooling} />
      <text x="710" y="101" className={`${s.tb} ${s.mid}`}>Tháp giải nhiệt</text>
      <text x="710" y="118" className={`${s.tt} ${s.mid}`}>thải nhiệt ra trời</text>
      <path d="M630 98 H660 M660 112 H630" className={s.flowC} markerEnd={`url(#${P}-c)`} strokeDasharray="1 6" />
      <text x="645" y="72" className={`${s.tt} ${s.mid}`}>nước giải nhiệt</text>
      <path d="M575 130 V146" className={s.flowC} markerEnd={`url(#${P}-c)`} />
      {/* phòng tầng kỹ thuật */}
      <rect x="235" y="308" width="115" height="107" rx="4" className={s.power} />
      <text x="292" y="350" className={`${s.tb} ${s.mid}`}>Phòng UPS</text>
      <text x="292" y="367" className={`${s.tt} ${s.mid}`}>và ắc quy</text>
      <rect x="365" y="308" width="95" height="107" rx="4" className={s.power} />
      <text x="412" y="350" className={`${s.tb} ${s.mid}`}>Tủ hạ thế</text>
      <text x="412" y="367" className={`${s.tt} ${s.mid}`}>MSB và ATS</text>
      <rect x="480" y="308" width="115" height="107" rx="4" className={s.network} />
      <text x="537" y="350" className={`${s.tb} ${s.mid}`}>MMR</text>
      <text x="537" y="367" className={`${s.tt} ${s.mid}`}>cáp nhà mạng vào</text>
      <rect x="615" y="308" width="140" height="107" rx="4" className={s.cooling} />
      <text x="685" y="350" className={`${s.tb} ${s.mid}`}>Phòng bơm nước</text>
      <text x="685" y="367" className={`${s.tt} ${s.mid}`}>và bể đệm</text>
      {/* ngoài trời: lưới, biến áp, máy phát */}
      <path d="M52 300 V170 M28 190 H76 M34 212 H70 M52 170 L36 190 M52 170 L68 190" className={s.draw} />
      <text x="52" y="156" className={`${s.tb} ${s.mid}`}>Lưới điện</text>
      <rect x="28" y="362" width="84" height="68" rx="4" className={s.power} />
      <text x="70" y="392" className={`${s.tb} ${s.mid}`}>Máy biến</text>
      <text x="70" y="408" className={`${s.tb} ${s.mid}`}>áp</text>
      <rect x="122" y="362" width="84" height="68" rx="4" className={s.power} />
      <text x="164" y="388" className={`${s.tb} ${s.mid}`}>Máy phát</text>
      <text x="164" y="404" className={`${s.tt} ${s.mid}`}>và bồn dầu</text>
      {/* dòng điện */}
      <path d="M52 300 V350 M52 350 V362" className={s.flowP} />
      <path d="M70 362 V294 H412 V308" className={s.flowP} markerEnd={`url(#${P}-p)`} />
      <path d="M164 362 V294" className={s.flowP} />
      <path d="M365 362 H350" className={s.flowP} markerEnd={`url(#${P}-p)`} />
      <path d="M320 308 V282" className={s.flowP} markerEnd={`url(#${P}-p)`} />
      <text x="333" y="292" className={`${s.tt}`} style={{ fill: 'var(--power-ink)' }}>điện A và B</text>
      {/* dòng dữ liệu */}
      <path d="M537 308 V282" className={s.flowN} markerEnd={`url(#${P}-n)`} />
      <path d="M537 415 V456 H786 V292 H800" className={s.flowN} markerEnd={`url(#${P}-n)`} />
      <text x="660" y="450" className={`${s.tt} ${s.mid}`} style={{ fill: 'var(--network-ink)' }}>cáp quang chôn ngầm tới nhà mạng</text>
      <rect x="802" y="248" width="140" height="88" rx="10" className={s.network} />
      <text x="872" y="288" className={`${s.tb} ${s.mid}`}>Internet</text>
      <text x="872" y="306" className={`${s.tt} ${s.mid}`}>nhà mạng (ISP), khách</text>
      {/* chú giải */}
      <g transform="translate(20 480)">
        <line x1="0" y1="0" x2="34" y2="0" className={s.flowP} /><text x="42" y="4" className={s.ts}>Điện</text>
        <line x1="110" y1="0" x2="144" y2="0" className={s.flowC} /><text x="152" y="4" className={s.ts}>Làm lạnh</text>
        <line x1="250" y1="0" x2="284" y2="0" className={s.flowN} /><text x="292" y="4" className={s.ts}>Dữ liệu</text>
        <line x1="380" y1="0" x2="414" y2="0" className={s.dash} stroke="var(--alert)" /><text x="422" y="4" className={s.ts}>Khí nóng</text>
      </g>
    </svg>
  );
}

/* ------------------------------------------------------------------ */
/* 2. Rack 42U nhìn từ phía trước                                       */
/* ------------------------------------------------------------------ */
type Item = { u: number; t: string; tone: 'network' | 'primary' | 'ok' | 'soft' | 'empty'; label?: string };
const RACK: Item[] = [
  { u: 1, t: 'Switch ToR A', tone: 'network' },
  { u: 1, t: 'Switch ToR B', tone: 'network' },
  { u: 1, t: 'Quản lý cáp ngang', tone: 'soft' },
  ...Array.from({ length: 6 }, (_, i): Item => ({ u: 1, t: `Máy chủ 1U (${i + 1})`, tone: 'primary' })),
  { u: 2, t: 'Tấm che trống', tone: 'empty' },
  ...Array.from({ length: 3 }, (_, i): Item => ({ u: 2, t: `Máy chủ 2U (${i + 1})`, tone: 'primary' })),
  ...Array.from({ length: 2 }, (_, i): Item => ({ u: 4, t: `Lưu trữ 4U (${i + 1})`, tone: 'ok' })),
  { u: 4, t: 'Tấm che trống', tone: 'empty' },
  { u: 4, t: 'Máy chủ GPU 4U (nặng, đặt thấp)', tone: 'primary' },
  { u: 4, t: 'Máy chủ 2U x 2', tone: 'primary' },
  { u: 5, t: 'U trống để mở rộng', tone: 'empty' },
];

function RackElevation() {
  const UH = 14;
  const top = 46;
  const placed = RACK.map((it, i) => ({ ...it, y: top + RACK.slice(0, i).reduce((a, r) => a + r.u * UH, 0), h: it.u * UH }));
  const bottom = top + RACK.reduce((a, r) => a + r.u * UH, 0);
  const yOf = (idx: number) => placed[idx]!.y + placed[idx]!.h / 2;
  const callout = (x: number, idx: number, text: string, text2?: string) => (
    <g key={idx}>
      <line x1="548" y1={yOf(idx)} x2={x} y2={yOf(idx)} className={s.dash} />
      <text x={x + 8} y={yOf(idx) + (text2 ? -2 : 4)} className={s.ts} style={{ fill: 'var(--ink)' }}>{text}</text>
      {text2 && <text x={x + 8} y={yOf(idx) + 13} className={s.tt}>{text2}</text>}
    </g>
  );
  return (
    <svg className={s.svg} viewBox="0 0 960 700" role="img" aria-label="Rack 42U nhìn từ phía trước, với switch ToR trên cùng, máy chủ, lưu trữ, tấm che trống và hai thanh PDU hai bên">
      <Markers p="rk" />
      {/* thước U */}
      {[[1, 42], [2, 33], [3, 22], [4, 11], [5, 1]].map(([i, u]) => {
        const yy = top + (42 - u!) * UH + UH / 2;
        return <g key={i}><line x1="216" x2="226" y1={yy} y2={yy} className={s.line} /><text x="212" y={yy + 4} className={`${s.tt} ${s.end}`}>U{u}</text></g>;
      })}
      <line x1="226" y1={top} x2="226" y2={bottom} className={s.line} />
      {/* PDU hai bên */}
      <rect x="258" y={top + 6} width="16" height={bottom - top - 12} rx="4" className={s.power} />
      <text x="266" y={(top + bottom) / 2 + 4} className={s.tt} transform={`rotate(-90 266 ${(top + bottom) / 2})`} style={{ textAnchor: 'middle', fill: 'var(--ink)' }}>PDU A (0U)</text>
      <rect x="586" y={top + 6} width="16" height={bottom - top - 12} rx="4" className={s.power} />
      <text x="594" y={(top + bottom) / 2 + 4} className={s.tt} transform={`rotate(-90 594 ${(top + bottom) / 2})`} style={{ textAnchor: 'middle', fill: 'var(--ink)' }}>PDU B (0U)</text>
      {/* khung rack */}
      <rect x="284" y={top - 10} width="292" height={bottom - top + 20} rx="5" className={s.solid} />
      <rect x="296" y={top} width="268" height={bottom - top} className={s.soft} />
      {placed.map((it, i) => (
        <g key={i}>
          <rect x="298" y={it.y + 1} width="264" height={it.h - 2} rx="2" className={it.tone === 'empty' ? s.dash : it.tone === 'soft' ? s.soft : s[it.tone]} fill={it.tone === 'empty' ? 'none' : undefined} />
          {it.tone !== 'empty' && it.u === 1 && [0, 1, 2, 3, 4, 5].map((k) => <circle key={k} cx={310 + k * 6} cy={it.y + it.h / 2} r="1.4" fill="var(--ink-faint)" />)}
          <text x={it.u === 1 ? 346 : 312} y={it.y + it.h / 2 + (it.u === 1 ? 3.5 : 4)} className={it.tone === 'empty' || it.u === 1 ? s.tt : s.ts} style={{ fill: it.tone === 'empty' ? undefined : 'var(--ink)' }}>{it.t}</text>
        </g>
      ))}
      {/* kích thước */}
      <line x1="296" y1={bottom + 28} x2="564" y2={bottom + 28} className={s.line} markerStart="url(#rk-i)" markerEnd="url(#rk-i)" />
      <text x="430" y={bottom + 46} className={`${s.ts} ${s.mid}`}>rộng 19 inch (482,6 mm); mỗi U cao 44,45 mm</text>
      <text x="430" y={bottom + 62} className={`${s.tt} ${s.mid}`}>rack 42U cao khoảng 1,87 m trong phần gắn thiết bị</text>
      {/* chú thích bên phải */}
      {callout(620, 0, 'Switch ToR (Top of Rack)', 'nối máy chủ trong rack lên mạng, đặt cao cho dễ đi cáp')}
      {callout(620, 2, 'Quản lý cáp ngang', 'giữ cáp gọn, không chắn khí')}
      {callout(620, 5, 'Máy chủ 1U', 'nhiều máy mỏng trong cùng rack')}
      {callout(620, 9, 'Tấm che trống (blanking panel)', 'bịt chỗ hở để khí nóng không chảy ngược ra mặt trước')}
      {callout(620, 13, 'Lưu trữ', 'nặng, đặt thấp hơn')}
      {callout(620, 16, 'Máy chủ GPU: nặng và nóng', 'đặt thấp để rack không đổ, cần nhiều điện và gió')}
      {callout(620, 18, 'U trống', 'chừa cho mở rộng; vẫn nên che')}
      {/* chú thích bên trái */}
      <text x="40" y={top + 20} className={s.ts} style={{ fill: 'var(--power-ink)' }}>PDU hai bên (A và B)</text>
      <text x="40" y={top + 36} className={s.tt}>mỗi máy chủ cắm hai nguồn,</text>
      <text x="40" y={top + 50} className={s.tt}>một vào A, một vào B</text>
      <text x="40" y={bottom - 40} className={s.ts} style={{ fill: 'var(--cooling-ink)' }}>Khí lạnh vào mặt trước</text>
      <text x="40" y={bottom - 24} className={s.ts} style={{ fill: 'var(--alert)' }}>Khí nóng ra mặt sau</text>
    </svg>
  );
}

/* ------------------------------------------------------------------ */
/* 3. Mặt bằng tòa nhà nhìn từ trên xuống                               */
/* ------------------------------------------------------------------ */
function FloorPlan() {
  const room = (x: number, y: number, w: number, h: number, cls: string, t: string, t2?: string) => (
    <g key={t}>
      <rect x={x} y={y} width={w} height={h} rx="4" className={cls} />
      <text x={x + w / 2} y={y + h / 2 + (t2 ? -2 : 4)} className={`${s.tb} ${s.mid}`}>{t}</text>
      {t2 && <text x={x + w / 2} y={y + h / 2 + 14} className={`${s.tt} ${s.mid}`}>{t2}</text>}
    </g>
  );
  const rowY = [210, 254, 298, 342];
  return (
    <svg className={s.svg} viewBox="0 0 960 530" role="img" aria-label="Mặt bằng một data center nhìn từ trên xuống: hàng rào ngoài cùng, tòa nhà, phòng máy với các dãy rack xen hành lang lạnh và nóng, các phòng điện, lạnh, mạng, NOC, khu nhận hàng">
      <Markers p="fp" />
      {/* vành đai */}
      <rect x="14" y="14" width="932" height="500" rx="8" className={s.dash} />
      <text x="26" y="32" className={s.tt}>Vành đai: hàng rào, cổng, camera</text>
      {/* ngoài trời */}
      {room(28, 76, 106, 90, s.power, 'Máy phát', 'và bồn dầu')}
      {room(28, 180, 106, 70, s.power, 'Máy biến áp')}
      {room(826, 76, 106, 90, s.cooling, 'Tháp giải', 'nhiệt')}
      {/* tòa nhà */}
      <rect x="144" y="62" width="670" height="402" rx="6" className={s.solid} />
      {/* hàng trên: điện và lạnh */}
      {room(152, 70, 118, 100, s.power, 'Phòng UPS')}
      {room(274, 70, 92, 100, s.power, 'Ắc quy')}
      {room(370, 70, 112, 100, s.power, 'Tủ hạ thế', 'MSB, ATS')}
      {room(486, 70, 128, 100, s.cooling, 'Bơm nước', 'bể đệm')}
      {room(618, 70, 188, 100, s.cooling, 'Chiller và bơm', 'mái hoặc sân kỹ thuật')}
      {/* phòng máy */}
      <rect x="152" y="180" width="526" height="204" rx="4" className={s.soft} />
      {rowY.map((yy, i) => <rect key={i} x="186" y={yy - 4} width="440" height="22" rx="3" className={s.primary} />)}
      {rowY.map((yy, i) => Array.from({ length: 11 }, (_, k) => <line key={`${i}-${k}`} x1={186 + (k + 1) * 40} x2={186 + (k + 1) * 40} y1={yy - 4} y2={yy + 18} stroke="var(--ink-faint)" strokeWidth="0.8" />))}
      {/* hành lang lạnh: giữa hàng 1-2 và 3-4; nóng: giữa 2-3 */}
      <rect x="186" y="228" width="440" height="22" className={s.cooling} opacity="0.35" />
      <text x="406" y="243" className={`${s.ts} ${s.mid}`} style={{ fill: 'var(--cooling-ink)' }}>hành lang lạnh (mặt trước rack)</text>
      <rect x="186" y="272" width="440" height="22" fill="color-mix(in srgb, var(--alert) 28%, transparent)" />
      <text x="406" y="287" className={`${s.ts} ${s.mid}`} style={{ fill: 'var(--alert)' }}>hành lang nóng (mặt sau rack)</text>
      <rect x="186" y="316" width="440" height="22" className={s.cooling} opacity="0.35" />
      <text x="406" y="331" className={`${s.ts} ${s.mid}`} style={{ fill: 'var(--cooling-ink)' }}>hành lang lạnh</text>
      <text x="164" y="198" className={`${s.tb}`}>Phòng máy (white space)</text>
      {/* CRAH dọc tường phải của phòng máy */}
      <rect x="640" y="206" width="30" height="154" rx="3" className={s.cooling} />
      <text x="655" y="283" className={`${s.tb} ${s.mid}`} transform="rotate(-90 655 283)">CRAH</text>
      {/* bên phải: MMR, NOC, kho */}
      {room(686, 180, 120, 70, s.network, 'MMR', 'nhà mạng vào')}
      {room(686, 258, 120, 60, s.ok, 'NOC', 'phòng giám sát')}
      {room(686, 326, 120, 58, s.soft, 'Kho, phòng', 'thiết bị dự phòng')}
      {/* hàng dưới: vào và nhận hàng */}
      {room(152, 392, 130, 64, s.soft, 'Sảnh và bảo vệ', 'cửa vào, thẻ')}
      {room(286, 392, 150, 64, s.soft, 'Khu nhận hàng', 'loading dock')}
      {room(440, 392, 150, 64, s.soft, 'Staging', 'mở thùng, cấu hình')}
      {room(594, 392, 212, 64, s.soft, 'Văn phòng, khu khách', 'phòng họp, làm việc')}
      <path d="M217 484 V458" className={s.draw} markerEnd="url(#fp-i)" />
      <text x="228" y="486" className={s.ts}>Cổng chính: chốt bảo vệ kiểm tra từng người</text>
      {/* chú giải */}
      <g transform="translate(560 500)">
        {[['power', 'Điện'], ['cooling', 'Lạnh'], ['network', 'Mạng'], ['primary', 'Rack IT']].map(([c, t], i) => (
          <g key={c} transform={`translate(${i * 88} 0)`}><rect x="0" y="-8" width="14" height="12" rx="2" className={s[c as 'power']} /><text x="20" y="2" className={s.tt}>{t}</text></g>
        ))}
      </g>
    </svg>
  );
}

/* ------------------------------------------------------------------ */
/* 4. Bốn mức Tier: số đường và dự phòng                                */
/* ------------------------------------------------------------------ */
function TierPaths() {
  const w = 214;
  const panels = [
    { t: 'Tier I', sub: 'Dung lượng cơ bản', note: ['Một đường, không dự phòng.', 'Bảo trì có kế hoạch phải ngừng.'] },
    { t: 'Tier II', sub: 'Có dự phòng thiết bị', note: ['Một đường, có thiết bị dự phòng.', 'Bảo trì đường phân phối phải ngừng.'] },
    { t: 'Tier III', sub: 'Bảo trì không ngừng tải', note: ['Nhiều đường, một chạy một chờ.', 'Tắt từng đường bảo trì, tải vẫn chạy.'] },
    { t: 'Tier IV', sub: 'Chịu được sự cố', note: ['Nhiều đường cùng chạy, tách biệt.', 'Một sự cố không làm mất tải.'] },
  ];
  const box = (x: number, y: number, t: string, cls: string) => (
    <g><rect x={x} y={y} width="74" height="34" rx="5" className={cls} /><text x={x + 37} y={y + 21} className={`${s.ts} ${s.mid}`} style={{ fill: 'var(--ink)' }}>{t}</text></g>
  );
  return (
    <svg className={s.svg} viewBox="0 0 960 360" role="img" aria-label="So sánh bốn mức Tier: một đường không dự phòng, một đường có thiết bị dự phòng, hai đường một chạy một chờ, hai đường cùng chạy">
      <Markers p="tr" />
      {panels.map((p, i) => {
        const x0 = 14 + i * (w + 16);
        const cx = x0 + w / 2;
        return (
          <g key={p.t}>
            <rect x={x0} y="10" width={w} height="338" rx="10" className={s.solid} />
            <text x={x0 + 14} y="36" className={s.tb} style={{ fontSize: 16 }}>{p.t}</text>
            <text x={x0 + 14} y="54" className={s.ts}>{p.sub}</text>
            {/* nguồn */}
            <rect x={cx - 34} y="72" width="68" height="26" rx="13" className={s.power} />
            <text x={cx} y="89" className={`${s.ts} ${s.mid}`} style={{ fill: 'var(--ink)' }}>Nguồn</text>
            {/* tải */}
            <rect x={cx - 40} y="242" width="80" height="30" rx="6" className={s.primary} />
            <text x={cx} y="262" className={`${s.ts} ${s.mid}`} style={{ fill: 'var(--ink)' }}>Tải IT</text>
            {i === 0 && (<>
              <path d={`M${cx} 98 V132`} className={s.line} />
              {box(cx - 37, 132, 'Thiết bị', s.ok)}
              <path d={`M${cx} 166 V242`} className={s.line} markerEnd="url(#tr-i)" />
            </>)}
            {i === 1 && (<>
              <path d={`M${cx} 98 V120 M${cx - 44} 120 H${cx + 44} M${cx - 44} 120 V132 M${cx + 44} 120 V132`} className={s.line} />
              {box(cx - 81, 132, 'Thiết bị', s.ok)}
              {box(cx + 7, 132, 'Dự phòng', s.spare)}
              <path d={`M${cx - 44} 166 V198 H${cx + 44} V166 M${cx} 198 V242`} className={s.line} markerEnd="url(#tr-i)" />
              <text x={cx} y="214" className={`${s.tt} ${s.mid}`}>một đường duy nhất</text>
            </>)}
            {i >= 2 && (<>
              <path d={`M${cx} 98 V112 M${cx - 48} 112 H${cx + 48} M${cx - 48} 112 V126 M${cx + 48} 112 V126`} className={s.line} />
              {box(cx - 85, 126, i === 2 ? 'Đường A' : 'Đường A', s.ok)}
              {box(cx + 11, 126, i === 2 ? 'Đường B' : 'Đường B', i === 2 ? s.spare : s.ok)}
              <path d={`M${cx - 48} 160 V208 H${cx + 48} V160 M${cx} 208 V242`} className={s.line} markerEnd="url(#tr-i)" />
              <text x={cx} y="226" className={`${s.tt} ${s.mid}`}>{i === 2 ? 'B chờ, đóng khi cần' : 'cả hai cùng cấp tải'}</text>
              {i === 3 && <><line x1={cx} y1="108" x2={cx} y2="200" className={s.dash} stroke="var(--alert)" /><text x={cx + 6} y="186" className={s.tt} style={{ fill: 'var(--alert)' }}>tách riêng</text></>}
            </>)}
            <text x={x0 + 14} y="296" className={s.ts} style={{ fill: 'var(--ink)' }}>{p.note[0]}</text>
            <text x={x0 + 14} y="314" className={s.tt}>{p.note[1]}</text>
          </g>
        );
      })}
    </svg>
  );
}

/* ------------------------------------------------------------------ */
/* 5. Dự phòng N, N+1, 2N, 2N+1 (ví dụ N = 2 UPS)                       */
/* ------------------------------------------------------------------ */
function RedundancyLadder() {
  const rows = [
    { name: 'N', sub: 'đủ cho tải, không dư', a: 2, spare: 0, b: 0, res: 'Hỏng một thiết bị: mất tải', tone: 'alert' },
    { name: 'N+1', sub: 'thêm một thiết bị', a: 2, spare: 1, b: 0, res: 'Hỏng một thiết bị: vẫn chạy', tone: 'ok' },
    { name: '2N', sub: 'nhân đôi cả chuỗi', a: 2, spare: 0, b: 2, res: 'Hỏng cả đường A: đường B gánh', tone: 'ok' },
    { name: '2N+1', sub: 'nhân đôi, thêm dự phòng', a: 2, spare: 1, b: 2, res: 'Hỏng cả đường A và một thiết bị B: vẫn chạy', tone: 'ok', extraB: 1 },
  ] as const;
  const unit = (x: number, y0: number, spare: boolean, key: string) => {
    const y = y0 + 8;
    return (
    <g key={key}>
      <rect x={x} y={y} width="46" height="34" rx="5" className={spare ? s.spare : s.primary} />
      <text x={x + 23} y={y + 21} className={`${s.tt} ${s.mid}`} style={{ fill: spare ? 'var(--ok)' : 'var(--ink)' }}>UPS</text>
    </g>
    );
  };
  return (
    <svg className={s.svg} viewBox="0 0 960 330" role="img" aria-label="Minh họa dự phòng N, N+1, 2N, 2N+1 với tải cần hai UPS">
      <text x="14" y="22" className={s.ts}>Ví dụ: tải cần 2 UPS chạy cùng lúc (N = 2). Ô đặc là thiết bị đang cần, ô nét đứt là thiết bị dự phòng.</text>
      {rows.map((r, i) => {
        const y = 44 + i * 70;
        let x = 170;
        const els: ReactElement[] = [];
        for (let k = 0; k < r.a; k++) { els.push(unit(x, y, false, `a${k}`)); x += 54; }
        for (let k = 0; k < r.spare; k++) { els.push(unit(x, y, true, `as${k}`)); x += 54; }
        if (r.b > 0) {
          x += 18;
          els.push(<line key="sep" x1={x - 11} x2={x - 11} y1={y - 4} y2={y + 46} className={s.dash} />);
          for (let k = 0; k < r.b; k++) { els.push(unit(x, y, false, `b${k}`)); x += 54; }
          if ('extraB' in r) { els.push(unit(x, y, true, 'bs')); x += 54; }
        }
        return (
          <g key={r.name}>
            <rect x="10" y={y - 8} width="940" height="58" rx="8" className={s.soft} opacity="0.55" />
            <text x="24" y={y + 18} className={s.tb} style={{ fontSize: 17 }}>{r.name}</text>
            <text x="24" y={y + 36} className={s.tt}>{r.sub}</text>
            {els}
            {r.b > 0 && <text x="170" y={y + 3} className={s.tt}>đường A</text>}
            {r.b > 0 && <text x={170 + (r.a + r.spare) * 54 + 18} y={y + 3} className={s.tt}>đường B</text>}
            <text x="640" y={y + 29} className={s.ts} style={{ fill: r.tone === 'alert' ? 'var(--alert)' : 'var(--ok)', fontWeight: 600 }}>{r.res}</text>
          </g>
        );
      })}
      <text x="14" y="326" className={s.tt}>Lưu ý: 2N bảo vệ cả khi mất một đường điện; N+1 chỉ bảo vệ khi hỏng một thiết bị trong cùng đường.</text>
    </svg>
  );
}

/* ------------------------------------------------------------------ */
/* 6. PUE: điện đi vào đâu                                              */
/* ------------------------------------------------------------------ */
function PueSplit() {
  const scale = 3.1;
  const x0 = 130;
  const data = [
    { pue: '2,0', it: 100, cool: 70, loss: 20, other: 10 },
    { pue: '1,5', it: 100, cool: 35, loss: 10, other: 5 },
    { pue: '1,2', it: 100, cool: 12, loss: 6, other: 2 },
  ];
  return (
    <svg className={s.svg} viewBox="0 0 960 270" role="img" aria-label="Ba ví dụ minh họa PUE 2,0, 1,5 và 1,2: cùng 100 đơn vị điện cho thiết bị IT, phần điện còn lại cho làm mát, tổn hao điện và khác giảm dần">
      {data.map((d, i) => {
        const y = 46 + i * 62;
        let x = x0;
        const seg = (v: number, cls: string, label: string, key: string) => {
          const w = v * scale; const el = (
            <g key={key}><rect x={x} y={y} width={w} height="38" className={cls} />{w > 38 && <text x={x + w / 2} y={y + 24} className={`${s.ts} ${s.mid}`} style={{ fill: 'var(--ink)' }}>{label}</text>}</g>
          ); x += w; return el;
        };
        return (
          <g key={d.pue}>
            <text x="14" y={y + 24} className={s.tb} style={{ fontSize: 16 }}>PUE {d.pue}</text>
            {seg(d.it, s.primary, 'IT', 'it')}{seg(d.cool, s.cooling, 'Làm mát', 'cool')}{seg(d.loss, s.power, 'Tổn hao', 'loss')}{seg(d.other, s.neutral, '', 'other')}
            <text x={x + 10} y={y + 24} className={s.ts}>tổng {d.it + d.cool + d.loss + d.other}</text>
          </g>
        );
      })}
      <g transform="translate(130 246)">
        {[['primary', 'Thiết bị IT (phần có ích)'], ['cooling', 'Làm mát'], ['power', 'Tổn hao ở UPS, biến áp'], ['neutral', 'Chiếu sáng và khác']].map(([c, t], i) => (
          <g key={c} transform={`translate(${[0, 200, 290, 480][i]} 0)`}><rect x="0" y="-9" width="14" height="12" rx="2" className={s[c as 'power']} /><text x="20" y="2" className={s.tt}>{t}</text></g>
        ))}
      </g>
      <text x="14" y="26" className={s.ts}>Ví dụ minh họa (không phải số đo thật): mọi thanh có cùng 100 đơn vị điện cho IT.</text>
    </svg>
  );
}

/* ------------------------------------------------------------------ */
/* 7. Đọc nhãn: tấm nhãn thiết bị và mã vị trí                          */
/* ------------------------------------------------------------------ */
function LabelAnatomy() {
  const pts: [string, string][] = [
    ['Hãng, model, số seri', 'nhận diện chính xác; dùng khi mở case'],
    ['Điện áp, số pha, tần số', 'biết cấp nguồn thế nào; 50 Hz ở Việt Nam'],
    ['Dòng định mức (A)', 'chọn cầu dao và dây theo dòng này'],
    ['Công suất (kW hoặc kVA)', 'UPS ghi kVA, máy chủ ghi W'],
    ['Cấp bảo vệ IP', 'chống bụi và nước, ví dụ IP20'],
    ['Năm sản xuất, nhiệt độ làm việc', 'ắc quy và tụ có tuổi thọ giới hạn'],
  ];
  const ys = [96, 126, 156, 186, 216, 246];
  const plate = ['S/N: 2406-XXXX-0172', 'Input: 400 V 3 pha 4 dây, 50 Hz', 'Current: 125 A', 'Power: 80 kVA / 72 kW', 'IP20', 'Mfd: 2024 | Temp: 0 đến 40 °C'];
  return (
    <svg className={s.svg} viewBox="0 0 960 450" role="img" aria-label="Một tấm nhãn thiết bị với sáu mục cần đọc, và cách đọc mã vị trí HN1-H2-R14-U22">
      <rect x="24" y="24" width="400" height="258" rx="8" className={s.solid} />
      {[[44, 44], [404, 44], [44, 262], [404, 262]].map(([cx, cy]) => <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r="4" fill="var(--ink-faint)" />)}
      <text x="224" y="62" className={`${s.tb} ${s.mid}`} style={{ fontSize: 15 }}>UPS-ONLINE 80 kVA</text>
      {plate.map((x, i) => <text key={x} x="48" y={ys[i]! + 4} className={s.ts}>{x}</text>)}
      <text x="224" y="276" className={`${s.tt} ${s.mid}`}>(nhãn minh họa, số liệu không có thật)</text>
      {pts.map((p, i) => (
        <g key={p[0]}>
          <line x1="300" y1={ys[i]!} x2="428" y2={ys[i]!} className={s.dash} />
          <circle cx="440" cy={ys[i]!} r="10" fill="var(--primary)" />
          <text x="440" y={ys[i]! + 4} className={`${s.tb} ${s.mid}`} style={{ fill: '#fff', fontSize: 11 }}>{i + 1}</text>
          <text x="460" y={ys[i]!} className={s.ts} style={{ fill: 'var(--ink)' }}>{p[0]}</text>
          <text x="460" y={ys[i]! + 14} className={s.tt}>{p[1]}</text>
        </g>
      ))}
      <text x="24" y="326" className={s.tb} style={{ fontSize: 14 }}>Đọc nhãn vị trí: ví dụ HN1-H2-R14-U22</text>
      {[['HN1', 'Tòa nhà', 24], ['H2', 'Phòng máy', 150], ['R14', 'Rack', 276], ['U22', 'Vị trí U', 402]].map(([c, t, x], i) => (
        <g key={c as string}>
          <rect x={x as number} y="340" width="110" height="44" rx="8" className={[s.power, s.cooling, s.primary, s.network][i]} />
          <text x={(x as number) + 55} y="368" className={`${s.tb} ${s.mid}`} style={{ fontSize: 18 }}>{c}</text>
          <text x={(x as number) + 55} y="404" className={`${s.ts} ${s.mid}`}>{t}</text>
          {i < 3 && <text x={(x as number) + 119} y="368" className={`${s.tb} ${s.mid}`} style={{ fill: 'var(--ink-faint)' }}>-</text>}
        </g>
      ))}
      <text x="560" y="356" className={s.ts} style={{ fill: 'var(--ink)' }}>Quy ước là ví dụ minh họa, mỗi nơi một kiểu.</text>
      <text x="560" y="376" className={s.tt}>Nhãn vật lý, DCIM và ticket phải ghi giống nhau.</text>
      <text x="560" y="394" className={s.tt}>Trước khi rút cáp: đọc to nhãn hai đầu.</text>
    </svg>
  );
}

/* ------------------------------------------------------------------ */
/* 8. Các lớp an ninh vật lý (vòng đồng tâm)                            */
/* ------------------------------------------------------------------ */
function DefenseRings() {
  const cx = 250;
  const cy = 220;
  const rings = [
    { rx: 232, ry: 200, tone: 'neutral', t: 'Ranh giới và khu đất', s: 'hàng rào, cổng, chốt bảo vệ, camera, chiếu sáng' },
    { rx: 190, ry: 164, tone: 'primary', t: 'Tòa nhà', s: 'cửa chính, sảnh, đăng ký khách, thẻ ra vào' },
    { rx: 148, ry: 128, tone: 'network', t: 'Khu vực vận hành', s: 'cửa thẻ, hành lang riêng, phòng chờ' },
    { rx: 106, ry: 92, tone: 'cooling', t: 'Phòng máy (data hall)', s: 'thẻ và sinh trắc hoặc PIN, mantrap, camera' },
    { rx: 66, ry: 58, tone: 'power', t: 'Dãy rack hoặc lồng (cage)', s: 'lồng lưới thép, khóa riêng của khách' },
    { rx: 30, ry: 26, tone: 'alert', t: 'Tủ rack và thiết bị', s: 'khóa tủ, khóa cổng USB, niêm phong' },
  ] as const;
  return (
    <svg className={s.svg} viewBox="0 0 960 440" role="img" aria-label="Sáu lớp an ninh vật lý từ ngoài vào trong: ranh giới, tòa nhà, khu vận hành, phòng máy, dãy rack, tủ rack">
      {rings.map((r) => <ellipse key={r.t} cx={cx} cy={cy} rx={r.rx} ry={r.ry} className={s[r.tone === 'neutral' ? 'soft' : r.tone]} />)}
      {rings.map((r, i) => {
        const top = cy - r.ry + (i === 5 ? 0 : 17);
        return <g key={`n${i}`}><circle cx={cx} cy={i === 5 ? cy : top} r="10" fill="var(--primary)" /><text x={cx} y={(i === 5 ? cy : top) + 4} className={`${s.tb} ${s.mid}`} style={{ fill: '#fff', fontSize: 11 }}>{i + 1}</text></g>;
      })}
      {rings.map((r, i) => {
        const y = 52 + i * 64;
        return (
          <g key={`l${i}`}>
            <circle cx="540" cy={y - 4} r="11" fill="var(--primary)" /><text x="540" y={y} className={`${s.tb} ${s.mid}`} style={{ fill: '#fff', fontSize: 12 }}>{i + 1}</text>
            <text x="564" y={y - 3} className={s.tb} style={{ fontSize: 14 }}>{r.t}</text>
            <text x="564" y={y + 15} className={s.ts}>{r.s}</text>
            <line x1="540" y1={y + 8} x2="540" y2={y + 38} className={s.dash} style={{ display: i === 5 ? 'none' : undefined }} />
          </g>
        );
      })}
      <text x="540" y="410" className={s.tt}>Mỗi lớp cần quyền riêng: vào được lớp ngoài chưa chắc vào được lớp trong</text>
      <text x="540" y="428" className={s.tt}>(phòng thủ theo chiều sâu).</text>
    </svg>
  );
}

/* ------------------------------------------------------------------ */
/* 9. Xương cá (Ishikawa) cho phân tích nguyên nhân                      */
/* ------------------------------------------------------------------ */
function Fishbone() {
  const bones = [
    { t: 'Con người', tone: 'primary', items: ['huấn luyện', 'mệt mỏi', 'bàn giao'], x: 150, top: true },
    { t: 'Quy trình', tone: 'network', items: ['MOP sai', 'thiếu bước', 'không tuân theo'], x: 370, top: true },
    { t: 'Thiết bị', tone: 'power', items: ['tuổi', 'bảo trì', 'cấu hình'], x: 590, top: true },
    { t: 'Môi trường', tone: 'cooling', items: ['nhiệt độ', 'bụi, độ ẩm', 'lưới điện, thời tiết'], x: 150, top: false },
    { t: 'Giám sát', tone: 'ok', items: ['có cảnh báo không', 'ngưỡng đúng không', 'có người xem không'], x: 370, top: false },
    { t: 'Bên ngoài', tone: 'neutral', items: ['nhà thầu', 'nhà mạng', 'nhà cung cấp'], x: 590, top: false },
  ] as const;
  const sy = 215;
  return (
    <svg className={s.svg} viewBox="0 0 960 430" role="img" aria-label="Biểu đồ xương cá với sáu nhánh nguyên nhân: con người, quy trình, thiết bị, môi trường, giám sát, bên ngoài, dẫn tới một sự cố">
      <Markers p="fb" />
      <line x1="40" y1={sy} x2="770" y2={sy} className={s.draw} strokeWidth="3" markerEnd="url(#fb-i)" />
      <rect x="776" y={sy - 40} width="170" height="80" rx="10" className={s.alert} />
      <text x="861" y={sy - 4} className={`${s.tb} ${s.mid}`} style={{ fontSize: 14 }}>Sự cố</text>
      <text x="861" y={sy + 14} className={`${s.tt} ${s.mid}`}>(hiện tượng cần giải thích)</text>
      {bones.map((b) => {
        const y0 = b.top ? 56 : 374;
        const x1 = b.x + 96;
        const col = b.tone === 'neutral' ? 'var(--ink-faint)' : `var(--${b.tone === 'primary' ? 'primary-hi' : b.tone})`;
        return (
          <g key={b.t}>
            <line x1={b.x} y1={y0} x2={x1} y2={sy} stroke={col} strokeWidth="2.6" strokeLinecap="round" />
            <rect x={b.x - 56} y={b.top ? y0 - 30 : y0 + 4} width="112" height="26" rx="13" className={s[b.tone === 'neutral' ? 'solid' : b.tone]} />
            <text x={b.x} y={(b.top ? y0 - 30 : y0 + 4) + 17} className={`${s.tb} ${s.mid}`}>{b.t}</text>
            {b.items.map((it, k) => {
              const f = (k + 1) / (b.items.length + 1);
              const yy = y0 + (sy - y0) * (0.18 + 0.64 * f);
              const xx = b.x + (x1 - b.x) * (0.18 + 0.64 * f);
              return (
                <g key={it}>
                  <line x1={xx} y1={yy} x2={xx - 18} y2={yy} stroke={col} strokeWidth="1.4" />
                  <text x={xx - 22} y={yy + 4} className={`${s.ts} ${s.end}`}>{it}</text>
                </g>
              );
            })}
          </g>
        );
      })}
      <text x="40" y="420" className={s.tt}>Phân loại nguyên nhân khả dĩ vào từng nhánh rồi loại trừ bằng dữ kiện. "Lỗi con người" hiếm khi là nguyên nhân gốc; thường là triệu chứng của quy trình hay tài liệu.</text>
    </svg>
  );
}

export const CUSTOM: Record<CustomFigureId, ComponentType> = {
  'building-section': BuildingSection,
  'rack-elevation': RackElevation,
  'floor-plan': FloorPlan,
  'tier-paths': TierPaths,
  'redundancy-ladder': RedundancyLadder,
  'pue-split': PueSplit,
  'label-anatomy': LabelAnatomy,
  'defense-rings': DefenseRings,
  fishbone: Fishbone,
};
