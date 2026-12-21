import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { DEVICE_BY_ID, ROOM_BY_ID, PILLARS } from '../../content/index.ts';
import type { Device } from '../../content/index.ts';
import { UpsDiagram } from '../../diagrams/UpsDiagram.tsx';
import { CrahDiagram } from '../../diagrams/CrahDiagram.tsx';
import { SwitchDiagram } from '../../diagrams/SwitchDiagram.tsx';
import { TransformerDiagram, AtsDiagram, GensetDiagram, ChillerDiagram, TowerDiagram, PduDiagram } from '../../diagrams/MoreDiagrams.tsx';
import type { DiagramProps } from '../../diagrams/Hot.tsx';
import { SpecDiagram } from '../../diagrams/SpecDiagram.tsx';
import { SPECS } from '../../diagrams/specs.ts';
import { PROCS_BY_ITEM } from '../../content/procLinks.ts';
import { PROC_BY_ID } from '../../content/procedures.ts';
import { itemPath } from '../../content/itemRoom.ts';
import styles from './DevicePage.module.css';

const DIAGRAMS: Record<string, (p: DiagramProps) => React.JSX.Element> = {
  'ups-online': UpsDiagram,
  crah: CrahDiagram,
  'leaf-switch': SwitchDiagram,
  transformer: TransformerDiagram,
  ats: AtsDiagram,
  genset: GensetDiagram,
  chiller: ChillerDiagram,
  'cooling-tower': TowerDiagram,
  'rack-pdu': PduDiagram,
};

function pillarKey(d: Device): 'power' | 'cooling' | 'network' | undefined {
  return d.pillar === 'power' || d.pillar === 'cooling' || d.pillar === 'network' ? d.pillar : undefined;
}

