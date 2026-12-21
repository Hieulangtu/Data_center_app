import { useState } from 'react';
import s from './Sim.module.css';

/* =====================================================================
   1. Nghiệm thu từng bậc: từ yêu cầu đến thử tích hợp
   ===================================================================== */
interface Step {
  tag: string;
  title: string;
  what: string;
  who: string;
  tests: string[];
  finds: string;
  handoff: string;
}

const STEPS: Step[] = [
  {
    tag: 'Từ đầu', title: 'Yêu cầu và thiết kế',
    what: 'Chủ đầu tư viết điều họ cần hệ thống làm được (yêu cầu của chủ đầu tư, tiếng Anh là OPR). Đội thiết kế trả lời bằng tài liệu giải thích thiết kế đáp ứng thế nào (cơ sở thiết kế, BoD). Người phụ trách nghiệm thu soát xem hai thứ có khớp nhau không.',
    who: 'Chủ đầu tư, đội thiết kế, người phụ trách nghiệm thu (commissioning authority, CxA).',
    tests: ['Không thử thiết bị: đây là bước đọc và đối chiếu tài liệu', 'Thiết kế có đáp ứng mức sẵn sàng, mật độ tải, yêu cầu bảo trì không ngừng dịch vụ?'],
    finds: 'Thiết kế không đạt yêu cầu ngay từ giấy, ví dụ chỉ có một đường cấp trong khi yêu cầu là bảo trì không ngừng. Sửa lúc này gần như chỉ tốn công đọc.',
    handoff: 'Bộ yêu cầu và thiết kế, làm "thước đo" để mọi bước sau đối chiếu.',
  },
  {
    tag: 'Bậc 1', title: 'Thử tại nhà máy (factory acceptance test)',
    what: 'Thiết bị lớn được thử ngay tại xưởng của hãng, có người của chủ đầu tư hoặc đơn vị nghiệm thu chứng kiến, trước khi vận chuyển.',
    who: 'Hãng sản xuất, nhà thầu, người chứng kiến của chủ đầu tư.',
    tests: ['Thử thông số định mức, thử tải, thử các chế độ bảo vệ tại xưởng', 'Kiểm tra đúng model, cấu hình và tùy chọn đã đặt'],
    finds: 'Thiết bị lệch thông số, cấu hình sai, lỗi lắp ráp. Sửa tại xưởng rẻ và nhanh hơn rất nhiều so với sửa khi đã vào phòng máy.',
    handoff: 'Báo cáo thử nghiệm của từng thiết bị.',
  },
  {
    tag: 'Bậc 2', title: 'Giao hàng và lắp đặt',
    what: 'Xác nhận thiết bị đến đúng, nguyên vẹn và được lắp đặt đúng bản vẽ, đúng vị trí, đúng đấu nối.',
    who: 'Nhà thầu lắp đặt, người nghiệm thu, chủ đầu tư.',
    tests: ['Đối chiếu số seri, model, hư hại khi vận chuyển', 'Vị trí, cân bằng, mô-men siết, đấu pha, nhãn, đường ống và cáp theo bản vẽ'],
    finds: 'Sai vị trí, thiếu phụ kiện, đấu nhầm, nhãn sai, không chừa chỗ bảo trì.',
    handoff: 'Danh sách kiểm tra lắp đặt đã ký, ảnh chụp, bản vẽ cập nhật.',
  },
  {
    tag: 'Bậc 3', title: 'Kiểm tra trước chức năng và khởi động',
    what: 'Từng thiết bị và hệ thống con được kiểm tra sẵn sàng rồi cấp điện, khởi động lần đầu, thường do kỹ sư của hãng thực hiện.',
    who: 'Kỹ sư khởi động của hãng, nhà thầu, người nghiệm thu.',
    tests: ['Chiều quay động cơ, đo cách điện, kiểm cài đặt bảo vệ', 'Mỗi điểm giám sát đúng tên và đúng thiết bị (kiểm từng điểm đến màn hình), cảnh báo đến được màn hình NOC'],
    finds: 'Sai chiều quay, điểm BMS gắn nhầm tên, cài đặt bảo vệ mặc định chưa đúng thiết kế, thiếu liên động.',
    handoff: 'Biên bản khởi động, bảng cài đặt chính thức, danh sách điểm giám sát đã kiểm.',
  },
  {
    tag: 'Bậc 4', title: 'Thử chức năng từng hệ thống',
    what: 'Mỗi hệ thống (điện, lạnh, giám sát, báo cháy) được thử riêng ở nhiều điều kiện và tải, kể cả các tình huống hỏng của chính nó. Chưa có tải IT thật nên dùng tải giả (load bank).',
    who: 'Đội nghiệm thu, nhà thầu từng hệ thống, hãng, và nên có người vận hành tham gia.',
    tests: ['Máy phát: chạy các mức tải, tải phản kháng, chuyển ATS, thời gian nhận tải', 'UPS: chuyển chế độ, thử tải, xả ắc quy để lập số liệu gốc', 'Lạnh: tải nhiệt giả, thử hỏng một bơm hoặc một chiller, kiểm tra tự chuyển sang máy dự phòng', 'Giám sát: mô phỏng từng cảnh báo đến màn hình'],
    finds: 'Bảo vệ không cắt đúng ngưỡng, thời gian chuyển nguồn vượt quy định, máy dự phòng không tự vào, cảnh báo không đến NOC.',
    handoff: 'Số liệu cơ sở (baseline): dòng, nhiệt độ, áp suất, thời gian chuyển nguồn. Đây là thứ NOC so sánh nhiều năm sau.',
  },
  {
    tag: 'Bậc 5', title: 'Thử tích hợp toàn hệ thống (IST)',
    what: 'Cả hệ thống chạy cùng nhau, rồi cố ý gây sự cố thật theo kịch bản: mất lưới, mất một UPS, hỏng một chiller, mất mạng giám sát. Câu hỏi: các phần đã đạt riêng lẻ có phối hợp đúng khi có sự cố không?',
    who: 'Toàn bộ các đội, kể cả vận hành và NOC, có người chỉ huy và kịch bản được duyệt trước.',
    tests: ['Mất lưới khi đang có tải: máy phát khởi động, ATS chuyển, UPS đỡ, chiller tự chạy lại', 'Hỏng từng thành phần trong kịch bản của mức sẵn sàng mục tiêu', 'Kiểm tra NOC nhận đúng cảnh báo và đội trực làm đúng quy trình'],
    finds: 'Các hệ thống đạt riêng lẻ nhưng phối hợp sai: ví dụ ATS chuyển đúng nhưng chiller không tự khởi động lại, hoặc CRAH nằm sai nguồn.',
    handoff: 'Báo cáo IST, danh sách tồn đọng, bài học cập nhật vào runbook. Đây là lúc đội vận hành thấy hệ thống phản ứng thật.',
  },
];

