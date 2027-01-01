import type { ReactNode } from 'react';
import type { DcState, Part, TestResult } from '../../lib/dcBuilder.ts';
import styles from './DcBuilder.module.css';

interface Stage { name: string; part: Part; n: number; sub?: string }

/** Ba chuỗi từ nguồn tới rack. Số khối bằng số thiết bị; khối bị phá có dấu gạch chéo và chữ "hỏng". */
export function Chains({ s, fail }: { s: DcState; fail: TestResult | null }) {
  const dual = s.power.paths === 2;
  const count = (k: string) => s.items.filter((i) => i.kind === k).length;
  const rows: { id: string; cls: string; name: string; two: boolean; stages: Stage[] }[] = [
    { id: 'p', cls: styles.power, name: 'Điện', two: dual, stages: [
      { name: 'Lưới', part: 'utility', n: s.power.utility }, { name: 'Máy phát', part: 'gen', n: s.power.gens, sub: `${s.power.genKw} kW` },
      { name: dual ? 'UPS đường A và B' : 'UPS', part: 'ups', n: s.power.mods * s.power.paths, sub: `${s.power.modKw} kW` }, { name: 'RPP', part: 'rpp', n: count('rpp') },
    ] },
    { id: 'c', cls: styles.cooling, name: 'Lạnh', two: s.cool.loops === 2, stages: [
      { name: 'Chiller', part: 'chiller', n: s.cool.chillers, sub: `${s.cool.chillerKw} kW` }, { name: 'Bơm', part: 'pump', n: s.cool.pumps },
      { name: 'Tuyến ống', part: 'pipe', n: s.cool.loops }, { name: 'CRAH', part: 'crah', n: count('crah'), sub: `${s.cool.crahKw} kW` },
    ] },
    { id: 'n', cls: styles.network, name: 'Mạng', two: s.net.entries === 2, stages: [
      { name: 'Nhà mạng', part: 'carrier', n: s.net.carriers }, { name: 'Lối cáp vào', part: 'carrier', n: s.net.entries },
      { name: 'Spine', part: 'spine', n: s.net.spines }, { name: 'ToR mỗi rack', part: 'tor', n: s.net.dualTor ? 2 : 1 },
    ] },
  ];
  // Mất lưới là mất mọi lộ; các phép thử khác hỏng một thiết bị. "Một máy phát không nổ" cũng kèm mất lưới.
  const broken = (st: Stage): number => {
    if (!fail || fail.id === 'base') return 0;
    if (st.part === 'utility') return ['grid', 'long', 'gen'].includes(fail.id) ? st.n : 0;
    if (fail.id === 'path') return st.part === 'rpp' || st.part === 'ups' ? Math.ceil(st.n / s.power.paths) : 0;
    if (st.name === 'Lối cáp vào') return fail.id === 'carrier' ? 1 : 0;
    return fail.hits === st.part ? 1 : 0;
  };
  return (
    <div className={styles.chains}>
      {rows.map((row) => (
        <div key={row.id} className={`${styles.chain} ${row.cls}`}>
          <h3>{row.name}</h3>
          <div className={styles.line}>
            {row.stages.map((st): ReactNode => {
              const b = broken(st);
              return (
                <div key={st.name} className={styles.stage} data-two={row.two}>
                  <div className={styles.units}>{st.n === 0 ? <span className={styles.none}>chưa có</span> : Array.from({ length: st.n }, (_, i) => <i key={i} data-bad={i < b} />)}</div>
                  <strong>{st.name}</strong>
                  <small>{b > 0 ? `hỏng ${b}/${st.n}` : `${st.n}${st.sub ? ` x ${st.sub}` : ''}`}</small>
                </div>
              );
            })}
            <div className={styles.stage} data-end>
              <div className={styles.units}><i data-rack data-bad={!!fail && !fail.pass} /></div>
              <strong>Rack của khách</strong>
              <small>{fail ? (fail.pass ? 'vẫn chạy' : 'bị ảnh hưởng') : (s.items.some((i) => i.kind === 'rack') ? 'chưa thử' : 'chưa có')}</small>
            </div>
          </div>
        </div>
      )).filter((_, i) => !fail || fail.id === 'base' || ['Điện', 'Lạnh', 'Mạng'][i] === fail.group)}
      {fail && <p className={styles.verdict} data-ok={fail.pass} role="status"><strong>{fail.name}: {fail.pass ? 'vẫn chạy.' : 'gián đoạn.'}</strong> {fail.text}</p>}
    </div>
  );
}
