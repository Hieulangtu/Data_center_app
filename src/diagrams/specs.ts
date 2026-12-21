import type { GlyphKind } from '../content/types.ts';

export interface SpecBox {
  id: string;
  x: number;
  y: number;
  w: number;
  h: number;
  glyph: GlyphKind;
  t: string;
  s?: string;
}

export interface SpecLine {
  d: string;
  /** line: nét liền; dash: nét đứt (tín hiệu); power: xung điện; water, waterBack: nước; packet: gói tin */
  k: 'line' | 'dash' | 'power' | 'water' | 'waterBack' | 'packet';
}

export interface SpecNote {
  x: number;
  y: number;
  t: string;
  anchor?: 'start' | 'middle' | 'end';
}

export interface DiagramSpec {
  w: number;
  h: number;
  label: string;
  boxes: SpecBox[];
  lines: SpecLine[];
  notes?: SpecNote[];
}

/** Sơ đồ khai báo bằng dữ liệu cho các thẻ thiết bị mới. Id hộp phải trùng id bộ phận trong thẻ. */
export const SPECS: Record<string, DiagramSpec> = {
  'mv-switchgear': {
    w: 820, h: 420, label: 'Sơ đồ tủ đóng cắt trung thế: từ cáp vào, máy cắt, tới ngăn ra máy biến áp, cùng mạch đo và bảo vệ',
    boxes: [
      { id: 'incomer', x: 20, y: 150, w: 150, h: 120, glyph: 'cabinet', t: 'Ngăn vào', s: 'dao cách ly, cáp' },
      { id: 'busbar', x: 230, y: 20, w: 300, h: 80, glyph: 'busway', t: 'Thanh cái' },
      { id: 'vcb', x: 230, y: 150, w: 150, h: 120, glyph: 'acb', t: 'Máy cắt chân không', s: 'VCB' },
      { id: 'feederout', x: 440, y: 150, w: 150, h: 120, glyph: 'xfmr', t: 'Ngăn ra', s: 'tới máy biến áp' },
      { id: 'earthsw', x: 230, y: 320, w: 150, h: 90, glyph: 'earth', t: 'Dao tiếp địa' },
      { id: 'relay', x: 630, y: 20, w: 170, h: 100, glyph: 'relay', t: 'Rơ-le bảo vệ' },
      { id: 'ctvt', x: 630, y: 150, w: 170, h: 100, glyph: 'meter', t: 'Biến dòng, áp đo' },
      { id: 'dc', x: 630, y: 280, w: 170, h: 110, glyph: 'dcpanel', t: 'Nguồn DC', s: 'điều khiển' },
    ],
    lines: [
      { d: 'M170 210H230', k: 'power' }, { d: 'M380 210H440', k: 'power' },
      { d: 'M95 150V60H230', k: 'line' }, { d: 'M305 100V150', k: 'line' },
      { d: 'M305 270V320', k: 'dash' },
      { d: 'M715 150V120', k: 'dash' }, { d: 'M630 70H600V210H590', k: 'dash' }, { d: 'M715 280V250', k: 'dash' },
    ],
    notes: [{ x: 20, y: 300, t: 'Cáp từ điện lực', anchor: 'start' }, { x: 20, y: 345, t: 'Nét đứt: tín hiệu đo,', anchor: 'start' }, { x: 20, y: 363, t: 'lệnh cắt, nguồn điều khiển', anchor: 'start' }],
  },
  msb: {
    w: 820, h: 420, label: 'Sơ đồ tủ hạ thế chính: hai máy cắt vào có khóa liên động, thanh cái, nhánh ra, bảo vệ và đo',
    boxes: [
      { id: 'acbn', x: 20, y: 20, w: 170, h: 120, glyph: 'acb', t: 'ACB nguồn lưới', s: 'từ máy biến áp' },
      { id: 'interlock', x: 20, y: 160, w: 170, h: 90, glyph: 'relay', t: 'Khóa liên động' },
      { id: 'acbg', x: 20, y: 270, w: 170, h: 130, glyph: 'acb', t: 'ACB máy phát', s: 'từ tủ hòa đồng bộ' },
      { id: 'busbar', x: 260, y: 170, w: 330, h: 80, glyph: 'feeder', t: 'Thanh cái' },
      { id: 'outgoing', x: 640, y: 140, w: 170, h: 140, glyph: 'esdb', t: 'Nhánh ra', s: 'UPS, chiller, bơm' },
      { id: 'trip', x: 260, y: 300, w: 160, h: 100, glyph: 'relay', t: 'Bảo vệ điện tử' },
      { id: 'meter', x: 440, y: 300, w: 150, h: 100, glyph: 'meter', t: 'Đồng hồ đa năng' },
    ],
    lines: [
      { d: 'M190 80H225V195H260', k: 'power' }, { d: 'M190 335H225V225H260', k: 'power' }, { d: 'M590 210H640', k: 'power' },
      { d: 'M105 140V160', k: 'dash' }, { d: 'M105 250V270', k: 'dash' },
      { d: 'M340 250V300', k: 'dash' }, { d: 'M515 250V300', k: 'dash' },
    ],
    notes: [{ x: 260, y: 150, t: 'Chỉ một nguồn vào thanh cái tại một thời điểm', anchor: 'start' }],
  },
  'chw-pump': {
    w: 820, h: 420, label: 'Sơ đồ bơm nước lạnh: van hút và lọc, vỏ và cánh bơm, phớt, motor, biến tần, van một chiều',
    boxes: [
      { id: 'suction', x: 20, y: 150, w: 150, h: 110, glyph: 'valve', t: 'Van hút và lọc' },
      { id: 'volute', x: 240, y: 120, w: 170, h: 170, glyph: 'pump', t: 'Vỏ và cánh bơm' },
      { id: 'seal', x: 250, y: 10, w: 150, h: 80, glyph: 'chem', t: 'Phớt cơ khí' },
      { id: 'motor', x: 470, y: 130, w: 150, h: 150, glyph: 'gen', t: 'Motor điện' },
      { id: 'vfd', x: 670, y: 130, w: 140, h: 150, glyph: 'dcpanel', t: 'Biến tần' },
      { id: 'discharge', x: 240, y: 330, w: 170, h: 80, glyph: 'valve', t: 'Van một chiều' },
      { id: 'sensors', x: 20, y: 310, w: 150, h: 100, glyph: 'sensor', t: 'Áp kế, cảm biến' },
    ],
    lines: [
      { d: 'M170 205H240', k: 'water' }, { d: 'M325 290V330', k: 'water' }, { d: 'M410 410H470', k: 'water' },
      { d: 'M410 205H470', k: 'line' }, { d: 'M670 205H620', k: 'power' },
      { d: 'M325 90V120', k: 'dash' }, { d: 'M95 260V310', k: 'dash' },
    ],
    notes: [{ x: 20, y: 130, t: 'Nước nóng hồi về', anchor: 'start' }, { x: 480, y: 400, t: 'Nước lạnh tới CRAH', anchor: 'start' }],
  },
  'battery-bank': {
    w: 820, h: 420, label: 'Sơ đồ dàn ắc quy: bình, dãy, giá đỡ, thanh nối, cầu dao DC, giám sát và thông gió',
    boxes: [
      { id: 'cell', x: 20, y: 30, w: 150, h: 120, glyph: 'battery', t: 'Bình ắc quy', s: 'khối 12 V' },
      { id: 'string', x: 220, y: 30, w: 190, h: 120, glyph: 'battery', t: 'Dãy ắc quy', s: 'nối tiếp' },
      { id: 'rack', x: 20, y: 210, w: 150, h: 120, glyph: 'racks', t: 'Giá đỡ và khay' },
      { id: 'bus', x: 220, y: 210, w: 190, h: 120, glyph: 'feeder', t: 'Thanh nối, cầu chì' },
      { id: 'breaker', x: 470, y: 30, w: 160, h: 120, glyph: 'acb', t: 'Cầu dao DC', s: 'ra UPS' },
      { id: 'bms', x: 470, y: 210, w: 160, h: 120, glyph: 'dcpanel', t: 'Giám sát', s: 'từng bình' },
      { id: 'vent', x: 670, y: 30, w: 140, h: 120, glyph: 'filter', t: 'Thông gió' },
    ],
    lines: [
      { d: 'M170 90H220', k: 'power' }, { d: 'M315 150V210', k: 'power' }, { d: 'M410 270H440V90H470', k: 'power' }, { d: 'M630 90H670', k: 'dash' },
      { d: 'M95 150V210', k: 'line' }, { d: 'M550 210V150', k: 'dash' }, { d: 'M470 270H410', k: 'dash' },
    ],
    notes: [{ x: 20, y: 380, t: 'Nhiều dãy nối song song để tăng dung lượng. Điện một chiều đi tới bộ nghịch lưu của UPS.', anchor: 'start' }],
  },
  'edge-router': {
    w: 820, h: 420, label: 'Sơ đồ router biên: cổng quang tới nhà mạng, cạc đường truyền, bộ xử lý định tuyến, bảng tuyến BGP, nguồn kép và quạt',
    boxes: [
      { id: 'optics', x: 20, y: 150, w: 160, h: 120, glyph: 'odf', t: 'Module quang', s: 'cổng uplink' },
      { id: 'linecard', x: 250, y: 190, w: 200, h: 100, glyph: 'switch', t: 'Cạc đường truyền' },
      { id: 'rp', x: 250, y: 30, w: 200, h: 110, glyph: 'box', t: 'Bộ xử lý định tuyến' },
      { id: 'rib', x: 510, y: 30, w: 170, h: 110, glyph: 'wall', t: 'Bảng tuyến BGP' },
      { id: 'psu', x: 510, y: 190, w: 140, h: 100, glyph: 'dcpanel', t: 'Nguồn kép A, B' },
      { id: 'fans', x: 680, y: 190, w: 130, h: 100, glyph: 'filter', t: 'Quạt' },
      { id: 'mgmt', x: 250, y: 330, w: 200, h: 80, glyph: 'box', t: 'Quản trị, console' },
    ],
    lines: [
      { d: 'M180 210H250', k: 'packet' }, { d: 'M450 240H510', k: 'dash' }, { d: 'M350 140V190', k: 'dash' }, { d: 'M450 85H510', k: 'dash' },
      { d: 'M350 290V330', k: 'dash' }, { d: 'M650 240H680', k: 'dash' },
    ],
    notes: [{ x: 20, y: 130, t: 'Cáp quang từ nhà mạng', anchor: 'start' }, { x: 20, y: 300, t: 'Gói dữ liệu vào từ ISP', anchor: 'start' }],
  },
};