const SHORT = ['Yêu cầu, thiết kế', 'Nhà máy (FAT)', 'Giao hàng, lắp đặt', 'Trước chức năng', 'Từng hệ thống', 'Tích hợp (IST)'];

export function CxLadder() {
  const [i, setI] = useState(0);
  const st = STEPS[i]!;
  const W = 150;
  return (
    <div className={s.sim}>
      <div className={s.head}>
        <h4>Nghiệm thu từng bậc: từ yêu cầu đến thử tích hợp</h4>
        <p>Chọn một bậc để xem người ta thử gì, ai làm, thường tìm ra lỗi gì, và NOC nhận được gì. Cách đánh số bậc khác nhau theo từng hướng dẫn và từng dự án.</p>
      </div>
      <div className={s.stage}>
        <svg viewBox="0 0 1040 280" className={s.svg} role="group" aria-label="Sáu bậc nghiệm thu, càng về sau càng gần vận hành thật và chi phí sửa lỗi càng cao">
          {STEPS.map((x, k) => {
            const h = 60 + k * 28;
            const xx = 30 + k * 165;
            const on = k === i;
            return (
              <g key={x.tag} className={s.nodeBtn} tabIndex={0} role="button" aria-label={`${x.tag}: ${x.title}`} aria-pressed={on} onClick={() => setI(k)} onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setI(k); } }}>
                <rect className={s.nodeBox} x={xx} y={250 - h} width={W} height={h} rx="10" fill={on ? 'var(--primary)' : 'var(--surface)'} stroke={on ? 'var(--primary-hi)' : 'var(--line-strong)'} />
                <text x={xx + W / 2} y={250 - h + 26} className={s.tLabel} style={{ fill: on ? '#fff' : 'var(--ink)' }}>{x.tag}</text>
                <text x={xx + W / 2} y={250 - h + 46} className={s.tSub} style={{ fill: on ? '#fff' : 'var(--ink-soft)', fontSize: 11 }}>{SHORT[k]}</text>
              </g>
            );
          })}
          <text x="30" y="272" className={s.tTiny}>Càng sang phải: càng gần vận hành thật, nhưng một lỗi tìm ra ở đó càng tốn kém và mất thời gian để sửa (xu hướng minh họa, không phải số đo).</text>
        </svg>
      </div>
      <div className={s.controls} role="group" aria-label="Chọn bậc nghiệm thu">
        {STEPS.map((x, k) => (<button key={x.tag} type="button" className={s.pill} aria-pressed={i === k} onClick={() => setI(k)}>{x.tag}</button>))}
      </div>
      <div className={s.card} aria-live="polite">
        <h5>{st.tag}: {st.title}</h5>
        <dl>
          <div><dt>Là gì</dt><dd>{st.what}</dd></div>
          <div><dt>Ai làm</dt><dd>{st.who}</dd></div>
          <div><dt>Thử gì</dt><dd><ul style={{ paddingLeft: '1.2rem', listStyle: 'disc', display: 'grid', gap: '0.25rem' }}>{st.tests.map((t) => <li key={t}>{t}</li>)}</ul></dd></div>
          <div><dt>Thường tìm ra</dt><dd>{st.finds}</dd></div>
          <div><dt>NOC nhận được</dt><dd>{st.handoff}</dd></div>
        </dl>
      </div>
      <p className={s.slider} style={{ paddingBottom: 'var(--space-4)', color: 'var(--ink-faint)', fontSize: 'var(--step--1)' }}>Bậc 1 đến 5 theo cách chia phổ biến trong ngành data center, trong đó bậc 1 là thử tại nhà máy và bậc 5 là thử tích hợp. Một số nơi chia từ bậc 0 hoặc thêm bậc 6, 7 (vận hành thử, sẵn sàng vận hành). Đối chiếu với đặc tả nghiệm thu của dự án thật.</p>
    </div>
  );
}

