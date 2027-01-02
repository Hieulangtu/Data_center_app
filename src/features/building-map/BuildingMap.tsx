import { useState } from 'react';
import type { KeyboardEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { ROOMS, ROOM_BY_ID, PILLARS, PILLAR_ORDER } from '../../content/index.ts';
import type { Room } from '../../content/index.ts';
import { useLayer } from './layerStore.ts';
import type { Layer } from './layerStore.ts';
import { Glyph } from '../../diagrams/Glyphs.tsx';
import type { GlyphKind } from '../../content/index.ts';
import { SCENE_BY_ROOM } from '../../content/index.ts';
import styles from './BuildingMap.module.css';

interface Geo { x: number; y: number; w: number; h: number; label: string; end?: boolean; g?: GlyphKind[] }

const GEO: Record<string, Geo> = {
  // Mái
  plant: { x: 800, y: 130, w: 200, h: 140, label: 'Bơm nước lạnh', g: ['pump', 'hx'] },
  chiller: { x: 250, y: 130, w: 550, h: 140, label: 'Chiller và tháp giải nhiệt', end: true, g: ['chiller', 'chiller', 'tower', 'tower'] },
  // Tầng 2
  dist: { x: 250, y: 270, w: 150, h: 140, label: 'Phân phối', g: ['esdb', 'pdu'] },
  hall: { x: 400, y: 270, w: 400, h: 140, label: 'Phòng máy chủ', g: ['racks', 'racks', 'racks'] },
  crah: { x: 800, y: 270, w: 150, h: 140, label: 'Phòng CRAH', g: ['crah', 'dehum'] },
  noc: { x: 950, y: 270, w: 200, h: 140, label: 'Phòng NOC', g: ['wall', 'desk'] },
  // Tầng 1
  ups: { x: 250, y: 410, w: 170, h: 130, label: 'UPS', g: ['ups', 'ups'] },
  bat: { x: 420, y: 410, w: 150, h: 130, label: 'Ắc quy', g: ['battery'] },
  mmr: { x: 570, y: 410, w: 150, h: 130, label: 'Nhà mạng', g: ['odf', 'router'] },
  core: { x: 720, y: 410, w: 150, h: 130, label: 'Mạng lõi', g: ['switch', 'firewall'] },
  fire: { x: 870, y: 410, w: 280, h: 130, label: 'PCCC và khí chữa cháy', g: ['facp', 'cylinder', 'detector'] },
  // Trệt
  grid: { x: 20, y: 540, w: 170, h: 120, label: 'Trạm điện lưới', g: ['pylon', 'meter'] },
  mv: { x: 250, y: 540, w: 150, h: 120, label: 'Trung thế', g: ['mv'] },
  xfmr: { x: 400, y: 540, w: 150, h: 120, label: 'Máy biến áp', g: ['xfmr'] },
  switch: { x: 550, y: 540, w: 150, h: 120, label: 'Hạ thế (LV)', g: ['cabinet', 'capbank'] },
  gen: { x: 700, y: 540, w: 150, h: 120, label: 'Máy phát', g: ['gen'] },
  dock: { x: 850, y: 540, w: 150, h: 120, label: 'Bốc dỡ, kho', g: ['dock', 'forklift'] },
  lobby: { x: 1000, y: 540, w: 150, h: 120, label: 'Sảnh, bảo vệ', g: ['desk', 'gate'] },
  // Hầm
  fuel: { x: 700, y: 670, w: 150, h: 110, label: 'Bể dầu', g: ['tank'] },
  water: { x: 850, y: 670, w: 200, h: 110, label: 'Bể nước và bơm', g: ['tank', 'pump'] },
};

const FLOORS = [
  { y: 200, label: 'Mái' },
  { y: 340, label: 'Tầng 2' },
  { y: 475, label: 'Tầng 1' },
  { y: 600, label: 'Trệt' },
  { y: 730, label: 'Hầm' },
];

const LAYER_TEXT: Record<Exclude<Layer, 'all'>, string> = {
  power: 'Điện đi từ lưới qua tủ trung thế, máy biến áp, tủ hạ thế, lên phòng UPS, qua phòng phân phối rồi tới rack. Một nhánh riêng lên mái nuôi chiller và bơm. Máy phát chờ ở tầng trệt, dầu nằm dưới hầm.',
  cooling: 'Chiller làm lạnh nước trên mái, bơm đẩy xuống phòng CRAH qua hai đường (cấp CHWS và hồi CHWR). CRAH thu nhiệt từ không khí phòng máy rồi nước quay về chiller. Nước bù cho tháp lấy từ bể ở hầm.',
  network: 'Cáp quang từ nhà mạng vào phòng MMR, qua phòng mạng lõi (spine, tường lửa), lên phòng máy tới các leaf và rack, và có đường riêng tới phòng NOC để giám sát.',
};

export function BuildingMap() {
  const navigate = useNavigate();
  const { layer, setLayer } = useLayer();
  const [focusId, setFocusId] = useState<string | null>(null);
  const focused: Room | null = focusId ? ROOM_BY_ID[focusId] : null;

  const open = (id: string) => navigate(`/phong/${id}`);
  const onKey = (e: KeyboardEvent, id: string) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      open(id);
    }
  };

  const flowState = (p: Exclude<Layer, 'all'>) =>
    layer === 'all' ? styles.flowAll : layer === p ? styles.flowOn : styles.flowOff;

  return (
    <main className={styles.page} data-layer={layer === 'all' ? undefined : layer}>
      <aside className={styles.panel} aria-label="Điều khiển bản vẽ">
        <h1 className={styles.title}>Tòa nhà data center</h1>
        <p className={styles.lede}>
          Bấm vào một phòng để xem bên trong. Bật từng hệ thống để thấy đường đi của nó xuyên qua tòa nhà.
        </p>

        <div className={styles.switches} role="group" aria-label="Chọn hệ thống">
          {PILLAR_ORDER.map((p) => {
            const meta = PILLARS[p];
            const on = layer === p;
            return (
              <button
                key={p}
                type="button"
                className={`${styles.switch} ${styles[`switch_${p}`]}`}
                aria-pressed={on}
                onClick={() => setLayer(on ? 'all' : p)}
              >
                <svg className={styles.sample} viewBox="0 0 64 16" aria-hidden="true">
                  {p === 'power' && (
                    <>
                      <path d="M2 8H62" className={styles.sampleConduit} />
                      <path d="M2 8H62" className={styles.flowPower} />
                    </>
                  )}
                  {p === 'cooling' && (
                    <>
                      <path d="M2 4H62" className={styles.flowCoolingSupply} />
                      <path d="M2 12H62" className={styles.flowCoolingReturn} />
                    </>
                  )}
                  {p === 'network' && <path d="M2 8H62" className={styles.flowNetwork} />}
                </svg>
                <span className={styles.switchName}>{meta.nameVi}</span>
                <span className={styles.switchEn}>{meta.nameEn}</span>
              </button>
            );
          })}
        </div>

        <div className={styles.readout} aria-live="polite">
          {layer !== 'all' && (
            <>
              <h2 className={styles.readoutHead}>{PILLARS[layer].nameVi}</h2>
              <p>{LAYER_TEXT[layer]}</p>
              <p className={styles.ifLost}>
                <strong>Mất {PILLARS[layer].nameVi.toLowerCase()} thì sao: </strong>
                {PILLARS[layer].ifLost}
              </p>
            </>
          )}
          {layer === 'all' && !focused && (
            <p className={styles.hint}>
              Ba hệ thống chạy song song. Điện nuôi cả lạnh lẫn mạng; lạnh giữ cho điện và mạng không cháy; mạng đưa kết quả
              ra ngoài. Mất một trong ba thì hai cái còn lại cũng mất ý nghĩa.
            </p>
          )}
          {focused && (
            <div className={styles.focus}>
              <h2 className={styles.readoutHead}>{focused.nameVi}</h2>
              <p>{focused.oneLiner}</p>
              <p className={styles.focusMeta}>
                {`${SCENE_BY_ROOM[focused.id]?.items.length ?? 0} thiết bị để bấm xem, ${focused.deviceIds.length} có thẻ đầy đủ.`}
              </p>
            </div>
          )}
        </div>

        <p className={styles.legend}>
          <span className={styles.legendBadge}>n</span> Góc phòng có ô đen cho biết có n thiết bị để bấm xem bên trong.
        </p>
      </aside>

      <div className={styles.drawing}>
        <p className={styles.scrollHint}>Kéo ngang để xem toàn bộ bản vẽ.</p>
        <svg
          viewBox="0 100 1200 700"
          className={styles.svg}
          role="img"
          aria-label="Mặt cắt tòa nhà data center gồm năm mức: mái, tầng 2, tầng 1, tầng trệt và hầm, với hai mươi phòng từ trạm điện lưới đến phòng NOC"
        >
          <defs>
            <pattern id="hatch" width="9" height="9" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
              <line x1="0" y1="0" x2="0" y2="9" className={styles.hatchLine} />
            </pattern>
          </defs>

          {/* Mặt đất */}
          <line x1="0" y1="660" x2="1200" y2="660" className={styles.groundLine} />
          <rect x="0" y="660" width="1200" height="140" fill="url(#hatch)" opacity="0.5" />
          <rect x="250" y="660" width="800" height="10" className={styles.roomStatic} aria-hidden="true" />

          {/* Mức sàn */}
          {FLOORS.map((f) => (
            <text key={f.label} x="240" y={f.y} textAnchor="end" className={styles.floorLabel}>
              {f.label}
            </text>
          ))}

          {/* Phòng */}
          {ROOMS.map((room) => {
            const g = GEO[room.id];
            if (!g) return null;
            const relevant = layer === 'all' || room.pillars.includes(layer);
            const isFocus = focusId === room.id;
            const count = SCENE_BY_ROOM[room.id]?.items.length ?? 0;
            return (
              <g
                key={room.id}
                role="link"
                tabIndex={0}
                aria-label={`${room.nameVi}, ${count} thiết bị. ${room.oneLiner}`}
                className={`${styles.room} ${relevant ? styles.roomRelevant : styles.roomDim} ${isFocus ? styles.roomFocus : ''}`}
                data-pillars={room.pillars.join(' ')}
                onClick={() => open(room.id)}
                onKeyDown={(e) => onKey(e, room.id)}
                onMouseEnter={() => setFocusId(room.id)}
                onMouseLeave={() => setFocusId(null)}
                onFocus={() => setFocusId(room.id)}
                onBlur={() => setFocusId(null)}
              >
                <rect x={g.x} y={g.y} width={g.w} height={g.h} className={styles.roomBox} />
                {count > 0 && (
                  <g>
                    <rect x={g.x + g.w - 30} y={g.y} width="30" height="26" className={styles.badgeBox} />
                    <text x={g.x + g.w - 15} y={g.y + 18} textAnchor="middle" className={styles.badgeText}>
                      {count}
                    </text>
                  </g>
                )}
              </g>
            );
          })}

          {/* Hình thiết bị tiêu biểu trong từng phòng (không tương tác, nằm dưới đường dẫn) */}
          <g className={styles.glyphs} aria-hidden="true">
            {ROOMS.map((room) => {
              const g = GEO[room.id];
              if (!g?.g) return null;
              const n = g.g.length;
              const slot = (g.w - 24) / n;
              const gw = Math.min(70, slot - 6);
              const gh = gw * 0.7;
              const y = g.y + g.h - gh - 12;
              return g.g.map((k, idx) => (
                <Glyph key={`${room.id}-${idx}`} kind={k} x={g.x + 12 + idx * slot + (slot - gw) / 2} y={y} w={gw} h={gh} />
              ));
            })}
          </g>

          {/* Đường dẫn của ba hệ thống */}
          <g className={`${styles.flowGroup} ${flowState('power')}`} data-pillar="power" aria-hidden="true">
            {[
              'M190 626H850',
              'M625 626V552H335V500',
              'M335 500V340H455',
              'M850 640H1170V200H1000',
              'M800 200H720',
              'M775 670V626',
            ].map((d) => (
              <g key={d}>
                <path d={d} className={styles.conduit} />
                <path d={d} className={styles.flowPower} />
              </g>
            ))}
            {[[325, 626], [475, 626], [625, 626], [775, 626], [335, 500], [455, 340], [1000, 200]].map(([x, y]) => (
              <rect key={`${x}${y}`} x={x - 5} y={y - 5} width="10" height="10" className={styles.nodePower} />
            ))}
          </g>

          <g className={`${styles.flowGroup} ${flowState('cooling')}`} data-pillar="cooling" aria-hidden="true">
            <path d="M800 190H700" className={styles.flowCoolingSupply} />
            <path d="M800 225H700" className={styles.flowCoolingReturn} />
            <path d="M860 270V350" className={styles.flowCoolingSupply} />
            <path d="M900 270V380" className={styles.flowCoolingReturn} />
            <circle cx="860" cy="350" r="6" className={styles.nodeCooling} />
            <circle cx="900" cy="380" r="6" className={styles.nodeCooling} />
          </g>

          <g className={`${styles.flowGroup} ${flowState('network')}`} data-pillar="network" aria-hidden="true">
            {['M20 536H645V470', 'M645 470H795', 'M760 470V340H600', 'M795 470H1050V345'].map((d) => (
              <g key={d}>
                <path d={d} className={styles.fiber} />
                <path d={d} className={styles.flowNetwork} />
              </g>
            ))}
            {[[645, 470], [795, 470], [1050, 345], [600, 340]].map(([x, y]) => (
              <circle key={`${x}${y}`} cx={x} cy={y} r="6" className={styles.nodeNetwork} />
            ))}
            <text x="24" y="526" className={styles.edgeNote}>Cáp từ nhà mạng</text>
          </g>

          <text x="20" y="528" className={styles.edgeNote} aria-hidden="true" />

          {/* Nhãn phòng vẽ sau cùng để đường dẫn không cắt ngang chữ; viền nền giúp chữ đọc được */}
          <g aria-hidden="true" className={styles.labelLayer}>
            {ROOMS.map((room) => {
              const g = GEO[room.id];
              if (!g) return null;
              const relevant = layer === 'all' || room.pillars.includes(layer);
              const hasBadge = (SCENE_BY_ROOM[room.id]?.items.length ?? 0) > 0;
              const endX = g.x + g.w - (hasBadge ? 40 : 14);
              return (
                <text key={room.id} x={g.end ? endX : g.x + 12} y={g.y + 27} textAnchor={g.end ? 'end' : 'start'} className={`${styles.label} ${relevant ? '' : styles.labelDim}`}>{g.label}</text>
              );
            })}
          </g>
        </svg>
      </div>
    </main>
  );
}
