import { useState } from 'react';
import { GLOSSARY, GLOSSARY_AREAS } from '../../content/glossary.ts';
import type { GlossaryArea } from '../../content/glossary.ts';
import styles from './OpsWidgets.module.css';

/* ---------- Ma trận ưu tiên sự cố: tác động x mức khẩn ---------- */

const IMPACT = [
  { label: 'Cao', hint: 'Nhiều khách hàng hoặc dịch vụ trọng yếu mất, hoặc nguy hiểm đến người' },
  { label: 'Vừa', hint: 'Một khách hàng hoặc một hệ thống bị ảnh hưởng, còn đường dự phòng' },
  { label: 'Thấp', hint: 'Một thiết bị phụ, mất dự phòng nhưng dịch vụ vẫn chạy' },
];
const URGENCY = [
  { label: 'Cao', hint: 'Tình hình xấu đi từng phút, hoặc hết thời gian chịu đựng rất sớm' },
  { label: 'Vừa', hint: 'Có thời gian vài giờ' },
  { label: 'Thấp', hint: 'Có thể chờ đến giờ hành chính' },
];
/** Chỉ số hàng = tác động, cột = mức khẩn. Giá trị 1..4 là P1..P4. */
const PRIORITY = [
  [1, 2, 3],
  [2, 3, 4],
  [3, 4, 4],
];
const P_INFO: Record<number, { name: string; tone: string; resp: string; action: string }> = {
  1: { name: 'P1 - Nghiêm trọng', tone: 'p1', resp: 'Phản hồi trong vài phút, làm việc liên tục đến khi xử lý xong', action: 'Gọi ngay trưởng ca và đội kỹ thuật, mở bridge, thông báo khách hàng theo nhịp cố định, ghi nhật ký từng bước.' },
  2: { name: 'P2 - Cao', tone: 'p2', resp: 'Phản hồi trong khoảng 15 đến 30 phút', action: 'Chuyển bậc 2 ngay, báo trưởng ca, theo dõi sát, chuẩn bị nâng lên P1 nếu xấu đi.' },
  3: { name: 'P3 - Trung bình', tone: 'p3', resp: 'Phản hồi trong vài giờ, xử lý trong ngày làm việc', action: 'Mở ticket, xử lý theo hàng đợi, cập nhật khách hàng khi có tiến triển.' },
  4: { name: 'P4 - Thấp', tone: 'p4', resp: 'Xử lý trong vài ngày, gom vào bảo trì định kỳ', action: 'Ghi ticket, lên lịch, không cắt ngang việc quan trọng hơn.' },
};

export function PriorityMatrix() {
  const [i, setI] = useState(0);
  const [u, setU] = useState(0);
  const p = PRIORITY[i][u];
  const info = P_INFO[p];
  return (
    <div className={styles.widget}>
      <h4>Chọn mức ưu tiên sự cố (P1 đến P4)</h4>
      <p className={styles.help}>Ưu tiên = tác động x mức khẩn. Bấm một ô hoặc chọn hai mức bên dưới.</p>
      <div className={styles.grid3} role="group" aria-label="Ma trận tác động và mức khẩn">
        <span className={styles.corner}>Tác động \ Khẩn</span>
        {URGENCY.map((x) => <span key={x.label} className={styles.colHead}>{x.label}</span>)}
        {IMPACT.map((row, ri) => (
          <div key={row.label} className={styles.rowFrag}>
            <span className={styles.rowHead}>{row.label}</span>
            {URGENCY.map((_, ci) => {
              const v = PRIORITY[ri][ci];
              const on = ri === i && ci === u;
              return (
                <button key={ci} type="button" className={`${styles.cell} ${styles['t' + v]} ${on ? styles.on : ''}`} aria-pressed={on} aria-label={`Tác động ${row.label}, khẩn ${URGENCY[ci].label}: P${v}`} onClick={() => { setI(ri); setU(ci); }}>
                  P{v}
                </button>
              );
            })}
          </div>
        ))}
      </div>
      <div className={styles.row2}>
        <label className={styles.field}>
          <span>Tác động</span>
          <select value={i} onChange={(e) => setI(Number(e.target.value))}>
            {IMPACT.map((x, k) => <option key={x.label} value={k}>{x.label}</option>)}
          </select>
          <small>{IMPACT[i].hint}</small>
        </label>
        <label className={styles.field}>
          <span>Mức khẩn</span>
          <select value={u} onChange={(e) => setU(Number(e.target.value))}>
            {URGENCY.map((x, k) => <option key={x.label} value={k}>{x.label}</option>)}
          </select>
          <small>{URGENCY[u].hint}</small>
        </label>
      </div>
      <div className={`${styles.verdict} ${styles['v' + p]}`}>
        <strong>{info.name}</strong>
        <span>{info.resp}</span>
        <span>{info.action}</span>
      </div>
      <p className={styles.formula}>Thời gian cụ thể do hợp đồng (SLA) của từng nơi quyết định; các con số trên chỉ là mức thường gặp để học. Cách xếp ô trong ma trận cũng khác nhau giữa các tổ chức.</p>
    </div>
  );
}

