import { useState } from 'react';
import s from './Sim.module.css';
import { ST_COLOR } from './simShared.ts';
import type { St } from './simShared.ts';

/* ---------- Bộ vẽ dùng chung ---------- */
const ST_TEXT: Record<St, string> = { on: 'Bình thường', alt: 'Đang dự phòng', idle: 'Chờ', off: 'Mất điện' };

export function Defs({ id }: { id: string }) {
  return (
    <defs>
      <linearGradient id={`${id}-g`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" style={{ stopColor: 'var(--surface-hi)' }} />
        <stop offset="1" style={{ stopColor: 'var(--surface)' }} />
      </linearGradient>
      <filter id={`${id}-sh`} x="-20%" y="-20%" width="140%" height="150%">
        <feDropShadow dx="0" dy="3" stdDeviation="3" floodColor="#000" floodOpacity="0.35" />
      </filter>
    </defs>
  );
}

export type Kind = 'grid' | 'mv' | 'xfmr' | 'msb' | 'ats' | 'ups' | 'bat' | 'gen' | 'pdu' | 'rack';
export function Icon({ kind }: { kind: Kind }) {
  switch (kind) {
    case 'grid': return <g className={s.ico}><path d="M-9 16L0-16L9 16M-6 6H6M-4-3H4M-13-9H13M-13-9L-16-5M13-9L16-5" /></g>;
    case 'mv': return <g className={s.ico}><rect x="-13" y="-15" width="26" height="30" rx="2" /><path d="M0-9V-2M0 2V9" /><path d="M0-2L6 2" /><circle cx="0" cy="-2" r="1.5" className={s.icoFill} /></g>;
    case 'xfmr': return <g className={s.ico}><circle cx="-6" cy="0" r="9" /><circle cx="6" cy="0" r="9" /><path d="M-15 0H-19M15 0H19" /></g>;
    case 'msb': return <g className={s.ico}><rect x="-15" y="-15" width="30" height="30" rx="2" /><path d="M-8-8V0M0-8V0M8-8V0" /><path d="M-10 6H10" /></g>;
    case 'ats': return <g className={s.ico}><path d="M-14-8H-4M-14 8H-4M4 0H14" /><path d="M-4 8L4 0" /><circle cx="-4" cy="-8" r="1.6" className={s.icoFill} /><circle cx="-4" cy="8" r="1.6" className={s.icoFill} /><circle cx="4" cy="0" r="1.6" className={s.icoFill} /></g>;
    case 'ups': return <g className={s.ico}><rect x="-14" y="-15" width="28" height="30" rx="3" /><rect x="-9" y="-10" width="18" height="8" rx="1" /><path d="M-9 4H9M-9 9H9" /></g>;
    case 'bat': return <g className={s.ico}><rect x="-15" y="-8" width="9" height="17" rx="1" /><rect x="-4.5" y="-8" width="9" height="17" rx="1" /><rect x="6" y="-8" width="9" height="17" rx="1" /><path d="M-10.5-11V-8M0-11V-8M10.5-11V-8" /></g>;
    case 'gen': return <g className={s.ico}><circle cx="0" cy="0" r="14" /><path d="M-8 0C-5-8-2-8 0 0S5 8 8 0" /></g>;
    case 'pdu': return <g className={s.ico}><rect x="-16" y="-6" width="32" height="12" rx="2" /><path d="M-11 0H-10M-5 0H-4M1 0H2M7 0H8" strokeWidth="3.4" /></g>;
    case 'rack': return <g className={s.ico}><rect x="-12" y="-16" width="24" height="32" rx="2" /><path d="M-8-10H8M-8-4H8M-8 2H8M-8 8H8" /></g>;
  }
}

/* ---------- 1. Chuỗi điện và sự cố ---------- */
type NodeId = 'grid' | 'mv' | 'xfmr' | 'msb' | 'ats' | 'ups' | 'pdu' | 'rack' | 'gen' | 'bat';
interface NodeInfo { name: string; short: string; what: string; fail: string; check: string }
const NODES: Record<NodeId, NodeInfo> = {
  grid: { name: 'Lưới điện (utility)', short: 'Lưới điện', what: 'Nguồn điện từ nhà cung cấp, thường vào ở mức trung thế (ví dụ 22 kV hoặc 35 kV, cần kiểm chứng theo từng điểm) qua một hoặc hai tuyến cáp.', fail: 'Mất lưới là sự cố thường gặp nhất. Mọi thiết kế dự phòng đều xuất phát từ giả định này.', check: 'Điện áp và tần số 50 Hz, thông báo từ nhà cung cấp điện, có hai tuyến độc lập hay chỉ một.' },
  mv: { name: 'Tủ trung thế (MV switchgear)', short: 'Tủ trung thế', what: 'Máy cắt và dao cách ly trung thế đóng, cắt và bảo vệ tuyến điện vào, có rơ le theo dõi dòng và điện áp.', fail: 'Rơ le cắt khi ngắn mạch. Một tuyến mở thì mất mọi thứ phía sau nó. Chỉ người có phép mới thao tác, NOC không tự đóng lại.', check: 'Đèn báo, trạng thái máy cắt (đóng hay mở), cảnh báo rơ le. Chỉ quan sát và báo.' },
  xfmr: { name: 'Máy biến áp (transformer)', short: 'Máy biến áp', what: 'Hạ điện áp từ trung thế xuống hạ thế (ở Việt Nam thường 400 V ba pha). Có loại ngâm dầu và loại khô (đúc nhựa).', fail: 'Quá nhiệt hoặc lỗi cách điện khiến bảo vệ cắt. Thay máy mới mất rất nhiều thời gian, nên thường có dự phòng.', check: 'Nhiệt độ cuộn dây, tiếng ù bất thường, mức dầu (loại dầu), phần trăm tải.' },
  msb: { name: 'Tủ hạ thế chính (MSB)', short: 'Tủ hạ thế', what: 'Chia điện hạ thế từ máy biến áp cho các nhánh: UPS, chiller, chiếu sáng. Có máy cắt (ACB, MCCB) và bảo vệ.', fail: 'Máy cắt tổng nhảy vì quá tải hoặc ngắn mạch thì mất cả nhánh phía sau. Không đóng lại khi chưa biết nguyên nhân.', check: 'Dòng từng pha, nhiệt độ thanh cái (chụp nhiệt), cảnh báo bảo vệ, trạng thái máy cắt.' },
  ats: { name: 'Bộ chuyển nguồn tự động (ATS)', short: 'ATS', what: 'Chọn nguồn: nhận cả điện lưới và máy phát. Khi lưới mất thì ra lệnh khởi động máy phát và chuyển sang máy phát khi nó ổn định. Khi lưới về thì chuyển lại.', fail: 'ATS kẹt: máy phát đã chạy nhưng tải không nhận được điện, hoặc chuyển chậm, chuyển sai. Là một điểm hỏng đơn nếu không có đường vòng.', check: 'Vị trí công tắc (Normal hay Emergency), đèn nguồn, bộ đếm thời gian, kết quả thử chuyển định kỳ.' },
  gen: { name: 'Máy phát diesel (generator)', short: 'Máy phát', what: 'Động cơ diesel kéo đầu phát điện ba pha. Có bể dầu và ắc quy khởi động riêng. Khởi động tự động khi ATS ra lệnh.', fail: 'Không khởi động là lỗi kinh điển: ắc quy khởi động yếu, hết dầu, chế độ không ở AUTO, lỗi cảm biến. Máy cần chục giây để nhận tải.', check: 'Mức dầu, ắc quy khởi động, nhiệt độ nước làm mát, áp suất dầu, công tắc ở AUTO, lịch sử chạy thử.' },
  ups: { name: 'UPS', short: 'UPS', what: 'Giữ điện sạch và liên tục cho tải IT: chuyển điện hai lần (AC sang DC rồi về AC), ắc quy bù khi lưới mất. Có đường bypass.', fail: 'Mất UPS mà không có bypass hoặc nguồn B thì mất tải. UPS còn có thể tự chuyển sang bypass khi quá tải hoặc lỗi: tải vẫn chạy nhưng không còn được bảo vệ.', check: 'Phần trăm tải, chế độ (Normal, Battery, Bypass), thời gian ắc quy còn lại, danh sách cảnh báo.' },
  bat: { name: 'Ắc quy (battery)', short: 'Ắc quy', what: 'Dự trữ năng lượng ở mạch DC của UPS, đủ cho vài phút đến vài chục phút tùy tải, làm cầu nối cho tới khi máy phát nhận tải.', fail: 'Ắc quy cũ cho thời gian chạy thực tế ngắn hơn nhiều so với con số danh định. Một cell hỏng có thể kéo cả dãy.', check: 'Điện áp dãy, nhiệt độ phòng ắc quy (nóng làm giảm tuổi thọ), kết quả đo nội trở hoặc thử xả, phình hoặc rò.' },
  pdu: { name: 'PDU / RPP', short: 'PDU / RPP', what: 'Phân phối điện từ UPS tới từng hàng, từng rack. Có cầu dao nhánh và đo dòng.', fail: 'CB nhánh nhảy làm mất một nhóm rack, thường do quá tải hoặc một thiết bị bị chập.', check: 'Dòng từng nhánh so với định mức. Thông lệ chỉ để tải liên tục dưới khoảng 80% định mức CB (cần kiểm chứng theo tiêu chuẩn địa phương).' },
  rack: { name: 'Rack và thiết bị IT', short: 'Rack / IT', what: 'Mỗi máy chủ thường có hai nguồn (PSU), cắm vào nguồn A và nguồn B khác nhau.', fail: 'Thiết bị chỉ có một PSU, hoặc hai PSU cắm cùng một đường, sẽ mất khi đường đó mất.', check: 'Cả hai đèn PSU đều sáng, mỗi PSU nối một nguồn khác nhau, mỗi đường chỉ chịu dưới khoảng một nửa tải.' },
};

type All = Record<NodeId, St>;
interface Scn { id: string; label: string; bad?: boolean; st: All; tag?: Partial<Record<NodeId, string>>; time: string; what: string; noc: string[] }
const base: All = { grid: 'on', mv: 'on', xfmr: 'on', msb: 'on', ats: 'on', gen: 'idle', ups: 'on', bat: 'idle', pdu: 'on', rack: 'on' };
const noGrid: All = { ...base, grid: 'off', mv: 'off', xfmr: 'off', msb: 'off', ats: 'off' };
const SC: Scn[] = [
  { id: 'normal', label: 'Bình thường', st: base, tag: { gen: 'Chờ AUTO', bat: 'Đầy, nổi' }, time: 'Hằng ngày', what: 'Điện lưới đi qua tủ trung thế, máy biến áp, tủ hạ thế, ATS vào UPS rồi tới PDU và rack. Máy phát ở chế độ chờ, ắc quy được giữ đầy.', noc: ['Đây là trạng thái cần nhận ra ngay: đèn xanh, tải UPS dưới ngưỡng, nhiệt độ phòng ắc quy bình thường.', 'Biết "bình thường trông thế nào" thì mới thấy sự cố nhanh.'] },
  { id: 'grid-loss', label: 'Mất lưới (0 đến 15 giây)', bad: true, st: { ...noGrid, ups: 'alt', bat: 'alt' }, tag: { ups: 'Chạy ắc quy', gen: 'Đang khởi động', bat: 'Đang xả' }, time: '0 đến 15 giây', what: 'Lưới mất. UPS chuyển sang ắc quy ngay lập tức, không gián đoạn nên tải IT vẫn chạy. ATS đang đo để chắc đây không phải chớp nháy ngắn, rồi ra lệnh cho máy phát khởi động.', noc: ['Xác nhận trên giám sát: cảnh báo "mains fail" hoặc "UPS on battery".', 'Ghi lại giờ bắt đầu. Đọc thời gian ắc quy còn lại trên UPS.', 'Kiểm tra máy phát có nhận lệnh khởi động. Báo trưởng ca.'] },
  { id: 'gen-run', label: 'Máy phát nhận tải', bad: true, st: { ...noGrid, ats: 'alt', gen: 'alt' }, tag: { gen: 'Đang chạy tải', ats: 'Sang máy phát', bat: 'Đang sạc lại' }, time: 'Sau khoảng 10 đến 30 giây', what: 'Máy phát đã đạt điện áp và tần số, ATS chuyển tải sang nó. UPS nhận lại điện ở đầu vào và sạc lại ắc quy. Hệ thống an toàn nhưng đang sống nhờ nhiên liệu.', noc: ['Theo dõi máy phát: điện áp 400 V, 50 Hz, nhiệt độ nước, áp suất dầu, mức dầu.', 'Tính thời gian nhiên liệu còn lại theo tải hiện tại.', 'Kiểm tra làm mát: chiller và bơm vừa mất điện cũng phải khởi động lại, nhiệt độ phòng tăng trong lúc đó.', 'Báo khách hàng (colocation) hoặc chủ ứng dụng (doanh nghiệp) theo quy trình.'] },
  { id: 'gen-fail', label: 'Máy phát không lên', bad: true, st: { ...noGrid, gen: 'off', ups: 'alt', bat: 'alt' }, tag: { gen: 'Không khởi động', ups: 'Chạy ắc quy', bat: 'Đang cạn' }, time: 'Còn vài phút', what: 'Lưới mất và máy phát không khởi động. UPS gồng bằng ắc quy, đồng hồ đang đếm ngược. Đây là tình huống khẩn cấp nhất trước khi mất tải.', noc: ['Báo sự cố mức cao nhất ngay (P1), gọi kỹ thuật điện và nhà thầu máy phát.', 'Thử khởi động tay theo quy trình nếu được phép. Kiểm tra: chế độ AUTO, nút dừng khẩn, ắc quy khởi động, mức dầu.', 'Báo khách hàng. Chuẩn bị tắt có kiểm soát các hệ thống ít quan trọng nếu được duyệt, để kéo dài ắc quy.', 'Kiểm tra xem lưới đã sắp có lại chưa.'] },
  { id: 'blackout', label: 'Ắc quy cạn', bad: true, st: { ...noGrid, gen: 'off', ups: 'off', bat: 'off', pdu: 'off', rack: 'off' }, tag: { ups: 'Ngắt đầu ra', bat: 'Cạn' }, time: 'Khi hết ắc quy', what: 'Ắc quy hết, UPS ngắt đầu ra, toàn bộ tải mất điện. Đây là ngừng toàn bộ (outage). Mọi dịch vụ chạy trên các rack này dừng đột ngột.', noc: ['Ghi lại giờ chính xác để làm báo cáo nguyên nhân (RCA).', 'Khi có điện lại, không bật tất cả cùng lúc vì dòng khởi động rất lớn. Khôi phục theo thứ tự: làm mát, mạng lõi, lưu trữ, rồi máy chủ.', 'Kiểm tra tình trạng ổ đĩa, cơ sở dữ liệu sau khi tắt đột ngột.'] },
  { id: 'bypass', label: 'UPS chuyển bypass', bad: true, st: { ...base, ups: 'alt' }, tag: { ups: 'Bypass', bat: 'Không dùng' }, time: 'Ngay khi lỗi', what: 'UPS gặp quá tải hoặc lỗi nội bộ và tự chuyển sang bypass. Tải vẫn chạy nhưng nối thẳng lưới: không còn lọc, không còn ắc quy che. Một cú chớp lưới lúc này sẽ làm mất tải.', noc: ['Đừng hoảng: tải vẫn có điện, nhưng đang "trần".', 'Đọc mã lỗi trên UPS: quá tải hay lỗi bên trong? Quá tải thì giảm hoặc chuyển bớt tải.', 'Gọi nhà cung cấp UPS. Không tự bảo dưỡng khi chưa có đường dự phòng.', 'Cảnh báo trưởng ca: đang ở trạng thái rủi ro cao.'] },
  { id: 'ups-fail', label: 'UPS hỏng, nguồn đơn', bad: true, st: { ...base, ups: 'off', pdu: 'off', rack: 'off' }, tag: { ups: 'Hỏng' }, time: 'Ngay lập tức', what: 'UPS hỏng hẳn mà không bypass được, và tải chỉ có một đường nguồn. Dù lưới và máy phát đều tốt, tải vẫn mất. Đây là lý do mọi thiết bị quan trọng cần hai đường A và B.', noc: ['Kiểm tra thiết bị có nguồn B còn sống không (xem mô phỏng A/B).', 'Với thiết bị chỉ một nguồn: tìm đường cấp điện tạm qua bypass bảo dưỡng nếu quy trình cho phép.', 'Gọi nhà cung cấp UPS, báo P1.'] },
  { id: 'pdu-trip', label: 'CB nhánh PDU nhảy', bad: true, st: { ...base, pdu: 'off', rack: 'off' }, tag: { pdu: 'CB nhảy' }, time: 'Ngay lập tức', what: 'Cầu dao nhánh của PDU nhảy do quá tải hoặc ngắn mạch. Mọi thứ phía trên đều tốt, chỉ một nhóm rack mất điện.', noc: ['Xác định chính xác nhánh và rack bị ảnh hưởng, và thiết bị nào còn sống nhờ nguồn B.', 'Không đóng lại CB ngay: nếu là ngắn mạch sẽ nhảy lại, có thể gây hư hại. Xem dòng trước khi nhảy và thiết bị mới thêm gần đây.', 'Gọi kỹ thuật điện. Với khách colocation, báo khách vì thiết bị của họ có thể vừa lắp thêm.'] },
];

const POS: Record<NodeId, { x: number; y: number }> = {
  grid: { x: 12, y: 96 }, mv: { x: 136, y: 96 }, xfmr: { x: 260, y: 96 }, msb: { x: 384, y: 96 }, ats: { x: 508, y: 96 }, ups: { x: 632, y: 96 }, pdu: { x: 756, y: 96 }, rack: { x: 880, y: 96 },
  gen: { x: 508, y: 250 }, bat: { x: 632, y: 250 },
};
const W = 100, H = 92;
const EDGES: [NodeId, NodeId][] = [['grid', 'mv'], ['mv', 'xfmr'], ['xfmr', 'msb'], ['msb', 'ats'], ['ats', 'ups'], ['ups', 'pdu'], ['pdu', 'rack'], ['gen', 'ats'], ['bat', 'ups']];

function edgePath(a: NodeId, b: NodeId) {
  const A = POS[a], B = POS[b];
  if (A.y === B.y) return `M${A.x + W} ${A.y + H / 2}H${B.x}`;
  return `M${A.x + W / 2} ${A.y}V${B.y + H}`;
}

function Node({ id, st, tag, sel, onSel, gid }: { id: NodeId; st: St; tag?: string; sel: boolean; onSel: () => void; gid: string }) {
  const p = POS[id];
  return (
    <g transform={`translate(${p.x} ${p.y})`} className={s.nodeBtn} role="button" tabIndex={0} aria-pressed={sel} aria-label={`${NODES[id].name}: ${tag ?? ST_TEXT[st]}`} onClick={onSel} onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onSel(); } }}>
      <rect className={s.nodeBox} width={W} height={H} rx="12" fill={`url(#${gid}-g)`} stroke={sel ? 'var(--primary-hi)' : ST_COLOR[st]} strokeWidth={sel ? 3 : undefined} filter={`url(#${gid}-sh)`} strokeDasharray={st === 'off' ? '5 4' : undefined} />
      <g transform={`translate(${W / 2} 30)`}><Icon kind={id as Kind} /></g>
      <circle cx={W - 11} cy="11" r="4.5" fill={ST_COLOR[st]} />
      <text x={W / 2} y="66" className={s.tLabel} style={{ fontSize: 14 }}>{NODES[id].short}</text>
      <text x={W / 2} y="83" className={s.tSub} style={{ fill: ST_COLOR[st], fontSize: 11.5 }}>{tag ?? ST_TEXT[st]}</text>
    </g>
  );
}

