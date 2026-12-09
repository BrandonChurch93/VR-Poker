// THE FIRST STACKS OF HIS BET, HOW CLEAR THEY LIE, LATER (ruling B5225, 2): for each first stack of a pile past his line,
// the least way from its rectangle as it lies to the outline of every other thing that lies on the table (the port's
// all, where "table", within 0.45 m of the centre; the stacks laid on it as his pile, middles within 3 mm, left out):
// at the tick it has lain still 10 ticks, at every tick after while it lies there, and at the last tick it lies there.
//   npx tsx bet_clear.mts --seed <n> [--ticks 9300]      (run from the repo's root; reads only)
import { writeFileSync } from "node:fs";
const arg = (name: string, or: string) => { const i = process.argv.indexOf(`--${name}`); return i > 0 ? process.argv[i + 1]! : or; };
const R = `${process.cwd()}/`;
const { startNight } = await import(`${R}src/capture/worldtake`);
const { tablePort } = await import(`${R}src/hands/table-port`);
const { rot } = await import(`${R}src/hands/math`);
const seed = Number(arg("seed", "1987")); const last = Number(arg("ticks", "9300"));
type P2 = [number, number];
type S = { id: string; kind: string; where: string; p: number[]; q: number[]; flat: boolean; radius: number; halfLength?: number; flatHalf?: [number, number] };
const rectOf = (o: S): P2[] => { const ax = rot(o.q, [1, 0, 0]); const az = rot(o.q, [0, 0, 1]); const hx = o.flatHalf?.[0] ?? o.radius; const hz = o.flatHalf?.[1] ?? o.halfLength ?? o.radius;
  return ([[1, 1], [1, -1], [-1, -1], [-1, 1]] as P2[]).map(([a, b]): P2 => [o.p[0]! + a * hx * ax[0] + b * hz * az[0], o.p[2]! + a * hx * ax[2] + b * hz * az[2]]); };
const segOff = (p: P2, a: P2, b: P2): number => { const dx = b[0] - a[0]; const dz = b[1] - a[1]; const t = Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dz) / (dx * dx + dz * dz || 1))); return Math.hypot(p[0] - a[0] - t * dx, p[1] - a[1] - t * dz); };
const inOutline = (p: P2, P: P2[]): boolean => { let side = 0; for (let i = 0; i < P.length; i++) { const a = P[i]!; const b = P[(i + 1) % P.length]!; const c = Math.sign((b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0])); if (c === 0) continue; if (side === 0) side = c; else if (c !== side) return false; } return true; };
const outlinesOff = (A: P2[], B: P2[]): number => { if (A.some((p) => inOutline(p, B)) || B.some((p) => inOutline(p, A))) return 0;
  const turn = (p: P2, q: P2, r: P2): number => Math.sign((q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0])); let d = Infinity;
  for (let i = 0; i < A.length; i++) for (let j = 0; j < B.length; j++) { const a0 = A[i]!; const a1 = A[(i + 1) % A.length]!; const b0 = B[j]!; const b1 = B[(j + 1) % B.length]!;
    if (turn(a0, a1, b0) !== turn(a0, a1, b1) && turn(b0, b1, a0) !== turn(b0, b1, a1)) return 0; d = Math.min(d, segOff(a0, b0, b1), segOff(a1, b0, b1), segOff(b0, a0, a1), segOff(b1, a0, a1)); } return d; };
const roundOff = (c: P2, r: number, P: P2[]): number => { if (inOutline(c, P)) return 0; let d = Infinity; for (let i = 0; i < P.length; i++) d = Math.min(d, segOff(c, P[i]!, P[(i + 1) % P.length]!)); return Math.max(0, d - r); };
const clear = (o: S, all: S[]): { mm: number; of: string } => { const P = rectOf(o); let best = { mm: Infinity, of: "" };
  for (const x of all) { if (x.id === o.id || x.where !== "table" || Math.hypot(x.p[0]!, x.p[2]!) >= 0.45) continue;
    if (x.kind === "stack" && Math.hypot(x.p[0]! - o.p[0]!, x.p[2]! - o.p[2]!) < 0.003) continue;
    const mm = (x.flat ? outlinesOff(P, rectOf(x)) : roundOff([x.p[0]!, x.p[2]!], x.radius, P)) * 1000; if (mm < best.mm) best = { mm, of: x.id }; } return best; };
