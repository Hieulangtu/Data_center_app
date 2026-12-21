import { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import type { KeyboardEvent } from 'react';
import { Link } from 'react-router-dom';
import { DEVICE_BY_ID, EQUIP_BY_ID, SCENE_BY_ROOM, LESSON_BY_ID } from '../../content/index.ts';
import type { Pillar, SceneItem, SceneLink } from '../../content/index.ts';
import { PROCS_BY_ITEM } from '../../content/procLinks.ts';
import { PROC_BY_ID } from '../../content/procedures.ts';
import { Glyph } from '../../diagrams/Glyphs.tsx';
import styles from './RoomScene.module.css';

const CW = 190;
const CH = 150;
const GAP = 16;

const KIND_TEXT: Record<SceneLink['k'], string> = {
  power: 'Điện',
  cooling: 'Nước lạnh và khí lạnh',
  network: 'Mạng',
  fuel: 'Nhiên liệu',
  signal: 'Tín hiệu đo và điều khiển',
  move: 'Đường đi của hàng và người',
};
const KIND_ORDER: SceneLink['k'][] = ['power', 'cooling', 'network', 'fuel', 'signal', 'move'];

const PILLAR_COLOR: Record<Pillar, string> = {
  power: 'var(--power)',
  cooling: 'var(--cooling)',
  network: 'var(--network)',
  safety: 'var(--alert)',
  facility: 'var(--ink-soft)',
  ops: 'var(--primary)',
};

interface Resolved {
  id: string;
  nameVi: string;
  nameEn?: string;
  short: string;
  pillar: Pillar;
  isDevice: boolean;
}

function resolve(id: string): Resolved | null {
  const d = DEVICE_BY_ID[id];
  if (d) return { id, nameVi: d.nameVi, nameEn: d.nameEn, short: d.abbr ? `${d.abbr}` : d.nameVi, pillar: d.pillar, isDevice: true };
  const e = EQUIP_BY_ID[id];
  if (e) return { id, nameVi: e.nameVi, nameEn: e.nameEn, short: e.short, pillar: e.pillar, isDevice: false };
  return null;
}

/** Tách nhãn thành tối đa hai dòng theo số ký tự cho phép. */
function wrap(text: string, max: number): string[] {
  if (text.length <= max) return [text];
  const words = text.split(' ');
  let best = 0;
  let bestDiff = Infinity;
  for (let i = 1; i < words.length; i++) {
    const a = words.slice(0, i).join(' ').length;
    const b = words.slice(i).join(' ').length;
    if (a <= max && b <= max + 2 && Math.abs(a - b) < bestDiff) { best = i; bestDiff = Math.abs(a - b); }
  }
  if (best === 0) return [text.slice(0, max - 1) + '…'];
  return [words.slice(0, best).join(' '), words.slice(best).join(' ')];
}

function rectOf(it: SceneItem) {
  const cs = it.cs ?? 1;
  const rs = it.rs ?? 1;
  return { c: it.c, r: it.r, cs, rs, x: it.c * CW + GAP, y: it.r * CH + GAP, w: cs * CW - GAP * 2, h: rs * CH - GAP * 2 };
}

function route(a: SceneItem, b: SceneItem): string {
  const A = rectOf(a);
  const B = rectOf(b);
  const r0 = Math.max(A.r, B.r);
  const r1 = Math.min(A.r + A.rs, B.r + B.rs);
  const c0 = Math.max(A.c, B.c);
  const c1 = Math.min(A.c + A.cs, B.c + B.cs);
  if (r1 > r0) {
    const y = ((r0 + r1) / 2) * CH;
    const aLeft = A.c + A.cs <= B.c;
    const x1 = aLeft ? A.x + A.w : A.x;
    const x2 = aLeft ? B.x : B.x + B.w;
    return `M${x1} ${y}H${x2}`;
  }
  if (c1 > c0) {
    const x = ((c0 + c1) / 2) * CW;
    const aTop = A.r + A.rs <= B.r;
    const y1 = aTop ? A.y + A.h : A.y;
    const y2 = aTop ? B.y : B.y + B.h;
    return `M${x} ${y1}V${y2}`;
  }
  // Không chung hàng cột: đi ngang rồi đi dọc
  const ay = A.y + A.h / 2;
  const bx = B.x + B.w / 2;
  const aLeft = A.c + A.cs <= B.c;
  const x1 = aLeft ? A.x + A.w : A.x;
  const bTop = B.r >= A.r + A.rs;
  const y2 = bTop ? B.y : B.y + B.h;
  return `M${x1} ${ay}H${bx}V${y2}`;
}

export function RoomScene({ roomId }: { roomId: string }) {
  const scene = SCENE_BY_ROOM[roomId];
  const [params] = useSearchParams();
  const wanted = params.get('chon');
  const [sel, setSel] = useState<string | null>(wanted && scene?.items.some((i) => i.id === wanted) ? wanted : null);
  const [kind, setKind] = useState<SceneLink['k'] | 'all'>('all');
  const [quiz, setQuiz] = useState(false);

  const byId = useMemo(() => Object.fromEntries((scene?.items ?? []).map((i) => [i.id, i])), [scene]);
  if (!scene) return null;

  const kindsPresent = KIND_ORDER.filter((k) => scene.links.some((l) => l.k === k));
  const near = new Set<string>();
  if (sel) {
    for (const l of scene.links) {
      if (l.a === sel) near.add(l.b);
      if (l.b === sel) near.add(l.a);
    }
  }

  const choose = (id: string) => setSel((cur) => (cur === id ? null : id));
  const onKey = (e: KeyboardEvent, id: string) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      choose(id);
    }
  };

  const W = scene.cols * CW;
  const H = scene.rows * CH;
  const picked = sel ? resolve(sel) : null;
  const dev = sel ? DEVICE_BY_ID[sel] : undefined;
  const eqp = sel ? EQUIP_BY_ID[sel] : undefined;
  const procs = sel ? (PROCS_BY_ITEM[sel] ?? []).map((pid) => PROC_BY_ID[pid]).filter(Boolean) : [];
  const linksOf = sel ? scene.links.filter((l) => l.a === sel || l.b === sel) : [];

  return (
    <div className={styles.wrap}>
      <div className={styles.toolbar}>
        <div className={styles.chips} role="group" aria-label="Lọc đường nối theo loại">
          <button type="button" className={styles.chip} aria-pressed={kind === 'all'} onClick={() => setKind('all')}>Tất cả</button>
          {kindsPresent.map((k) => (
            <button key={k} type="button" className={`${styles.chip} ${styles[`chip_${k}`]}`} aria-pressed={kind === k} onClick={() => setKind(k)}>
              {KIND_TEXT[k]}
            </button>
          ))}
        </div>
        <label className={styles.quiz}>
          <input type="checkbox" checked={quiz} onChange={(e) => setQuiz(e.target.checked)} />
          Tự kiểm tra: ẩn đáp án
        </label>
      </div>

      <div className={styles.stage}>
        <div className={styles.figure}>
          <svg
            viewBox={`0 0 ${W} ${H}`}
            className={styles.svg}
            style={{ minWidth: `${Math.min(scene.cols * 118, 720)}px` }}
            role="group"
            aria-label="Sơ đồ thiết bị trong phòng, bấm vào từng thiết bị để xem chi tiết"
          >
            <defs>
              {KIND_ORDER.map((k) => (
                <marker key={k} id={`arrow-${roomId}-${k}`} viewBox="0 0 10 10" refX="9" refY="5" markerUnits="userSpaceOnUse" markerWidth="13" markerHeight="13" orient="auto">
                  <path d="M0 0L10 5L0 10z" className={styles[`arrow_${k}`]} />
                </marker>
              ))}
            </defs>

            <g aria-hidden="true">
              {scene.links.map((l, i) => {
                const a = byId[l.a];
                const b = byId[l.b];
                if (!a || !b) return null;
                const d = route(a, b);
                const active = sel && (l.a === sel || l.b === sel);
                const off = kind !== 'all' && l.k !== kind;
                const dim = off || (sel && !active);
                return (
                  <g key={i} className={`${styles.link} ${dim ? styles.linkDim : ''} ${active ? styles.linkHot : ''}`}>
                    <path d={d} className={styles.base} />
                    <path d={d} className={`${styles.flow} ${styles[`k_${l.k}`]}`} markerEnd={`url(#arrow-${roomId}-${l.k})`} />
                  </g>
                );
              })}
            </g>

            {scene.items.map((it) => {
              const r = rectOf(it);
              const info = resolve(it.id);
              if (!info) return null;
              const on = sel === it.id;
              const lines = wrap(info.short, Math.max(10, Math.floor((r.w - 12) / 8.2)));
              const gh = Math.max(34, r.h - 14 - lines.length * 17 - 10);
              const gw = Math.min(r.w - 24, gh * (100 / 70));
              const gx = r.x + (r.w - gw) / 2;
              return (
                <g
                  key={it.id}
                  role="button"
                  tabIndex={0}
                  aria-pressed={on}
                  aria-label={info.nameVi}
                  className={`${styles.item} ${on ? styles.itemOn : ''} ${near.has(it.id) ? styles.itemNear : ''}`}
                  onClick={() => choose(it.id)}
                  onKeyDown={(e) => onKey(e, it.id)}
                >
                  <rect x={r.x} y={r.y} width={r.w} height={r.h} rx="6" className={styles.box} />
                  <rect x={r.x} y={r.y} width={r.w} height="5" rx="2" fill={PILLAR_COLOR[info.pillar]} className={styles.stripe} />
                  <Glyph kind={it.glyph} x={gx} y={r.y + 12} w={gw} h={gw * 0.7} />
                  {lines.map((ln, i) => (
                    <text key={i} x={r.x + r.w / 2} y={r.y + r.h - 8 - (lines.length - 1 - i) * 17} textAnchor="middle" className={styles.label}>{ln}</text>
                  ))}
                  {info.isDevice && (
                    <g>
                      <rect x={r.x + r.w - 38} y={r.y + 9} width="30" height="17" rx="3" className={styles.tagBox} />
                      <text x={r.x + r.w - 23} y={r.y + 21.5} textAnchor="middle" className={styles.tagText}>Thẻ</text>
                    </g>
                  )}
                </g>
              );
            })}
          </svg>
          <ul className={styles.legend} aria-label="Chú giải đường nối">
            {kindsPresent.map((k) => (
              <li key={k}>
                <svg viewBox="0 0 48 12" className={styles.sample} aria-hidden="true">
                  <path d="M2 6H40" className={`${styles.flow} ${styles[`k_${k}`]}`} markerEnd={`url(#arrow-${roomId}-${k})`} />
                </svg>
                {KIND_TEXT[k]}
              </li>
            ))}
            <li><span className={styles.tagKey}>Thẻ</span> Có thẻ thiết bị đầy đủ</li>
          </ul>
        </div>

        <aside className={styles.panel} aria-live="polite" aria-label="Chi tiết thiết bị đã chọn">
          {!picked && (
            <div className={styles.empty}>
              <h3>Chỉ vào một thiết bị</h3>
              <p>Bấm vào một khối trong hình. Hãy tự nói thành lời: nó là gì, làm gì, nằm ở đâu trong chuỗi, hỏng thì sao, NOC làm gì. Rồi so với đáp án.</p>
              <p className={styles.hintSmall}>Đường nối có mũi tên chỉ chiều chảy. Chọn một thiết bị để làm nổi các đường nối với nó.</p>
            </div>
          )}

          {picked && (
            <div className={styles.detail}>
              <p className={styles.pill} style={{ ['--c' as string]: PILLAR_COLOR[picked.pillar] }}>{picked.isDevice ? 'Thiết bị có thẻ đầy đủ' : 'Thiết bị trong phòng'}</p>
              <h3 className={styles.name}>{picked.nameVi}</h3>
              {picked.nameEn && <p className={styles.en}>{picked.nameEn}</p>}

              {eqp && (
                <div className={styles.qa}>
                  {([
                    ['Nó là gì', eqp.is],
                    ['Nó làm gì', eqp.does],
                    ['Nằm ở đâu trong chuỗi', eqp.where],
                    ['Hỏng thì sao', eqp.fail],
                    ['NOC làm gì', eqp.noc],
                  ] as const).map(([q, a]) => (
                    <details key={`${eqp.id}-${q}-${quiz}`} open={!quiz} className={styles.qaItem}>
                      <summary>{q}</summary>
                      <p>{a}</p>
                    </details>
                  ))}
                </div>
              )}

              {dev && (
                <div className={styles.qa}>
                  <details key={`${dev.id}-a-${quiz}`} open={!quiz} className={styles.qaItem}>
                    <summary>Nó là gì và làm gì</summary>
                    <p>{dev.oneLiner}</p>
                  </details>
                  <details key={`${dev.id}-b-${quiz}`} open={!quiz} className={styles.qaItem}>
                    <summary>Nằm ở đâu trong chuỗi</summary>
                    <p><strong>Trước:</strong> {dev.upstream.map((u) => u.label).join('; ')}.</p>
                    <p><strong>Sau:</strong> {dev.downstream.map((u) => u.label).join('; ')}.</p>
                  </details>
                  <details key={`${dev.id}-c-${quiz}`} open={!quiz} className={styles.qaItem}>
                    <summary>Hỏng thì sao và NOC làm gì</summary>
                    <p><strong>{dev.failureModes[0].mode}.</strong> {dev.failureModes[0].impact}</p>
                    <p><strong>NOC:</strong> {dev.failureModes[0].nocAction}</p>
                  </details>
                </div>
              )}

              {eqp?.facts && eqp.facts.length > 0 && (
                <ul className={styles.facts}>
                  {eqp.facts.map((f) => (<li key={f}>{f}</li>))}
                </ul>
              )}
              {eqp?.needsVerify && <p className={styles.verify}>Có số liệu hoặc chi tiết cần đối chiếu với hồ sơ thật của cơ sở.</p>}

              {linksOf.length > 0 && (
                <div className={styles.rel}>
                  <h4>Nối với</h4>
                  <ul>
                    {linksOf.map((l, i) => {
                      const other = l.a === sel ? l.b : l.a;
                      const o = resolve(other);
                      if (!o) return null;
                      return (
                        <li key={i}>
                          <span aria-hidden="true">{l.a === sel ? '→' : '←'}</span>{' '}
                          <button type="button" className={styles.linkBtn} onClick={() => setSel(other)}>{o.nameVi}</button>
                          <span className={styles.kindNote}> ({KIND_TEXT[l.k].toLowerCase()}{l.text ? `: ${l.text}` : ''})</span>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              )}

              {procs.length > 0 && (
                <div className={styles.rel}>
                  <h4>Quy trình liên quan</h4>
                  <ul>
                    {procs.map((p) => (
                      <li key={p.id}><Link to={`/quy-trinh/${p.id}`}>{p.title}</Link></li>
                    ))}
                  </ul>
                </div>
              )}

              {eqp?.lessons && eqp.lessons.length > 0 && (
                <div className={styles.rel}>
                  <h4>Học thêm</h4>
                  <ul>
                    {eqp.lessons.map((lid) => {
                      const ls = LESSON_BY_ID[lid];
                      return ls ? <li key={lid}><Link to={`/hoc/${lid}`}>{ls.title.split(':')[0]}</Link></li> : null;
                    })}
                  </ul>
                </div>
              )}

              {dev && (
                <Link to={`/thiet-bi/${dev.id}`} className={styles.cardLink}>Mở thẻ thiết bị đầy đủ</Link>
              )}
            </div>
          )}
        </aside>
      </div>
    </div>
  );
}