export function PowerChain() {
  const [sid, setSid] = useState('normal');
  const [sel, setSel] = useState<NodeId | null>(null);
  const sc = SC.find((x) => x.id === sid)!;
  const live = (a: NodeId) => sc.st[a] === 'on' || sc.st[a] === 'alt';
  return (
    <div className={s.sim}>
      <div className={s.head}>
        <h4>Chuỗi điện từ lưới đến rack, và điều gì xảy ra khi hỏng</h4>
        <p>Chọn một tình huống. Bấm vào bất kỳ khối nào để biết nó là gì, hỏng thì sao và kiểm tra gì.</p>
      </div>
      <div className={s.stage}>
        <svg viewBox="0 0 1000 360" className={s.svg} role="group" aria-label="Sơ đồ chuỗi điện từ lưới đến rack">
          <Defs id="pc" />
          <path d="M12 76H352" stroke="var(--power)" strokeWidth="1.5" opacity="0.5" /><text x="12" y="66" className={s.tTiny}>Trung thế</text>
          <path d="M384 76H972" stroke="var(--power)" strokeWidth="1.5" opacity="0.5" /><text x="384" y="66" className={s.tTiny}>Hạ thế (400 V, ba pha)</text>
          {EDGES.map(([a, b]) => (
            <path key={`${a}-${b}`} d={edgePath(a, b)} className={live(a) ? `${s.wireOn} ${a === 'bat' ? s.wireBat : ''}` : s.wireOff} />
          ))}
          {(Object.keys(POS) as NodeId[]).map((id) => (
            <Node key={id} id={id} gid="pc" st={sc.st[id]} tag={sc.tag?.[id]} sel={sel === id} onSel={() => setSel(sel === id ? null : id)} />
          ))}
          <text x="12" y="352" className={s.tTiny}>Đường vàng sáng là đường đang có điện. Đường chấm xám là đường mất điện.</text>
        </svg>
      </div>
      <div className={s.legend}>
        <span><i className={s.dot} style={{ background: 'var(--ok)' }} />Bình thường</span>
        <span><i className={s.dot} style={{ background: 'var(--primary-hi)' }} />Đang gánh dự phòng</span>
        <span><i className={s.dot} style={{ background: 'var(--alert)' }} />Mất điện hoặc hỏng</span>
        <span><i className={s.dot} style={{ background: 'var(--ink-faint)' }} />Đang chờ</span>
      </div>
      <div className={s.controls} role="group" aria-label="Tình huống">
        {SC.map((x) => (<button key={x.id} type="button" className={`${s.pill} ${x.bad ? s.pillBad : ''}`} aria-pressed={sid === x.id} onClick={() => setSid(x.id)}>{x.label}</button>))}
      </div>
      <div className={s.body}>
        <div><h5>Chuyện gì đang xảy ra ({sc.time})</h5><p>{sc.what}</p></div>
        <div><h5>NOC làm gì</h5><ol>{sc.noc.map((t) => <li key={t}>{t}</li>)}</ol></div>
      </div>
      {sel && (
        <div className={s.card}>
          <h5>{NODES[sel].name}</h5>
          <dl>
            <div><dt>Là gì, làm gì</dt><dd>{NODES[sel].what}</dd></div>
            <div><dt>Hỏng thì sao</dt><dd>{NODES[sel].fail}</dd></div>
            <div><dt>Kiểm tra gì</dt><dd>{NODES[sel].check}</dd></div>
          </dl>
        </div>
      )}
      {!sel && <div className={s.gap} />}
    </div>
  );
}

