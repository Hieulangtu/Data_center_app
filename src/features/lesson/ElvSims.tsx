import { useState } from 'react';
import { Defs } from './PowerSims.tsx';
import { ST_COLOR } from './simShared.ts';
import s from './Sim.module.css';

/* =====================================================================
   1. Dữ liệu đi từ cảm biến đến màn hình NOC, và nó gãy ở đâu
   ===================================================================== */
type Seg = 'ok' | 'bad' | 'stale' | 'warn';

interface Fault {
  id: string;
  label: string;
  /** node: thiết bị hỏng; link: đường nối hỏng; warn: dữ liệu đúng nhưng cấu hình sai; none: bình thường */
  at: { kind: 'none' } | { kind: 'node'; i: number } | { kind: 'link'; i: number } | { kind: 'warn'; i: number };
  noc: { value: string; stamp: string; quality: string };
  sees: string;
  tell: string;
  first: string;
}

const NODES = [
  { t: 'Cảm biến', sub: 'đầu đo, tiếp điểm' },
  { t: 'Bộ điều khiển', sub: 'DDC, PLC, tủ báo cháy' },
  { t: 'Cổng giao tiếp', sub: 'gateway, đổi giao thức' },
  { t: 'Máy chủ giám sát', sub: 'BMS, DCIM, VMS' },
  { t: 'Màn hình NOC', sub: 'bạn nhìn ở đây' },
];
const LINKS = ['dây tín hiệu', 'Modbus hoặc BACnet', 'mạng IP', 'ứng dụng'];

