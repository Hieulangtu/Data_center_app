import { useState } from 'react';
import type { ReactNode } from 'react';
import s from './Sim.module.css';
import g from './GasSims.module.css';
import { SCENARIO_INPUTS, SYS, evaluate } from '../../lib/preaction.ts';
import type { Inputs, Result, SysType } from '../../lib/preaction.ts';

type WPart = 'valve' | 'head' | 'detector' | 'air' | 'flow';
const WPARTS: Record<WPart, { name: string; is: string; does: string; where: string; fail: string; noc: string }> = {
  valve: {
    name: 'Van tiền tác động (pre-action valve)',
    is: 'Van chính ngăn nước với đường ống trên trần, điều khiển bằng điện từ (solenoid) hoặc áp khí, nối với tủ báo cháy.',
    does: 'Giữ cho ống trên phòng máy không có nước cho tới khi điều kiện mở van được thỏa, tùy kiểu: không khóa, một khóa hay hai khóa.',
    where: 'Ngoài phòng máy, ở phòng van hoặc hành lang kỹ thuật, sau bơm và bể nước, trước ống sprinkler trên trần.',
    fail: 'Kẹt đóng thì khi cháy không có nước. Mở nhầm (lỗi mạch, thử nghiệm) thì ống đầy nước và nếu ống có chỗ hở thì nước chảy ra.',
    noc: 'Theo dõi trạng thái van (mở, đóng, lỗi) và công tắc giám sát. Không tự mở hay đóng van; thấy van ở trạng thái lạ thì báo bộ phận PCCC ngay.',
  },
  head: {
    name: 'Đầu phun sprinkler',
    is: 'Đầu phun có bầu thủy tinh hoặc cầu chì hợp kim, chỉ nổ khi nhiệt độ tại chỗ đủ cao, độc lập với tín hiệu khói.',
    does: 'Mỗi đầu mở riêng khi nóng, nên chỉ vùng đang nóng mới có nước. Đây là lớp bảo vệ cuối cùng và đơn giản nhất.',
    where: 'Trên trần, phân bố theo diện tích, ngoài tầm với của người nhưng vẫn có thể bị xe nâng hoặc thang va vào.',
    fail: 'Bị va, sơn phủ lên hoặc che chắn thì hỏng hoặc không nổ đúng lúc. Mối nối ống rò rỉ gần đầu phun làm mất áp.',
    noc: 'Không treo đồ lên ống và đầu phun. Báo ngay khi thấy đầu phun bị va, bị chảy nước nhỏ giọt hoặc bị sơn phủ.',
  },
  detector: {
    name: 'Đầu báo khói (hoặc hút khói VESDA)',
    is: 'Đầu báo của hệ phát hiện, nối với tủ báo cháy, cho tín hiệu "có khói" để mở van trong kiểu một khóa và hai khóa.',
    does: 'Thay vai trò "nhận biết có cháy" cho van, để nước không phụ thuộc chỉ vào một đầu phun hay một mối nối ống.',
    where: 'Trên trần và dưới sàn nâng phòng máy, hoặc ống hút của VESDA.',
    fail: 'Báo giả vì bụi làm ống đầy nước một cách không cần thiết (kiểu một khóa). Hỏng thì van không mở khi cháy.',
    noc: 'Xem camera trước khi coi là cháy thật. Khi thi công bụi, phối hợp cô lập tạm thời theo quy trình và ghi lại.',
  },
  air: {
    name: 'Cấp khí và giám sát áp suất ống',
    is: 'Máy nén khí nhỏ giữ ống ở áp suất thấp, kèm công tắc áp suất giám sát (supervisory).',
    does: 'Cho biết ống còn kín không. Mất áp khí nghĩa là có chỗ hở, và với hai khóa thì đó chính là điều kiện thứ hai để mở van.',
    where: 'Cạnh van tiền tác động, đường khí nối vào ống.',
    fail: 'Rò khí làm máy nén chạy liên tục và báo lỗi. Hỏng máy nén thì cảnh báo mất áp liên tục.',
    noc: 'Cảnh báo "mất áp khí" hay "trouble": ghi, báo PCCC. Đó là lúc hệ đã bị suy yếu và cần được sửa.',
  },
  flow: {
    name: 'Công tắc dòng nước và công tắc phá niêm',
    is: 'Công tắc dòng nước (waterflow) báo khi nước chạy trong ống. Công tắc phá niêm (tamper) báo khi có người đóng van khóa.',
    does: 'Đưa về NOC hai tin: nước đang chảy, và van cấp nước có bị đóng hay không.',
    where: 'Trên đường ống cấp, tại van khóa và nhánh ống.',
    fail: 'Hỏng thì cháy hay rò nước mà NOC không biết. Van bị đóng quên mở lại làm cả hệ vô dụng.',
    noc: 'Waterflow báo: coi là có nước chảy cho tới khi chứng minh khác, báo PCCC, xem camera, chuẩn bị cắt điện cục bộ nếu quy trình cho phép. Tamper báo: tìm ai đóng và vì sao.',
  },
};