/* ---------- 2. UPS các chế độ ---------- */
type UpsMode = 'normal' | 'battery' | 'bypass' | 'eco';
interface Lit { in: boolean; rect: boolean; dc: boolean; inv: boolean; byp: boolean; bat: 'float' | 'dis' | 'off' }
const UM: Record<UpsMode, { label: string; path: string; when: string; risk: string; noc: string; lit: Lit }> = {
  normal: { label: 'Online, hai lần chuyển đổi', path: 'Lưới vào, chỉnh lưu, thanh DC, nghịch lưu, tải. Ắc quy nối vào thanh DC và được nạp đầy.', when: 'Chế độ làm việc bình thường. Điện lưới luôn đi qua UPS, được đổi từ AC sang DC rồi về AC mới, sạch và đúng điện áp, tần số.', risk: 'Tổn hao nhiệt do chuyển đổi hai lần nên hiệu suất thấp hơn chế độ eco. Bù lại, tải được cách ly khỏi mọi nhiễu lưới.', noc: 'Tải % dưới ngưỡng, hiệu suất, nhiệt độ, không có cảnh báo.', lit: { in: true, rect: true, dc: true, inv: true, byp: false, bat: 'float' } },
  battery: { label: 'Chạy ắc quy', path: 'Ắc quy, thanh DC, nghịch lưu, tải. Phần đầu vào không còn điện.', when: 'Lưới mất hoặc ngoài dải cho phép. Ắc quy cấp cho nghịch lưu ngay lập tức, tải không nhận ra gián đoạn.', risk: 'Chỉ chạy được trong thời gian giới hạn (vài phút đến vài chục phút), ắc quy yếu còn ngắn hơn. Hết ắc quy mà chưa có máy phát là mất tải.', noc: 'Thời gian còn lại, phần trăm ắc quy, máy phát đã chạy chưa.', lit: { in: false, rect: false, dc: true, inv: true, byp: false, bat: 'dis' } },
  bypass: { label: 'Bypass tĩnh', path: 'Lưới vào, công tắc bypass, tải. Chỉnh lưu và nghịch lưu bị bỏ qua.', when: 'UPS quá tải, lỗi nội bộ, hoặc đang bảo dưỡng: tải được nối thẳng với lưới qua công tắc bypass.', risk: 'Tải không còn được bảo vệ: nhiễu lưới và mất lưới đều đến thẳng thiết bị. Không có ắc quy che.', noc: 'Mã lỗi hoặc lý do chuyển. Quá tải thì giảm tải. Xem UPS có tự trở về Normal được không.', lit: { in: true, rect: false, dc: false, inv: false, byp: true, bat: 'off' } },
  eco: { label: 'Tiết kiệm (eco mode)', path: 'Lưới vào, công tắc bypass, tải. Nghịch lưu ở chế độ chờ, sẵn sàng nhảy vào.', when: 'Một số UPS cho tải chạy qua đường bypass khi lưới tốt để tiết kiệm điện (hiệu suất cao), nghịch lưu chờ và nhảy vào khi lưới xấu.', risk: 'Có khoảng chuyển rất ngắn khi lưới sự cố. Nhiều nơi quan trọng không bật eco mode vì cho rằng rủi ro đó không đáng.', noc: 'Biết UPS của mình có bật eco mode hay không và vì sao.', lit: { in: true, rect: true, dc: true, inv: false, byp: true, bat: 'float' } },
};
export function UpsModes() {
  const [m, setM] = useState<UpsMode>('normal');
  const d = UM[m];
  const L = d.lit;
  const wire = (on: boolean, extra = '') => (on ? `${s.wireOn} ${extra}` : s.wireOff);
  const box = (x: number, y: number, w: number, h: number, on: boolean, title: string, sub: string) => (
    <g transform={`translate(${x} ${y})`}>
      <rect width={w} height={h} rx="10" fill="url(#um-g)" stroke={on ? 'var(--ok)' : 'var(--line-strong)'} strokeWidth="1.6" filter="url(#um-sh)" opacity={on ? 1 : 0.6} />
      <text x={w / 2} y={h / 2 - 2} className={s.tLabel}>{title}</text>
      <text x={w / 2} y={h / 2 + 15} className={s.tSub}>{sub}</text>
    </g>
  );
  return (
    <div className={s.sim}>
      <div className={s.head}><h4>UPS làm việc ở bốn chế độ</h4><p>Chọn chế độ để xem điện đi qua những khối nào và rủi ro của từng chế độ.</p></div>
      <div className={s.stage}>
        <svg viewBox="0 0 900 340" className={s.svg} role="group" aria-label="Đường điện bên trong UPS theo từng chế độ">
          <Defs id="um" />
          <rect x="130" y="20" width="640" height="300" rx="16" fill="none" stroke="var(--line-strong)" strokeDasharray="6 6" />
          <text x="146" y="42" className={s.tTiny}>Bên trong tủ UPS</text>
          <path d="M40 160H150" className={wire(L.in)} />
          <path d="M270 160H320" className={wire(L.rect)} />
          <path d="M440 160H470" className={wire(L.dc)} />
          <path d="M590 160H640" className={wire(L.inv)} />
          <path d="M760 160H860" className={wire(L.inv || L.byp)} />
          <path d="M90 160V69H700V130" className={wire(L.byp)} />
          <path d="M380 190V235" className={wire(L.bat === 'dis', s.wireBat)} />
          {box(150, 130, 120, 60, L.rect, 'Chỉnh lưu', 'AC thành DC')}
          {box(320, 130, 120, 60, L.dc, 'Thanh DC', 'điện một chiều')}
          {box(470, 130, 120, 60, L.inv, 'Nghịch lưu', 'DC thành AC')}
          {box(640, 130, 120, 60, L.inv || L.byp, 'Đầu ra', 'tới PDU')}
          <g transform="translate(300 235)">
            <rect width="160" height="62" rx="10" fill="url(#um-g)" stroke={L.bat === 'dis' ? 'var(--primary-hi)' : L.bat === 'float' ? 'var(--ok)' : 'var(--line-strong)'} strokeWidth="1.6" filter="url(#um-sh)" />
            <g transform="translate(36 31) scale(1.25)"><Icon kind="bat" /></g>
            <text x="108" y="28" className={s.tLabel}>Ắc quy</text>
            <text x="108" y="45" className={s.tSub}>{L.bat === 'dis' ? 'đang xả' : L.bat === 'float' ? 'nạp, đầy' : 'không dùng'}</text>
          </g>
          <g transform="translate(300 52)">
            <rect width="260" height="34" rx="9" fill="url(#um-g)" stroke={L.byp ? 'var(--ok)' : 'var(--line-strong)'} strokeWidth="1.6" opacity={L.byp ? 1 : 0.6} />
            <text x="130" y="22" className={s.tLabel}>Công tắc bypass tĩnh</text>
          </g>
          <text x="40" y="150" className={s.tTiny}>Lưới / ATS</text>
          <text x="800" y="150" className={s.tTiny}>Tải</text>
        </svg>
      </div>
      <div className={s.controls} role="group" aria-label="Chế độ UPS">
        {(Object.keys(UM) as UpsMode[]).map((k) => (<button key={k} type="button" className={s.pill} aria-pressed={m === k} onClick={() => setM(k)}>{UM[k].label}</button>))}
      </div>
      <div className={s.body}>
        <div><h5>Đường điện</h5><p>{d.path}</p><h5 className={s.mt}>Khi nào xảy ra</h5><p>{d.when}</p></div>
        <div><h5>Rủi ro</h5><p>{d.risk}</p><h5 className={s.mt}>NOC nhìn gì</h5><p>{d.noc}</p></div>
      </div>
    </div>
  );
}