/* ---------- Ma trận rủi ro 5 x 5 ---------- */

const LIKE = ['Hiếm', 'Ít', 'Có thể', 'Khá cao', 'Gần chắc'];
const SEV = ['Không đáng kể', 'Nhẹ', 'Vừa', 'Nặng', 'Thảm họa'];

function level(score: number) {
  if (score >= 15) return { key: 'crit', name: 'Rất cao', act: 'Không chấp nhận. Phải giảm rủi ro ngay, báo lãnh đạo, có chủ sở hữu và hạn xử lý rõ.' };
  if (score >= 10) return { key: 'high', name: 'Cao', act: 'Cần kế hoạch giảm rủi ro có thời hạn và theo dõi hàng tháng.' };
  if (score >= 5) return { key: 'med', name: 'Trung bình', act: 'Chấp nhận có điều kiện: có biện pháp kiểm soát và xem lại định kỳ.' };
  return { key: 'low', name: 'Thấp', act: 'Chấp nhận, ghi vào sổ rủi ro và rà soát hằng năm.' };
}

const EXAMPLES = [
  { text: 'Điểm hỏng đơn (SPOF) ở một ATS không có đường vòng', l: 2, s: 4 },
  { text: 'Ắc quy UPS quá tuổi, chưa kiểm tra nội trở', l: 3, s: 4 },
  { text: 'Mối nối tủ hạ thế lỏng, chưa chụp ảnh nhiệt', l: 3, s: 5 },
  { text: 'Cảm biến nhiệt một dãy rack bị trôi số đo', l: 4, s: 2 },
  { text: 'Nhà thầu làm việc không có MOP', l: 3, s: 3 },
  { text: 'Một nhà mạng duy nhất cho đường truyền ra ngoài', l: 2, s: 4 },
  { text: 'Lỗi gõ nhầm lệnh trên switch lõi', l: 3, s: 4 },
  { text: 'Nước rò từ ống chiller lên sàn nâng', l: 2, s: 4 },
];