function Part({ id, x, y, w, h, sel, onSel, children }: { id: WPart; x: number; y: number; w: number; h: number; sel: WPart | null; onSel: (v: WPart | null) => void; children: ReactNode }) {
  const toggle = () => onSel(sel === id ? null : id);
  return (
    <g className={g.part} role="button" tabIndex={0} aria-pressed={sel === id} aria-label={`${WPARTS[id].name}. Bấm để xem chi tiết.`} onClick={toggle} onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toggle(); } }}>
      <rect className={g.hit} x={x} y={y} width={w} height={h} rx="6" />
      {children}
    </g>
  );
}

const SYS_IDS: SysType[] = ['wet', 'dry', 'pre-non', 'pre-single', 'pre-double'];
const SCEN_IDS = ['fire', 'dust', 'forklift', 'leak'] as const;
const NONE: Inputs = { fire: false, smoke: false, headFused: false, pipeDamage: false };

function cellText(r: Result): { t: string; tone: 'ok' | 'bad' | 'warn' | 'neutral' } {
  if (r.suppressing) return { t: r.transitDelay ? 'Nước vào đám cháy, chậm hơn' : 'Nước vào đám cháy', tone: r.transitDelay ? 'warn' : 'ok' };
  if (r.flooding) return { t: 'Nước ướt thiết bị', tone: 'bad' };
  if (r.troubleAlarm) return { t: 'Chỉ cảnh báo lỗi ống', tone: 'ok' };
  return { t: 'Không có nước', tone: 'neutral' };
}