/* ---------- 3. Trình tự mất lưới đến máy phát ---------- */
interface GStep { time: string; title: string; text: string; grid: [St, string]; ups: [St, string]; ats: [St, string]; gen: [St, string]; bat: number; noc: string }
const GS: GStep[] = [
  { time: 'Bình thường', title: 'Mọi thứ đang ổn', text: 'ATS ở vị trí lưới, máy phát chờ ở chế độ AUTO, UPS online, ắc quy đầy.', grid: ['on', 'Có điện'], ups: ['on', 'Online'], ats: ['on', 'Vị trí lưới'], gen: ['idle', 'Chờ (AUTO)'], bat: 100, noc: 'Xác nhận máy phát ở AUTO, ắc quy đầy, mức dầu đủ.' },
  { time: 't = 0 s', title: 'Lưới mất', text: 'Điện lưới biến mất. UPS chuyển sang ắc quy ngay, không có gián đoạn với tải.', grid: ['off', 'Mất'], ups: ['alt', 'Chạy ắc quy'], ats: ['on', 'Chưa đổi'], gen: ['idle', 'Chờ'], bat: 100, noc: 'Cảnh báo mất lưới xuất hiện. Ghi giờ.' },
  { time: 't = vài giây', title: 'ATS xác nhận mất lưới', text: 'ATS chờ một khoảng ngắn để chắc đây không phải chớp điện thoáng qua, rồi gửi tín hiệu khởi động cho máy phát.', grid: ['off', 'Mất'], ups: ['alt', 'Chạy ắc quy'], ats: ['alt', 'Ra lệnh khởi động'], gen: ['idle', 'Nhận lệnh'], bat: 99, noc: 'Thấy ATS và máy phát đổi trạng thái trên giám sát. Chưa thấy thì báo ngay.' },
  { time: 't = khoảng 5 đến 15 s', title: 'Máy phát khởi động', text: 'Động cơ quay, nổ máy, tăng tốc. Điện áp và tần số chưa ổn định nên ATS chưa chuyển tải sang.', grid: ['off', 'Mất'], ups: ['alt', 'Chạy ắc quy'], ats: ['alt', 'Chờ nguồn máy phát'], gen: ['alt', 'Đang tăng tốc'], bat: 97, noc: 'Máy phát không lên sau vài lần thử thì chuyển sang xử lý khẩn.' },
  { time: 't = khoảng 10 đến 30 s', title: 'Chuyển tải sang máy phát', text: 'Khi điện áp và tần số đạt chuẩn, ATS chuyển tải sang máy phát. UPS có điện đầu vào trở lại và bắt đầu sạc ắc quy.', grid: ['off', 'Mất'], ups: ['on', 'Online, sạc lại'], ats: ['alt', 'Vị trí máy phát'], gen: ['alt', 'Chạy có tải'], bat: 95, noc: 'Kiểm tra điện áp, tần số, tải % trên máy phát.' },
  { time: 'Phút đến nhiều giờ', title: 'Sống bằng máy phát', text: 'Máy phát chạy liên tục theo nhiên liệu. Chiller và bơm cũng cần khởi động lại, trong lúc đó nhiệt độ phòng sẽ tăng.', grid: ['off', 'Mất'], ups: ['on', 'Online'], ats: ['alt', 'Vị trí máy phát'], gen: ['alt', 'Chạy có tải'], bat: 100, noc: 'Theo dõi nhiên liệu, áp suất dầu, nhiệt độ nước. Xác nhận chiller đã chạy lại. Báo cáo định kỳ.' },
  { time: 'Khi lưới trở lại', title: 'Lưới có lại, chưa vội chuyển', text: 'ATS chờ lưới ổn định một lúc (thường vài phút, đặt được) rồi mới chuyển lại, để tránh đổi qua lại khi lưới còn chập chờn.', grid: ['on', 'Có điện, chờ ổn định'], ups: ['on', 'Online'], ats: ['alt', 'Đang chờ chuyển về'], gen: ['alt', 'Chạy có tải'], bat: 100, noc: 'Không can thiệp tay trừ khi quy trình yêu cầu. Quan sát điện áp lưới.' },
  { time: 'Sau thời gian chờ', title: 'Chuyển về lưới', text: 'ATS chuyển tải về lưới. UPS che mọi gián đoạn nhỏ. Máy phát chạy nguội không tải vài phút để hạ nhiệt rồi mới tắt.', grid: ['on', 'Có điện'], ups: ['on', 'Online'], ats: ['on', 'Vị trí lưới'], gen: ['alt', 'Chạy nguội'], bat: 100, noc: 'Xác nhận ATS về vị trí lưới và UPS không còn cảnh báo.' },
  { time: 'Kết thúc', title: 'Trở về chờ', text: 'Máy phát tắt, về chế độ AUTO. Việc còn lại là kiểm tra và ghi nhật ký.', grid: ['on', 'Có điện'], ups: ['on', 'Online'], ats: ['on', 'Vị trí lưới'], gen: ['idle', 'Chờ (AUTO)'], bat: 100, noc: 'Kiểm tra mức dầu để nạp thêm, ghi lại thời gian chạy, cảnh báo, và làm báo cáo sự cố.' },
];
export function GenSequence() {
  const [i, setI] = useState(0);
  const g = GS[i];
  const tile = (name: string, v: [St, string]) => (
    <div className={s.read} style={{ borderColor: ST_COLOR[v[0]] }}>
      <span>{name}</span><strong style={{ fontSize: 'var(--step-0)', color: ST_COLOR[v[0]] }}>{v[1]}</strong>
    </div>
  );
  return (
    <div className={s.sim}>
      <div className={s.head}><h4>Từ lúc mất lưới đến lúc máy phát nhận tải</h4><p>Kéo thanh trượt qua từng bước. Mốc thời gian là điển hình, mỗi hệ thống cài đặt khác nhau (cần kiểm chứng theo nơi bạn làm).</p></div>
      <div className={s.slider}>
        <input type="range" min={0} max={GS.length - 1} value={i} onChange={(e) => setI(Number(e.target.value))} aria-label="Bước trong trình tự" aria-valuetext={`${g.time}: ${g.title}`} />
        <strong>{i + 1}/{GS.length}. {g.time}: {g.title}</strong>
      </div>
      <div className={s.readout}>
        {tile('Lưới điện', g.grid)}{tile('ATS', g.ats)}{tile('Máy phát', g.gen)}{tile('UPS', g.ups)}
        <div className={s.read}><span>Ắc quy</span><strong>{g.bat}%</strong>
          <div style={{ height: 8, borderRadius: 99, background: 'var(--beton-deep)', overflow: 'hidden' }}><div style={{ width: `${g.bat}%`, height: '100%', background: g.bat < 98 ? 'var(--power)' : 'var(--ok)', transition: 'width .3s' }} /></div>
        </div>
      </div>
      <div className={s.body}><div><h5>Chuyện gì xảy ra</h5><p>{g.text}</p></div><div><h5>NOC làm gì</h5><p>{g.noc}</p></div></div>
      <div className={s.controls} style={{ paddingBottom: 'var(--space-5)' }}>
        <button type="button" className="btn btn-ghost" disabled={i === 0} onClick={() => setI(i - 1)}>Bước trước</button>
        <button type="button" className="btn" disabled={i === GS.length - 1} onClick={() => setI(i + 1)}>Bước tiếp</button>
      </div>
    </div>
  );
}