export function RiskMatrix() {
  const [l, setL] = useState(3);
  const [s, setS] = useState(4);
  const score = l * s;
  const lv = level(score);
  return (
    <div className={styles.widget}>
      <h4>Ma trận rủi ro (khả năng x hậu quả)</h4>
      <p className={styles.help}>Điểm rủi ro = khả năng xảy ra (1 đến 5) x mức nghiêm trọng (1 đến 5). Hậu quả: 1 không đáng kể, 2 nhẹ, 3 vừa, 4 nặng, 5 thảm họa. Khả năng: 1 hiếm đến 5 gần chắc. Bấm vào ô hoặc chọn một ví dụ.</p>
      <div className={styles.grid5} role="group" aria-label="Ma trận rủi ro 5 nhân 5">
        <span className={styles.corner}>Khả năng \ Hậu quả</span>
        {SEV.map((x, k) => <span key={x} className={styles.colHead}>{k + 1}<small>{x}</small></span>)}
        {[5, 4, 3, 2, 1].map((li) => (
          <div key={li} className={styles.rowFrag5}>
            <span className={styles.rowHead}>{li}<small>{LIKE[li - 1]}</small></span>
            {[1, 2, 3, 4, 5].map((si) => {
              const sc = li * si;
              const on = li === l && si === s;
              return (
                <button key={si} type="button" className={`${styles.cell} ${styles['r' + level(sc).key]} ${on ? styles.on : ''}`} aria-pressed={on} aria-label={`Khả năng ${li}, hậu quả ${si}, điểm ${sc}`} onClick={() => { setL(li); setS(si); }}>
                  {sc}
                </button>
              );
            })}
          </div>
        ))}
      </div>
      <div className={styles.examples}>
        {EXAMPLES.map((e) => (
          <button key={e.text} type="button" className={styles.ex} aria-pressed={e.l === l && e.s === s} onClick={() => { setL(e.l); setS(e.s); }}>{e.text}</button>
        ))}
      </div>
      <div className={`${styles.verdict} ${styles['vr' + lv.key]}`}>
        <strong>Điểm {score}: mức {lv.name}</strong>
        <span>{lv.act}</span>
      </div>
      <p className={styles.formula}>Các ví dụ chỉ để minh họa cách chấm. Điểm số thật phải do người hiểu hệ thống và dữ liệu sự cố của chính cơ sở đó quyết định, và ngưỡng mức thay đổi theo chính sách của từng tổ chức.</p>
    </div>
  );
}

/* ---------- Máy tính RAID ---------- */

type RaidLevel = '0' | '1' | '5' | '6' | '10';
const RAID: Record<RaidLevel, { name: string; min: number; penalty: number; note: string }> = {
  '0': { name: 'RAID 0 (chia dải)', min: 2, penalty: 1, note: 'Nhanh nhưng không chịu được hỏng đĩa nào: mất một đĩa là mất toàn bộ. Không dùng cho dữ liệu quan trọng.' },
  '1': { name: 'RAID 1 (nhân bản)', min: 2, penalty: 2, note: 'Hai đĩa chứa cùng dữ liệu. Đơn giản và chắc, tốn một nửa dung lượng.' },
  '5': { name: 'RAID 5 (một đĩa chẵn lẻ)', min: 3, penalty: 4, note: 'Chịu được hỏng một đĩa. Khi dựng lại, các đĩa còn lại bị đọc nặng nên rủi ro hỏng thêm đĩa nữa tăng, đặc biệt với đĩa lớn.' },
  '6': { name: 'RAID 6 (hai đĩa chẵn lẻ)', min: 4, penalty: 6, note: 'Chịu được hỏng hai đĩa cùng lúc. Ghi chậm hơn RAID 5, thường chọn cho đĩa dung lượng lớn.' },
  '10': { name: 'RAID 10 (nhân bản rồi chia dải)', min: 4, penalty: 2, note: 'Hiệu năng ghi tốt, dựng lại nhanh. Chịu được hỏng một đĩa trong mỗi cặp; hỏng cả hai đĩa của một cặp là mất dữ liệu. Số đĩa phải chẵn.' },
};

