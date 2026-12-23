/*
 * Liên kết giữa quy trình và thiết bị trong phòng (thiết bị có thẻ hoặc thiết bị nhỏ).
 * Khi bấm một thiết bị trong sơ đồ phòng, các quy trình liên quan hiện ra.
 */
const LINKS: Record<string, string[]> = {
  'rb-power-loss': ['hv-line', 'mv-switchgear', 'transformer', 'msb', 'ats', 'genset', 'ups-online', 'util-meter'],
  'rb-mv-trip': ['mv-switchgear', 'mv-relay', 'mv-dc', 'mv-ctvt', 'hv-line', 'transformer'],
  'rb-acb-trip': ['acb', 'msb', 'lv-dist', 'esdb', 'db-ups', 'ups-input'],
  'rb-gen-fail': ['genset', 'gen-ctrl', 'start-batt', 'day-tank', 'sync-panel', 'exhaust'],
  'genset-test': ['genset', 'loadbank-point', 'sync-panel', 'gen-ctrl', 'start-batt'],
  'rb-fuel-low': ['bulk-tank', 'day-tank', 'fuel-pump', 'fuel-level', 'fill-point', 'fuel-polish', 'fuel-bund', 'genset'],
  'rb-ups-battery': ['ups-online', 'battery-bank', 'ups-input', 'bat-bms', 'dc-breaker'],
  'rb-battery-alarm': ['battery-bank', 'bat-bms', 'dc-breaker', 'bat-vent', 'eyewash'],
  'rb-feed-loss': ['esdb', 'feeder', 'floor-pdu', 'sts', 'rack-pdu', 'db-ups', 'busway', 'branch-meter'],
  'rb-hot-room': ['crah', 'temp-sensor', 'containment', 'chiller', 'chw-pump', 'raised-floor'],
  'rb-crah': ['crah', 'chw-valve', 'chws', 'chwr'],
  'rb-chiller': ['chiller', 'cwp', 'plant-ctrl', 'cooling-tower', 'free-cool'],
  'rb-pump-fail': ['chw-pump', 'pump-vfd', 'cwp', 'chw-header', 'buffer-tank', 'dp-valve'],
  'rb-humidity': ['dehumidifier', 'humidifier', 'temp-sensor', 'cond-pump'],
  'rb-leak': ['leak-detect', 'cond-pump', 'chws', 'chwr', 'raised-floor', 'chw-header'],
  'rb-tower-water': ['makeup-pump', 'water-tank', 'cooling-tower', 'water-treat'],
  'rb-fire-alarm': ['facp', 'smoke-det', 'vesda', 'gas-cyl', 'gas-release', 'preaction', 'fire-pump', 'sounder-strobe'],
  'rb-gas-release': ['gas-release', 'abort-manual', 'gas-cyl', 'gas-nozzle', 'relief-vent', 'fire-damper', 'sounder-strobe', 'facp', 'vesda', 'smoke-det'],
  'rb-link-down': ['edge-router', 'odf', 'carrier-rack', 'fiber-entry', 'spine-switch', 'leaf-switch', 'core-router'],
  'rb-link-flap': ['edge-router', 'odf', 'leaf-switch', 'spine-switch', 'cable-tray'],
  'rb-isp-down': ['edge-router', 'carrier-rack', 'fiber-entry', 'core-router'],
  'rb-monitor-blind': ['bms', 'dcim', 'nms', 'video-wall', 'plant-ctrl'],
  'alarm-triage': ['nms', 'bms', 'video-wall', 'ticketing', 'dcim'],
  'maint-support': ['maint-bypass', 'ups-online', 'ats', 'genset', 'chiller'],
  'alarm-suppress': ['bms', 'nms'],
  'access-visitor': ['guard-desk', 'mantrap', 'access-ctrl', 'visitor-desk', 'cctv'],
  'smart-hands': ['rack', 'rack-pdu', 'odf', 'leaf-switch'],
  'equipment-install': ['loading-bay', 'staging-bench', 'rack', 'dcim', 'rack-pdu'],
  'equipment-decom': ['rack', 'dcim', 'rack-pdu'],
  'electric-shock': ['epo', 'msb', 'esdb'],
  evacuation: ['facp', 'gas-release', 'mantrap'],
  'ticket-intake': ['ticketing', 'noc-desk', 'ops-phone'],
  'shift-handover': ['noc-desk', 'video-wall'],
  walkthrough: ['rack', 'temp-sensor', 'leak-detect', 'ups-online', 'crah'],
};

/** Từ id thiết bị tới danh sách id quy trình. */
export const PROCS_BY_ITEM: Record<string, string[]> = (() => {
  const out: Record<string, string[]> = {};
  for (const [pid, items] of Object.entries(LINKS)) {
    for (const it of items) (out[it] ??= []).push(pid);
  }
  return out;
})();

export const PROC_ITEM_LINKS = LINKS;
