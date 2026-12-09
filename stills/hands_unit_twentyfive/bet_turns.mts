// THE TURNS THE SCRIPT SEARCHES FOR HIS BET AND THE TURN THE BET IS LAID AT (the lead's B5190). Scratch, reads only.
//   npx tsx /tmp/wp/bet/bet_turns.mts --seed <n> --out <file.json> [--ticks 9300] [--preset hand.whole]
// Every tick, each stack: its turn about the up axis as src/hands/player-script.ts betPlace reads it
// (yaw = atan2(-x.z, x.x) of the stack's own x axis). For a stack that comes from one of his hands to the table inside
// his line's ring: `base` = its turn at the last tick it lay on the table before a hand took it (what betPlace turns
// BET_TURNS about, when it is the first of a pile), and `laid` = its turn when it has lain still 10 ticks.
import { writeFileSync } from "node:fs";
const arg = (name: string, or: string) => { const i = process.argv.indexOf(`--${name}`); return i > 0 ? process.argv[i + 1]! : or; };
const R = `${process.cwd()}/`;
const { startNight } = await import(`${R}src/capture/worldtake`);
const { rot } = await import(`${R}src/hands/math`);
const { tablePort } = await import(`${R}src/hands/table-port`);
const table = await import(`${R}src/scenes/table`);
const seed = Number(arg("seed", "1987"));
const last = Number(arg("ticks", "9300"));
const night = startNight({ preset: arg("preset", "hand.whole"), seed });
const w = night.engine.world;
const deg = (r: number) => (r * 180) / Math.PI;
const yawOf = (q: number[]) => { const x = rot(q, [1, 0, 0]); return deg(Math.atan2(-x[2]!, x[0]!)); };
/** a - b folded to -90..90: a rectangle turned half round is the same outline */
const fold = (d: number) => { let v = ((d % 180) + 180) % 180; if (v > 90) v -= 180; return v; };
type Flat2 = [number, number];
type Shape = { id: string; kind: string; where: string; p: number[]; q: number[]; flat: boolean; radius: number; halfLength?: number; flatHalf?: [number, number] };
// the script's own outline arithmetic (src/hands/player-script.ts: cornersAt, segOff, inOutline, outlinesOff, roundOff), copied
const cornersAt = (x: number, z: number, ax: readonly number[], az: readonly number[], half: readonly number[]): Flat2[] =>
  ([[1, 1], [1, -1], [-1, -1], [-1, 1]] as Flat2[]).map(([a, b]): Flat2 => [x + a * half[0]! * ax[0]! + b * half[1]! * az[0]!, z + a * half[0]! * ax[2]! + b * half[1]! * az[2]!]);
