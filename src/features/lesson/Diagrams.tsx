import { Fragment } from 'react';
import { FIGURES } from '../../content/figures.ts';
import type { FNode, FigureSpec, GNode, Tone } from '../../content/figures.ts';
import { CUSTOM } from './DiagramsCustom.tsx';
import s from './Diagrams.module.css';

const Arrow = () => (
  <span className={s.arrow} aria-hidden="true">
    <svg viewBox="0 0 16 16"><path d="M3 8h9M8.5 4l4 4-4 4" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" /></svg>
  </span>
);

const Node = ({ n, as: Tag = 'div', className }: { n: FNode; as?: 'div' | 'li'; className?: string }) => (
  <Tag className={`${s.node} ${className ?? ''}`} data-tone={n.tone ?? 'neutral'}>
    <strong>{n.t}</strong>
    {n.s && <span>{n.s}</span>}
  </Tag>
);

function Chain({ nodes }: { nodes: FNode[] }) {
  return (
    <div className={s.flow}>
      {nodes.map((n, i) => (
        <Fragment key={n.t + i}>
          {i > 0 && <Arrow />}
          <Node n={n} />
        </Fragment>
      ))}
    </div>
  );
}


const TONE_CLASS: Record<Tone, string> = { power: s.power, cooling: s.cooling, network: s.network, ok: s.ok, alert: s.alert, primary: s.primary, neutral: s.solid };
const TONE_VAR: Record<Tone, string> = { power: 'var(--power)', cooling: 'var(--cooling)', network: 'var(--network)', ok: 'var(--ok)', alert: 'var(--alert)', primary: 'var(--primary-hi)', neutral: 'var(--ink-faint)' };

/** Điểm giao của đường từ tâm hộp tới điểm (px, py) với viền hộp. */
function edgePoint(n: GNode, px: number, py: number) {
  const w = (n.w ?? 120) / 2;
  const h = (n.h ?? 44) / 2;
  const dx = px - n.x;
  const dy = py - n.y;
  if (dx === 0 && dy === 0) return { x: n.x, y: n.y };
  const k = Math.min(dx === 0 ? Infinity : w / Math.abs(dx), dy === 0 ? Infinity : h / Math.abs(dy));
  return { x: n.x + dx * k, y: n.y + dy * k };
}

function GraphSvg({ spec }: { spec: Extract<FigureSpec, { kind: 'graph' }> }) {
  const by = Object.fromEntries(spec.nodes.map((n) => [n.id, n]));
  const uid = `g${spec.w}x${spec.h}${spec.nodes.length}`;
  const tones = Array.from(new Set(spec.edges.map((e) => e.tone ?? 'neutral')));
  return (
    <svg className={s.svg} style={{ minWidth: Math.min(spec.w, 620) }} viewBox={`0 0 ${spec.w} ${spec.h}`} role="img" aria-label="Sơ đồ nối các thiết bị">
      <defs>
        {tones.map((t) => (
          <marker key={t} id={`${uid}-${t}`} viewBox="0 0 10 10" refX="8.5" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto-start-reverse">
            <path d="M1 1.5L9 5L1 8.5z" fill={TONE_VAR[t]} />
          </marker>
        ))}
      </defs>
      {spec.groups?.map((g) => (
        <g key={g.t}>
          <rect x={g.x} y={g.y} width={g.w} height={g.h} rx="10" fill={g.tone ? `color-mix(in srgb, ${TONE_VAR[g.tone]} 7%, transparent)` : 'none'} stroke={g.tone ? TONE_VAR[g.tone] : 'var(--ink-faint)'} strokeWidth="1.2" strokeDasharray="5 4" />
          <text x={g.x + 12} y={g.y + 18} className={`${s.tt}`} style={{ fill: g.tone ? TONE_VAR[g.tone] : undefined }}>{g.t}</text>
        </g>
      ))}
      {spec.edges.map((e, i) => {
        const A = by[e.a]!;
        const B = by[e.b]!;
        const p1 = edgePoint(A, B.x, B.y);
        const p2 = edgePoint(B, A.x, A.y);
        const tone = e.tone ?? 'neutral';
        const mx = (p1.x + p2.x) / 2;
        const my = (p1.y + p2.y) / 2;
        return (
          <g key={i}>
            <line x1={p1.x} y1={p1.y} x2={p2.x} y2={p2.y} stroke={e.bad ? 'var(--alert)' : TONE_VAR[tone]} strokeWidth={tone === 'neutral' ? 1.8 : 2.4} strokeDasharray={e.dash ? '6 5' : undefined} strokeLinecap="round"
              markerEnd={e.arrow ? `url(#${uid}-${tone})` : undefined} markerStart={e.arrow === 'both' ? `url(#${uid}-${tone})` : undefined} />
            {e.bad && <path d={`M${mx - 7} ${my - 7} l14 14 M${mx + 7} ${my - 7} l-14 14`} stroke="var(--alert)" strokeWidth="3" strokeLinecap="round" />}
            {e.label && (
              <text x={mx} y={my - 7} className={`${s.tt} ${s.mid}`} style={{ paintOrder: 'stroke', stroke: 'var(--surface)', strokeWidth: 4, strokeLinejoin: 'round' }}>{e.label}</text>
            )}
          </g>
        );
      })}
      {spec.nodes.map((n) => {
        const w = n.w ?? 120;
        const h = n.h ?? 44;
        const cls = TONE_CLASS[n.tone ?? 'neutral'];
        return (
          <g key={n.id}>
            {n.shape === 'cloud' ? (
              <path d={`M${n.x - w / 2 + 22} ${n.y + h / 2} a18 18 0 0 1 -2 -34 a24 24 0 0 1 44 -8 a20 20 0 0 1 36 6 a18 18 0 0 1 14 36 z`} transform={`translate(${(w - 130) / 2} 0)`} className={cls} />
            ) : (
              <rect x={n.x - w / 2} y={n.y - h / 2} width={w} height={h} rx={n.shape === 'pill' ? h / 2 : 8} className={cls} />
            )}
            <text x={n.x} y={n.y + (n.s ? -2 : 4.5)} className={`${s.tb} ${s.mid}`} style={{ fontSize: 12.5 }}>{n.t}</text>
            {n.s && <text x={n.x} y={n.y + 12} className={`${s.tt} ${s.mid}`}>{n.s}</text>}
          </g>
        );
      })}
      {spec.notes?.map((n, i) => (
        <text key={i} x={n.x} y={n.y} className={s.ts} style={{ textAnchor: n.align ?? 'start', fill: n.tone ? TONE_VAR[n.tone] : undefined }}>{n.t}</text>
      ))}
    </svg>
  );
}