export function PreactionSim() {
  const [sys, setSys] = useState<SysType>('pre-single');
  const [inp, setInp] = useState<Inputs>(NONE);
  const [sel, setSel] = useState<WPart | null>(null);
  const r = evaluate(sys, inp);
  const set = (patch: Partial<Inputs>) => setInp((p) => ({ ...p, ...patch }));
  const heads = [420, 550, 680, 810];
  const part = sel ? WPARTS[sel] : null;
  const pipeCls = r.pipeWater ? `${g.pipe} ${r.discharging ? g.pipeOn : ''}` : g.sample;
  const verdictTone = r.flooding ? s.vBad : r.suppressing ? (r.transitDelay ? s.vWarn : s.vOk) : r.troubleAlarm ? s.vOk : s.vOk;

  return (
    <div className={s.sim}>
      <div className={s.head}>
        <h4>Chữa cháy bằng nước trong phòng máy: ống ướt, ống khô và ba kiểu pre-action</h4>
        <p>Chọn một kiểu hệ thống, rồi bật các điều kiện (khói, đầu phun nổ, ống bị va) hoặc bấm một tình huống mẫu. Xem van có mở không, ống chứa gì và nước có ra lên thiết bị không. Bấm vào thiết bị trên hình để xem chi tiết.</p>
      </div>

      <div className={g.cfg}>
        <div className={g.cfgRow} role="group" aria-label="Kiểu hệ thống">
          <span>Kiểu hệ thống</span>
          {SYS_IDS.map((k) => <button key={k} type="button" className={s.pill} aria-pressed={sys === k} onClick={() => setSys(k)}>{SYS[k].short}</button>)}
        </div>
        <p className={g.hint}><strong>{SYS[sys].name}.</strong> {SYS[sys].how}</p>
        <div className={g.cfgRow} role="group" aria-label="Tình huống mẫu">
          <span>Tình huống mẫu</span>
          {SCEN_IDS.map((k) => <button key={k} type="button" className={s.pill} onClick={() => setInp(SCENARIO_INPUTS[k].i)}>{SCENARIO_INPUTS[k].label}</button>)}
          <button type="button" className={s.pill} onClick={() => setInp(NONE)}>Về bình thường</button>
        </div>
        <div className={g.cfgRow} role="group" aria-label="Điều kiện">
          <span>Điều kiện tự bật</span>
          <button type="button" className={`${s.pill} ${s.pillBad}`} aria-pressed={inp.fire} onClick={() => set({ fire: !inp.fire })}>Có đám cháy</button>
          <button type="button" className={s.pill} aria-pressed={inp.smoke} onClick={() => set({ smoke: !inp.smoke })}>Đầu báo khói báo động</button>
          <button type="button" className={s.pill} aria-pressed={inp.headFused} onClick={() => set({ headFused: !inp.headFused })}>Đầu phun nổ vì nhiệt</button>
          <button type="button" className={`${s.pill} ${s.pillBad}`} aria-pressed={inp.pipeDamage} onClick={() => set({ pipeDamage: !inp.pipeDamage })}>Ống hoặc đầu phun bị va, rò</button>
        </div>
      </div>

      <div className={s.stage} style={{ marginTop: 'var(--space-4)' }}>
        <svg viewBox="0 0 1000 400" className={g.gsvg} role="group" aria-label="Sơ đồ hệ chữa cháy nước trên phòng máy">
          <text x="10" y="22" className={g.labelB}>Từ nguồn nước đến thiết bị</text>
          {/* Nguồn nước */}
          <rect x="14" y="250" width="70" height="90" rx="6" fill="var(--surface-hi)" stroke="var(--draw)" strokeWidth="1.8" />
          <rect x="18" y="290" width="62" height="46" fill="var(--cooling)" opacity="0.6" />
          <text x="49" y="276" className={g.small} style={{ textAnchor: 'middle' }}>Bể nước</text>
          <circle cx="130" cy="325" r="16" fill="var(--surface-hi)" stroke="var(--draw)" strokeWidth="1.8" />
          <path d="M122 325H138M130 317V333" stroke="var(--draw)" strokeWidth="1.8" />
          <text x="130" y="356" className={g.small} style={{ textAnchor: 'middle' }}>Bơm chữa cháy</text>
          <path className={g.pipe} d="M84 325H114M146 325H200V215" />

          {/* Van */}
          <Part id="valve" x={160} y={150} w={110} h={72} sel={sel} onSel={setSel}>
            <rect x="170" y="156" width="90" height="56" rx="6" fill="var(--surface-hi)" stroke={r.valveOpen ? 'var(--ok)' : 'var(--draw)'} strokeWidth={r.valveOpen ? 3 : 1.8} />
            <path d={r.valveOpen ? 'M185 184H245' : 'M215 168V200'} stroke={r.valveOpen ? 'var(--ok)' : 'var(--alert)'} strokeWidth="5" strokeLinecap="round" />
            <text x="215" y="228" className={g.small} style={{ textAnchor: 'middle' }}>{r.valveOpen ? 'Van MỞ' : 'Van ĐÓNG'}</text>
          </Part>
          <text x="215" y="142" className={g.small} style={{ textAnchor: 'middle' }}>van tiền tác động</text>
          <path className={r.pipeWater ? g.pipe : g.sample} d="M260 184H330V130H940" />
          <Part id="air" x={160} y={60} w={140} h={60} sel={sel} onSel={setSel}>
            <rect x="170" y="66" width="120" height="40" rx="5" fill="var(--surface-hi)" stroke="var(--draw)" strokeWidth="1.5" />
            <text x="230" y="84" className={g.small} style={{ textAnchor: 'middle', fill: 'var(--ink)' }}>Cấp khí, giám sát áp</text>
            <text x="230" y="99" className={g.small} style={{ textAnchor: 'middle', fill: r.troubleAlarm ? 'var(--alert)' : 'var(--ok)', fontWeight: 700 }}>{r.troubleAlarm ? 'MẤT ÁP KHÍ' : sys === 'wet' ? 'không dùng' : 'bình thường'}</text>
          </Part>
          <Part id="flow" x={270} y={150} w={60} h={72} sel={sel} onSel={setSel}>
            <circle cx="300" cy="184" r="12" fill={r.waterflowAlarm ? 'var(--alert)' : 'var(--surface-hi)'} stroke="var(--draw)" strokeWidth="1.6" />
            <text x="300" y="188" className={g.small} style={{ textAnchor: 'middle', fontSize: 9, fill: r.waterflowAlarm ? '#fff' : 'var(--ink)', fontWeight: 800 }}>FS</text>
            <text x="300" y="212" className={g.small} style={{ textAnchor: 'middle' }}>dòng nước</text>
          </Part>

          {/* Phòng máy */}
          <rect x="360" y="60" width="600" height="300" rx="4" fill="var(--surface)" stroke="var(--draw)" strokeWidth="5" />
          <text x="900" y="84" className={g.small} style={{ textAnchor: 'middle' }}>Phòng máy chủ</text>
          <path className={pipeCls} d="M340 130H940" />
          {heads.map((x, i) => {
            const broken = (i === 0 && inp.pipeDamage) || (i === 1 && inp.headFused);
            return (
              <Part key={x} id="head" x={x - 16} y={120} w={32} h={44} sel={sel} onSel={setSel}>
                <path d={`M${x} 130V146`} stroke="var(--draw)" strokeWidth="3" />
                <path d={`M${x - 8} 146H${x + 8}L${x + 4} 158H${x - 4}Z`} fill={broken ? 'var(--alert)' : 'var(--surface-hi)'} stroke="var(--draw)" strokeWidth="1.6" />
                {broken && r.discharging && [0, 1, 2].map((k) => (
                  <path key={k} className={g.puff} d={`M${x - 10 + k * 10} 164V176`} stroke="var(--cooling)" strokeWidth="3" fill="none" style={{ animationDelay: `${k * 0.2}s` }} />
                ))}
              </Part>
            );
          })}
          <Part id="detector" x={600} y={96} w={40} h={26} sel={sel} onSel={setSel}>
            {inp.smoke && <circle className={g.ring} cx="620" cy="108" r="8" />}
            <circle cx="620" cy="108" r="8" fill={inp.smoke ? 'var(--alert)' : 'var(--surface-hi)'} stroke="var(--draw)" strokeWidth="1.6" />
            <circle cx="620" cy="108" r="2.6" fill={inp.smoke ? '#fff' : 'var(--draw)'} />
          </Part>
          <text x="620" y="96" className={g.small} style={{ textAnchor: 'middle' }}>đầu báo khói</text>
          {/* Racks */}
          {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => (
            <rect key={i} className={`${g.rack} ${inp.fire && i === 2 ? g.rackHot : ''}`} x={390 + i * 70} y={250} width="52" height="90" rx="3" style={r.flooding ? { fill: 'var(--cooling)', fillOpacity: 0.5 } : r.suppressing && i >= 1 && i <= 3 ? { fill: 'var(--cooling)', fillOpacity: 0.25 } : undefined} />
          ))}
          {inp.fire && <g transform="translate(556 252)"><path d="M0 4C-10 4-13-4-9-13C-7-9-5-9-4-11C-5-20 2-26 4-33C9-24 15-15 11-4C10 1 5 4 0 4Z" fill="var(--alert)" className={g.flame} /></g>}
          {r.flooding && <text x="660" y="236" className={g.labelB} style={{ textAnchor: 'middle', fill: 'var(--alert)' }}>NƯỚC LÊN THIẾT BỊ</text>}
          <text x="14" y="392" className={g.small}>Đường xanh liền: ống đầy nước. Đường chấm: ống chứa khí.</text>
        </svg>
      </div>

      <div className={s.readout}>
        <div className={s.read}><span>Van chính</span><strong>{r.valveOpen ? 'Mở' : 'Đóng'}</strong></div>
        <div className={s.read}><span>Trong ống trên trần</span><strong>{sys === 'wet' ? 'Nước' : r.pipeWater ? 'Nước' : 'Khí'}</strong></div>
        <div className={s.read}><span>Nước ra ở đầu phun</span><strong style={{ color: r.flooding ? 'var(--alert)' : undefined }}>{r.discharging ? 'Có' : 'Không'}</strong></div>
        <div className={s.read}><span>Về NOC</span><strong style={{ fontSize: 'var(--step-0)' }}>{[inp.smoke ? 'báo khói' : '', r.troubleAlarm ? 'lỗi ống' : '', r.waterflowAlarm ? 'dòng nước' : ''].filter(Boolean).join(', ') || 'bình thường'}</strong></div>
      </div>

      <div className={`${s.verdict} ${verdictTone}`} aria-live="polite">
        {r.summary}
        <span>{SYS[sys].nocNote}</span>
      </div>

      {part && (
        <div className={s.card} aria-live="polite">
          <h5>{part.name}</h5>
          <dl>
            <div><dt>Là gì</dt><dd>{part.is}</dd></div>
            <div><dt>Làm gì</dt><dd>{part.does}</dd></div>
            <div><dt>Nằm ở đâu</dt><dd>{part.where}</dd></div>
            <div><dt>Hỏng thì sao</dt><dd>{part.fail}</dd></div>
            <div><dt>NOC làm gì</dt><dd>{part.noc}</dd></div>
          </dl>
        </div>
      )}

      <div className={g.logHead}>Bảng so sánh: mỗi kiểu hệ thống xử lý bốn tình huống ra sao</div>
      <div className={s.tableWrap}>
        <table className={s.table}>
          <thead>
            <tr><th>Kiểu hệ thống</th>{SCEN_IDS.map((k) => <th key={k}>{SCENARIO_INPUTS[k].label}</th>)}</tr>
          </thead>
          <tbody>
            {SYS_IDS.map((k) => (
              <tr key={k} aria-current={k === sys ? 'true' : undefined} style={k === sys ? { background: 'var(--beton-deep)' } : undefined}>
                <th scope="row">{SYS[k].short}</th>
                {SCEN_IDS.map((sc) => {
                  const c = cellText(evaluate(k, SCENARIO_INPUTS[sc].i));
                  return <td key={sc} style={{ color: c.tone === 'bad' ? 'var(--alert)' : c.tone === 'ok' ? 'var(--ok)' : c.tone === 'warn' ? 'var(--power-ink)' : undefined, fontWeight: 600 }}>{c.t}</td>;
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className={g.foot}>Mô hình giáo dục đơn giản hóa. Thời gian nước chạy đầy ống chỉ nêu là có hay không; con số thật tùy thiết kế và quy định. Các thuật ngữ interlock (không khóa, một khóa, hai khóa) theo cách gọi trong NFPA 13; cần đối chiếu phiên bản hiện hành và quy chuẩn PCCC của Việt Nam. Thiết kế, thử nghiệm và nghiệm thu do đơn vị có chứng nhận thực hiện.</p>
    </div>
  );
}
