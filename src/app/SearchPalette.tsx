import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { DEVICES, LESSONS, ROOMS } from '../content/index.ts';
import { GLOSSARY } from '../content/glossary.ts';
import { PROCEDURES } from '../content/procedures.ts';
import styles from './SearchPalette.module.css';

type Kind = 'Thực hành' | 'Bài học' | 'Thiết bị' | 'Phòng' | 'Quy trình' | 'Thuật ngữ';
interface Entry { key: string; kind: Kind; title: string; sub: string; to: string; hay: string }

/** Bỏ dấu và đổi về chữ thường để gõ "chiller" hay "nguon dien" đều tìm được. */
function fold(s: string): string {
  return s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd');
}

function buildIndex(): Entry[] {
  const out: Entry[] = [];
  for (const l of LESSONS) out.push({ key: `l:${l.id}`, kind: 'Bài học', title: l.title, sub: l.summary, to: `/hoc/${l.id}`, hay: fold(`${l.title} ${l.summary}`) });
  for (const d of DEVICES) out.push({ key: `d:${d.id}`, kind: 'Thiết bị', title: d.abbr ? `${d.nameVi} (${d.abbr})` : d.nameVi, sub: d.oneLiner, to: `/thiet-bi/${d.id}`, hay: fold(`${d.nameVi} ${d.nameEn} ${d.abbr ?? ''} ${d.oneLiner}`) });
  for (const r of ROOMS) out.push({ key: `r:${r.id}`, kind: 'Phòng', title: r.nameVi, sub: r.oneLiner, to: `/phong/${r.id}`, hay: fold(`${r.nameVi} ${r.nameEn} ${r.oneLiner}`) });
  for (const p of PROCEDURES) out.push({ key: `p:${p.id}`, kind: 'Quy trình', title: p.title, sub: p.purpose, to: `/quy-trinh/${p.id}`, hay: fold(`${p.title} ${p.purpose}`) });
  for (const g of GLOSSARY) out.push({ key: `g:${g.term}`, kind: 'Thuật ngữ', title: `${g.term}: ${g.en}`, sub: g.vi, to: '/hoc/m0-glossary', hay: fold(`${g.term} ${g.en} ${g.vi}`) });
  for (const [to, title, sub] of [
    ['/thuc-hanh/lap-may-chu', 'Lắp một thiết bị vào rack', 'Ốc lồng, ray trượt, nâng, đấu cáp, đóng điện, ghi hồ sơ'],
    ['/thuc-hanh/lap-rack', 'Dựng tủ rack 42U', 'Xếp thiết bị, PDU A/B, switch ToR, cắt thử một nhánh'],
    ['/thuc-hanh/dieu-tra', 'Phòng điều tra CERT', 'Web shell, ransomware, BMC và BMS, lừa đảo chuyển tiền: tự phân tích nhật ký'],
    ['/on-tap/bao-canh-bao', 'Bão cảnh báo', 'Gom hàng loạt cảnh báo NOC và SOC thành sự cố, tìm gốc, loại nhiễu, chọn việc làm trước'],
    ['/on-tap/phong-van', 'Vòng phỏng vấn', 'Phỏng vấn thử liên tục có bấm giờ cho thực tập NOC, NOC, SOC, CERT'],
    ['/on-tap/ticket', 'Hàng đợi ticket', 'Phân loại P1 đến P4, chọn người nhận, xếp thứ tự trong ca'],
    ['/thuc-hanh/ban-mang', 'Bàn nối mạng', 'Nối router, switch, PC bằng dây, gõ lệnh, theo gói tin từng chặng, VLAN, STP, OSPF'],
    ['/thuc-hanh/xay-dc', 'Xây data center', 'Mặt bằng, UPS, máy phát, chiller, CRAH, spine, mô phỏng sự cố'],
  ]) out.push({ key: `b:${to}`, kind: 'Thực hành', title, sub, to, hay: fold(`${title} ${sub}`) });
  return out;
}

const KIND_ORDER: Kind[] = ['Thiết bị', 'Thực hành', 'Bài học', 'Quy trình', 'Phòng', 'Thuật ngữ'];