const segOff = (p: Flat2, a: Flat2, b: Flat2): number => { const dx = b[0] - a[0]; const dz = b[1] - a[1]; const t = Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dz) / (dx * dx + dz * dz || 1))); return Math.hypot(p[0] - a[0] - t * dx, p[1] - a[1] - t * dz); };
const inOutline = (p: Flat2, P: Flat2[]): boolean => { let side = 0; for (let i = 0; i < P.length; i++) { const a = P[i]!; const b = P[(i + 1) % P.length]!; const c = Math.sign((b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0])); if (c === 0) continue; if (side === 0) side = c; else if (c !== side) return false; } return true; };
const outlinesOff = (A: Flat2[], B: Flat2[]): number => {
  if (A.some((p) => inOutline(p, B)) || B.some((p) => inOutline(p, A))) return 0;
  const turn = (p: Flat2, q: Flat2, r: Flat2): number => Math.sign((q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0]));
  let d = Infinity;
  for (let i = 0; i < A.length; i++) for (let j = 0; j < B.length; j++) { const a0 = A[i]!; const a1 = A[(i + 1) % A.length]!; const b0 = B[j]!; const b1 = B[(j + 1) % B.length]!;
    if (turn(a0, a1, b0) !== turn(a0, a1, b1) && turn(b0, b1, a0) !== turn(b0, b1, a1)) return 0;
    d = Math.min(d, segOff(a0, b0, b1), segOff(a1, b0, b1), segOff(b0, a0, a1), segOff(b1, a0, a1)); }
  return d;
};
const roundOff = (c: Flat2, r: number, P: Flat2[]): number => { if (inOutline(c, P)) return 0; let d = Infinity; for (let i = 0; i < P.length; i++) d = Math.min(d, segOff(c, P[i]!, P[(i + 1) % P.length]!)); return Math.max(0, d - r); };
/** The least way, mm, from a stack's rectangle at (x, z) turned `yawDeg` to every thing of `things` but `but`, and that thing. */
const clearOf = (x: number, z: number, yawDeg: number, half: readonly number[], things: Shape[], but: (o: Shape) => boolean): { mm: number; of: string } => {
  const c = Math.cos((yawDeg * Math.PI) / 180); const s = Math.sin((yawDeg * Math.PI) / 180);
  const P = cornersAt(x, z, [c, 0, -s], [s, 0, c], half);
  let best = { mm: Infinity, of: "" };
  for (const o of things) {
    if (o.where !== "table" || but(o) || Math.hypot(o.p[0]!, o.p[2]!) >= 0.45) continue;
    const d = o.flat ? outlinesOff(P, cornersAt(o.p[0]!, o.p[2]!, rot(o.q, [1, 0, 0]), rot(o.q, [0, 0, 1]), [o.flatHalf?.[0] ?? o.radius, o.flatHalf?.[1] ?? o.halfLength ?? o.radius])) : roundOff([o.p[0]!, o.p[2]!], o.radius, P);
    if (d * 1000 < best.mm) best = { mm: d * 1000, of: o.id };
  }
  return best;
};
const BET_TURNS_DEG = [-0.1745, 0, 0.1745, 0.3491].map((r) => (r * 180) / Math.PI);
let before: Shape[] = [];
type Row = { half?: number[]; thingsAtTake?: Shape[]; searched?: { turn: number; mm: number; of: string }[]; laidClearThen?: { mm: number; of: string }; laidClearNow?: { mm: number; of: string }; id: string; taken: number; base: number; baseAt: number[]; down: number; laidTick?: number; laid?: number; at?: number[]; level?: number; onPile?: string | null; off?: number; outside?: number };
const rows: Row[] = [];
const restYaw = new Map<string, { yaw: number; p: number[] }>();
const inHand = new Map<string, Row>();
const settling = new Map<string, { row: Row; p: number[]; since: number }>();
for (let t = 1; t <= last; t++) {
  night.engine.step(1);
  const shapes = new Map<string, { q: number[]; p: number[] }>();
  const all: Shape[] = tablePort.all(w).map((o: Shape) => ({ id: o.id, kind: o.kind, where: o.where, p: [...o.p], q: [...o.q], flat: o.flat, radius: o.radius, halfLength: o.halfLength, flatHalf: o.flatHalf }));
  for (const o of all) if (o.kind === "stack") shapes.set(o.id, { q: o.q, p: o.p });
  for (const o of w.things.list as { id: string; kind: string; where: string; heldBy: string | null; p: number[] }[]) {
    if (o.kind !== "stack") continue;
    const held = o.heldBy === "left" || o.heldBy === "right";
    const s = shapes.get(o.id);
    if (!s && !held) continue;
    if (held) {
      if (!inHand.has(o.id)) {
        const r = restYaw.get(o.id);
        const self = before.find((x) => x.id === o.id);
        inHand.set(o.id, { id: o.id, taken: t, base: r ? r.yaw : NaN, baseAt: r ? [r.p[0]! * 1000, r.p[2]! * 1000] : [], down: -1, half: self?.flatHalf ?? [0.067, 0.0315], thingsAtTake: before });
        settling.delete(o.id);
      }
      continue;
    }
    if (o.where !== "table") { settling.delete(o.id); continue; }   // in the air on its way down: still the same carry
    const row = inHand.get(o.id);
    if (row) {
      inHand.delete(o.id);
      if (table.isPastTheLine([o.p[0]!, o.p[2]!])) { row.down = t; settling.set(o.id, { row, p: [...o.p], since: t }); }
    }
    const st = settling.get(o.id);
    if (st) {
      if (Math.hypot(o.p[0]! - st.p[0]!, o.p[1]! - st.p[1]!, o.p[2]! - st.p[2]!) > 1e-6) { st.p = [...o.p]; st.since = t; }
      else if (t - st.since >= 10) {
        const r = st.row;
        r.laidTick = t; r.laid = yawOf(s!.q); r.at = [o.p[0]! * 1000, o.p[2]! * 1000]; r.level = o.p[1]! * 1000;
        // on a pile: another stack lies still under it, middles within 3 mm
        let under: string | null = null;
        for (const [id, x] of shapes) if (id !== o.id && Math.hypot(x.p[0]! - o.p[0]!, x.p[2]! - o.p[2]!) < 0.003 && x.p[1]! < o.p[1]! - 0.002) under = id;
        r.onPile = under;
        r.off = fold(r.laid - r.base);
        r.outside = r.off < -10 ? r.off + 10 : r.off > 20 ? r.off - 20 : 0;
        const pile = (x: Shape) => x.id === o.id || (x.kind === "stack" && Math.hypot(x.p[0]! - o.p[0]!, x.p[2]! - o.p[2]!) < 0.003);
        r.searched = BET_TURNS_DEG.map((d) => ({ turn: r.base + d, ...clearOf(o.p[0]!, o.p[2]!, r.base + d, r.half!, r.thingsAtTake!, (x) => x.id === o.id) }));
        r.laidClearThen = clearOf(o.p[0]!, o.p[2]!, r.laid, r.half!, r.thingsAtTake!, (x) => x.id === o.id);
        r.laidClearNow = clearOf(o.p[0]!, o.p[2]!, r.laid, r.half!, all, pile);
        delete r.thingsAtTake;
        rows.push(r); settling.delete(o.id);
      }
    }
    if (!st) restYaw.set(o.id, { yaw: yawOf(s!.q), p: [...o.p] });
  }
  before = all;
}
writeFileSync(arg("out", `/tmp/wp/bet/turns_${seed}.json`), JSON.stringify({ seed, ticks: last, rows }, null, 1));
console.log(`seed ${seed}: ${rows.length} stacks of his laid past his line`);
