// The hands' builder: THE ELBOW ALONE MOVED, a sum for the lead's order B6538 (5), Dec 11.
// Read only: a tool alone, no src line, nothing built, nothing drawn, no place moved; tree ad2d9f1e alone.
// The wrist, the grasp's turn and the thing's place kept; the 41 right-hand starts with a cloth run in glass.You
// on record; the ticks of the hold as in the sum of record (keepout). The arm is the paper's line (the world's
// wrist to elbowFor's elbow, no lean) with balls of the rough ring's own half-widths at 40 to 240 mm from the
// wrist; the sum is the least of ball to glass.You's outline less the ball's half-width.
//  THE LIFT STANDS IN MY NOTES (KEEP_OUT_BY_SUM.md, row (a)) AND IS NOT RUN AGAIN: its angles are taken from
//  that record (keepout.ad2d9f1e.txt) and only the lifted elbow's PLACE is reckoned from them.
//  (s) THE SWING: the elbow swung about the upright line through the wrist, the forearm's rise kept: every 0.5
//      deg each way to 180 deg: the least swing out (to the player's right) and in (toward the table's middle)
//      for the sum to be 0 mm and 14 mm.
//  (t) THE LEAST TURN ANY WAY: every 1 deg round and every 1 deg of rise from 10 deg under level to 90 deg up:
//      the least angle between today's forearm and a forearm whose sum is 0 mm and 14 mm.
//  THE ELBOW'S PLACE, for today's, the swung, the turned and the lifted elbow at the last tick: its distance from
//  shoulderFor's shoulder against the upper arm's 300 mm (can the arm's own lengths give it); whether elbowFor's
//  own hold (not over the eyes' line, not over the middle) would move it; elbowFor's own word today (lifted,
//  swivel) and the wrist's distance from the shoulder against the two bones' 560 mm.
//  AT THE TABLE'S RIM: the sleeve as a straight line from the wrist through that elbow to its end cap at 520 mm
//  (BY FILE, sleeve.ts armAim: past the reach the upper piece runs straight on from the forearm): the height of
//  its middle line over the table's top where it crosses the table's edge (600 mm from the middle) and the
//  felt's edge (517 mm), and where its end cap's middle stands. The ring's half-width there is 50 to 64 mm (BY
//  FILE), so a middle line under that height over the top has cloth in the table.
// THE CONTROL (the tool stops otherwise): today's sum at the least is the record's (keepout) to 0.01 mm in 41.
// A SUM, NOT A READ OF CLOTH: no cloth is posed. Whether a body can hold such an elbow is NOT READ.
//   npx tsx /tmp/wp/fo37/elbow.print.ts > /tmp/wp/fo37/elbow.<tree>.txt
import fs from "node:fs";
import { startNight } from "/home/user/workspace/VR-Poker/src/capture/worldtake";
import { config } from "/home/user/workspace/VR-Poker/src/core/config";
import type { HandSide, Inputs, InputSource, Quat, Vec3, World } from "/home/user/workspace/VR-Poker/src/core/world";
import { add, dot, norm, qAxis, qMul, rot, scale, sub } from "/home/user/workspace/VR-Poker/src/hands/math";
import { SLEEVE, elbowFor, shoulderFor } from "/home/user/workspace/VR-Poker/src/hands/sleeve";
import { scriptedHands } from "/home/user/workspace/VR-Poker/src/hands/sources/scripted";
import { tablePort } from "/home/user/workspace/VR-Poker/src/hands/table-port";

const hz = config.clock.tickHz;
const AFTER_TICKS = Math.round(4.5 * hz);
const SERVE_TICKS = 40 * hz;
const SEEDS = [1987, 1, 2, 3, 4, 5, 6, 7, 8, 9];
const ORDERS: [string, number][] = [["bottle_rocket", 1], ["dice", 2], ["darts", 3], ["quarters", 1], ["flare", 1]];
const HANDS: HandSide[] = ["right", "left"];
const BAR_M = 0.014;
const BALLS: [number, number][] = [[0.04, 0.04635], [0.08, 0.04893], [0.12, 0.0479], [0.16, 0.05298], [0.2, 0.05316], [0.24, 0.0541]];
const TARGETS = [0, BAR_M];
const GLASS = "glass.You";
const deg = (r: number): string => ((r * 180) / Math.PI).toFixed(2);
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



