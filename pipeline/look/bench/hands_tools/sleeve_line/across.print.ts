// across.print.ts: BY SUM, the hands' builder's own NEXT after B6520 (3). Read only: no src line changed, no
// build, no draw, no place moved in the world; the moves are the tool's own numbers. One process, one run.
// The 41 right-hand starts with a cloth run in glass.You on record. On every fourth tick from the hold to the
// read's end (2 s) and on the last, the arm is the paper's line (the wrist to elbowFor's elbow, no lean) with
// balls of the rough ring's own widths, against glass.You's outline alone.
// Directions on the felt's plane every 10 deg from the line (0 deg: from glass.You through the thing's place,
// away from the glass; 90 deg: across it to the left of one who looks along it), steps every 1 mm to 400 mm.
//   (T)  the thing's place moved by d that way: the wrist moved by d, the grasp's turn kept, the elbow anew;
//   (T2) the same with the grasp's turn taken anew by graspPose at the moved place, where the wrist on the
//        ticks reckoned is graspPose's own within 0.05 deg and 3 mm flat (the wrist's play, 0.42 to 2.06 mm,
//        MEASURED 2:49 PM); else NOT READ;
//   (G)  glass.You's outline moved by d the opposite way (so the same angle names the same parting), the arm
//        as it is.
// For each: the least d over all directions and its direction, and the least d straight across (90 and 270),
// to 0 mm and to 14 mm on every tick reckoned. A direction's scan stops at its first d to 14 mm: whether the
// sum falls under again farther is NOT looked for. Where each least move to 14 mm lands: its distance from
// the table's middle and the nearest place of the order's list (servePlacesOf, read only).
// THE CONTROL (the tool stops otherwise): 50 starts, 41 with a run on record, not clear in 41 of 41, today's
// least sum -52.98 to -46.72 mm, and the scan along 0 deg gives the record's (i): 192.0 to 245.0 mm to 0 mm.
//   npx tsx /tmp/wp/fo34/across.print.ts > /tmp/wp/fo34/across.<tree>.txt
import fs from "node:fs";
import { startNight } from "/home/user/workspace/VR-Poker/src/capture/worldtake";
import { config } from "/home/user/workspace/VR-Poker/src/core/config";
import type { HandSide, Inputs, InputSource, Quat, Vec3, World } from "/home/user/workspace/VR-Poker/src/core/world";
import { add, scale, sub } from "/home/user/workspace/VR-Poker/src/hands/math";
import { graspPose } from "/home/user/workspace/VR-Poker/src/hands/poses";
import type { ThingShape } from "/home/user/workspace/VR-Poker/src/hands/port";
import { servePlacesOf } from "/home/user/workspace/VR-Poker/src/scenes/table/bought";
import { elbowFor } from "/home/user/workspace/VR-Poker/src/hands/sleeve";
import { scriptedHands } from "/home/user/workspace/VR-Poker/src/hands/sources/scripted";
import { tablePort } from "/home/user/workspace/VR-Poker/src/hands/table-port";

const hz = config.clock.tickHz;
const AFTER_TICKS = Math.round(4.5 * hz);
const SERVE_TICKS = 40 * hz;
const SEEDS = [1987, 1, 2, 3, 4, 5, 6, 7, 8, 9];
const ORDERS: [string, number][] = [["bottle_rocket", 1], ["dice", 2], ["darts", 3], ["quarters", 1], ["flare", 1]];
const BAR_M = 0.014;
const BALLS: [number, number][] = [[0.04, 0.04635], [0.08, 0.04893], [0.12, 0.0479], [0.16, 0.05298], [0.2, 0.05316], [0.24, 0.0541]];
const GLASS = "glass.You";
const mm = (v: number): string => (v * 1000).toFixed(2);

