import type { Device, Mode } from './device.ts';
import { SUB_MODES, prompt } from './device.ts';
import { ERR, SPECS } from './commands.ts';
import type { Spec } from './commands.ts';
import { isIp, isMask, isWildcard } from './net.ts';
import { isIp6, parsePrefix6 } from './ip6.ts';

export { prompt };

const isPh = (e: string) => e.startsWith('<');

function placeholderOk(e: string, tok: string): boolean {
  switch (e) {
    case '<ip>': return isIp(tok);
    case '<mask>': return isMask(tok);
    case '<wild>': return isWildcard(tok);
    case '<ip6>': return isIp6(tok);
    case '<p6>': return parsePrefix6(tok) !== null;
    case '<n>': return /^\d+$/.test(tok);
    default: return tok.length > 0;
  }
}

type Match =
  | { kind: 'ok'; spec: Spec }
  | { kind: 'incomplete' }
  | { kind: 'ambiguous' }
  | { kind: 'invalid' };

interface Scored { spec: Spec; score: number; exact: number }

function specsFor(mode: Mode): Spec[] {
  return SPECS.filter((s) => s.modes.includes(mode));
}

function matchSpecs(mode: Mode, tokens: string[]): Match {
  const full: Scored[] = [];
  let incomplete = false;
  for (const spec of specsFor(mode)) {
    const p = spec.pattern;
    const restIdx = p.indexOf('<rest>');
    let ok = true;
    let score = 0;
    let exact = 0;
    for (let i = 0; i < tokens.length; i++) {
      const e = restIdx >= 0 && i >= restIdx ? '<rest>' : p[i];
      if (e === undefined) { ok = false; break; }
      const tok = tokens[i]!.toLowerCase();
      if (isPh(e)) { if (!placeholderOk(e, tokens[i]!)) { ok = false; break; } continue; }
      // "ip" là từ khóa riêng, không phải cách viết tắt của "ipv6".
      if (!e.startsWith(tok) || (tok === 'ip' && e === 'ipv6')) { ok = false; break; }
      score += 1;
      if (e === tok) exact += 1;
    }
    if (!ok) continue;
    const need = restIdx >= 0 ? restIdx + 1 : p.length;
    if (tokens.length < need) { incomplete = true; continue; }
    full.push({ spec, score, exact });
  }
  if (full.length === 0) return incomplete ? { kind: 'incomplete' } : { kind: 'invalid' };
  const best = Math.max(...full.map((f) => f.exact * 2 + f.score));
  const top = full.filter((f) => f.exact * 2 + f.score === best);
  const sig = new Set(top.map((f) => f.spec.pattern.filter((e) => !isPh(e)).join(' ')));
  if (sig.size > 1) return { kind: 'ambiguous' };
  return { kind: 'ok', spec: top[0]!.spec };
}

/** Thông báo bắt đầu bằng % nhưng là cảnh báo của IOS (lệnh vẫn được thực hiện), không phải lỗi. */
export const isError = (out: string) => out.startsWith('%') && !/removed due to enabling VRF|Reference bandwidth is changed|NORTRID/.test(out);

export interface ExecResult { dev: Device; out: string }

export function execute(dev: Device, line: string): ExecResult {
  const text = line.trim();
  if (text === '') return { dev, out: '' };
  if (text.startsWith('?') || text.endsWith('?')) return { dev, out: helpFor(dev, text) };
  const d: Device = structuredClone(dev);
  let tokens = text.split(/\s+/);
  const savedMode = d.mode;
  const savedCtx = d.ctx;
  let isDo = false;
  if (d.mode !== 'user' && d.mode !== 'priv' && tokens[0]!.toLowerCase() === 'do' && tokens.length > 1) {
    isDo = true;
    tokens = tokens.slice(1);
    d.mode = 'priv';
  }
  let m = matchSpecs(d.mode, tokens);
  // Trong các chế độ con, lệnh cấu hình toàn cục vẫn được nhận (IOS tự thoát về config).
  if (m.kind === 'invalid' && SUB_MODES.includes(d.mode)) {
    const g = matchSpecs('config', tokens);
    if (g.kind === 'ok') { d.mode = 'config'; d.ctx = []; m = g; }
  }
  let out = '';
  if (m.kind === 'ok') {
    // ghép lại tên đầy đủ cho token đầu để handler đọc đúng
    out = (m.spec.run(d, tokens, text) ?? '') as string;
    const configMode = (savedMode === 'config' || SUB_MODES.includes(savedMode)) && !isDo;
    if (configMode && !isError(out) && !/^(exit|end)$/i.test(tokens[0]!)) d.saved = false;
  } else if (m.kind === 'incomplete') out = '% Incomplete command.';
  else if (m.kind === 'ambiguous') out = `% Ambiguous command:  "${text}"`;
  else out = ERR;
  if (isDo) { d.mode = savedMode; d.ctx = savedCtx; }
  if (d.events.length > 60) d.events = d.events.slice(-60);
  return { dev: d, out };
}

/** Gợi ý từ khóa tiếp theo (gõ ? hoặc "lệnh ?"). */
export function helpFor(dev: Device, text: string): string {
  const body = text.replace(/\?\s*$/, '');
  const endsSpace = /\s$/.test(body) || body === '';
  const tokens = body.trim() === '' ? [] : body.trim().split(/\s+/);
  const partial = endsSpace ? null : tokens.pop()!.toLowerCase();
  const next = new Set<string>();
  let cr = false;
  for (const spec of specsFor(dev.mode)) {
    const p = spec.pattern;
    let ok = true;
    for (let i = 0; i < tokens.length; i++) {
      const e = p[i];
      if (e === undefined) { ok = e === undefined && p.includes('<rest>'); break; }
      if (isPh(e)) continue;
      if (!e.startsWith(tokens[i]!.toLowerCase())) { ok = false; break; }
    }
    if (!ok) continue;
    const e = p[tokens.length];
    if (e === undefined) { if (partial === null) cr = true; continue; }
    if (partial !== null) { if (!isPh(e) && e.startsWith(partial)) next.add(e); }
    else next.add(e);
  }
  const words = [...next].sort();
  const lines = words.map((w) => `  ${w}`);
  if (cr) lines.push('  <cr>');
  return lines.length ? lines.join('\n') : '% Không có gợi ý.';
}

/** Hoàn thành bằng Tab: trả về dòng mới nếu duy nhất một từ khóa phù hợp. */
export function complete(dev: Device, text: string): string | null {
  if (/\s$/.test(text) || text.trim() === '') return null;
  const tokens = text.trimStart().split(/\s+/);
  const partial = tokens.pop()!.toLowerCase();
  const cands = new Set<string>();
  for (const spec of specsFor(dev.mode)) {
    const p = spec.pattern;
    let ok = true;
    for (let i = 0; i < tokens.length; i++) {
      const e = p[i];
      if (e === undefined) { ok = false; break; }
      if (isPh(e)) continue;
      if (!e.startsWith(tokens[i]!.toLowerCase())) { ok = false; break; }
    }
    if (!ok) continue;
    const e = p[tokens.length];
    if (e !== undefined && !isPh(e) && e.startsWith(partial)) cands.add(e);
  }
  if (cands.size !== 1) return null;
  return [...tokens, [...cands][0]!].join(' ') + ' ';
}