type Thing = { id: string; x: number; z: number; radius: number; top: number };
type Snap = { tick: number; p: Vec3; q: Quat; things: Thing[]; held: Vec3 };
const UP: Vec3 = [0, 1, 0];
const clearOf = (w: Vec3, dir: Vec3, things: Thing[]): number => {
  let least = Infinity;
  for (const [d, r] of BALLS) {
    const c = add(w, scale(dir, d));
    for (const o of things) least = Math.min(least, Math.hypot(Math.max(0, Math.hypot(c[0] - o.x, c[2] - o.z) - o.radius), Math.max(0, c[1] - o.top)) - r);
  }
  return least;
};
const armOf = (p: Vec3, q: Quat): { dir: Vec3; long: number } => {
  const e = elbowFor("right", { p, q }, config).elbow;
  const d = sub(e, p);
  return { dir: norm(d), long: Math.hypot(d[0], d[1], d[2]) };
};
// the record of the lift and of today's sum, by start
type Rec = { today: number; lift0: number | null; lift14: number | null };
const REC = new Map<string, Rec>();
for (const l of fs.readFileSync("/tmp/wp/fo31/keepout.ad2d9f1e.txt", "utf8").split("\n")) {
  const m = /^KEEPOUT (\S+) (\d+): .*today the sum against glass\.You (-?[\d.]+) mm at the least; .*to 0 mm: \(a\) (NONE to 90 deg|([\d.]+) deg up)[^;]*; .*to 14\.00 mm: \(a\) (NONE to 90 deg|([\d.]+) deg up)/.exec(l);
  if (m) REC.set(`${m[1]} ${m[2]}`, { today: Number(m[3]), lift0: m[5] ? Number(m[5]) : null, lift14: m[7] ? Number(m[7]) : null });
}
if (REC.size !== 41) throw new Error(`the record of the lift names ${REC.size} starts, not 41`);
const RAD = Math.PI / 180;
const F = SLEEVE.forearmM; const END = SLEEVE.endM;
const TABLE_R = 0.6; const FELT_R = 0.517; const TOP = config.seat.tableHeightM;
const dirAt = (az: number, el: number): Vec3 => [Math.cos(el) * Math.sin(az), Math.sin(el), Math.cos(el) * Math.cos(az)];
// (s) the least swing each way, radians, or null
const swing = (s: Snap, glass: Thing[], target: number, sg: number): number | null => {
  const a = armOf(s.p, s.q).dir;
  const az = Math.atan2(a[0], a[2]); const el = Math.asin(a[1]);
  for (let k = 0; k <= 360; k++) if (clearOf(s.p, dirAt(az + sg * k * 0.5 * RAD, el), glass) >= target) return k * 0.5 * RAD;
  return null;
};
// (t) the least turn any way: the angle, the swing and the rise it has
const turnAny = (s: Snap, glass: Thing[], target: number): { turn: number; round: number; rise: number } | null => {
  const a = armOf(s.p, s.q).dir;
  const az = Math.atan2(a[0], a[2]);
  let best: { turn: number; round: number; rise: number } | null = null;
  for (let e = -10; e <= 90; e++) {
    for (let r = -180; r < 180; r++) {
      const d = dirAt(az + r * RAD, e * RAD);
      const t = Math.acos(Math.max(-1, Math.min(1, dot(a, d))));
      if (best && t >= best.turn) continue;
      if (clearOf(s.p, d, glass) >= target) best = { turn: t, round: r * RAD, rise: e * RAD };
    }
  }
  return best;
};
// the elbow's place and the straight sleeve at the table's rim
type Place = { toShoulder: number; overTop: boolean; overMiddle: boolean; edge: number | null; felt: number | null; endR: number; endUp: number; elbowR: number; elbowUp: number };
const placeOf = (p: Vec3, q: Quat, dir: Vec3): Place => {
  const E = add(p, scale(dir, F));
  const S = shoulderFor("right", { p, q }, config);
  const cross = (R: number): number | null => {
    // the first place along the line, from the wrist to the end cap, at R from the table's middle
    let was = Math.hypot(p[0], p[2]) - R;
    for (let k = 1; k <= 520; k++) {
      const c = add(p, scale(dir, k * 0.001));
      const now = Math.hypot(c[0], c[2]) - R;
      if ((was < 0) !== (now < 0)) return c[1] - TOP;
      was = now;
    }
    return null;
  };
  const end = add(p, scale(dir, END));
  return { toShoulder: Math.hypot(E[0] - S[0], E[1] - S[1], E[2] - S[2]), overTop: E[1] > config.seat.eyeHeightM - SLEEVE.elbowBelowEyesM, overMiddle: E[0] < SLEEVE.elbowOwnSideM, edge: cross(TABLE_R), felt: cross(FELT_R), endR: Math.hypot(end[0], end[2]), endUp: end[1] - TOP, elbowR: Math.hypot(E[0], E[2]), elbowUp: E[1] - TOP };
};
const PL = (x: Place): string => `the elbow ${mm(x.toShoulder)} mm from the shoulder (the upper arm 300.00), ${mm(x.elbowR)} mm from the table's middle and ${mm(x.elbowUp)} mm over its top${x.overTop ? ", OVER THE EYES' LINE" : ""}${x.overMiddle ? ", OVER THE MIDDLE" : ""}; the straight sleeve's middle line ${x.felt === null ? "does not cross the felt's edge" : `${mm(x.felt)} mm over the top at the felt's edge`}, ${x.edge === null ? "does not cross the table's edge" : `${mm(x.edge)} mm at the table's edge`}, its end cap ${mm(x.endR)} mm from the middle and ${mm(x.endUp)} mm over the top`;
type Row = { order: string; today: number; reach: number; lifted: number; swivel: number | null; out: (number | null)[]; inn: (number | null)[]; any: ({ turn: number; round: number; rise: number } | null)[]; lift: (number | null)[]; at: { today: Place; swing: (Place | null)[]; any: (Place | null)[]; lift: (Place | null)[] } };
const rows: Row[] = [];
let starts = 0; let held = 0;
for (const [order, count] of ORDERS) {
  for (const seed of SEEDS) {
    starts++;
    const rec = REC.get(`${order} ${seed}`);
    const b = begin(order, count, seed);
    if (b.id === null) { console.log(`ELBOW ${order} ${seed}: NOT SERVED`); continue; }
    const id = b.id; const world = b.world;
    b.hands.add([{ do: "take", hand: "right", thing: id }]);
    const snaps: Snap[] = [];
    let holdTick = -1;
    for (let i = 1; i <= AFTER_TICKS; i++) {
      b.night.engine.step(1);
      if (holdTick < 0 && world.hands.right.holds === id) holdTick = i;
      const g = tablePort.all(world).find((o) => o.id === GLASS);
      if (!g) throw new Error(`${order} ${seed}: ${GLASS} is gone`);
      const w = world.hands.right.wrist;
      snaps.push({ tick: i, p: [w.p[0], w.p[1], w.p[2]], q: [w.q[0], w.q[1], w.q[2], w.q[3]], things: [{ id: g.id, x: g.p[0], z: g.p[2], radius: g.radius, top: g.p[1] + g.halfHeight }], held: [w.p[0], w.p[1], w.p[2]] });
      if (holdTick >= 0 && i >= holdTick + 2 * hz) break;
    }
    if (!rec) { console.log(`ELBOW ${order} ${seed}: not among the 41 of the record; not reckoned`); continue; }
    const win = snaps.filter((s) => (holdTick >= 0 ? s.tick >= holdTick : s.tick >= snaps[snaps.length - 1]!.tick - 2 * hz));
    const use = win.filter((s, k) => k % 4 === 0 || k === win.length - 1);
    const most = <T,>(xs: (T | null)[], size: (x: T) => number): T | null => (xs.some((x) => x === null) ? null : xs.reduce((a, x) => (size(x!) > size(a!) ? x : a)));
    let today = Infinity;
    for (const s of use) today = Math.min(today, clearOf(s.p, armOf(s.p, s.q).dir, s.things));
    if (Math.abs(today * 1000 - rec.today) <= 0.01) held++;
    const out = TARGETS.map((t) => most(use.map((s) => swing(s, s.things, t, 1)), (x) => x));
    const inn = TARGETS.map((t) => most(use.map((s) => swing(s, s.things, t, -1)), (x) => x));
    const any = TARGETS.map((t) => most(use.map((s) => turnAny(s, s.things, t)), (x) => x.turn));
    const last = use[use.length - 1]!;
    const a = armOf(last.p, last.q).dir;
    const az = Math.atan2(a[0], a[2]); const el = Math.asin(a[1]);
    const e = elbowFor("right", { p: last.p, q: last.q }, config);
    const S = shoulderFor("right", { p: last.p, q: last.q }, config);
    const reach = Math.hypot(last.p[0] - S[0], last.p[1] - S[1], last.p[2] - S[2]);
    const n = norm(sub(UP, scale(a, dot(UP, a))));
    const lifts = [rec.lift0, rec.lift14];
    const sw = TARGETS.map((_, i) => { const o = out[i]!; const n2 = inn[i]!; return o === null && n2 === null ? null : n2 === null || (o !== null && o <= n2) ? o! : -n2; });
    const at = {
      today: placeOf(last.p, last.q, a),
      swing: sw.map((t) => (t === null ? null : placeOf(last.p, last.q, dirAt(az + t, el)))),
      any: any.map((x) => (x === null ? null : placeOf(last.p, last.q, dirAt(az + x.round, x.rise)))),
      lift: lifts.map((t) => (t === null ? null : placeOf(last.p, last.q, add(scale(a, Math.cos(t * RAD)), scale(n, Math.sin(t * RAD)))))),
    };
    rows.push({ order, today, reach, lifted: e.lifted, swivel: e.swivel, out, inn, any, lift: lifts, at });
    const D = (x: number | null): string => (x === null ? "NONE to 180 deg" : `${deg(x)} deg`);
    const A = (x: { turn: number; round: number; rise: number } | null): string => (x === null ? "NONE" : `${deg(x.turn)} deg (${deg(x.round)} deg round, out positive, to ${deg(x.rise)} deg up)`);
    const P = (x: Place | null): string => (x === null ? "no place" : PL(x));
    console.log(`ELBOW ${order} ${seed}: ${holdTick >= 0 ? `held on tick ${holdTick}` : "NEVER HELD, the last 2 s reckoned"}; ${use.length} ticks reckoned; today the sum ${mm(today)} mm (the record ${rec.today.toFixed(2)}); the wrist ${mm(reach)} mm from the shoulder (the two bones 560.00), elbowFor's lifted ${e.lifted.toFixed(3)}, swivel ${e.swivel === null ? "none" : deg(e.swivel)}; the forearm ${deg(el)} deg up, ${deg(az)} deg round from straight at the player (to his right positive); (s) the swing to 0 mm: out ${D(out[0]!)}, in ${D(inn[0]!)}; to 14 mm: out ${D(out[1]!)}, in ${D(inn[1]!)}; (t) the least turn any way to 0 mm ${A(any[0]!)}; to 14 mm ${A(any[1]!)}; the lift on record ${lifts[0] === null ? "NONE" : `${lifts[0]} deg`} and ${lifts[1] === null ? "NONE" : `${lifts[1]} deg`}; TODAY: ${PL(at.today)}; SWUNG the lesser way to 0 mm: ${P(at.swing[0]!)}; to 14 mm: ${P(at.swing[1]!)}; TURNED to 14 mm: ${P(at.any[1]!)}; LIFTED to 0 mm: ${P(at.lift[0]!)}; to 14 mm: ${P(at.lift[1]!)}`);
  }
}
if (starts !== 50 || rows.length !== 41 || held !== 41) throw new Error(`THE CONTROL FAILED: ${starts} starts, ${rows.length} reckoned, today's sum the record's in ${held}`);
console.log(`ELBOW CONTROL: 50 starts, 41 reckoned, today's sum at the least the record's to 0.01 mm in 41 of 41`);
const rng = (a: number[], d = 2): string => (a.length ? `${Math.min(...a).toFixed(d)} to ${Math.max(...a).toFixed(d)}` : "-");
const dg = (a: (number | null)[]): string => { const f = a.filter((x): x is number => x !== null); return `found in ${f.length} of ${a.length}: ${rng(f.map((x) => x / RAD))} deg`; };
const pl = (a: (Place | null)[]): string => { const f = a.filter((x): x is Place => x !== null); const e = f.filter((x) => x.edge !== null); const ft = f.filter((x) => x.felt !== null); return f.length ? `${f.length} places: the elbow ${rng(f.map((x) => x.toShoulder * 1000))} mm from the shoulder, ${rng(f.map((x) => x.elbowR * 1000))} mm from the middle, ${rng(f.map((x) => x.elbowUp * 1000))} mm over the top, over the eyes' line in ${f.filter((x) => x.overTop).length}, over the middle in ${f.filter((x) => x.overMiddle).length}; the sleeve's middle line crosses the felt's edge in ${ft.length} at ${rng(ft.map((x) => x.felt! * 1000))} mm over the top and the table's edge in ${e.length} at ${rng(e.map((x) => x.edge! * 1000))} mm; its end cap ${rng(f.map((x) => x.endR * 1000))} mm from the middle, ${rng(f.map((x) => x.endUp * 1000))} mm over the top, inside the table's edge in ${f.filter((x) => x.endR < TABLE_R).length}` : "no place"; };
for (const name of [...ORDERS.map((x) => x[0]), "ALL"]) {
  const rs = rows.filter((r) => name === "ALL" || r.order === name);
  console.log(`ELBOW TOTAL ${name}: ${rs.length} starts; the wrist ${rng(rs.map((r) => r.reach * 1000))} mm from the shoulder, past the two bones in ${rs.filter((r) => r.reach > 0.56).length}; elbowFor's lifted ${rng(rs.map((r) => r.lifted), 3)}, no swivel in ${rs.filter((r) => r.swivel === null).length}; today the sum ${rng(rs.map((r) => r.today * 1000))} mm; (s) the swing to 0 mm: out ${dg(rs.map((r) => r.out[0]!))}, in ${dg(rs.map((r) => r.inn[0]!))}, out the lesser in ${rs.filter((r) => r.out[0] !== null && (r.inn[0] === null || r.out[0]! <= r.inn[0]!)).length}; to 14 mm: out ${dg(rs.map((r) => r.out[1]!))}, in ${dg(rs.map((r) => r.inn[1]!))}, out the lesser in ${rs.filter((r) => r.out[1] !== null && (r.inn[1] === null || r.out[1]! <= r.inn[1]!)).length}; (t) the least turn any way to 0 mm ${dg(rs.map((r) => r.any[0]?.turn ?? null))}, to ${rng(rs.filter((r) => r.any[0]).map((r) => r.any[0]!.rise / RAD))} deg up; to 14 mm ${dg(rs.map((r) => r.any[1]?.turn ?? null))}, to ${rng(rs.filter((r) => r.any[1]).map((r) => r.any[1]!.rise / RAD))} deg up, ${rng(rs.filter((r) => r.any[1]).map((r) => r.any[1]!.round / RAD))} deg round`);
  console.log(`ELBOW PLACE ${name} TODAY: ${pl(rs.map((r) => r.at.today))}`);
  console.log(`ELBOW PLACE ${name} SWUNG to 0 mm: ${pl(rs.map((r) => r.at.swing[0]!))}`);
  console.log(`ELBOW PLACE ${name} SWUNG to 14 mm: ${pl(rs.map((r) => r.at.swing[1]!))}`);
  console.log(`ELBOW PLACE ${name} TURNED to 14 mm: ${pl(rs.map((r) => r.at.any[1]!))}`);
  console.log(`ELBOW PLACE ${name} LIFTED (the record's angle) to 0 mm: ${pl(rs.map((r) => r.at.lift[0]!))}`);
  console.log(`ELBOW PLACE ${name} LIFTED (the record's angle) to 14 mm: ${pl(rs.map((r) => r.at.lift[1]!))}`);
}