type Was = { thing: string; first: number; last: number };
const WAS = new Map<string, Was>();
const readWas = (file: string, tag: string, hand: HandSide, thing: string): number => {
  let n = 0;
  const re = new RegExp(`^${tag} (\\S+) (\\d+): .*${thing.replace(".", "\\.")} on (\\d+) ticks \\((\\d+) to (\\d+)\\)`);
  for (const l of fs.readFileSync(file, "utf8").split("\n")) {
    const m = re.exec(l);
    if (!m) continue;
    if (Number(m[3]) !== Number(m[5]) - Number(m[4]) + 1) throw new Error(`${file}: ${m[1]} ${m[2]}: the run is broken`);
    WAS.set(`${hand} ${m[1]} ${m[2]}`, { thing, first: Number(m[4]), last: Number(m[5]) });
    n++;
  }
  return n;
};
const nR = readWas("/tmp/wp/fo19/undercloth.ad2d9f1e.txt", "UNDERCLOTH", "right", "glass.You");
if (nR !== 41) throw new Error(`the print names ${nR} starts with the cloth inside; 41 wanted`);

const begin = (order: string, count: number, seed: number) => {
  const night = startNight({ preset: "night.later", seed });
  const world: World = night.engine.world;
  const hands = scriptedHands(config, tablePort, night.engine.ctx.random, []);
  let n = 0;
  night.setSource({ name: "scripted", gripBlend: 1, at(tick: number, w: World): Inputs { const i = hands.at(tick, w); if (n === Math.round(hz / 2)) i.presses.push(`shop.buy:${order}`); n++; return i; } } as unknown as InputSource);
  const before = new Set(world.things.list.map((t) => t.id));
  let id: string | null = null;
  for (let i = 0; i < SERVE_TICKS && id === null; i++) {
    night.engine.step(1);
    const got = world.things.list.filter((x) => !before.has(x.id) && x.id.startsWith("bought"));
    if (got.length >= count && got.every((x) => x.asleep)) id = got.map((x) => x.id).sort()[0]!;
  }
  if (id !== null) for (let i = 0; i < 2 * hz; i++) night.engine.step(1);
  return { night, world, hands, id };
};



type Glass = { x: number; z: number; radius: number; top: number };
type Snap = { tick: number; p: Vec3; q: Quat };
const STEP = 0.001; const FAR = 0.4; const TURNS = 36;
const ballsOf = (p: Vec3, q: Quat): Vec3[] => {
  const e = elbowFor("right", { p, q }, config).elbow;
  const d = sub(e, p); const l = Math.sqrt(d[0] * d[0] + d[1] * d[1] + d[2] * d[2]);
  return BALLS.map(([a]) => add(p, scale(d, a / l)));
};
const wayBalls = (cs: Vec3[], g: Glass): number => {
  let least = Infinity;
  cs.forEach((c, k) => {
    const flat = Math.max(0, Math.sqrt((c[0] - g.x) ** 2 + (c[2] - g.z) ** 2) - g.radius); const high = Math.max(0, c[1] - g.top);
    least = Math.min(least, Math.sqrt(flat * flat + high * high) - BALLS[k]![1]);
  });
  return least;
};
const wayOf = (p: Vec3, q: Quat, g: Glass): number => wayBalls(ballsOf(p, q), g);
const angle = (a: Quat, b: Quat): number => (2 * Math.acos(Math.min(1, Math.abs(a[0] * b[0] + a[1] * b[1] + a[2] * b[2] + a[3] * b[3]))) * 180) / Math.PI;
type Hit = { to0: number | null; to14: number | null };
const scan = (way: (d: number) => number): Hit => {
  let to0: number | null = null;
  for (let k = 0; k * STEP <= FAR + 1e-9; k++) {
    const w = way(k * STEP);
    if (w >= 0 && to0 === null) to0 = k * STEP;
    if (w >= BAR_M) return { to0, to14: k * STEP };
  }
  return { to0, to14: null };
};
type Best = { d0: number | null; a0: number; d14: number | null; a14: number; x0: number | null; x14: number | null; s0: number; s14: number; along0: number | null };
const bestOf = (hits: Hit[]): Best => {
  let d0: number | null = null; let a0 = -1; let d14: number | null = null; let a14 = -1;
  hits.forEach((h, k) => {
    if (h.to0 !== null && (d0 === null || h.to0 < d0)) { d0 = h.to0; a0 = k * 10; }
    if (h.to14 !== null && (d14 === null || h.to14 < d14)) { d14 = h.to14; a14 = k * 10; }
  });
  const l = hits[9]!; const r = hits[27]!;
  const pick = (x: number | null, y: number | null): [number | null, number] => (x === null ? [y, 270] : y === null || x <= y ? [x, 90] : [y, 270]);
  const [x0, s0] = pick(l.to0, r.to0); const [x14, s14] = pick(l.to14, r.to14);
  return { d0, a0, d14, a14, x0, x14, s0, s14, along0: hits[0]!.to0 };
};
const M = (x: number | null): string => (x === null ? "NONE to 400 mm" : `${(x * 1000).toFixed(0)} mm`);
const B = (b: Best): string => `the least to 0 mm ${M(b.d0)} at ${b.a0} deg, to 14 mm ${M(b.d14)} at ${b.a14} deg; straight across to 0 mm ${M(b.x0)} (${b.s0} deg), to 14 mm ${M(b.x14)} (${b.s14} deg)`;