/* ---------- 4. Nguồn A/B ---------- */
export function DualFeed() {
  const [loseA, setLoseA] = useState(false);
  const [loseB, setLoseB] = useState(false);
  const [miswired, setMiswired] = useState(false);
  const [single, setSingle] = useState(false);
  const [load, setLoad] = useState(40);
  const oneLost = loseA !== loseB;
  const surv = oneLost ? load * 2 : load;
  const overload = oneLost && surv > 100;
  const aAlive = !loseA && !overload;
  const bAlive = !loseB && !overload;
  const psu1 = aAlive;
  const psu2 = !single && (miswired ? aAlive : bAlive);
  const on = psu1 || psu2;
  const col = (x: boolean) => (x ? 'var(--ok)' : 'var(--alert)');
  const feed = (y: number, name: string, alive: boolean, lost: boolean) => (
    <g>
      <rect x="20" y={y} width="230" height="70" rx="10" fill="url(#df-g)" stroke={col(alive)} strokeWidth="1.6" filter="url(#df-sh)" strokeDasharray={alive ? undefined : '5 4'} />
      <text x="135" y={y + 28} className={s.tLabel}>{name}</text>
      <text x="135" y={y + 50} className={s.tSub} style={{ fill: col(alive) }}>{lost ? 'Mất nguồn' : alive ? `Tải ${Math.min(surv, 100)}%` : 'CB nhảy do quá tải'}</text>
    </g>
  );
  return (
    <div className={s.sim}>
      <div className={s.head}><h4>Hai nguồn A và B: vì sao thiết bị vẫn sống khi mất một đường</h4><p>Thử mất nguồn A hoặc B, rồi thử cắm sai hoặc tăng tải để thấy vì sao quy tắc "mỗi đường không quá một nửa" tồn tại.</p></div>
      <div className={s.stage}>
        <svg viewBox="0 0 760 260" className={s.svg} role="group" aria-label="Máy chủ hai nguồn nối với đường điện A và B">
          <Defs id="df" />
          {feed(30, 'Đường A: UPS-A, PDU-A', aAlive, loseA)}
          {feed(166, 'Đường B: UPS-B, PDU-B', bAlive, loseB)}
          <path d="M250 65H415V100" className={aAlive ? s.wireOn : s.wireOff} />
          <path d={miswired ? 'M250 65H525V100' : 'M250 201H525V182'} className={psu2 ? s.wireOn : s.wireOff} style={single ? { opacity: 0.15 } : undefined} />
          <g transform="translate(360 100)">
            <rect width="220" height="82" rx="12" fill="url(#df-g)" stroke={col(on)} strokeWidth="2" filter="url(#df-sh)" />
            <text x="110" y="24" className={s.tLabel}>Máy chủ</text>
            <rect x="20" y="36" width="70" height="30" rx="6" fill="none" stroke={col(psu1)} strokeWidth="1.5" /><text x="55" y="55" className={s.tSub}>PSU 1</text>
            <rect x="130" y="36" width="70" height="30" rx="6" fill="none" stroke={single ? 'var(--line-strong)' : col(psu2)} strokeWidth="1.5" strokeDasharray={single ? '3 4' : undefined} /><text x="165" y="55" className={s.tSub}>{single ? 'không có' : 'PSU 2'}</text>
          </g>
          <text x="620" y="146" className={s.tLabel} style={{ textAnchor: 'start', fill: col(on), fontSize: 18 }}>{on ? 'ĐANG CHẠY' : 'MẤT ĐIỆN'}</text>
        </svg>
      </div>
      <div className={s.controls} role="group" aria-label="Điều kiện thử">
        <button type="button" className={`${s.pill} ${s.pillBad}`} aria-pressed={loseA} onClick={() => setLoseA(!loseA)}>Mất nguồn A</button>
        <button type="button" className={`${s.pill} ${s.pillBad}`} aria-pressed={loseB} onClick={() => setLoseB(!loseB)}>Mất nguồn B</button>
        <button type="button" className={s.pill} aria-pressed={miswired} onClick={() => setMiswired(!miswired)}>Cắm sai: cả hai PSU vào A</button>
        <button type="button" className={s.pill} aria-pressed={single} onClick={() => setSingle(!single)}>Máy chủ chỉ có một PSU</button>
      </div>
      <div className={s.slider}>
        <label><span>Tải mỗi đường khi cả hai cùng chạy: <strong>{load}%</strong></span>
          <input type="range" min={10} max={90} step={5} value={load} onChange={(e) => setLoad(Number(e.target.value))} />
        </label>
      </div>
      <div className={`${s.verdict} ${on && !overload ? s.vOk : s.vBad}`}>
        {overload ? 'Đường còn lại quá tải và nhảy: mất cả hai đường' : on ? (oneLost ? 'Vẫn chạy nhờ đường còn lại' : 'Chạy bình thường, đủ dự phòng') : 'Thiết bị mất điện'}
        <span>
          {overload && `Khi mất một đường, đường kia phải gánh gấp đôi: ${load}% thành ${surv}%. Vượt 100% nên cầu dao nhảy. Vì vậy mỗi đường chỉ nên chịu dưới khoảng một nửa công suất (cần kiểm chứng ngưỡng chính xác theo thiết kế).`}
          {!overload && miswired && 'Cả hai PSU cắm cùng đường A nên thực chất không có dự phòng: mất A là mất máy. Lỗi cắm sai này gặp rất nhiều trong thực tế.'}
          {!overload && !miswired && single && 'Máy chủ một PSU chỉ sống khi đường A sống. Với loại này người ta dùng bộ chuyển nguồn cấp rack (STS) để có hai nguồn.'}
          {!overload && !miswired && !single && 'Mỗi PSU đủ sức gánh toàn bộ máy chủ, hai PSU chia tải khi cả hai đường tốt.'}
        </span>
      </div>
    </div>
  );
}
