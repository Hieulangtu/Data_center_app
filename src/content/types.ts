export type Pillar = 'power' | 'cooling' | 'network' | 'facility' | 'safety' | 'ops';

export interface SourceRef {
  title: string;
  org?: string;
  url?: string;
  note?: string;
}

export interface Part {
  /** Phải trùng với id của hotspot trong sơ đồ SVG */
  id: string;
  label: string;
  labelEn?: string;
  role: string;
}

export interface Spec {
  label: string;
  value: string;
  note?: string;
  /** Chưa đối chiếu nguồn: giao diện sẽ hiện dấu "cần kiểm chứng" */
  needsVerify?: boolean;
}

export interface FailureMode {
  mode: string;
  signs: string;
  impact: string;
  nocAction: string;
}

export interface Device {
  id: string;
  nameVi: string;
  nameEn: string;
  abbr?: string;
  pillar: Pillar;
  roomId: string;
  oneLiner: string;
  /** id thiết bị (nếu đã có thẻ) hoặc tên thường (nếu chưa) */
  upstream: ChainLink[];
  downstream: ChainLink[];
  parts: Part[];
  specs: Spec[];
  failureModes: FailureMode[];
  /** 60-90 từ, nói được trong 30 giây */
  answer30s: string;
  faq: { q: string; a: string }[];
  sources: SourceRef[];
  /** Ghi chú riêng cho môi trường colocation / doanh nghiệp */
  colo?: string;
  enterprise?: string;
}

export interface ChainLink {
  label: string;
  deviceId?: string;
}

/* ---------- Cảnh trong phòng: thiết bị, bố trí, đường nối ---------- */

/** Mục thiết bị nhỏ (chưa có thẻ đầy đủ): đủ để trả lời năm câu của giám đốc. */
export interface Equip {
  id: string;
  nameVi: string;
  nameEn?: string;
  /** Tên ngắn để ghi trên hình (tối đa khoảng 20 ký tự) */
  short: string;
  pillar: Pillar;
  /** Nó là gì */
  is: string;
  /** Nó làm gì */
  does: string;
  /** Nằm ở đâu trong chuỗi (trước và sau nó là gì) */
  where: string;
  /** Hỏng thì sao */
  fail: string;
  /** NOC làm gì */
  noc: string;
  /** Con số hay điểm cần nhớ thêm */
  facts?: string[];
  /** Có chỗ nào chưa chắc, cần đối chiếu hồ sơ thật của cơ sở */
  needsVerify?: boolean;
  /** Bài học liên quan */
  lessons?: string[];
}

export type GlyphKind =
  | 'pylon' | 'meter' | 'earth' | 'mv' | 'cabinet' | 'acb' | 'capbank' | 'xfmr' | 'relay' | 'dcpanel' | 'syncpanel'
  | 'gen' | 'tank' | 'pump' | 'pipes' | 'hx' | 'chiller' | 'tower' | 'crah' | 'dehum' | 'humid' | 'leak' | 'filter'
  | 'ups' | 'battery' | 'esdb' | 'sts' | 'feeder' | 'racks' | 'pdu' | 'busway' | 'rpp' | 'sensor' | 'tray' | 'contain'
  | 'router' | 'switch' | 'odf' | 'firewall' | 'cylinder' | 'facp' | 'detector' | 'desk' | 'wall' | 'server' | 'phone'
  | 'camera' | 'gate' | 'forklift' | 'bench' | 'dock' | 'bund' | 'level' | 'chem' | 'valve' | 'box';

export interface SceneItem {
  /** id của Device (có thẻ) hoặc của Equip */
  id: string;
  c: number;
  r: number;
  cs?: number;
  rs?: number;
  glyph: GlyphKind;
}

export interface SceneLink {
  a: string;
  b: string;
  /** Loại đường: điện, lạnh (nước hoặc khí), mạng, nhiên liệu, tín hiệu điều khiển */
  k: 'power' | 'cooling' | 'network' | 'fuel' | 'signal' | 'move';
  text?: string;
}