type Row = { order: string; seed: number; today: number; t: Best; t2: Best | null; g: Best; atX: number; tR: number; tNear: number; tPlace: number; tX: number; gR: number; gX: number; gZ: number; tZ: number };
const rows: Row[] = [];
let starts = 0; let withRun = 0; let caughtAll = 0;
for (const [order, count] of ORDERS) {
  const places = servePlacesOf(order);
  for (const seed of SEEDS) {
    starts++;
    const b = begin(order, count, seed);
    if (b.id === null) { console.log(`ACROSS ${order} ${seed}: NOT SERVED`); continue; }
    const id = b.id; const world = b.world;
    const was = WAS.get(`right ${order} ${seed}`);
    const shape0 = tablePort.all(world).find((o) => o.id === id) as ThingShape | undefined;
    const g0 = tablePort.all(world).find((o) => o.id === GLASS);
    if (!shape0 || !g0) throw new Error(`${order} ${seed}: the thing or ${GLASS} is not on the table`);
    const glass: Glass = { x: g0.p[0], z: g0.p[2], radius: g0.radius, top: g0.p[1] + g0.halfHeight };
    const at: Vec3 = [shape0.p[0], shape0.p[1], shape0.p[2]];
    const pose0 = graspPose("right", config, shape0);
    b.hands.add([{ do: "take", hand: "right", thing: id }]);
    const snaps: Snap[] = [];
    let holdTick = -1; let glassMoved = false;
    for (let i = 1; i <= AFTER_TICKS; i++) {
      b.night.engine.step(1);
      const g = tablePort.all(world).find((o) => o.id === GLASS);
      if (!g || Math.hypot(g.p[0] - g0.p[0], g.p[1] - g0.p[1], g.p[2] - g0.p[2]) > 0.0001) glassMoved = true;
      if (holdTick < 0 && world.hands.right.holds === id) holdTick = i;
      const w = world.hands.right.wrist;
      snaps.push({ tick: i, p: [w.p[0], w.p[1], w.p[2]], q: [w.q[0], w.q[1], w.q[2], w.q[3]] });
      if (holdTick >= 0 && i >= holdTick + 2 * hz) break;
    }
    if (!was) { console.log(`ACROSS ${order} ${seed}: no cloth run in ${GLASS} on record${glassMoved ? ` (${GLASS} moved)` : ""}; not reckoned`); continue; }
    if (glassMoved) throw new Error(`${order} ${seed}: ${GLASS} moved in a start with a run on record`);
    withRun++;
    const win = snaps.filter((s) => (holdTick >= 0 ? s.tick >= holdTick : s.tick >= snaps[snaps.length - 1]!.tick - 2 * hz));
    const use = win.filter((s, k) => k % 4 === 0 || k === win.length - 1);
    const least = (f: (s: Snap) => number): number => { let m = Infinity; for (const s of use) { m = Math.min(m, f(s)); if (m < 0) return m; } return m; };
    const today = use.reduce((m, s) => Math.min(m, wayOf(s.p, s.q, glass)), Infinity);
    if (today < BAR_M) caughtAll++;
    const fl = Math.sqrt((at[0] - glass.x) ** 2 + (at[2] - glass.z) ** 2);
    const u: Vec3 = [(at[0] - glass.x) / fl, 0, (at[2] - glass.z) / fl];
    const dirOf = (k: number): Vec3 => { const a = (k * 10 * Math.PI) / 180; return [u[0] * Math.cos(a) + u[2] * Math.sin(a), 0, u[2] * Math.cos(a) - u[0] * Math.sin(a)]; };
    const offTurn = Math.max(...use.map((s) => angle(s.q, pose0.q)));
    const offFlat = Math.max(...use.map((s) => Math.sqrt((s.p[0] - pose0.p[0]) ** 2 + (s.p[2] - pose0.p[2]) ** 2)));
    const own = offTurn < 0.05 && offFlat < 0.003;
    const arms = use.map((s) => ballsOf(s.p, s.q));
    const tH: Hit[] = []; const t2H: Hit[] = []; const gH: Hit[] = [];
    for (let k = 0; k < TURNS; k++) {
      const dir = dirOf(k);
      tH.push(scan((d) => least((s) => wayOf(add(s.p, scale(dir, d)), s.q, glass))));
      if (own) t2H.push(scan((d) => { const g = graspPose("right", config, { ...shape0, p: add(at, scale(dir, d)) }); return least((s) => wayOf(add(g.p, sub(s.p, pose0.p)), g.q, glass)); }));
      gH.push(scan((d) => { const gl = { ...glass, x: glass.x - dir[0] * d, z: glass.z - dir[2] * d }; let m = Infinity; for (const cs of arms) { m = Math.min(m, wayBalls(cs, gl)); if (m < 0) break; } return m; }));
    }
    const t = bestOf(tH); const t2 = own ? bestOf(t2H) : null; const g = bestOf(gH);
    // where the least moves to 14 mm land
    let tR = NaN; let tNear = NaN; let tPlace = 0; let tX = NaN; let tZ = NaN; let gR = NaN; let gX = NaN; let gZ = NaN;
    const p1 = places[0]!;
    if (t.d14 !== null) {
      const dir = dirOf(t.a14 / 10); tX = at[0] + dir[0] * t.d14; tZ = at[2] + dir[2] * t.d14; tR = Math.sqrt(tX * tX + tZ * tZ);
      // the outline's middle moved by the same step, against the list's places
      const mx = p1.at[0] + dir[0] * t.d14; const mz = p1.at[1] + dir[2] * t.d14;
      places.forEach((pl, k) => { const dd = Math.sqrt((pl.at[0] - mx) ** 2 + (pl.at[1] - mz) ** 2); if (!(dd >= tNear)) { tNear = dd; tPlace = k + 1; } });
    }
    if (g.d14 !== null) { const dir = dirOf(g.a14 / 10); gX = glass.x - dir[0] * g.d14; gZ = glass.z - dir[2] * g.d14; gR = Math.sqrt(gX * gX + gZ * gZ); }
    rows.push({ order, seed, today, t, t2, g, atX: at[0], tR, tNear, tPlace, tX, gR, gX, gZ, tZ });
    console.log(`ACROSS ${order} ${seed}: ${holdTick >= 0 ? `held on tick ${holdTick}` : "NEVER HELD, the last 2 s reckoned"}; ${use.length} ticks reckoned; the thing at [${at[0].toFixed(4)}, ${at[2].toFixed(4)}]; ${GLASS} at [${glass.x.toFixed(4)}, ${glass.z.toFixed(4)}], ${(fl * 1000).toFixed(1)} mm from it; the wrist at the last tick [${use[use.length - 1]!.p[0].toFixed(4)}, ${use[use.length - 1]!.p[2].toFixed(4)}]; today the sum ${mm(today)} mm; the wrist off graspPose by ${offTurn.toFixed(3)} deg and ${mm(offFlat)} mm (${own ? "its own" : "NOT its own"}); (T) the thing moved, the turn kept: ${B(t)}, along 0 deg to 0 mm ${M(t.along0)}; (T2) the turn anew: ${t2 ? B(t2) : "NOT READ"}; (G) the glass moved: ${B(g)}; the thing's least move to 14 mm lands at [${tX.toFixed(3)}, ${tZ.toFixed(3)}], ${(tR * 1000).toFixed(0)} mm from the table's middle, ${(tNear * 1000).toFixed(0)} mm from the list's place ${tPlace}; the glass's lands at [${gX.toFixed(3)}, ${gZ.toFixed(3)}], ${(gR * 1000).toFixed(0)} mm from the table's middle`);
    console.log(`ACROSS ${order} ${seed} TURNS (deg: thing to 0, to 14 | glass to 0, to 14, mm): ${tH.map((h, k) => `${k * 10}: ${h.to0 === null ? "-" : (h.to0 * 1000).toFixed(0)}, ${h.to14 === null ? "-" : (h.to14 * 1000).toFixed(0)} | ${gH[k]!.to0 === null ? "-" : (gH[k]!.to0! * 1000).toFixed(0)}, ${gH[k]!.to14 === null ? "-" : (gH[k]!.to14! * 1000).toFixed(0)}`).join("; ")}`);
  }
}
const lo = Math.min(...rows.map((r) => r.today)); const hi = Math.max(...rows.map((r) => r.today));
const al = rows.map((r) => r.t.along0);
const alLo = Math.min(...al.map((x) => x ?? Infinity)); const alHi = Math.max(...al.map((x) => x ?? Infinity));
if (starts !== 50 || withRun !== 41 || caughtAll !== 41 || mm(lo) !== "-52.98" || mm(hi) !== "-46.72" || alLo < 0.192 - 1e-9 || alLo > 0.1925 + 1e-9 || alHi < 0.245 - 1e-9 || alHi > 0.2455 + 1e-9) throw new Error(`THE CONTROL FAILED: ${starts} starts, ${withRun} with a run on record, not clear in ${caughtAll}, today ${mm(lo)} to ${mm(hi)} mm, along 0 deg ${mm(alLo)} to ${mm(alHi)} mm`);
console.log(`ACROSS CONTROL: 50 right-hand starts, 41 with a cloth run in ${GLASS} on record, not clear in 41 of 41, today's least sum ${mm(lo)} to ${mm(hi)} mm as on record; along 0 deg to 0 mm ${M(alLo)} to ${M(alHi)} (the record's 192.0 to 245.0 mm at steps of 1 mm)`);
const rng = (xs: (number | null)[], f = 1000): string => { const v = xs.filter((x): x is number => x !== null && Number.isFinite(x)); return v.length ? `${(Math.min(...v) * f).toFixed(0)} to ${(Math.max(...v) * f).toFixed(0)} in ${v.length}` : "none"; };
const set = (xs: number[]): string => [...new Set(xs)].sort((x, y) => x - y).join(", ");
const FELT = 0.517;
for (const o of [...ORDERS.map((x) => x[0]), "ALL"]) {
  const rs = rows.filter((r) => o === "ALL" || r.order === o);
  const T = (pick: (r: Row) => Best | null): string => { const bs = rs.map(pick).filter((x): x is Best => x !== null); return `read in ${bs.length}: the least to 0 mm ${rng(bs.map((x) => x.d0))} mm at ${set(bs.map((x) => x.a0))} deg, to 14 mm ${rng(bs.map((x) => x.d14))} mm at ${set(bs.map((x) => x.a14))} deg; straight across to 0 mm ${rng(bs.map((x) => x.x0))} mm (${set(bs.map((x) => x.s0))} deg), to 14 mm ${rng(bs.map((x) => x.x14))} mm (${set(bs.map((x) => x.s14))} deg)`; };
  console.log(`ACROSS TOTAL ${o}: ${rs.length} starts; (T) the thing moved, the turn kept, ${T((r) => r.t)}; (T2) the turn anew, ${T((r) => r.t2)}; (G) the glass moved, ${T((r) => r.g)}; the thing's least move to 14 mm lands ${rng(rs.map((r) => r.tR))} mm from the table's middle, toward the player's right (x more than today) in ${rs.filter((r) => r.tX > r.atX).length}, ${rng(rs.map((r) => r.tNear))} mm from the nearest place of the list (places ${set(rs.map((r) => r.tPlace))}); the glass's least move to 14 mm lands ${rng(rs.map((r) => r.gR))} mm from the table's middle, its edge inside the felt's edge (517 mm) in ${rs.filter((r) => r.gR + 0.039 <= FELT).length}`);
}