const FAULTS: Fault[] = [
  {
    id: 'ok', label: 'Mọi thứ bình thường', at: { kind: 'none' },
    noc: { value: 'Nhiệt độ lối lạnh R12: 24,5 °C', stamp: 'Cập nhật 10:42:07 (vài giây trước)', quality: 'Chất lượng: tốt' },
    sees: 'Giá trị đổi nhẹ theo thời gian, dấu thời gian luôn mới, các điểm lân cận cùng xu hướng.',
    tell: 'Đây là mẫu "bình thường" để so với mọi trường hợp bên dưới: giá trị sống, thời gian mới, chất lượng tốt.',
    first: 'Không cần làm gì. Biết nó trông thế nào để nhận ra khi nó khác.',
  },
  {
    id: 'sensor', label: 'Cảm biến hỏng hoặc đứt dây', at: { kind: 'node', i: 0 },
    noc: { value: 'Nhiệt độ lối lạnh R12: -40,0 °C (hoặc 0,0, hoặc không đổi)', stamp: 'Cập nhật 10:42:07 (vẫn mới)', quality: 'Chất lượng: lỗi cảm biến, hoặc vẫn "tốt" nếu bộ điều khiển không phát hiện' },
    sees: 'Một điểm duy nhất có giá trị phi thực tế (cực thấp, cực cao) hoặc đứng yên tuyệt đối. Dấu thời gian vẫn mới vì phần còn lại của chuỗi vẫn chạy.',
    tell: 'Các cảm biến bên cạnh vẫn bình thường và giá trị không hợp lý với vật lý (lối lạnh không thể -40 °C). Chỉ một điểm lệch.',
    first: 'Đối chiếu với cảm biến lân cận và, nếu cần, đo thủ công tại chỗ. Mở ticket cho kỹ thuật điện nhẹ. Không bỏ qua chỉ vì "chắc hỏng cảm biến": một điểm hỏng cũng có thể che một sự kiện thật.',
  },
  {
    id: 'ctrl', label: 'Bộ điều khiển (DDC, PLC) treo', at: { kind: 'node', i: 1 },
    noc: { value: 'Toàn bộ điểm của bộ điều khiển này: --', stamp: 'Cập nhật lần cuối 10:31:40 (11 phút trước)', quality: 'Chất lượng: mất liên lạc (comm fail, offline)' },
    sees: 'Nhiều điểm cùng một bộ điều khiển mất đồng loạt. Cảm biến vẫn tốt, nhưng không ai đọc chúng.',
    tell: 'Danh sách điểm mất đúng bằng danh sách điểm thuộc một bộ điều khiển. Thiết bị thật có thể vẫn đang chạy theo chương trình cuối cùng hoặc đã về chế độ mặc định.',
    first: 'Xác định phạm vi: những điểm nào, thiết bị nào bị mù. Kiểm tra thủ công các điểm trọng yếu trong phạm vi đó (nhiệt độ, áp suất) và báo kỹ thuật BMS. Không khởi động lại bộ điều khiển khi chưa có quyền và quy trình.',
  },
  {
    id: 'gw', label: 'Cổng giao tiếp (gateway) treo', at: { kind: 'node', i: 2 },
    noc: { value: 'Mọi thiết bị sau gateway: --', stamp: 'Cập nhật lần cuối 10:35:12', quality: 'Chất lượng: mất liên lạc' },
    sees: 'Nhiều thiết bị khác loại (đồng hồ điện, biến tần, CRAH) cùng mất liên lạc một lúc, dù chúng không hề liên quan nhau về điện hay lạnh.',
    tell: 'Điểm chung của mọi thiết bị mất là cùng đi qua một gateway. Thiết bị thật vẫn chạy bình thường.',
    first: 'Ping tới gateway, xem đèn và nguồn của nó (nếu có người ở gần), báo đúng đội phụ trách. Đừng nhầm đây là sự cố điện hay lạnh: nhiều "sự cố" lớn nhất thật ra chỉ là mất đường dữ liệu.',
  },
  {
    id: 'net', label: 'Mạng giám sát đứt', at: { kind: 'link', i: 2 },
    noc: { value: 'Nhiều hệ thống cùng mất: nhiệt, điện, ra vào', stamp: 'Cập nhật lần cuối 10:35:12', quality: 'Chất lượng: mất liên lạc' },
    sees: 'Nhiều hệ thống khác loại cùng biến mất ở nhiều khu vực, cùng thời điểm.',
    tell: 'Ping tới nhiều gateway cùng rớt. Mô hình này khác lỗi một thiết bị: phạm vi lớn và đồng thời.',
    first: 'Báo đội mạng, kiểm tra switch và đường lên của mạng giám sát. Trong lúc chờ, tăng tần suất đi vòng kiểm tra bằng mắt các hệ thống quan trọng.',
  },
  {
    id: 'srv', label: 'Máy chủ giám sát treo hoặc dịch vụ dừng', at: { kind: 'node', i: 3 },
    noc: { value: 'Màn hình hiển thị giá trị cũ, không đổi', stamp: 'Đồng hồ hoặc "cập nhật lần cuối" đứng yên', quality: 'Có thể không hiện cảnh báo nào' },
    sees: 'Màn hình trông yên bình: không có cảnh báo mới, nhưng chỉ vì không có gì được cập nhật.',
    tell: 'Dấu thời gian đứng yên, mọi hệ thống đều "đứng" cùng lúc, và không có cảnh báo mới nào dù hôm nay thường có. "Không có cảnh báo" không đồng nghĩa với "không có sự cố".',
    first: 'Xác minh hệ giám sát còn sống (thời gian cập nhật, một cảnh báo thử nếu quy trình cho phép), báo đội phụ trách ngay, và chuyển sang giám sát thủ công theo quy trình dự phòng.',
  },
  {
    id: 'thr', label: 'Ngưỡng cảnh báo đặt sai', at: { kind: 'warn', i: 3 },
    noc: { value: 'Nhiệt độ lối lạnh R12: 33,0 °C', stamp: 'Cập nhật 10:42:07 (mới)', quality: 'Chất lượng: tốt, nhưng không có cảnh báo' },
    sees: 'Dữ liệu đúng và mới, nhưng giá trị cao rõ ràng mà hệ thống không kêu. Hoặc ngược lại, kêu liên tục dù bình thường.',
    tell: 'Mọi mắt xích của chuỗi đều khỏe. Lỗi nằm ở cấu hình: ngưỡng, trễ, hoặc cảnh báo đang bị tắt tạm (suppress) mà không ai ghi lại.',
    first: 'Xử lý theo giá trị thật trước (33 °C là có vấn đề). Rồi mở yêu cầu thay đổi để sửa ngưỡng. Không tự đổi ngưỡng để "hết ồn": sửa cấu hình giám sát cũng là một thay đổi cần phê duyệt.',
  },
];

