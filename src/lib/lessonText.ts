// Đổi một bài học thành văn bản thường để chat biết người học đang đọc gì.
import type { Block, Lesson } from '../content/types.ts';

function blockText(b: Block): string {
  switch (b.t) {
    case 'h': return `\n## ${b.text}`;
    case 'p': return b.text;
    case 'ul':
    case 'ol': return b.items.map((x) => `- ${x}`).join('\n');
    case 'note': return `${b.title ? `${b.title}: ` : 'Ghi chú: '}${b.text}`;
    case 'table': return [b.head, ...b.rows].map((r) => r.join(' | ')).join('\n');
    case 'code': return b.text;
    case 'answer30': return `Tóm tắt 30 giây: ${b.text}`;
    default: return '';
  }
}

export function lessonText(lesson: Lesson): string {
  return [lesson.summary, ...lesson.blocks.map(blockText)].filter(Boolean).join('\n');
}