/* =====================================================================
   2. Ai chịu trách nhiệm khi thiết bị hỏng: bảo hành, bảo trì, chủ sở hữu
   ===================================================================== */
type FType = 'install' | 'factory' | 'wear' | 'misuse';
const FT: { id: FType; label: string; eg: string }[] = [
  { id: 'install', label: 'Lỗi thi công, lắp đặt', eg: 'Đấu nối lỏng, đường ống rò mối nối, bắt vít không đủ lực' },
  { id: 'factory', label: 'Lỗi sản xuất thiết bị', eg: 'Bo mạch hỏng sớm, quạt kẹt do lỗi chế tạo' },
  { id: 'wear', label: 'Hao mòn thông thường', eg: 'Lọc, dây curoa, quạt hết tuổi thọ, ắc quy lão hóa theo thời gian' },
  { id: 'misuse', label: 'Vận hành sai hoặc ngoài thông số', eg: 'Phòng quá nóng, điện áp ngoài dải, người không được ủy quyền mở máy' },
];

interface Decision { who: string; tone: 'ok' | 'warn' | 'bad'; do: string; note: string }

function decide(t: FType, m: number, dlp: number, mw: number, ext: boolean, pm: boolean): Decision {
  const inDlp = m <= dlp;
  const inMw = m <= mw;
  const inExt = ext && m > mw && m <= 60;
  const pmNote = pm
    ? 'Có hợp đồng bảo trì: đội bảo trì tới xử lý theo thời gian đáp ứng trong hợp đồng. Ai trả tiền phụ tùng và nhân công thì do loại hợp đồng và điều khoản bảo hành quyết định, đừng giả định.'
    : 'Không có hợp đồng bảo trì: bạn phải tự gọi và trả công theo từng lần, và không có cam kết thời gian đáp ứng.';
  if (t === 'install') {
    if (inDlp) return { who: 'Nhà thầu thi công, trong thời hạn bảo hành công trình', tone: 'ok', do: 'Ghi nhận bằng văn bản (ticket, ảnh, thời điểm), thông báo nhà thầu theo đầu mối trong hợp đồng, yêu cầu khắc phục và theo dõi đến khi đóng. Giữ bằng chứng lỗi do thi công chứ không do vận hành.', note: pmNote };
    return { who: 'Thường là chủ sở hữu, vì đã hết thời hạn bảo hành công trình', tone: 'warn', do: 'Xem lại hợp đồng và biên bản nghiệm thu: lỗi ẩn khuất hoặc điều khoản đặc biệt có thể còn hiệu lực. Nếu không, lên kế hoạch sửa và chi phí.', note: pmNote };
  }
  if (t === 'factory') {
    if (inMw || inExt) return { who: inMw ? 'Hãng sản xuất, trong thời hạn bảo hành của hãng' : 'Hãng, theo hợp đồng bảo hành mở rộng', tone: 'ok', do: 'Mở ticket với hãng hoặc nhà thầu theo đường dây ghi trong hợp đồng; chuẩn bị số seri, model, thời điểm lắp, nhật ký lỗi và ảnh chụp. Hỏi số yêu cầu bảo hành (RMA) nếu phải gửi trả.', note: pmNote };
    return { who: 'Chủ sở hữu, vì hết bảo hành của hãng', tone: 'warn', do: 'Thiết bị đã hết bảo hành nên sửa hoặc thay bằng chi phí của chủ sở hữu. Đây là lý do CMDB phải theo dõi ngày hết bảo hành để kịp quyết định mua bảo hành mở rộng hoặc thay mới.', note: pmNote };
  }
  if (t === 'wear') {
    return { who: 'Chủ sở hữu (ngân sách bảo trì và thay thế)', tone: 'warn', do: 'Vật tư tiêu hao và hao mòn bình thường thường nằm ngoài bảo hành. Một số hạng mục như ắc quy có điều khoản bảo hành riêng theo thời gian hoặc dung lượng: đọc điều khoản đó và kiểm tra có đủ hồ sơ bảo trì và nhiệt độ môi trường.', note: pmNote };
  }
  return { who: 'Chủ sở hữu; bảo hành có thể bị từ chối', tone: 'bad', do: 'Hãng có thể từ chối nếu thấy thiết bị chạy ngoài điều kiện cho phép, bảo trì sai lịch hoặc bị can thiệp trái phép. Lưu nhật ký môi trường và hồ sơ bảo trì để chứng minh nếu cần tranh luận, và chỉ để người được ủy quyền làm việc trên thiết bị.', note: pmNote };
}