function segStates(f: Fault): { nodes: Seg[]; links: Seg[] } {
  const nodes: Seg[] = ['ok', 'ok', 'ok', 'ok', 'ok'];
  const links: Seg[] = ['ok', 'ok', 'ok', 'ok'];
  const a = f.at;
  if (a.kind === 'node') {
    nodes[a.i] = 'bad';
    for (let i = a.i + 1; i < 5; i++) nodes[i] = 'stale';
    for (let i = a.i; i < 4; i++) links[i] = 'stale';
  } else if (a.kind === 'link') {
    links[a.i] = 'bad';
    for (let i = a.i + 1; i < 4; i++) links[i] = 'stale';
    for (let i = a.i + 1; i < 5; i++) nodes[i] = 'stale';
  } else if (a.kind === 'warn') {
    nodes[a.i] = 'warn';
  }
  return { nodes, links };
}

const SEG_COLOR: Record<Seg, string> = { ok: ST_COLOR.on, bad: ST_COLOR.off, stale: 'var(--ink-faint)', warn: 'var(--power)' };
const SEG_LABEL: Record<Seg, string> = { ok: 'chạy tốt', bad: 'hỏng ở đây', stale: 'không có dữ liệu mới', warn: 'cấu hình sai' };

export function ElvFlow() {
  const [fi, setFi] = useState(0);
  const f = FAULTS[fi]!;
  const { nodes, links } = segStates(f);
  const W = 150;
  const X = (i: number) => 20 + i * 210;

  return (
    <div className={s.sim}>
      <div className={s.head}>
        <h4>Dữ liệu đi từ cảm biến đến màn hình NOC, và nó gãy ở đâu</h4>
        <p>Mọi hệ thống điện nhẹ (nhiệt độ, rò nước, ra vào, báo cháy) đi qua một chuỗi tương tự. Chọn một lỗi để xem đoạn nào gãy, đoạn phía sau thấy gì, và NOC nên làm gì đầu tiên.</p>
      </div>
      <div className={s.stage}>
        <svg viewBox="0 0 1040 250" className={s.svg} role="group" aria-label="Chuỗi dữ liệu giám sát gồm cảm biến, bộ điều khiển, cổng giao tiếp, máy chủ giám sát và màn hình NOC">
          <Defs id="ef" />
          {LINKS.map((name, i) => {
            const x1 = X(i) + W;
            const x2 = X(i + 1);
            const st = links[i]!;
            const live = st === 'ok';
            return (
              <g key={name}>
                <line x1={x1} y1={110} x2={x2} y2={110} className={live ? s.wireOn : s.wireOff} style={live ? { stroke: 'var(--ok)', filter: 'drop-shadow(0 0 4px var(--ok))' } : st === 'bad' ? { stroke: 'var(--alert)', strokeDasharray: '2 5' } : undefined} />
                {st === 'bad' && <path d={`M${(x1 + x2) / 2 - 9} 101 l18 18 M${(x1 + x2) / 2 + 9} 101 l-18 18`} stroke="var(--alert)" strokeWidth="3" strokeLinecap="round" />}
                <text x={(x1 + x2) / 2} y={176} className={s.tTiny} textAnchor="middle" style={{ fontSize: 11 }}>{name.split(' ').slice(0, 1).join(' ')}</text>
                <text x={(x1 + x2) / 2} y={190} className={s.tTiny} textAnchor="middle" style={{ fontSize: 11 }}>{name.split(' ').slice(1).join(' ')}</text>
              </g>
            );
          })}
          {NODES.map((n, i) => {
            const st = nodes[i]!;
            const c = SEG_COLOR[st];
            return (
              <g key={n.t} transform={`translate(${X(i)} 65)`}>
                <rect width={W} height={90} rx="12" fill="url(#ef-g)" stroke={c} strokeWidth={st === 'bad' || st === 'warn' ? 3 : 2} filter="url(#ef-sh)" strokeDasharray={st === 'stale' ? '5 4' : undefined} />
                <circle cx={W - 13} cy={13} r={5} fill={c} />
                <text x={W / 2} y={40} className={s.tLabel}>{n.t}</text>
                <text x={W / 2} y={58} className={s.tSub} style={{ fontSize: 11.5 }}>{n.sub}</text>
                <text x={W / 2} y={78} className={s.tSub} style={{ fill: c, fontSize: 12, fontWeight: 700 }}>{SEG_LABEL[st]}</text>
              </g>
            );
          })}
          <text x="12" y="238" className={s.tTiny}>Xanh: chạy tốt. Đỏ: hỏng ở đây. Xám nét đứt: phía sau điểm hỏng nên không có dữ liệu mới. Vàng: dữ liệu đúng nhưng cấu hình sai.</text>
        </svg>
      </div>
      <div className={s.controls} role="group" aria-label="Chọn tình huống">
        {FAULTS.map((x, i) => (<button key={x.id} type="button" className={`${s.pill} ${i > 0 ? s.pillBad : ''}`} aria-pressed={fi === i} onClick={() => setFi(i)}>{x.label}</button>))}
      </div>
      <div className={s.card} aria-live="polite">
        <h5>Màn hình NOC lúc này hiển thị</h5>
        <dl>
          <div><dt>Giá trị</dt><dd>{f.noc.value}</dd></div>
          <div><dt>Thời gian</dt><dd>{f.noc.stamp}</dd></div>
          <div><dt>Chất lượng dữ liệu</dt><dd>{f.noc.quality}</dd></div>
        </dl>
      </div>
      <div className={s.body}>
        <div><h5>Bạn thấy gì</h5><p>{f.sees}</p></div>
        <div><h5>Cách nhận ra</h5><p>{f.tell}</p></div>
        <div><h5>Việc đầu tiên</h5><p>{f.first}</p></div>
      </div>
      <p className={s.slider} style={{ paddingBottom: 'var(--space-4)', color: 'var(--ink-faint)', fontSize: 'var(--step--1)' }}>Tên trạng thái (comm fail, offline, bad quality, stale) và cách hiển thị khác nhau theo phần mềm. Chuỗi trong hình là mô hình điển hình; hệ thật có thể bỏ bớt hoặc thêm mắt xích (ví dụ cảm biến IP nối thẳng vào máy chủ).</p>
    </div>
  );
}