export interface Scene {
  roomId: string;
  cols: number;
  rows: number;
  items: SceneItem[];
  links: SceneLink[];
}

export interface Room {
  id: string;
  nameVi: string;
  nameEn: string;
  /** Tầng dùng để vẽ: 'ext' ngoài trời, 'B' hầm, 'G' trệt, '1', '2', 'R' mái */
  level: 'ext' | 'B' | 'G' | '1' | '2' | 'R';
  pillars: Pillar[];
  oneLiner: string;
  /** Thiết bị đã có thẻ đầy đủ */
  deviceIds: string[];
  /** Phòng nhận và gửi những gì (điện/nước lạnh/dữ liệu/...) */
  flows: { pillar: Pillar; text: string }[];
}

export interface PillarMeta {
  id: Pillar;
  nameVi: string;
  nameEn: string;
  /** Mô tả ngắn gọn vai trò */
  job: string;
  /** Mất nó thì sao */
  ifLost: string;
  /** Kiểu nét vẽ để người học nhận ra trên bản vẽ */
  lineStyle: string;
}

/* ---------- Bài học ---------- */
export type WidgetId = 'availability' | 'pue' | 'redundancy' | 'units' | 'power3' | 'battery' | 'airflow' | 'chwflow' | 'cop' | 'voltdrop' | 'scc' | 'pfc' | 'subnet' | 'oversub' | 'priority' | 'risk' | 'raid' | 'tco' | 'glossary' | 'pmplan' | 'rackplan' | 'cpm' | 'shiftstaff' | 'ssvc' | 'sim3' | 'reportclock' | 'evidencecalc' | 'houseload';
export type SimId = 'power-chain' | 'dual-feed' | 'gen-sequence' | 'ups-modes' | 'refrig-cycle' | 'chilled-loop' | 'aisle' | 'spine-leaf' | 'chiller-run' | 'chiller-staging' | 'elv-flow' | 'sensor-quality' | 'cctv-planner' | 'cx-ladder' | 'warranty-who' | 'gas-room' | 'preaction-valve' | 'home-switch' | 'home-meter' | 'home-motor' | 'home-fault' | 'dns-detective' | 'prompt-lab';

export type Block =
  | { t: 'h'; text: string }
  | { t: 'p'; text: string }
  | { t: 'ul'; items: string[] }
  | { t: 'ol'; items: string[] }
  | { t: 'note'; kind: 'tip' | 'warn' | 'verify' | 'colo'; title?: string; text: string }
  | { t: 'table'; head: string[]; rows: string[][]; caption?: string }
  | { t: 'widget'; id: WidgetId }
  | { t: 'sim'; id: SimId }
  | { t: 'figure'; id: string; caption?: string }
  | { t: 'photo'; id: string; caption?: string }
  | { t: 'photos'; ids: string[] }
  | { t: 'link'; label: string; to: string }
  | { t: 'code'; text: string; caption?: string }
  | { t: 'answer30'; text: string };

export interface Lesson {
  id: string;
  /** Mô-đun: 'm0' tổng quan, 'power', 'cooling', 'network', ... */
  module: string;
  title: string;
  summary: string;
  minutes: number;
  pillar: Pillar;
  blocks: Block[];
  /** Thiết bị liên quan (có thẻ) */
  deviceIds?: string[];
  sources: SourceRef[];
}

export interface ModuleMeta {
  id: string;
  title: string;
  blurb: string;
}

/* ---------- Câu hỏi ---------- */
export interface Question {
  id: string;
  pillar: Pillar;
  /** 1 khái niệm, 2 so sánh hoặc giải thích vì sao, 3 tình huống */
  level: 1 | 2 | 3;
  kind: 'mcq' | 'interview';
  q: string;
  /** Chỉ cho mcq */
  options?: string[];
  /** Chỉ số đáp án đúng trong options */
  answer?: number;
  /** mcq: lời giải thích; interview: đáp án nói được trong 30-60 giây */
  shortAnswer: string;
  fullAnswer?: string;
  pitfalls?: string[];
  followUps?: string[];
  deviceId?: string;
  lessonId?: string;
  needsVerify?: boolean;
}