export function RaidCalc() {
  const [lv, setLv] = useState<RaidLevel>('6');
  const [n, setN] = useState(8);
  const [tb, setTb] = useState(8);
  const spec = RAID[lv];
  const count = lv === '10' && n % 2 === 1 ? n - 1 : n;
  const valid = count >= spec.min;
  const usable = !valid ? 0 : lv === '0' ? count * tb : lv === '1' ? tb : lv === '5' ? (count - 1) * tb : lv === '6' ? (count - 2) * tb : (count / 2) * tb;
  const raw = count * tb;
  const tol = lv === '0' ? 'không chịu được' : lv === '1' ? `${count - 1} đĩa (mọi đĩa trừ một)` : lv === '5' ? '1 đĩa' : lv === '6' ? '2 đĩa' : '1 đĩa chắc chắn, tối đa một đĩa mỗi cặp';
  const f = (x: number) => x.toLocaleString('vi-VN', { maximumFractionDigits: 1 });
  return (
    <div className={styles.widget}>
      <h4>Máy tính dung lượng RAID</h4>
      <div className={styles.examples}>
        {(Object.keys(RAID) as RaidLevel[]).map((k) => (
          <button key={k} type="button" className={styles.ex} aria-pressed={lv === k} onClick={() => setLv(k)}>RAID {k}</button>
        ))}
      </div>
      <div className={styles.row2}>
        <label className={styles.field}><span>Số đĩa</span><input className={styles.num} type="number" min={2} max={64} value={n} onChange={(e) => setN(Math.max(2, Math.min(64, Number(e.target.value) || 2)))} /></label>
        <label className={styles.field}><span>Dung lượng mỗi đĩa (TB)</span><input className={styles.num} type="number" min={0.1} step={0.5} value={tb} onChange={(e) => setTb(Math.max(0.1, Number(e.target.value) || 0.1))} /></label>
      </div>
      {valid ? (
        <div className={`${styles.verdict} ${styles.v4}`}>
          <strong>{f(usable)} TB dùng được trên {f(raw)} TB thô ({f((usable / raw) * 100)}%)</strong>
          <span>Chịu được hỏng: {tol}. Hệ số phạt ghi (mỗi lần ghi nhỏ tốn khoảng) {spec.penalty} thao tác đĩa.</span>
          <span>{spec.note}</span>
        </div>
      ) : (
        <div className={`${styles.verdict} ${styles.v1}`}><strong>Cần ít nhất {spec.min} đĩa cho {spec.name}</strong></div>
      )}
      <p className={styles.formula}>RAID không phải sao lưu: nó chỉ chống hỏng đĩa, không chống xóa nhầm, mã độc tống tiền hay cháy cả tủ. Dung lượng thực còn giảm vì định dạng và đĩa dự phòng nóng (hot spare). Hệ số phạt ghi là con số kinh điển, hệ thống thật có bộ nhớ đệm nên thấp hơn.</p>
    </div>
  );
}

/* ---------- Máy tính TCO ---------- */

export function TcoCalc() {
  const [capex, setCapex] = useState(1200);
  const [itKw, setItKw] = useState(500);
  const [pueV, setPueV] = useState(1.5);
  const [price, setPrice] = useState(0.09);
  const [opex, setOpex] = useState(180);
  const [years, setYears] = useState(10);
  const energyYear = (itKw * pueV * 8760 * price) / 1000;
  const total = capex + (energyYear + opex) * years;
  const f = (x: number, d = 0) => x.toLocaleString('vi-VN', { maximumFractionDigits: d });
  const saved = (itKw * 0.1 * 8760 * price * years) / 1000;
  return (
    <div className={styles.widget}>
      <h4>Máy tính TCO (tổng chi phí sở hữu) của một cơ sở</h4>
      <div className={styles.row2}>
        <label className={styles.field}><span>CAPEX xây dựng và lắp đặt (nghìn USD)</span><input className={styles.num} type="number" min={0} value={capex} onChange={(e) => setCapex(Math.max(0, Number(e.target.value)))} /></label>
        <label className={styles.field}><span>Tải IT trung bình (kW)</span><input className={styles.num} type="number" min={0} value={itKw} onChange={(e) => setItKw(Math.max(0, Number(e.target.value)))} /></label>
        <label className={styles.field}><span>PUE</span><input className={styles.num} type="number" min={1} step={0.05} value={pueV} onChange={(e) => setPueV(Math.max(1, Number(e.target.value) || 1))} /></label>
        <label className={styles.field}><span>Giá điện (USD mỗi kWh)</span><input className={styles.num} type="number" min={0} step={0.01} value={price} onChange={(e) => setPrice(Math.max(0, Number(e.target.value)))} /></label>
        <label className={styles.field}><span>OPEX khác mỗi năm (nghìn USD: nhân sự, bảo trì, thuê, bảo hiểm)</span><input className={styles.num} type="number" min={0} value={opex} onChange={(e) => setOpex(Math.max(0, Number(e.target.value)))} /></label>
        <label className={styles.field}><span>Số năm tính</span><input className={styles.num} type="number" min={1} max={30} value={years} onChange={(e) => setYears(Math.max(1, Math.min(30, Number(e.target.value) || 1)))} /></label>
      </div>
      <div className={`${styles.verdict} ${styles.v4}`}>
        <strong>TCO {years} năm: {f(total)} nghìn USD</strong>
        <span>Tiền điện mỗi năm: {f(energyYear)} nghìn USD ({f((energyYear / (energyYear + opex)) * 100)}% OPEX). CAPEX chiếm {f((capex / total) * 100)}% TCO.</span>
        <span>Giảm PUE đi 0,1 tiết kiệm khoảng {f(saved)} nghìn USD trong {years} năm.</span>
      </div>
      <p className={styles.formula}>Tiền điện = tải IT x PUE x 8.760 giờ x giá điện. Các số mặc định chỉ là ví dụ minh họa, không phải số liệu thị trường; ví dụ này bỏ qua chiết khấu, thay thiết bị và lạm phát. Với data center, điện thường là khoản OPEX lớn nhất, nên PUE ảnh hưởng thẳng vào TCO.</p>
    </div>
  );
}