/* =====================================================================
   2. Dữ liệu của một cảm biến: thật, hỏng hay mất?
   ===================================================================== */
const N = 60;
const noise = (i: number, ph: number) => 0.32 * Math.sin(i * 0.9 + ph) + 0.18 * Math.sin(i * 2.3 + ph * 1.7);

type Pat = 'normal' | 'stuck' | 'spike' | 'drift' | 'comm' | 'real';
interface PatInfo { label: string; kind: string; sees: string; confirm: string; alarm: string; real: boolean }
const PATS: Record<Pat, PatInfo> = {
  normal: { label: 'Bình thường', kind: 'Dữ liệu tốt', sees: 'Đường dao động nhẹ quanh một mức, giống các cảm biến lân cận.', confirm: 'Không cần.', alarm: 'Không có cảnh báo.', real: false },
  stuck: { label: 'Đứng yên', kind: 'Dữ liệu đóng băng (stuck, flatline)', sees: 'Từ một lúc nào đó, đường thẳng tuyệt đối, không còn dao động dù các cảm biến lân cận vẫn nhấp nhô. Dấu thời gian vẫn mới.', confirm: 'Cảm biến vật lý không bao giờ đứng yên hoàn toàn. So với cảm biến cạnh bên; nếu cần, đo thủ công. Thường là cảm biến, bộ chuyển đổi hoặc phần mềm đang giữ giá trị cuối.', alarm: 'Nên có cảnh báo riêng "giá trị không đổi quá N phút". Ngưỡng nhiệt độ không bắt được lỗi này.', real: false },
  spike: { label: 'Nhảy gai', kind: 'Nhiễu một mẫu (spike)', sees: 'Một mẫu nhảy vọt rồi trở về ngay, các cảm biến lân cận không đổi.', confirm: 'Xem mẫu kế tiếp: nếu về bình thường ngay thì là nhiễu. Nếu lặp lại nhiều lần, nghi cáp, nối đất hoặc đầu nối lỏng.', alarm: 'Nên chống rung (debounce): chỉ báo khi vượt ngưỡng liên tục vài mẫu, để không đánh thức người trực vì một mẫu nhiễu.', real: false },
  drift: { label: 'Trôi dần', kind: 'Lệch dần (drift)', sees: 'Một cảm biến lên dần so với các cảm biến lân cận, trong khi chúng đi ngang. Chênh lệch tăng theo thời gian.', confirm: 'So với cảm biến cạnh bên hoặc nhiệt kế chuẩn. Cảm biến lão hóa sẽ lệch dần; cần hiệu chuẩn hoặc thay.', alarm: 'Khó bắt bằng ngưỡng tuyệt đối. Cảnh báo "chênh lệch lớn so với điểm lân cận" và lịch hiệu chuẩn định kỳ giúp phát hiện.', real: false },
  comm: { label: 'Mất liên lạc', kind: 'Mất dữ liệu (comm loss)', sees: 'Đường dừng hẳn ở một thời điểm, không còn mẫu mới. Giá trị cuối cùng có thể vẫn hiện trên màn hình nếu phần mềm không đánh dấu.', confirm: 'Xem dấu thời gian "cập nhật lần cuối" và cờ chất lượng. Mất nhiều điểm cùng nhóm thì nghi bộ điều khiển, gateway hoặc mạng, chứ không phải từng cảm biến.', alarm: 'Cần cảnh báo mất liên lạc riêng, với thời gian chờ ngắn. Một giá trị "đang bình thường" nhưng đã cũ 30 phút là nguy hiểm.', real: false },
  real: { label: 'Nóng lên thật', kind: 'Sự kiện thật', sees: 'Nhiều cảm biến cùng vùng cùng tăng, theo thứ tự hợp lý, có thể kèm cảnh báo khác (CRAH, nước lạnh).', confirm: 'Các điểm lân cận cùng xu hướng, thiết bị lạnh liên quan có bất thường. Đây là thứ để hành động ngay, không phải hỏng cảm biến.', alarm: 'Cảnh báo vượt ngưỡng và cảnh báo xu hướng (tốc độ tăng) đều nên kêu. Chuyển ngay sang quy trình sự cố lạnh.', real: true },
};