export function DevicePage() {
  const { deviceId = '' } = useParams();
  const device = DEVICE_BY_ID[deviceId];
  const [active, setActive] = useState<string | null>(null);

  if (!device) {
    return (
      <main className={styles.page}>
        <h1>Chưa có thẻ cho thiết bị này</h1>
        <p className="prose">
          Mã thiết bị <code>{deviceId}</code> chưa có trong dữ liệu. <Link to="/">Quay về bản vẽ tòa nhà</Link>.
        </p>
      </main>
    );
  }

  const room = ROOM_BY_ID[device.roomId];
  const pk = pillarKey(device);
  const Diagram = DIAGRAMS[device.id];
  const spec = SPECS[device.id];
  const labels = Object.fromEntries(device.parts.map((p) => [p.id, p.label]));
  const part = device.parts.find((p) => p.id === active) ?? null;
  const toggle = (id: string) => setActive((cur) => (cur === id ? null : id));

  return (
    <main className={styles.page} data-layer={pk} data-pillar={pk}>
      <nav className={styles.crumbs} aria-label="Vị trí">
        <Link to="/toa-nha">Tòa nhà</Link>
        <span aria-hidden="true">/</span>
        <Link to={`/phong/${room.id}`}>{room.nameVi}</Link>
        <span aria-hidden="true">/</span>
        <span aria-current="page">{device.abbr ?? device.nameVi}</span>
      </nav>

      <header className={styles.head}>
        <p className={styles.tag}>{pk ? `Hệ thống ${PILLARS[pk].nameVi.toLowerCase()}` : 'Hạ tầng'}</p>
        <h1 className={styles.h1}>{device.nameVi}</h1>
        <p className={styles.en}>{device.nameEn}{device.abbr ? ` (${device.abbr})` : ''}</p>
        <p className={`prose ${styles.oneLiner}`}>{device.oneLiner}</p>
      </header>

      <section className={styles.explore} aria-labelledby="explore-h">
        <h2 id="explore-h">Chỉ vào từng bộ phận</h2>
        <div className={styles.exploreGrid}>
          <div className={styles.figure}>
            <p className={styles.scrollHint}>Kéo ngang để xem rõ chữ trong sơ đồ.</p>
            {Diagram ? (
              <Diagram active={active} onSelect={toggle} labels={labels} />
            ) : spec ? (
              <SpecDiagram spec={spec} active={active} onSelect={toggle} labels={labels} />
            ) : (
              <p>Chưa có sơ đồ cho thiết bị này.</p>
            )}
          </div>
          <div className={styles.partPanel} aria-live="polite">
            {part ? (
              <>
                <h3>{part.label}</h3>
                {part.labelEn && <p className={styles.en}>{part.labelEn}</p>}
                <p className="prose">{part.role}</p>
              </>
            ) : (
              <p className={styles.placeholder}>
                Bấm vào một khối trong hình, hoặc chọn từ danh sách bên dưới. Hãy thử gọi tên nó và nói nó làm gì
                trước khi đọc đáp án.
              </p>
            )}
          </div>
        </div>
        <ul className={styles.partList} aria-label="Danh sách bộ phận">
          {device.parts.map((p) => (
            <li key={p.id}>
              <button
                type="button"
                className={styles.partBtn}
                aria-pressed={active === p.id}
                onClick={() => toggle(p.id)}
              >
                {p.label}
              </button>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="chain-h">
        <h2 id="chain-h">Nằm ở đâu trong chuỗi</h2>
        <div className={styles.chain}>
          <ul className={styles.chainSide} aria-label="Phía trước (thượng nguồn)">
            {device.upstream.map((l) => (<li key={l.label}>{l.label}</li>))}
          </ul>
          <div className={styles.chainLink} aria-hidden="true" />
          <div className={styles.chainSelf}>{device.abbr ?? device.nameVi}</div>
          <div className={styles.chainLink} aria-hidden="true" />
          <ul className={styles.chainSide} aria-label="Phía sau (hạ nguồn)">
            {device.downstream.map((l) => (<li key={l.label}>{l.label}</li>))}
          </ul>
        </div>
      </section>

      <section className={styles.answer} aria-labelledby="answer-h">
        <h2 id="answer-h">Trả lời 30 giây</h2>
        <p className={styles.answerHint}>
          Nếu giám đốc chỉ vào thiết bị này, bạn sẽ nói gì? Tự nói thành lời trước, rồi mở đáp án mẫu để so.
        </p>
        <details className={styles.reveal}>
          <summary>Mở đáp án mẫu</summary>
          <p className="prose">{device.answer30s}</p>
        </details>
      </section>

      <section aria-labelledby="specs-h">
        <h2 id="specs-h">Thông số cần nhớ</h2>
        <dl className={styles.specs}>
          {device.specs.map((sp) => (
            <div key={sp.label} className={styles.spec}>
              <dt>{sp.label}</dt>
              <dd>
                <strong>{sp.value}</strong>
                {sp.needsVerify && <span className="verify" title="Chưa đối chiếu nguồn">cần kiểm chứng</span>}
                {sp.note && <span className={styles.note}>{sp.note}</span>}
              </dd>
            </div>
          ))}
        </dl>
      </section>

      <section aria-labelledby="fail-h">
        <h2 id="fail-h">Hỏng thế nào và NOC làm gì</h2>
        <div className={styles.fails}>
          {device.failureModes.map((f) => (
            <article key={f.mode} className={styles.fail}>
              <h3>{f.mode}</h3>
              <dl>
                <div><dt>Dấu hiệu</dt><dd>{f.signs}</dd></div>
                <div><dt>Hậu quả</dt><dd>{f.impact}</dd></div>
                <div><dt>NOC làm gì</dt><dd>{f.nocAction}</dd></div>
              </dl>
            </article>
          ))}
        </div>
      </section>

      {(() => {
        const procs = (PROCS_BY_ITEM[device.id] ?? []).map((id) => PROC_BY_ID[id]).filter((p) => !!p);
        const inRoom = itemPath(device.id);
        if (procs.length === 0 && !inRoom) return null;
        return (
          <section aria-labelledby="rel-h">
            <h2 id="rel-h">Runbook và vị trí trong phòng</h2>
            {inRoom && <p className="prose">Xem thiết bị này trong sơ đồ phòng: <Link to={inRoom}>{ROOM_BY_ID[device.roomId]?.nameVi ?? 'mở phòng'}</Link>.</p>}
            {procs.length > 0 && (
              <ul className={styles.related}>
                {procs.map((p) => <li key={p!.id}><Link to={`/quy-trinh/${p!.id}`}>{p!.title}</Link></li>)}
              </ul>
            )}
            <p className="prose">Quy trình trong app là bản mẫu. Nếu cơ sở của bạn có SOP riêng thì làm theo SOP đó.</p>
          </section>
        );
      })()}

      <section aria-labelledby="faq-h">
        <h2 id="faq-h">Hay bị hỏi</h2>
        <div className={styles.faq}>
          {device.faq.map((f) => (
            <details key={f.q}>
              <summary>{f.q}</summary>
              <p className="prose">{f.a}</p>
            </details>
          ))}
        </div>
      </section>

      {(device.colo || device.enterprise) && (
        <section aria-labelledby="env-h">
          <h2 id="env-h">Colocation hay doanh nghiệp</h2>
          <div className={styles.env}>
            {device.colo && (
              <div>
                <h3>Colocation</h3>
                <p className="prose">{device.colo}</p>
              </div>
            )}
            {device.enterprise && (
              <div>
                <h3>Doanh nghiệp</h3>
                <p className="prose">{device.enterprise}</p>
              </div>
            )}
          </div>
        </section>
      )}

      <footer className={styles.sources}>
        <h2>Nguồn</h2>
        <ul>
          {device.sources.map((src) => (
            <li key={src.title}>
              {src.title}{src.org ? `, ${src.org}` : ''}{src.note ? `. ${src.note}` : ''}
            </li>
          ))}
        </ul>
      </footer>
    </main>
  );
}