/* ---------- Bảng thuật ngữ tra cứu ---------- */

export function GlossaryBox() {
  const [q, setQ] = useState('');
  const [area, setArea] = useState<GlossaryArea | 'Tất cả'>('Tất cả');
  const norm = (s: string) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd');
  const nq = norm(q.trim());
  const list = GLOSSARY.filter((t) => (area === 'Tất cả' || t.area === area) && (nq === '' || norm(`${t.term} ${t.en} ${t.vi}`).includes(nq)));
  return (
    <div className={styles.widget}>
      <h4>Tra cứu thuật ngữ ({GLOSSARY.length} mục)</h4>
      <label className={styles.field}>
        <span>Gõ một từ (không cần dấu)</span>
        <input className={styles.num} type="search" value={q} placeholder="ví dụ: ups, dự phòng, rpo" onChange={(e) => setQ(e.target.value)} />
      </label>
      <div className={styles.examples}>
        {(['Tất cả', ...GLOSSARY_AREAS] as const).map((a) => (
          <button key={a} type="button" className={styles.ex} aria-pressed={area === a} onClick={() => setArea(a)}>{a}</button>
        ))}
      </div>
      <p className={styles.help}>{list.length} kết quả</p>
      <dl className={styles.gloss}>
        {list.map((t) => (
          <div key={t.term} className={styles.glossItem}>
            <dt>{t.term} <small>{t.en}</small></dt>
            <dd>{t.vi} <span className={styles.tag}>{t.area}</span></dd>
          </div>
        ))}
      </dl>
      {list.length === 0 && <p className={styles.formula}>Không có mục nào khớp. Thử gõ ngắn hơn hoặc chọn "Tất cả".</p>}
    </div>
  );
}

/* ---------- Lịch bảo trì phòng ngừa theo thiết bị ---------- */

interface PmEquip { id: string; name: string; tasks: { freq: string; items: string[] }[]; note: string }

