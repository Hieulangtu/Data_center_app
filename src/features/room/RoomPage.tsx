import { Link, useParams, useSearchParams } from 'react-router-dom';
import { DEVICE_BY_ID, ROOM_BY_ID, PILLARS } from '../../content/index.ts';
import type { Pillar } from '../../content/index.ts';
import { ROOM_CHAIN } from '../../content/rooms.ts';
import { RoomScene } from './RoomScene.tsx';
import styles from './RoomPage.module.css';

const CORE = ['power', 'cooling', 'network'] as const;
const isCore = (p: Pillar): p is (typeof CORE)[number] => (CORE as readonly string[]).includes(p);

export function RoomPage() {
  const { roomId = '' } = useParams();
  const chon = useSearchParams()[0].get('chon') ?? '';
  const room = ROOM_BY_ID[roomId];

  if (!room) {
    return (
      <main className={styles.page}>
        <h1>Không có phòng này</h1>
        <p className="prose">Mã phòng <code>{roomId}</code> không tồn tại. <Link to="/">Quay về bản vẽ tòa nhà</Link>.</p>
      </main>
    );
  }

  const deviceCards = room.deviceIds.map((id) => DEVICE_BY_ID[id]).filter(Boolean);
  const chain = ROOM_CHAIN[room.id] ?? { prev: [], next: [] };
  const core = room.pillars.filter(isCore);
  const accent = core.length === 1 ? core[0] : undefined;

  return (
    <main className={styles.page} data-layer={accent}>
      <nav className={styles.crumbs} aria-label="Vị trí">
        <Link to="/toa-nha">Tòa nhà</Link>
        <span aria-hidden="true">/</span>
        <span aria-current="page">{room.nameVi}</span>
      </nav>

      <header className={styles.head}>
        <h1 className={styles.h1}>{room.nameVi}</h1>
        <p className={styles.en}>{room.nameEn}</p>
        <p className={`prose ${styles.lead}`}>{room.oneLiner}</p>
      </header>

      <section aria-labelledby="scene-h">
        <h2 id="scene-h">Bên trong phòng</h2>
        <p className={`prose ${styles.sceneIntro}`}>
          Mỗi khối là một thiết bị. Mũi tên chỉ chiều chảy của điện, nước lạnh, mạng hay tín hiệu. Bấm vào thiết bị để nghe nó trả lời năm câu: là gì, làm gì, nằm ở đâu trong chuỗi, hỏng thì sao, NOC làm gì.
        </p>
        <RoomScene key={`${room.id}:${chon}`} roomId={room.id} />
      </section>

      {room.flows.length > 0 && (
        <section aria-labelledby="flows-h">
          <h2 id="flows-h">Phòng này nhận và gửi gì</h2>
          <ul className={styles.flows}>
            {room.flows.map((f) => (
              <li key={f.text} className={`${styles.flow} ${styles[`flow_${f.pillar}`] ?? ''}`}>
                <strong>{isCore(f.pillar) ? PILLARS[f.pillar].nameVi : 'Chung'}</strong>
                <span>{f.text}</span>
              </li>
            ))}
          </ul>
        </section>
      )}

      {(chain.prev.length > 0 || chain.next.length > 0) && (
        <nav className={styles.neighbors} aria-label="Phòng kế tiếp trong chuỗi">
          <h2>Đi theo chuỗi</h2>
          <div className={styles.neighborCols}>
            {chain.prev.length > 0 && (
              <div>
                <h3>Nhận từ</h3>
                <ul>{chain.prev.map((id) => (<li key={id}><Link to={`/phong/${id}`}>{ROOM_BY_ID[id].nameVi}</Link></li>))}</ul>
              </div>
            )}
            {chain.next.length > 0 && (
              <div>
                <h3>Cấp cho</h3>
                <ul>{chain.next.map((id) => (<li key={id}><Link to={`/phong/${id}`}>{ROOM_BY_ID[id].nameVi}</Link></li>))}</ul>
              </div>
            )}
          </div>
        </nav>
      )}

      {deviceCards.length > 0 && (
        <section aria-labelledby="dev-h">
          <h2 id="dev-h">Thẻ thiết bị đầy đủ của phòng này</h2>
          <ul className={styles.devices}>
            {deviceCards.map((d) => (
              <li key={d.id}>
                <Link to={`/thiet-bi/${d.id}`} className={styles.device}>
                  <span className={styles.abbr}>{d.abbr ?? d.nameVi}</span>
                  <span className={styles.devText}>
                    <strong>{d.nameVi}</strong>
                    <span>{d.oneLiner}</span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}
    </main>
  );
}