/** Điểm: khớp đầu tên cao nhất, khớp trong tên, rồi khớp trong mô tả. Mọi từ gõ vào đều phải có mặt. */
function score(e: Entry, words: string[]): number {
  const t = fold(e.title);
  let s = 0;
  for (const w of words) {
    if (!e.hay.includes(w)) return 0;
    s += t.startsWith(w) ? 6 : t.includes(` ${w}`) ? 4 : t.includes(w) ? 3 : 1;
  }
  return s;
}

const LIMIT = 24;

/** Chỉ được gắn vào cây khi đang mở, nên mỗi lần mở là một ô tìm kiếm mới. */
export function SearchPalette({ onClose }: { onClose: () => void }) {
  const nav = useNavigate();
  const ref = useRef<HTMLDialogElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const index = useMemo(() => buildIndex(), []);
  const [q, setQ] = useState('');
  const [cursor, setCursor] = useState(0);

  useEffect(() => {
    const d = ref.current;
    if (d && !d.open) d.showModal();
    inputRef.current?.focus();
  }, []);

  const results = useMemo(() => {
    const words = fold(q).split(/\s+/).filter(Boolean);
    if (words.length === 0) return [] as Entry[];
    return index
      .map((e) => ({ e, s: score(e, words) }))
      .filter((x) => x.s > 0)
      .sort((a, b) => b.s - a.s || KIND_ORDER.indexOf(a.e.kind) - KIND_ORDER.indexOf(b.e.kind))
      .slice(0, LIMIT)
      .map((x) => x.e);
  }, [q, index]);

  useEffect(() => { listRef.current?.querySelector('[aria-selected="true"]')?.scrollIntoView({ block: 'nearest' }); }, [cursor]);

  const go = (e: Entry) => { onClose(); nav(e.to); };
  const onKey = (ev: React.KeyboardEvent) => {
    if (ev.key === 'ArrowDown') { ev.preventDefault(); setCursor((c) => Math.min(results.length - 1, c + 1)); }
    else if (ev.key === 'ArrowUp') { ev.preventDefault(); setCursor((c) => Math.max(0, c - 1)); }
    else if (ev.key === 'Enter' && results[cursor]) { ev.preventDefault(); go(results[cursor]); }
  };

  return (
    <dialog ref={ref} className={styles.dialog} aria-label="Tìm kiếm" onClose={onClose} onClick={(e) => { if (e.target === ref.current) onClose(); }}>
      <div className={styles.box}>
        <div className={styles.field}>
          <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></svg>
          <input
            ref={inputRef}
            value={q}
            onChange={(e) => { setQ(e.target.value); setCursor(0); }}
            onKeyDown={onKey}
            placeholder="Tìm thiết bị, bài học, quy trình, thuật ngữ"
            role="combobox"
            aria-expanded={results.length > 0}
            aria-controls="search-results"
            aria-activedescendant={results[cursor] ? `sr-${cursor}` : undefined}
            aria-label="Từ khóa tìm kiếm"
            autoComplete="off"
            spellCheck={false}
          />
          <button type="button" className={styles.esc} onClick={onClose} aria-label="Đóng tìm kiếm">Esc</button>
        </div>
        <ul id="search-results" ref={listRef} className={styles.list} role="listbox" aria-label="Kết quả">
          {results.map((e, i) => (
            <li key={e.key} id={`sr-${i}`} role="option" aria-selected={i === cursor} className={`${styles.item} ${i === cursor ? styles.on : ''}`} onMouseMove={() => setCursor(i)} onClick={() => go(e)}>
              <span className={styles.kind}>{e.kind}</span>
              <span className={styles.text}><strong>{e.title}</strong><span>{e.sub}</span></span>
            </li>
          ))}
        </ul>
        {q.trim() !== '' && results.length === 0 && <p className={styles.empty}>Không có kết quả cho "{q.trim()}". Thử gõ ngắn hơn, ví dụ "ups", "chiller" hoặc "p1".</p>}
        {q.trim() === '' && (
          <p className={styles.empty}>
            Gõ tên một thiết bị, một thuật ngữ (PUE, ATS, VLAN) hoặc một việc cần làm (mất nguồn, rò nước). Không cần gõ dấu. Dùng mũi tên để chọn, Enter để mở.
          </p>
        )}
      </div>
    </dialog>
  );
}