const PM_DATA: PmEquip[] = [
  { id: 'ups', name: 'UPS và ắc quy', note: 'Ắc quy là bộ phận hay hỏng nhất; kiểm tra nội trở và nhiệt độ có hệ thống.', tasks: [
    { freq: 'Hằng ngày / mỗi ca', items: ['Xem đèn và màn hình: chế độ, tải %, cảnh báo', 'Nghe và ngửi: tiếng ồn quạt, mùi cháy, mùi axit', 'Nhiệt độ phòng ắc quy trong dải'] },
    { freq: 'Hằng tháng', items: ['Điện áp tổng dãy ắc quy khi nổi (float)', 'Kiểm tra mắt: phồng, rò, ăn mòn cực', 'Ghi lại log sự kiện'] },
    { freq: 'Hằng quý hoặc nửa năm', items: ['Đo nội trở hoặc điện dẫn từng bình, so xu hướng', 'Siết lại đầu nối theo mô-men, soi nhiệt (thermography)', 'Vệ sinh bụi và thay lọc'] },
    { freq: 'Hằng năm', items: ['Kiểm tra bảo trì của hãng, thử chuyển bypass có kế hoạch', 'Thử xả ắc quy theo kế hoạch nếu chính sách yêu cầu', 'Cập nhật firmware theo thay đổi được duyệt'] },
  ] },
  { id: 'gen', name: 'Máy phát điện', note: 'Máy phát hay hỏng vì ít chạy: thử có tải là bắt buộc, không chỉ chạy không tải.', tasks: [
    { freq: 'Hằng tuần', items: ['Kiểm tra mức dầu, nước làm mát, nhiên liệu', 'Xem ắc quy khởi động, bộ sạc', 'Chạy thử theo lịch (có hoặc không tải)'] },
    { freq: 'Hằng tháng', items: ['Chạy có tải đủ lâu để đạt nhiệt độ làm việc', 'Kiểm tra rò rỉ, dây curoa, ống mềm', 'Ghi giờ chạy'] },
    { freq: 'Hằng quý', items: ['Lấy mẫu và kiểm tra chất lượng nhiên liệu, xả nước đáy bồn', 'Kiểm tra hệ thống sấy máy, bộ điều khiển'] },
    { freq: 'Hằng năm', items: ['Thay dầu, lọc theo giờ chạy hoặc thời gian', 'Thử tải bằng load bank theo kế hoạch', 'Thử ATS cùng máy phát'] },
  ] },
  { id: 'ats', name: 'ATS và tủ điện', note: 'Thao tác tủ điện có rủi ro hồ quang: chỉ người có thẩm quyền, theo LOTO và giấy phép.', tasks: [
    { freq: 'Hằng tháng', items: ['Xem đèn nguồn, vị trí, cảnh báo trên bộ điều khiển', 'Soi mắt qua cửa sổ nếu có'] },
    { freq: 'Hằng quý hoặc nửa năm', items: ['Soi nhiệt các mối nối khi có tải', 'Thử chuyển nguồn theo kế hoạch'] },
    { freq: 'Hằng năm', items: ['Siết đầu nối, vệ sinh khi cắt điện có kế hoạch', 'Kiểm tra bộ truyền động, thử rơ le bảo vệ', 'Đối chiếu cài đặt bảo vệ với sơ đồ chọn lọc'] },
  ] },
  { id: 'chiller', name: 'Chiller và bơm', note: 'Xu hướng (nhiệt độ, áp suất, dòng điện) có giá trị hơn một lần đo lẻ.', tasks: [
    { freq: 'Hằng ngày / mỗi ca', items: ['Ghi nhiệt độ cấp và hồi, áp suất, dòng máy nén', 'Nghe và rung bất thường ở bơm, máy nén', 'Báo động trên BMS'] },
    { freq: 'Hằng tháng', items: ['Kiểm tra rò rỉ nước, gioăng bơm', 'Kiểm tra lọc Y, chênh áp bộ lọc', 'Xem mức dầu máy nén'] },
    { freq: 'Hằng quý', items: ['Phân tích nước (độ cứng, ăn mòn, vi sinh) cho vòng giải nhiệt', 'Vệ sinh dàn ngưng hoặc kiểm tra đóng cặn'] },
    { freq: 'Hằng năm', items: ['Bảo trì lớn theo hãng: phân tích dầu, kiểm tra điện, kiểm tra an toàn', 'Thử chuyển đổi chạy và dự phòng bơm'] },
  ] },
  { id: 'crah', name: 'CRAH / CRAC', note: 'Bộ lọc và cảm biến nhiệt độ ẩm là hai thứ dễ bị bỏ quên.', tasks: [
    { freq: 'Hằng tháng', items: ['Thay hoặc vệ sinh lọc gió theo chênh áp', 'Kiểm tra quạt: tiếng ồn, rung, dòng', 'Xem khay nước, bơm nước ngưng, cảm biến rò'] },
    { freq: 'Hằng quý', items: ['Kiểm tra van nước, bộ điều khiển', 'Hiệu chuẩn cảm biến nhiệt độ và độ ẩm'] },
    { freq: 'Hằng năm', items: ['Kiểm tra vòng bi quạt, dây curoa, ép chặt đầu nối điện', 'Thử dự phòng: tắt một máy, xem máy khác nhận tải'] },
  ] },
  { id: 'fire', name: 'Báo cháy và chữa cháy', note: 'Quy định kiểm định do cơ quan phòng cháy chữa cháy; luôn theo quy định địa phương.', tasks: [
    { freq: 'Hằng ngày / mỗi ca', items: ['Bảng báo cháy ở trạng thái bình thường, không lỗi', 'Lối thoát hiểm thông thoáng'] },
    { freq: 'Hằng tháng', items: ['Kiểm tra bình khí, áp suất, niêm chì', 'Thử còi đèn báo theo kế hoạch'] },
    { freq: 'Hằng năm', items: ['Kiểm định đầu báo, hệ thống VESDA, van pre-action bởi đơn vị có chứng chỉ', 'Diễn tập sơ tán và phản ứng báo cháy'] },
  ] },
];