function series(p: Pat, ph: number, own: boolean): (number | null)[] {
  const out: (number | null)[] = [];
  for (let i = 0; i < N; i++) {
    let v = 24 + noise(i, ph);
    if (own) {
      if (p === 'stuck' && i >= 25) v = 24 + noise(25, ph);
      if (p === 'spike' && i === 40) v = 38;
      if (p === 'drift' && i > 10) v += 0.09 * (i - 10);
      if (p === 'comm' && i >= 30) { out.push(null); continue; }
    }
    if (p === 'real' && i >= 30) v += 0.28 * (i - 30);
    out.push(v);
  }
  return out;
}

export function SensorQuality() {
  const [pat, setPat] = useState<Pat>('normal');
  const [nb, setNb] = useState(true);
  const info = PATS[pat];
  const own = series(pat, 0, true);
  const nb1 = series(pat, 1.2, false);
  const nb2 = series(pat, 2.6, false);
  const x = (i: number) => 60 + (i / (N - 1)) * 940;
  const y = (v: number) => 230 - ((v - 18) / 24) * 200;
  const path = (a: (number | null)[]) => {
    let d = '';
    let pen = false;
    a.forEach((v, i) => { if (v === null) { pen = false; return; } d += `${pen ? 'L' : 'M'}${x(i).toFixed(1)} ${y(v).toFixed(1)}`; pen = true; });
    return d;
  };
  const last = own.reduce<number>((acc, v, i) => (v === null ? acc : i), 0);

  return (
    <div className={s.sim}>
      <div className={s.head}>
        <h4>Dữ liệu của một cảm biến: thật, hỏng hay mất?</h4>
        <p>Nhiệt độ lối lạnh trong 60 phút gần nhất. Chọn một mẫu hình để xem nó trông thế nào, bạn phân biệt nó ra sao, và cảnh báo nên được thiết kế thế nào để không bỏ sót và cũng không báo nhầm.</p>
      </div>
      <div className={s.stage}>
        <svg viewBox="0 0 1040 270" className={s.svg} role="img" aria-label={`Đồ thị nhiệt độ theo thời gian, mẫu hình: ${info.label}`}>
          {[20, 24, 28, 32, 36, 40].map((t) => (
            <g key={t}>
              <line x1="60" x2="1000" y1={y(t)} y2={y(t)} stroke="var(--line)" />
              <text x="52" y={y(t) + 4} className={s.tTiny} textAnchor="end">{t}</text>
            </g>
          ))}
          <line x1="60" x2="1000" y1={y(27)} y2={y(27)} stroke="var(--power)" strokeDasharray="6 5" strokeWidth="1.6" />
          <text x="1000" y={y(27) - 6} className={s.tTiny} textAnchor="end" style={{ fill: 'var(--power)' }}>ngưỡng cảnh báo ví dụ 27 °C</text>
          {nb && <path d={path(nb1)} fill="none" stroke="var(--ink-faint)" strokeWidth="1.5" opacity="0.7" />}
          {nb && <path d={path(nb2)} fill="none" stroke="var(--ink-faint)" strokeWidth="1.5" opacity="0.7" />}
          <path d={path(own)} fill="none" stroke={info.real ? 'var(--alert)' : 'var(--cooling)'} strokeWidth="3" strokeLinejoin="round" />
          {pat === 'comm' && (
            <g>
              <line x1={x(last)} x2={x(N - 1)} y1={y(24)} y2={y(24)} stroke="var(--alert)" strokeDasharray="3 6" strokeWidth="2" />
              <text x={(x(last) + x(N - 1)) / 2} y={y(24) - 12} className={s.tSub} style={{ fill: 'var(--alert)' }}>không có mẫu mới</text>
            </g>
          )}
          {pat === 'spike' && <text x={x(40) + 10} y={y(38) + 4} className={s.tSub}>một mẫu</text>}
          <text x="60" y="262" className={s.tTiny}>60 phút trước</text>
          <text x="1000" y="262" className={s.tTiny} textAnchor="end">bây giờ</text>
          <text x="530" y="262" className={s.tTiny} textAnchor="middle" style={{ fill: info.real ? 'var(--alert)' : 'var(--cooling)' }}>Đường đậm: cảm biến đang xét{nb ? '. Đường xám: hai cảm biến lân cận.' : '.'}</text>
        </svg>
      </div>
      <div className={s.controls} role="group" aria-label="Mẫu hình dữ liệu">
        {(Object.keys(PATS) as Pat[]).map((k) => (<button key={k} type="button" className={s.pill} aria-pressed={pat === k} onClick={() => setPat(k)}>{PATS[k].label}</button>))}
        <button type="button" className={s.pill} aria-pressed={nb} onClick={() => setNb((v) => !v)}>Hiện cảm biến lân cận</button>
      </div>
      <div className={`${s.verdict} ${info.real ? s.vBad : pat === 'normal' ? s.vOk : s.vWarn}`} aria-live="polite">
        {info.kind}
        <span>{info.real ? 'Đây là tín hiệu thật, hành động ngay.' : pat === 'normal' ? 'Không có gì cần làm.' : 'Đây không phải một sự kiện nhiệt thật, nhưng vẫn cần xử lý vì hệ thống đang "mù" hoặc bị lừa.'}</span>
      </div>
      <div className={s.body}>
        <div><h5>Bạn thấy gì</h5><p>{info.sees}</p></div>
        <div><h5>Cách xác nhận</h5><p>{info.confirm}</p></div>
        <div><h5>Cảnh báo nên thiết kế thế nào</h5><p>{info.alarm}</p></div>
      </div>
      <p className={s.slider} style={{ paddingBottom: 'var(--space-4)', color: 'var(--ink-faint)', fontSize: 'var(--step--1)' }}>Dữ liệu trong hình là mô phỏng. Ngưỡng 27 °C chỉ là ví dụ; ngưỡng thật theo thiết kế và hợp đồng của nơi bạn làm.</p>
    </div>
  );
}

