import type { GlyphKind, Scene, SceneLink } from './types.ts';

type Item = [id: string, c: number, r: number, glyph: GlyphKind, cs?: number, rs?: number];
type Link = [a: string, b: string, k: SceneLink['k'], text?: string];

function scene(roomId: string, cols: number, rows: number, items: Item[], links: Link[]): Scene {
  return {
    roomId,
    cols,
    rows,
    items: items.map(([id, c, r, glyph, cs, rs]) => ({ id, c, r, glyph, cs, rs })),
    links: links.map(([a, b, k, text]) => ({ a, b, k, text })),
  };
}

/**
 * Bố trí thiết bị trong từng phòng: lưới cột x hàng, đường nối theo chiều chảy của điện, nước lạnh, mạng, dầu và tín hiệu.
 * Id có thể là thiết bị có thẻ đầy đủ (devices/) hoặc thiết bị nhỏ (equipment/).
 */
export const SCENES: Scene[] = [
  scene('grid', 4, 1,
    [['hv-line', 0, 0, 'pylon'], ['util-meter', 1, 0, 'meter'], ['lightning', 2, 0, 'sensor'], ['earthing', 3, 0, 'earth']],
    [['hv-line', 'util-meter', 'power', 'Trung thế'], ['lightning', 'earthing', 'signal', 'Dòng sét xuống đất']]),

  scene('mv', 4, 2,
    [['mv-switchgear', 0, 0, 'mv', 2, 2], ['mv-relay', 2, 0, 'relay'], ['mv-ctvt', 3, 0, 'meter'], ['mv-dc', 2, 1, 'dcpanel']],
    [['mv-ctvt', 'mv-relay', 'signal', 'Đo dòng, áp'], ['mv-relay', 'mv-switchgear', 'signal', 'Lệnh cắt'], ['mv-dc', 'mv-relay', 'power', 'Nguồn DC']]),

  scene('xfmr', 4, 2,
    [['transformer', 0, 0, 'xfmr', 2, 2], ['xfmr-temp', 2, 0, 'sensor'], ['xfmr-busduct', 2, 1, 'feeder', 2, 1]],
    [['xfmr-temp', 'transformer', 'signal', 'Nhiệt độ cuộn dây'], ['transformer', 'xfmr-busduct', 'power', 'Hạ thế 400 V']]),

  scene('switch', 4, 2,
    [['acb', 0, 0, 'acb'], ['ats', 1, 0, 'cabinet'], ['msb', 2, 0, 'cabinet', 2, 1],
      ['lv-meter', 0, 1, 'meter'], ['lv-spd', 1, 1, 'relay'], ['capbank', 2, 1, 'capbank'], ['lv-dist', 3, 1, 'esdb']],
    [['acb', 'ats', 'power', 'Nguồn lưới'], ['ats', 'msb', 'power'], ['msb', 'capbank', 'power', 'Bù cos phi'], ['msb', 'lv-dist', 'power', 'Ra các nhánh'], ['lv-meter', 'lv-spd', 'signal']]),

  scene('gen', 5, 2,
    [['day-tank', 0, 0, 'tank'], ['genset', 1, 0, 'gen', 2, 1], ['sync-panel', 3, 0, 'syncpanel'], ['loadbank-point', 4, 0, 'box'],
      ['exhaust', 0, 1, 'pipes'], ['start-batt', 1, 1, 'battery'], ['gen-ctrl', 2, 1, 'dcpanel']],
    [['day-tank', 'genset', 'fuel', 'Dầu'], ['genset', 'sync-panel', 'power', 'Điện'], ['sync-panel', 'loadbank-point', 'power'], ['gen-ctrl', 'genset', 'signal', 'Khởi động, dừng'], ['start-batt', 'genset', 'power', 'Đề']]),

  scene('fuel', 4, 2,
    [['fill-point', 0, 0, 'valve'], ['bulk-tank', 1, 0, 'tank', 2, 1], ['fuel-level', 3, 0, 'level'],
      ['fuel-bund', 0, 1, 'bund'], ['fuel-polish', 1, 1, 'filter'], ['fuel-pump', 2, 1, 'pump'], ['foam-system', 3, 1, 'chem']],
    [['fill-point', 'bulk-tank', 'fuel', 'Xe bồn'], ['fuel-level', 'bulk-tank', 'signal', 'Mức dầu'], ['bulk-tank', 'fuel-polish', 'fuel'], ['bulk-tank', 'fuel-pump', 'fuel', 'Lên bể ngày'], ['foam-system', 'bulk-tank', 'signal', 'Bọt khi có cháy']]),

  scene('ups', 5, 2,
    [['ups-input', 0, 0, 'cabinet'], ['ups-online', 1, 0, 'ups', 2, 1], ['db-ups', 3, 0, 'esdb'], ['epo', 4, 0, 'box'],
      ['maint-bypass', 0, 1, 'acb', 4, 1]],
    [['ups-input', 'ups-online', 'power', 'Qua UPS'], ['ups-online', 'db-ups', 'power'], ['ups-input', 'maint-bypass', 'power', 'Đường vòng'], ['maint-bypass', 'db-ups', 'power']]),

  scene('bat', 4, 2,
    [['battery-bank', 0, 0, 'battery', 2, 2], ['dc-breaker', 2, 0, 'acb'], ['bat-vent', 3, 0, 'filter'],
      ['bat-bms', 2, 1, 'dcpanel'], ['eyewash', 3, 1, 'chem']],
    [['battery-bank', 'dc-breaker', 'power', 'Bus DC'], ['bat-bms', 'battery-bank', 'signal', 'Đo từng bình']]),

  scene('dist', 4, 2,
    [['feeder', 0, 0, 'feeder'], ['esdb', 1, 0, 'esdb', 2, 1], ['sts', 3, 0, 'sts'],
      ['floor-pdu', 1, 1, 'pdu', 2, 1], ['branch-meter', 3, 1, 'meter']],
    [['feeder', 'esdb', 'power', 'Từ DB UPS'], ['esdb', 'sts', 'power'], ['esdb', 'floor-pdu', 'power', 'Tới rack'], ['branch-meter', 'floor-pdu', 'signal', 'Đo dòng']]),

  scene('mmr', 4, 2,
    [['fiber-entry', 0, 0, 'tray'], ['carrier-rack', 1, 0, 'server'], ['odf', 2, 0, 'odf'], ['edge-router', 3, 0, 'router'],
      ['cable-tray', 0, 1, 'tray', 4, 1]],
    [['fiber-entry', 'carrier-rack', 'network', 'Cáp nhà mạng'], ['carrier-rack', 'odf', 'network'], ['odf', 'edge-router', 'network', 'Jumper quang']]),

  scene('core', 4, 2,
    [['ddos', 0, 0, 'box'], ['firewall', 1, 0, 'firewall'], ['core-router', 2, 0, 'router'], ['spine-switch', 3, 0, 'switch'],
      ['oob-net', 2, 1, 'switch'], ['time-server', 3, 1, 'box']],
    [['ddos', 'firewall', 'network', 'Lưu lượng sạch'], ['firewall', 'core-router', 'network'], ['core-router', 'spine-switch', 'network', 'Tới leaf'], ['oob-net', 'core-router', 'signal', 'Quản trị'], ['time-server', 'spine-switch', 'signal', 'NTP']]),

  scene('hall', 5, 3,
    [['busway', 0, 0, 'busway', 2, 1], ['containment', 2, 0, 'contain', 2, 1], ['temp-sensor', 4, 0, 'sensor'],
      ['rack-pdu', 0, 1, 'pdu'], ['rack', 1, 1, 'racks', 2, 1], ['leaf-switch', 3, 1, 'switch'],
      ['raised-floor', 1, 2, 'tray', 3, 1]],
    [['busway', 'rack-pdu', 'power', 'Điện A và B'], ['rack-pdu', 'rack', 'power'], ['leaf-switch', 'rack', 'network', 'Cáp mạng'],
      ['containment', 'rack', 'cooling', 'Khí lạnh'], ['raised-floor', 'rack', 'cooling'], ['temp-sensor', 'containment', 'signal', 'Nhiệt độ']]),

  scene('crah', 6, 2,
    [['chws', 0, 0, 'pipes'], ['chw-valve', 1, 0, 'valve'], ['crah', 2, 0, 'crah', 2, 2], ['dehumidifier', 4, 0, 'dehum'], ['leak-detect', 5, 0, 'leak'],
      ['chwr', 1, 1, 'pipes'], ['humidifier', 4, 1, 'humid'], ['cond-pump', 5, 1, 'pump']],
    [['chws', 'chw-valve', 'cooling', 'Nước lạnh cấp'], ['chw-valve', 'crah', 'cooling'], ['crah', 'chwr', 'cooling', 'Nước hồi'], ['dehumidifier', 'leak-detect', 'signal'], ['humidifier', 'cond-pump', 'cooling']]),

  scene('noc', 5, 2,
    [['video-wall', 0, 0, 'wall', 3, 1], ['bms', 3, 0, 'box'], ['dcim', 4, 0, 'box'],
      ['noc-desk', 0, 1, 'desk', 2, 1], ['ops-phone', 2, 1, 'phone'], ['nms', 3, 1, 'box'], ['ticketing', 4, 1, 'box']],
    [['bms', 'video-wall', 'signal', 'Cơ điện'], ['dcim', 'bms', 'signal'], ['noc-desk', 'video-wall', 'signal'], ['nms', 'ticketing', 'signal', 'Tạo ticket']]),

  scene('plant', 6, 2,
    [['chw-header', 0, 0, 'pipes', 6, 1],
      ['chw-pump', 0, 1, 'pump'], ['pump-vfd', 1, 1, 'dcpanel'], ['hx-plate', 2, 1, 'hx'], ['exp-tank', 3, 1, 'tank'], ['buffer-tank', 4, 1, 'tank'], ['dp-valve', 5, 1, 'valve']],
    [['chw-header', 'chw-pump', 'cooling', 'CHWS và CHWR'], ['pump-vfd', 'chw-pump', 'power', 'Tốc độ'], ['chw-header', 'hx-plate', 'cooling'], ['chw-header', 'exp-tank', 'cooling'], ['chw-header', 'buffer-tank', 'cooling'], ['dp-valve', 'chw-header', 'cooling']]),

  scene('chiller', 6, 2,
    [['chiller', 0, 0, 'chiller', 2, 2], ['cwp', 2, 0, 'pump'], ['cooling-tower', 3, 0, 'tower', 2, 2], ['plant-ctrl', 5, 0, 'dcpanel'],
      ['water-treat', 2, 1, 'chem'], ['free-cool', 5, 1, 'hx']],
    [['chiller', 'cwp', 'cooling', 'Nước giải nhiệt'], ['cwp', 'cooling-tower', 'cooling'], ['water-treat', 'cwp', 'cooling', 'Hóa chất'], ['plant-ctrl', 'cooling-tower', 'signal'], ['free-cool', 'cooling-tower', 'cooling']]),

  scene('fire', 4, 3,
    [['smoke-det', 0, 0, 'detector'], ['vesda', 1, 0, 'detector'], ['preaction', 2, 0, 'valve'], ['sounder-strobe', 3, 0, 'sensor'],
      ['facp', 0, 1, 'facp', 2, 1], ['gas-release', 2, 1, 'dcpanel'], ['gas-cyl', 3, 1, 'cylinder'],
      ['gas-nozzle', 0, 2, 'valve'], ['relief-vent', 1, 2, 'box'], ['fire-damper', 2, 2, 'valve'], ['abort-manual', 3, 2, 'box']],
    [['smoke-det', 'facp', 'signal', 'Báo khói'], ['vesda', 'facp', 'signal'], ['facp', 'gas-release', 'signal', 'Lệnh xả'], ['gas-release', 'gas-cyl', 'signal'], ['gas-release', 'preaction', 'signal'],
      ['facp', 'sounder-strobe', 'signal', 'Còi đèn'], ['facp', 'fire-damper', 'signal', 'Đóng van gió'], ['abort-manual', 'gas-release', 'signal', 'Hủy hoặc xả tay']]),

  scene('water', 3, 2,
    [['water-tank', 0, 0, 'tank', 1, 2], ['makeup-pump', 1, 0, 'pump'], ['fire-pump', 1, 1, 'pump'], ['jockey-pump', 2, 1, 'pump']],
    [['water-tank', 'makeup-pump', 'cooling', 'Bù nước cho tháp'], ['water-tank', 'fire-pump', 'cooling', 'Chữa cháy'], ['jockey-pump', 'fire-pump', 'cooling']]),

  scene('lobby', 4, 2,
    [['visitor-desk', 0, 0, 'desk'], ['guard-desk', 1, 0, 'desk'], ['mantrap', 2, 0, 'gate'], ['access-ctrl', 3, 0, 'dcpanel'],
      ['cctv', 1, 1, 'camera']],
    [['visitor-desk', 'guard-desk', 'move', 'Khách đã duyệt'], ['guard-desk', 'mantrap', 'move'], ['mantrap', 'access-ctrl', 'signal', 'Mở cửa'], ['cctv', 'guard-desk', 'signal', 'Hình ảnh']]),

  scene('dock', 4, 1,
    [['loading-bay', 0, 0, 'dock'], ['forklift', 1, 0, 'forklift'], ['staging-bench', 2, 0, 'bench'], ['spare-store', 3, 0, 'box']],
    [['loading-bay', 'forklift', 'move', 'Hàng đến'], ['forklift', 'staging-bench', 'move'], ['staging-bench', 'spare-store', 'move', 'Phụ tùng']]),
];

export const SCENE_BY_ROOM: Record<string, Scene> = Object.fromEntries(SCENES.map((s) => [s.roomId, s]));