const bar = (x1: number, x2: number) => ({ x: 210 + (x1 / 60) * 790, w: ((x2 - x1) / 60) * 790 });

export function WarrantyWho() {
  const [month, setMonth] = useState(10);
  const [ft, setFt] = useState<FType>('factory');
  const [dlp, setDlp] = useState(12);
  const [mw, setMw] = useState(24);
  const [ext, setExt] = useState(false);
  const [pm, setPm] = useState(true);
  const d = decide(ft, month, dlp, mw, ext, pm);
  const cur = FT.find((x) => x.id === ft)!;
  const row = (y: number, label: string, x1: number, x2: number, color: string) => {
    const b = bar(x1, x2);
    return (
      <g key={label}>
        <text x="196" y={y + 14} className={s.tSub} style={{ textAnchor: 'end' }}>{label}</text>
        <rect x={b.x} y={y} width={Math.max(0, b.w)} height={20} rx="5" fill={color} opacity="0.85" />
      </g>
    );
  };
  const mx = 210 + (month / 60) * 790;
  return (
    <div className={s.sim}>
      <div className={s.head}>
        <h4>Ai chịu trách nhiệm khi thiết bị hỏng</h4>
        <p>Bảo hành công trình, bảo hành của hãng, bảo hành mở rộng và hợp đồng bảo trì là bốn thứ khác nhau, chồng lên nhau theo thời gian. Kéo thời điểm hỏng và chọn loại lỗi để xem bên nào thường là bên phải xử lý.</p>
      </div>
      <div className={s.stage}>
        <svg viewBox="0 0 1040 250" className={s.svg} role="img" aria-label={`Dòng thời gian bảo hành. Lỗi xảy ra ở tháng ${month}.`}>
          {[0, 12, 24, 36, 48, 60].map((t) => (
            <g key={t}>
              <line x1={210 + (t / 60) * 790} x2={210 + (t / 60) * 790} y1="20" y2="190" stroke="var(--line)" />
              <text x={210 + (t / 60) * 790} y="210" className={s.tTiny} textAnchor="middle">{t === 0 ? 'nghiệm thu' : `tháng ${t}`}</text>
            </g>
          ))}
          {row(30, 'Bảo hành công trình', 0, dlp, 'var(--power)')}
          {row(65, 'Bảo hành của hãng', 0, mw, 'var(--cooling)')}
          {ext && row(100, 'Bảo hành mở rộng', mw, 60, 'var(--network)')}
          {pm && row(135, 'Hợp đồng bảo trì', 0, 60, 'var(--primary-hi)')}
          <line x1={mx} x2={mx} y1="14" y2="192" stroke="var(--alert)" strokeWidth="3" />
          <path d={`M${mx - 7} 10 h14 l-7 10 z`} fill="var(--alert)" />
          <text x={Math.min(mx + 10, 940)} y="26" className={s.tSub} style={{ fill: 'var(--alert)', fontWeight: 700, textAnchor: mx > 900 ? 'end' : 'start' }}>hỏng ở tháng {month}</text>
        </svg>
      </div>
      <div className={s.slider}>
        <label>Thiết bị hỏng ở tháng thứ: <strong>{month}</strong>
          <input type="range" min={0} max={60} step={1} value={month} onChange={(e) => setMonth(Number(e.target.value))} aria-label="Tháng xảy ra lỗi kể từ ngày nghiệm thu" />
        </label>
      </div>
      <div className={s.controls} role="group" aria-label="Loại lỗi">
        {FT.map((x) => (<button key={x.id} type="button" className={s.pill} aria-pressed={ft === x.id} onClick={() => setFt(x.id)}>{x.label}</button>))}
      </div>
      <div className={s.controls} role="group" aria-label="Điều khoản hợp đồng">
        <button type="button" className={s.pill} onClick={() => setDlp(dlp === 12 ? 24 : 12)}>Bảo hành công trình: {dlp} tháng (bấm để đổi)</button>
        <button type="button" className={s.pill} onClick={() => setMw(mw === 12 ? 24 : mw === 24 ? 36 : 12)}>Bảo hành hãng: {mw} tháng (bấm để đổi)</button>
        <button type="button" className={s.pill} aria-pressed={ext} onClick={() => setExt((v) => !v)}>Bảo hành mở rộng đến tháng 60</button>
        <button type="button" className={s.pill} aria-pressed={pm} onClick={() => setPm((v) => !v)}>Có hợp đồng bảo trì</button>
      </div>
      <div className={`${s.verdict} ${d.tone === 'ok' ? s.vOk : d.tone === 'bad' ? s.vBad : s.vWarn}`} aria-live="polite">
        {d.who}
        <span>Ví dụ loại lỗi này: {cur.eg}.</span>
      </div>
      <div className={s.body}>
        <div><h5>Việc cần làm</h5><p>{d.do}</p></div>
        <div><h5>Hợp đồng bảo trì thì sao</h5><p>{d.note}</p></div>
      </div>
      <p className={s.slider} style={{ paddingBottom: 'var(--space-4)', color: 'var(--ink-faint)', fontSize: 'var(--step--1)' }}>Đây là mô hình để hiểu cách các lớp bảo hành chồng nhau, không phải tư vấn pháp lý. Thời hạn (12, 24, 36 tháng) chỉ là ví dụ. Ai chịu trách nhiệm thật sự do hợp đồng, biên bản nghiệm thu và quy định pháp luật hiện hành quyết định, và nhà sản xuất mỗi nơi một điều khoản.</p>
    </div>
  );
}