const night = startNight({ preset: "hand.whole", seed }); const w = night.engine.world; const ring = tablePort.layout(w).lineRadius;
const lay = new Set<string>(); const held = new Set<string>(); const down = new Map<string, { since: number; p: number[] }>();
type Row = { id: string; rest: number; at: number[]; atRest: { mm: number; of: string }; least: { mm: number; of: string; tick: number }; under5: Record<string, { from: number; mm: number; ticks: number; to: number; least: number; y: number }>; lastTick: number; atLast: { mm: number; of: string }; p: number[] };
const watched = new Map<string, Row>(); const rows: Row[] = [];
for (let t = 1; t <= last; t++) {
  night.engine.step(1);
  const all: S[] = tablePort.all(w).map((o: S) => ({ ...o, p: [...o.p], q: [...o.q] }));
  const stacks = all.filter((o) => o.kind === "stack");
  for (const id of lay) { if (stacks.some((o) => o.id === id)) continue; const o = tablePort.shape(w, id); if (o) stacks.push({ ...o, p: [...o.p], q: [...o.q] }); }
  for (const o of stacks) {
    const wr = watched.get(o.id);
    if (wr) {
      if (o.where !== "table" || Math.hypot(o.p[0]! - wr.p[0]!, o.p[2]! - wr.p[2]!) > 0.001) { watched.delete(o.id); rows.push(wr); }
      else { const c = clear(o, all); wr.lastTick = t; wr.atLast = c; if (c.mm < wr.least.mm) wr.least = { ...c, tick: t };
        for (const x of all) { if (x.id === o.id || x.where !== "table" || Math.hypot(x.p[0]!, x.p[2]!) >= 0.45 || (x.kind === "stack" && Math.hypot(x.p[0]! - o.p[0]!, x.p[2]! - o.p[2]!) < 0.003)) continue;
          const mm = (x.flat ? outlinesOff(rectOf(o), rectOf(x)) : roundOff([x.p[0]!, x.p[2]!], x.radius, rectOf(o))) * 1000; if (mm >= 5) continue;
          const u = (wr.under5[x.id] ??= { from: t, mm, ticks: 0, to: t, least: mm, y: 0 }); u.ticks++; u.to = t; u.least = Math.min(u.least, mm); u.y = (x.p[1]! - o.p[1]!) * 1000; }
        continue; }
    }
    if (o.where === "hand") { if (lay.has(o.id)) held.add(o.id); down.delete(o.id); }
    else if (o.where !== "table") continue;
    else if (held.has(o.id)) { down.set(o.id, { since: t, p: [...o.p] }); held.delete(o.id); }
    else if (!down.has(o.id)) lay.add(o.id);
    else { const d = down.get(o.id)!;
      if (Math.hypot(o.p[0]! - d.p[0]!, o.p[1]! - d.p[1]!, o.p[2]! - d.p[2]!) > 1e-6) { d.since = t; d.p = [...o.p]; continue; }
      if (t - d.since < 10) continue;
      down.delete(o.id); lay.add(o.id);
      if (Math.hypot(o.p[0]!, o.p[2]!) >= ring) continue;
      if (all.some((x) => x.id !== o.id && x.kind === "stack" && x.where === "table" && x.p[1]! < o.p[1]! - 1e-4 && Math.hypot(x.p[0]! - o.p[0]!, x.p[2]! - o.p[2]!) < 0.003)) continue;
      const c = clear(o, all);
      watched.set(o.id, { id: o.id, rest: t, at: [o.p[0]! * 1000, o.p[2]! * 1000], atRest: c, least: { ...c, tick: t }, under5: {}, lastTick: t, atLast: c, p: [...o.p] });
    }
  }
}
for (const r of watched.values()) rows.push(r);
writeFileSync(arg("out", `/tmp/wp/bet/clear_${seed}.json`), JSON.stringify({ seed, last, rows }, null, 1));
for (const r of rows) console.log(`seed ${seed} | ${r.id} | rest tick ${r.rest} at (${r.at[0]!.toFixed(0)}, ${r.at[1]!.toFixed(0)}) mm: ${r.atRest.mm.toFixed(1)} mm (${r.atRest.of}) | least ${r.least.mm.toFixed(1)} mm (${r.least.of}) at tick ${r.least.tick} | last tick it lies there ${r.lastTick}${r.lastTick === last ? " (the read's end)" : ""}: ${r.atLast.mm.toFixed(1)} mm (${r.atLast.of}) | things under 5 mm at any tick: ${Object.entries(r.under5).map(([k, v]) => `${k} ticks ${v.from} to ${v.to}, ${v.ticks} ticks, least ${v.least.toFixed(1)} mm, its middle ${v.y.toFixed(0)} mm over the stack's at the last`).join("; ") || "none"}`);