function Spec({ spec }: { spec: FigureSpec }) {
  switch (spec.kind) {
    case 'flow':
      return (
        <>
          <Chain nodes={spec.nodes} />
          {spec.loop && <p className={s.loop}>{spec.loop}</p>}
        </>
      );
    case 'lanes':
      return (
        <div className={s.lanes}>
          {spec.lanes.map((l) => (
            <div key={l.label} className={s.lane}>
              <div className={s.laneLabel} data-tone={l.tone}>{l.label}</div>
              <Chain nodes={l.nodes.map((n) => ({ ...n, tone: n.tone ?? l.tone }))} />
            </div>
          ))}
        </div>
      );
    case 'stack':
      return (
        <>
          <div className={s.stack}>{spec.layers.map((n) => <div key={n.t} className={s.layer}><Node n={n} /></div>)}</div>
          {spec.side && <p className={s.side}>{spec.side}</p>}
        </>
      );
    case 'timeline':
      return (
        <ol className={s.timeline}>
          {spec.items.map((it) => (
            <li key={it.when + it.t} className={s.tl}>
              <span className={s.when}>{it.when}</span>
              <span className={s.dot} data-tone={it.tone ?? 'primary'} aria-hidden="true" />
              <Node n={it} />
            </li>
          ))}
        </ol>
      );
    case 'compare':
      return (
        <div className={s.cols}>
          {spec.cols.map((c) => (
            <div key={c.t} className={s.col} data-tone={c.tone ?? 'neutral'}>
              <h4>{c.t}</h4>
              {c.s && <p className={s.sub}>{c.s}</p>}
              <dl>{c.rows.map((r) => <div key={r.k}><dt>{r.k}</dt><dd>{r.v}</dd></div>)}</dl>
            </div>
          ))}
        </div>
      );
    case 'bars':
      return (
        <div className={s.bars}>
          {spec.items.map((b) => {
            const pct = Math.max(2, Math.min(100, (b.v / spec.max) * 100));
            const label = b.label ?? `${b.v}${spec.unit ? ' ' + spec.unit : ''}`;
            return (
              <div key={b.t} className={s.bar}>
                <span>{b.t}</span>
                <span className={s.track} role="img" aria-label={`${b.t}: ${label}`}>
                  <span className={s.fill} data-tone={b.tone ?? 'primary'} style={{ width: `${pct}%` }} />
                  <span className={`${s.fillLabel} ${pct < 22 ? s.fillLabelOut : ''}`} style={pct < 22 ? { left: `calc(${pct}% + 0.5rem)` } : undefined}>{label}</span>
                </span>
              </div>
            );
          })}
        </div>
      );
    case 'hub':
      return (
        <div className={s.hub}>
          <Node n={spec.center} className={s.hubCenter} />
          <span className={s.hubLine} aria-hidden="true" />
          <div className={s.around}>{spec.around.map((n) => <Node key={n.t} n={n} />)}</div>
        </div>
      );
    case 'steps':
      return <ol className={s.steps}>{spec.steps.map((st) => <li key={st.t} className={s.step}><strong>{st.t}</strong>{st.s && <span>{st.s}</span>}</li>)}</ol>;
    case 'graph':
      return (
        <>
          <p className={s.hintScroll}>Vuốt ngang để xem hết sơ đồ.</p>
          <div className={s.scroll}><GraphSvg spec={spec} /></div>
        </>
      );
    case 'custom': {
      const C = CUSTOM[spec.id];
      return (
        <>
          <p className={s.hintScroll}>Vuốt ngang để xem hết sơ đồ.</p>
          <div className={s.scroll}><C /></div>
        </>
      );
    }
  }
}

export function Diagram({ id, caption }: { id: string; caption?: string }) {
  const f = FIGURES[id];
  if (!f) return null;
  return (
    <figure className={s.fig} role="group" aria-label={f.alt}>
      <div className={s.body}><Spec spec={f.spec} /></div>
      <figcaption className={s.cap}><strong>Hình. </strong>{caption ?? f.caption}</figcaption>
    </figure>
  );
}
