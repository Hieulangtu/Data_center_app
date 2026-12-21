/** Tính đường găng (critical path): lượt đi và lượt về. Danh sách việc phải đặt việc đứng trước lên trước. */
export interface CpmTask { id: string; name: string; dur: number; pre: string[] }

export interface CpmCalc extends CpmTask { es: number; ef: number; ls: number; lf: number; slack: number }

export function computeCpm(tasks: CpmTask[]): { rows: CpmCalc[]; total: number } {
  const byId = new Map<string, CpmCalc>();
  for (const t of tasks) {
    const es = Math.max(0, ...t.pre.map((p) => byId.get(p)?.ef ?? 0));
    byId.set(t.id, { ...t, es, ef: es + t.dur, ls: 0, lf: 0, slack: 0 });
  }
  const rows = tasks.map((t) => byId.get(t.id)!);
  const total = Math.max(0, ...rows.map((r) => r.ef));
  for (const r of [...rows].reverse()) {
    const succ = rows.filter((x) => x.pre.includes(r.id));
    r.lf = succ.length ? Math.min(...succ.map((s) => s.ls)) : total;
    r.ls = r.lf - r.dur;
    r.slack = r.ls - r.es;
  }
  return { rows, total };
}

