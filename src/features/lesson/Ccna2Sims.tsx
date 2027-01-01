import { useState } from 'react';
import { DNS_CASES, PROMPT_LOG, PROMPT_OPTIONS, PROMPT_PARTS, gradeMask, type DnsCase } from '../../content/ccna2-drills.ts';
import s from './Sim.module.css';
import c from './Ccna2Sims.module.css';

function DnsRound({ cs }: { cs: DnsCase }) {
  const [asked, setAsked] = useState<string[]>([]);
  const [cur, setCur] = useState<string | null>(null);
  const [pick, setPick] = useState<number | null>(null);
  const q = cs.queries.find((x) => x.id === cur);
  const right = pick === cs.answer;
  const unseen = cs.queries.filter((x) => cs.evidence.includes(x.id) && !asked.includes(x.id));
  const ask = (id: string) => { setCur(id); setAsked((a) => (a.includes(id) ? a : [...a, id])); };

  return (
    <>
      <div className={c.part}>
        <p className={c.ticket}>{cs.ticket}</p>
        <div>
          <h5>Theo tài liệu</h5>
          <ul className={c.known}>{cs.known.map((k) => <li key={k}>{k}</li>)}</ul>
        </div>
      </div>
      <div className={c.part}>
        <h5>Hỏi DNS: chọn lệnh, đọc kết quả</h5>
        <div className={c.split}>
          <div className={c.cmds} role="group" aria-label="Lệnh có thể chạy">
            {cs.queries.map((x) => (
              <button key={x.id} type="button" aria-pressed={cur === x.id} className={`${c.cmd} ${asked.includes(x.id) ? c.seen : ''}`} onClick={() => ask(x.id)}>{x.cmd}</button>
            ))}
          </div>
          <pre className={c.term} aria-live="polite">{q ? <><em>{`> ${q.cmd}`}</em>{`\n${q.out}`}</> : <em>Kết quả hiện ở đây.</em>}</pre>
        </div>
      </div>
      <div className={c.part}>
        <h5>Nguyên nhân là gì?</h5>
        <div className={c.opts}>
          {cs.options.map((o, i) => (
            <button key={o} type="button" disabled={right} className={`${c.opt} ${pick === i ? (i === cs.answer ? c.right : c.wrong) : ''}`} onClick={() => setPick(i)}>{o}</button>
          ))}
        </div>
        <div aria-live="polite">
          {pick !== null && !right && <div className={`${c.fb} ${c.fbBad}`}><p>Chưa đúng. So từng kết quả với phần "Theo tài liệu" và tìm chỗ không khớp.</p></div>}
          {right && (
            <div className={`${c.fb} ${c.fbOk}`}>
              <p><strong>Đúng.</strong> {cs.why}</p>
              {unseen.length > 0 && <p>Bạn chọn đúng nhưng chưa chạy: {unseen.map((x) => x.cmd).join('; ')}. Khi báo cáo phải có bằng chứng này.</p>}
              <p><strong>Cách sửa:</strong> {cs.fix}</p>
            </div>
          )}
        </div>
      </div>
    </>
  );
}

export function DnsDetective() {
  const [id, setId] = useState(DNS_CASES[0].id);
  const cs = DNS_CASES.find((x) => x.id === id)!;
  return (
    <div className={s.sim}>
      <div className={s.head}>
        <h4>Sáu ticket, sáu nguyên nhân</h4>
        <p>Chạy lệnh để lấy bằng chứng, rồi chọn nguyên nhân. Một ticket trong số này không phải lỗi DNS.</p>
      </div>
      <div className={c.tabs} role="group" aria-label="Chọn ticket">
        {DNS_CASES.map((x) => <button key={x.id} type="button" className={s.pill} aria-pressed={x.id === id} onClick={() => setId(x.id)}>{x.title}</button>)}
      </div>
      <DnsRound key={id} cs={cs} />
    </div>
  );
}

export function PromptLab() {
  const [masked, setMasked] = useState<string[]>([]);
  const [checked, setChecked] = useState(false);
  const [pick, setPick] = useState<number | null>(null);
  const g = gradeMask(masked);
  const toggle = (id: string) => { setChecked(false); setMasked((m) => (m.includes(id) ? m.filter((x) => x !== id) : [...m, id])); };
  const opt = pick === null ? null : PROMPT_OPTIONS[pick];

  return (
    <div className={s.sim}>
      <div className={s.head}>
        <h4>Chuẩn bị dữ liệu và câu lệnh cho AI</h4>
        <p>Phiên BGP của một khách rớt liên tục. Bạn muốn hỏi một chatbot bên ngoài công ty. Tên khách và mọi giá trị ở đây là giả.</p>
      </div>
      <div className={c.part}>
        <h5>Bước 1: bấm vào những phần phải che trước khi gửi</h5>
        <pre className={c.term}>
          {PROMPT_LOG.map((p, i) => (p.id
            ? <button key={p.id} type="button" className={c.tok} aria-pressed={masked.includes(p.id)} onClick={() => toggle(p.id!)}>{masked.includes(p.id) ? (p.mask ?? '<đã che>') : p.text}</button>
            : <span key={i}>{p.text}</span>))}
        </pre>
        <div className={c.row}><button type="button" className="btn" onClick={() => setChecked(true)}>Kiểm tra phần che</button></div>
        <div aria-live="polite">
          {checked && (
            <div className={`${c.fb} ${g.ok ? c.fbOk : c.fbBad}`}>
              <p><strong>{g.ok ? 'Đạt. Dữ liệu này gửi được.' : g.missed.length ? `Còn ${g.missed.length} chỗ nhạy cảm chưa che.` : 'An toàn, nhưng che quá tay nên AI thiếu dữ kiện.'}</strong></p>
              {(g.missed.length > 0 || g.over.length > 0) && (
                <ul>
                  {g.missed.map((p) => <li key={p.id}>Phải che "{p.text}": {p.why}</li>)}
                  {g.over.map((p) => <li key={p.id}>Nên giữ "{p.text}": {p.why}</li>)}
                </ul>
              )}
              {g.ask.map((p) => <p key={p.id}>Về "{p.text}": {p.why}</p>)}
            </div>
          )}
        </div>
      </div>
      <div className={c.part}>
        <h5>Bước 2: chọn câu lệnh tốt nhất</h5>
        <div className={c.cmds}>
          {PROMPT_OPTIONS.map((o, i) => (
            <button key={o.text} type="button" className={`${c.opt} ${pick === i ? (o.good ? c.right : c.wrong) : ''}`} aria-pressed={pick === i} onClick={() => setPick(i)}>{o.text}</button>
          ))}
        </div>
        <div aria-live="polite">
          {opt && (
            <div className={`${c.fb} ${opt.good ? c.fbOk : c.fbBad}`}>
              <p><strong>{opt.good ? 'Đây là câu tốt nhất.' : 'Chưa phải câu tốt nhất.'}</strong> {opt.why}</p>
              <p className={c.parts}>{PROMPT_PARTS.map((p, i) => <span key={p} className={opt.has[i] ? c.yes : c.no}>{p}: {opt.has[i] ? 'có' : 'thiếu'}</span>)}</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