export function PmPlanner() {
  const [sel, setSel] = useState('ups');
  const e = PM_DATA.find((x) => x.id === sel) ?? PM_DATA[0]!;
  return (
    <div className={styles.widget}>
      <h4>Lịch bảo trì phòng ngừa theo thiết bị</h4>
      <div className={styles.examples}>
        {PM_DATA.map((x) => (
          <button key={x.id} type="button" className={styles.ex} aria-pressed={sel === x.id} onClick={() => setSel(x.id)}>{x.name}</button>
        ))}
      </div>
      <div className={styles.pmGrid}>
        {e.tasks.map((t) => (
          <section key={t.freq} className={styles.pmCol}>
            <h5>{t.freq}</h5>
            <ul>{t.items.map((i) => <li key={i}>{i}</li>)}</ul>
          </section>
        ))}
      </div>
      <p className={styles.verdict}>{e.note}</p>
      <p className={styles.help}>Chu kỳ ở đây là mẫu tham khảo phổ biến. Lịch thật theo khuyến nghị của hãng, tuổi thiết bị, điều kiện vận hành và hợp đồng. Không tự mở thiết bị có điện khi chưa được phép.</p>
    </div>
  );
}

/* ---------- Lập kế hoạch một rack: U, điện, nhiệt, tải trọng ---------- */

interface RackItem { id: string; name: string; u: number; kw: number; kg: number }
const RACK_ITEMS: RackItem[] = [
  { id: 'srv1', name: 'Máy chủ 1U', u: 1, kw: 0.35, kg: 15 },
  { id: 'srv2', name: 'Máy chủ 2U', u: 2, kw: 0.6, kg: 25 },
  { id: 'gpu', name: 'Máy chủ GPU 4U', u: 4, kw: 4, kg: 50 },
  { id: 'sto', name: 'Lưu trữ 2U', u: 2, kw: 0.5, kg: 30 },
  { id: 'tor', name: 'Switch ToR 1U', u: 1, kw: 0.2, kg: 8 },
  { id: 'pp', name: 'Patch panel 1U', u: 1, kw: 0, kg: 2 },
];

