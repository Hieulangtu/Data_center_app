import type { Block } from '../content/types.ts';

export type LinkBlock = Extract<Block, { t: 'link' }>;
/** Khối để vẽ: các liên kết đứng liền nhau được gom thành một danh sách. */
export type View = Exclude<Block, LinkBlock | { t: 'answer30' }> | { t: 'links'; items: LinkBlock[] };
export interface Part { id: string; title: string; blocks: View[] }

/** Chia một bài thành phần mở đầu, các phần theo đề mục, và đáp án 30 giây. */
export function splitLesson(blocks: Block[]): { intro: View[]; parts: Part[]; answer: string | null } {
  const intro: View[] = [];
  const parts: Part[] = [];
  let answer: string | null = null;
  let into = intro;
  for (const b of blocks) {
    if (b.t === 'h') {
      const p: Part = { id: `phan-${parts.length + 1}`, title: b.text, blocks: [] };
      parts.push(p);
      into = p.blocks;
    } else if (b.t === 'answer30') {
      answer = b.text;
    } else if (b.t === 'link') {
      const last = into.at(-1);
      if (last?.t === 'links') last.items.push(b);
      else into.push({ t: 'links', items: [b] });
    } else {
      into.push(b);
    }
  }
  return { intro, parts, answer };
}

/** "Bằng chứng trên Windows: thứ gì..." thành tên bài và phần giải thích. */
export function splitTitle(title: string): { main: string; sub: string } {
  const i = title.indexOf(': ');
  if (i < 0) return { main: title, sub: '' };
  const sub = title.slice(i + 2);
  return { main: title.slice(0, i), sub: sub.charAt(0).toUpperCase() + sub.slice(1) };
}

/** Phần đang đọc: phần cuối cùng có mép trên đã đi qua vạch đọc. */
export function currentPart(tops: number[], line: number, atEnd: boolean): number {
  if (atEnd) return tops.length - 1;
  let cur = -1;
  tops.forEach((t, i) => { if (t <= line) cur = i; });
  return cur;
}