/* =====================================================================
   3. Camera: nhìn được gì và cần bao nhiêu dung lượng
   ===================================================================== */
const RES: { label: string; px: number }[] = [
  { label: '1280 (1 MP)', px: 1280 },
  { label: '1920 (2 MP)', px: 1920 },
  { label: '2560 (4 MP)', px: 2560 },
  { label: '3840 (8 MP)', px: 3840 },
];
/** Mức nhìn theo IEC 62676-4:2014 (mật độ điểm ảnh trên mỗi mét, mặt người rộng khoảng 16 cm). */
const DORI = [
  { need: 250, name: 'Nhận dạng (Identify)', note: 'đủ chi tiết để xác định ai, nếu đã biết người đó' },
  { need: 125, name: 'Nhận biết (Recognize)', note: 'nhận ra một người đã quen mặt' },
  { need: 63, name: 'Quan sát (Observe)', note: 'thấy đặc điểm chung: quần áo, hành động' },
  { need: 25, name: 'Phát hiện (Detect)', note: 'biết có người hoặc vật, chưa rõ là gì' },
];

export function CctvPlanner() {
  const [width, setWidth] = useState(8);
  const [res, setRes] = useState(1920);
  const [cams, setCams] = useState(40);
  const [mbps, setMbps] = useState(4);
  const [days, setDays] = useState(30);
  const [motion, setMotion] = useState(false);

  const ppm = res / width;
  const level = DORI.find((d) => ppm >= d.need);
  const gbDay = mbps * 10.8;
  const tb = (cams * gbDay * days * (motion ? 0.3 : 1)) / 1000;
  const tbMargin = tb * 1.2;
  const fmt = (v: number, d = 1) => v.toFixed(d).replace('.', ',');

  return (
    <div className={s.sim}>
      <div className={s.head}>
        <h4>Camera: nhìn được gì và cần bao nhiêu dung lượng</h4>
        <p>Hai câu hỏi hay gặp khi thiết kế hoặc kiểm tra camera: một camera ở vị trí này có đủ chi tiết cho mục đích bảo vệ không, và lưu hình bao nhiêu ngày thì cần bao nhiêu ổ đĩa.</p>
      </div>
      <div className={s.slider}>
        <label>Bề ngang cảnh camera phải bao phủ tại vị trí cần nhìn: <strong>{width} m</strong>
          <input type="range" min={2} max={40} step={1} value={width} onChange={(e) => setWidth(Number(e.target.value))} aria-label="Bề ngang cảnh tính bằng mét" />
        </label>
      </div>
      <div className={s.controls} role="group" aria-label="Độ phân giải ngang">
        {RES.map((r) => (<button key={r.px} type="button" className={s.pill} aria-pressed={res === r.px} onClick={() => setRes(r.px)}>{r.label}</button>))}
      </div>
      <div className={s.readout}>
        <div className={s.read}><span>Mật độ điểm ảnh</span><strong>{Math.round(ppm)} px/m</strong></div>
        <div className={s.read}><span>Mức nhìn đạt được</span><strong style={{ fontSize: 'var(--step-1)' }}>{level ? level.name : 'Chưa đạt mức nào'}</strong></div>
      </div>
      <div className={`${s.verdict} ${level && level.need >= 125 ? s.vOk : level ? s.vWarn : s.vBad}`} aria-live="polite">
        {level ? level.name : 'Dưới mức phát hiện'}
        <span>{level ? `Ở ${width} m bề ngang, ${RES.find((r) => r.px === res)?.label} cho ${Math.round(ppm)} px/m: ${level.note}.` : `Ở ${width} m bề ngang, ${Math.round(ppm)} px/m chưa đủ để phát hiện chắc chắn. Thu hẹp cảnh, tăng độ phân giải hoặc thêm camera.`}</span>
      </div>
      <div className={s.tableWrap}>
        <table className={s.table}>
          <thead><tr><th>Mức (IEC 62676-4:2014)</th><th>Cần từ</th><th>Hợp với</th></tr></thead>
          <tbody>
            {[...DORI].reverse().map((d) => (<tr key={d.name}><td>{d.name}</td><td>{d.need} px/m</td><td>{d.note}</td></tr>))}
          </tbody>
        </table>
      </div>

      <div className={s.gap} />
      <div className={s.slider}>
        <label>Số camera: <strong>{cams}</strong>
          <input type="range" min={4} max={300} step={2} value={cams} onChange={(e) => setCams(Number(e.target.value))} aria-label="Số camera" />
        </label>
        <label>Tốc độ bit mỗi camera: <strong>{fmt(mbps)} Mbps</strong>
          <input type="range" min={0.5} max={16} step={0.5} value={mbps} onChange={(e) => setMbps(Number(e.target.value))} aria-label="Tốc độ bit mỗi camera, Mbps" />
        </label>
        <label>Số ngày lưu: <strong>{days} ngày</strong>
          <input type="range" min={7} max={180} step={1} value={days} onChange={(e) => setDays(Number(e.target.value))} aria-label="Số ngày lưu hình" />
        </label>
      </div>
      <div className={s.controls} role="group" aria-label="Chế độ ghi">
        <button type="button" className={s.pill} aria-pressed={!motion} onClick={() => setMotion(false)}>Ghi liên tục 24/7</button>
        <button type="button" className={s.pill} aria-pressed={motion} onClick={() => setMotion(true)}>Ghi theo chuyển động (ước 30% thời gian)</button>
      </div>
      <div className={s.readout}>
        <div className={s.read}><span>Mỗi camera mỗi ngày</span><strong>{fmt(gbDay)} GB</strong></div>
        <div className={s.read}><span>Dung lượng thô cần lưu</span><strong>{tb >= 1 ? `${fmt(tb)} TB` : `${fmt(tb * 1000, 0)} GB`}</strong></div>
        <div className={s.read}><span>Gồm dự phòng 20%</span><strong>{tbMargin >= 1 ? `${fmt(tbMargin)} TB` : `${fmt(tbMargin * 1000, 0)} GB`}</strong></div>
      </div>
      <p className={s.slider} style={{ paddingBottom: 'var(--space-4)', color: 'var(--ink-faint)', fontSize: 'var(--step--1)' }}>Công thức: số camera nhân tốc độ bit nhân 86.400 giây chia 8, nhân số ngày. 1 Mbps liên tục xấp xỉ 10,8 GB mỗi ngày. Tốc độ bit thật phụ thuộc bộ nén (H.264, H.265), số khung hình mỗi giây và độ phức tạp của cảnh. Số ngày lưu theo chính sách và quy định của nơi bạn làm; con số dự phòng 20% chỉ là minh họa, không tính RAID cụ thể. Mật độ điểm ảnh ở đây dùng bảng IEC 62676-4:2014 (bản 2025 đã đổi cách phân mức).</p>
    </div>
  );
}