export function RackPlanner() {
  const [count, setCount] = useState<Record<string, number>>({ srv1: 10, srv2: 4, tor: 2, pp: 2 });
  const [feedKw, setFeedKw] = useState(8);
  const [rackU, setRackU] = useState(42);
  const change = (id: string, d: number) => setCount((c) => ({ ...c, [id]: Math.max(0, (c[id] ?? 0) + d) }));
  const used = RACK_ITEMS.reduce((n, i) => n + i.u * (count[i.id] ?? 0), 0);
  const kw = RACK_ITEMS.reduce((n, i) => n + i.kw * (count[i.id] ?? 0), 0);
  const kg = RACK_ITEMS.reduce((n, i) => n + i.kg * (count[i.id] ?? 0), 0);
  const pctFeed = (kw / feedKw) * 100;
  const cells: { key: number; cls: string }[] = [];
  RACK_ITEMS.forEach((it, idx) => {
    for (let n = 0; n < (count[it.id] ?? 0); n++) for (let u = 0; u < it.u; u++) cells.push({ key: cells.length, cls: styles[`rc${idx}`] ?? '' });
  });
  const over = used > rackU;
  let verdict = 'Còn chỗ và còn biên: cấu hình hợp lý.';
  let cls = styles.verdictOk;
  if (over) { verdict = `Quá ${used - rackU}U so với rack: không lắp hết được.`; cls = styles.verdictBad; }
  else if (pctFeed > 100) { verdict = 'Vượt công suất của một nhánh: nếu nhánh còn lại mất thì quá tải, rack không còn dự phòng nguồn.'; cls = styles.verdictBad; }
  else if (pctFeed > 80) { verdict = 'Trên 80 phần trăm công suất một nhánh: rất ít biên, dễ nhảy cầu dao khi một nhánh mất.'; cls = styles.verdictWarn; }
  else if (used > rackU * 0.85) { verdict = 'Rack gần đầy U: khó thêm thiết bị, cần chỗ cho tấm che trống và quản lý cáp.'; cls = styles.verdictWarn; }
  return (
    <div className={styles.widget}>
      <h4>Lập kế hoạch một rack</h4>
      <div className={styles.rackLayout}>
        <div className={styles.rackBox} aria-label={`Rack ${rackU}U đang dùng ${used}U`}>
          {Array.from({ length: Math.max(rackU, used) }, (_, i) => {
            const c = cells[i];
            return <span key={i} className={`${styles.rackCell} ${c ? c.cls : ''} ${i >= rackU ? styles.rackOver : ''}`} />;
          })}
        </div>
        <div className={styles.rackCtl}>
          {RACK_ITEMS.map((it, idx) => (
            <div key={it.id} className={styles.rackRow}>
              <span className={`${styles.swatch} ${styles[`rc${idx}`] ?? ''}`} aria-hidden="true" />
              <span className={styles.rackName}>{it.name} <small>{it.kw} kW, {it.kg} kg</small></span>
              <button type="button" className={styles.ex} onClick={() => change(it.id, -1)} aria-label={`Bớt ${it.name}`}>-</button>
              <output>{count[it.id] ?? 0}</output>
              <button type="button" className={styles.ex} onClick={() => change(it.id, 1)} aria-label={`Thêm ${it.name}`}>+</button>
            </div>
          ))}
          <div className={styles.rackRow}>
            <label className={styles.rackName} htmlFor="rk-u">Chiều cao rack (U)</label>
            <select id="rk-u" className={styles.num} value={rackU} onChange={(e) => setRackU(Number(e.target.value))}>
              {[24, 42, 45, 48].map((v) => <option key={v} value={v}>{v}U</option>)}
            </select>
          </div>
          <div className={styles.rackRow}>
            <label className={styles.rackName} htmlFor="rk-kw">Công suất mỗi nhánh A hoặc B (kW)</label>
            <select id="rk-kw" className={styles.num} value={feedKw} onChange={(e) => setFeedKw(Number(e.target.value))}>
              {[3, 5, 8, 12, 17, 22].map((v) => <option key={v} value={v}>{v} kW</option>)}
            </select>
          </div>
        </div>
      </div>
      <div className={`${styles.verdict} ${cls}`}>
        <strong>{used}/{rackU}U · {kw.toFixed(1)} kW ({Math.round(pctFeed)}% một nhánh) · {kg} kg</strong>
        <p>{verdict}</p>
        <p>Nhiệt cần mang đi: khoảng {kw.toFixed(1)} kW, tức {(kw / 3.517).toFixed(2)} RT, khoảng {Math.round(kw * 3412).toLocaleString('vi-VN')} BTU/h, lưu lượng gió gần đúng {Math.round(kw * 160)} đến {Math.round(kw * 200)} CFM.</p>
      </div>
      <p className={styles.help}>Công suất các máy là số minh họa. Rack nguồn kép: tải tổng phải chịu được bởi một nhánh duy nhất khi nhánh kia mất. Quy tắc "không quá 80 phần trăm" là thông lệ cho tải liên tục, đối chiếu tiêu chuẩn và thiết bị của nơi bạn làm. Tải trọng sàn và rack cũng có giới hạn riêng.</p>
    </div>
  );
}
