// The hands' builder: WHAT WOULD KEEP THE CLOTH OUT OF THE GLASS AT THE TAKE, BY SUM, for the lead's B6502 (4).
// A tool alone: no src line, nothing built, nothing drawn, no place moved; tree ad2d9f1e alone.
// The 50 right-hand starts at place 1 are played as armsum.print.ts plays them. On the 41 with a cloth run in
// glass.You on record, on every fourth tick from the hold to the read's end (2 s) and on the last, the arm is
// taken as the paper's line (the world's wrist to elbowFor's elbow, no lean) with balls of the rough ring's own
// MEASURED half-widths (right: 46.35, 48.93, 47.90, 52.98, 53.16, 54.10 mm at 40 to 240 mm from the wrist), and
// three changes are tried BY SUM, each alone, to the least size where the sum against glass.You is 0 mm or more
// and 14 mm or more (the paper's bar), and the same against every standing thing:
//  (a) the elbow lifted about the wrist in the forearm's upright plane, the wrist kept: every 0.25 deg to 90 deg;
//  (b) the grasp turned about the upright line through the held thing (the wrist goes round the thing, the hand
//      turns with it, the elbow solved anew by elbowFor): every 0.5 deg, both ways, to 180 deg;
//  (c) the hand straight over the grasp with its turn kept, the elbow solved anew: every 1 mm to 400 mm; and the
//      sum at today's from-over height (twice the thing's half-height and 40 mm, scripted.ts line 397).
// By start the MOST over the ticks reckoned is printed (what holds through the standing grasp).
// A start where the hand never holds the thing is reckoned on the last 2 s of its read (set right after the
// first run stopped itself on such a start, 4 s in, one line printed, nothing counted from it).
// THE CONTROL (the tool stops otherwise): 41 starts with a run on record, the sum not clear of glass.You on
// every tick reckoned in 41 of 41.
// A SUM, NOT A READ OF CLOTH: no cloth is posed; whether the body can make the turn or the lift is NOT READ.
//   npx tsx /tmp/wp/fo31/keepout.print.ts > /tmp/wp/fo31/keepout.<tree>.txt
import fs from "node:fs";
import { startNight } from "/home/user/workspace/VR-Poker/src/capture/worldtake";
import { config } from "/home/user/workspace/VR-Poker/src/core/config";
import type { HandSide, Inputs, InputSource, Quat, Vec3, World } from "/home/user/workspace/VR-Poker/src/core/world";
import { add, dot, norm, qAxis, qMul, rot, scale, sub } from "/home/user/workspace/VR-Poker/src/hands/math";
import { elbowFor } from "/home/user/workspace/VR-Poker/src/hands/sleeve";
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
const nL = readWas("/tmp/wp/fo22/underclothleft.ad2d9f1e.txt", "UNDERLEFT", "left", "dice.0");
if (nR !== 41 || nL !== 10) throw new Error(`the prints name ${nR} and ${nL} starts with the cloth inside; 41 and 10 wanted`);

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
// (a) the elbow lifted about the wrist in the upright plane of the forearm: the least turn up and the elbow's rise
const lift = (s: Snap, things: Thing[], target: number): { turn: number; rise: number } | null => {
  const a = armOf(s.p, s.q);
  const n = norm(sub(UP, scale(a.dir, dot(UP, a.dir))));
  for (let k = 0; k <= 360; k++) {
    const t = (k * 0.25 * Math.PI) / 180;
    const dir = add(scale(a.dir, Math.cos(t)), scale(n, Math.sin(t)));
    if (clearOf(s.p, dir, things) >= target) return { turn: t, rise: a.long * (dir[1] - a.dir[1]) };
  }
  return null;
};
// (b) the grasp turned about the upright line through the held thing: the wrist goes round it, the elbow solved anew
const turn = (s: Snap, things: Thing[], target: number): number | null => {
  for (let k = 0; k <= 360; k++) {
    for (const sg of k === 0 ? [1] : [1, -1]) {
      const t = (sg * k * 0.5 * Math.PI) / 180;
      const qy = qAxis(UP, t);
      const p = add(s.held, rot(qy, sub(s.p, s.held)));
      const q = qMul(qy, s.q);
      if (clearOf(p, armOf(p, q).dir, things) >= target) return t;
    }
  }
  return null;
};
// (c) the hand straight over the grasp, the turn kept, the elbow solved anew: the least height where the sum is clear
const over = (s: Snap, things: Thing[], target: number): number | null => {
  for (let k = 0; k <= 400; k++) {
    const p: Vec3 = [s.p[0], s.p[1] + k * 0.001, s.p[2]];
    if (clearOf(p, armOf(p, s.q).dir, things) >= target) return k * 0.001;
  }
  return null;
};

type Got = { lift: ({ turn: number; rise: number } | null)[]; turn: (number | null)[]; over: (number | null)[]; liftAll: ({ turn: number; rise: number } | null)[]; turnAll: (number | null)[]; overAll: (number | null)[] };
const rows: { key: string; today: number; got: Got; overAt: number; overClear: number; long: number; up: number }[] = [];
let starts = 0; let withRun = 0; let caughtAll = 0;
for (const [order, count] of ORDERS) {
  for (const seed of SEEDS) {
    starts++;
    const b = begin(order, count, seed);
    if (b.id === null) { console.log(`KEEPOUT ${order} ${seed}: NOT SERVED`); continue; }
    const id = b.id; const world = b.world;
    const bought = new Set(world.things.list.filter((x) => x.id.startsWith("bought")).map((x) => x.id));
    const at0 = new Map<string, Vec3>();
    for (const o of tablePort.all(world)) at0.set(o.id, [o.p[0], o.p[1], o.p[2]]);
    const half = tablePort.all(world).find((o) => o.id === id)?.halfHeight ?? NaN;
    const moved = new Set<string>();
    const was = WAS.get(`right ${order} ${seed}`);
    b.hands.add([{ do: "take", hand: "right", thing: id }]);
    const snaps: Snap[] = [];
    let holdTick = -1;
    for (let i = 1; i <= AFTER_TICKS; i++) {
      b.night.engine.step(1);
      const all = tablePort.all(world);
      for (const [k, p0] of at0) {
        if (moved.has(k)) continue;
        const o = all.find((x) => x.id === k);
        if (!o || Math.hypot(o.p[0] - p0[0], o.p[1] - p0[1], o.p[2] - p0[2]) > 0.0001) moved.add(k);
      }
      if (holdTick < 0 && world.hands.right.holds === id) holdTick = i;
      {
        const things = all.filter((o) => at0.has(o.id) && !moved.has(o.id) && !o.flat && o.where === "table" && !bought.has(o.id) && world.hands.left.holds !== o.id && world.hands.right.holds !== o.id).map((o) => ({ id: o.id, x: o.p[0], z: o.p[2], radius: o.radius, top: o.p[1] + o.halfHeight }));
        const w = world.hands.right.wrist;
        const h = all.find((o) => o.id === id);
        snaps.push({ tick: i, p: [w.p[0], w.p[1], w.p[2]], q: [w.q[0], w.q[1], w.q[2], w.q[3]], things, held: h ? [h.p[0], w.p[1], h.p[2]] : [w.p[0], w.p[1], w.p[2]] });
        if (holdTick >= 0 && i >= holdTick + 2 * hz) break;
      }
    }
    if (!was) { console.log(`KEEPOUT ${order} ${seed}: no cloth run in ${GLASS} on record${moved.has(GLASS) ? ` (${GLASS} moved)` : ""}; not reckoned`); continue; }
    withRun++;
    // never held: the last 2 s of the read stand for the hold to the read's end
    const win = snaps.filter((s) => (holdTick >= 0 ? s.tick >= holdTick : s.tick >= snaps[snaps.length - 1]!.tick - 2 * hz));
    const use = win.filter((s, k) => k % 4 === 0 || k === win.length - 1);
    let today = Infinity; let caught = true;
    const most = <T,>(xs: (T | null)[], size: (x: T) => number): T | null => (xs.some((x) => x === null) ? null : xs.reduce((a, x) => (size(x!) > size(a!) ? x : a)));
    const got: Got = { lift: [], turn: [], over: [], liftAll: [], turnAll: [], overAll: [] };
    const per = TARGETS.map(() => ({ lift: [] as ({ turn: number; rise: number } | null)[], turn: [] as (number | null)[], over: [] as (number | null)[], liftAll: [] as ({ turn: number; rise: number } | null)[], turnAll: [] as (number | null)[], overAll: [] as (number | null)[] }));
    for (const s of use) {
      const glass = s.things.filter((o) => o.id === GLASS);
      if (glass.length !== 1) throw new Error(`${order} ${seed} tick ${s.tick}: ${GLASS} is not among the standing things`);
      const c0 = clearOf(s.p, armOf(s.p, s.q).dir, glass);
      today = Math.min(today, c0);
      if (c0 >= BAR_M) caught = false;
      TARGETS.forEach((t, ti) => {
        const P = per[ti]!;
        P.lift.push(lift(s, glass, t)); P.turn.push(turn(s, glass, t)); P.over.push(over(s, glass, t));
        P.liftAll.push(lift(s, s.things, t)); P.turnAll.push(turn(s, s.things, t)); P.overAll.push(over(s, s.things, t));
      });
    }
    if (caught) caughtAll++;
    per.forEach((P) => {
      got.lift.push(most(P.lift, (x) => x.turn)); got.turn.push(most(P.turn, (x) => Math.abs(x))); got.over.push(most(P.over, (x) => x));
      got.liftAll.push(most(P.liftAll, (x) => x.turn)); got.turnAll.push(most(P.turnAll, (x) => Math.abs(x))); got.overAll.push(most(P.overAll, (x) => x));
    });
    const last = use[use.length - 1]!;
    const a = armOf(last.p, last.q);
    const overAt = 2 * half + 0.04;
    const po: Vec3 = [last.p[0], last.p[1] + overAt, last.p[2]];
    const overClear = clearOf(po, armOf(po, last.q).dir, last.things.filter((o) => o.id === GLASS));
    rows.push({ key: `${order} ${seed}`, today, got, overAt, overClear, long: a.long, up: Math.asin(a.dir[1]) });
    const L = (x: { turn: number; rise: number } | null): string => (x ? `${deg(x.turn)} deg up, the elbow ${mm(x.rise)} mm higher` : "NONE to 90 deg");
    const T = (x: number | null): string => (x === null ? "NONE to 180 deg" : `${deg(x)} deg`);
    const O = (x: number | null): string => (x === null ? "NONE to 400 mm" : `${mm(x)} mm`);
    console.log(`KEEPOUT ${order} ${seed}: ${holdTick >= 0 ? `held on tick ${holdTick}` : "NEVER HELD, the last 2 s reckoned"}; ${use.length} ticks reckoned (${use[0]!.tick} to ${last.tick}); today the sum against ${GLASS} ${mm(today)} mm at the least; the forearm ${mm(a.long)} mm long, ${deg(Math.asin(a.dir[1]))} deg up at the last tick; to 0 mm: (a) ${L(got.lift[0]!)} [all things: ${L(got.liftAll[0]!)}]; (b) ${T(got.turn[0]!)} [all things: ${T(got.turnAll[0]!)}]; (c) ${O(got.over[0]!)} over the grasp [all things: ${O(got.overAll[0]!)}]; to ${mm(BAR_M)} mm: (a) ${L(got.lift[1]!)} [all things: ${L(got.liftAll[1]!)}]; (b) ${T(got.turn[1]!)} [all things: ${T(got.turnAll[1]!)}]; (c) ${O(got.over[1]!)} [all things: ${O(got.overAll[1]!)}]; today's from-over height for this thing ${mm(overAt)} mm, the sum there ${mm(overClear)} mm`);
  }
}
if (starts !== 50 || withRun !== 41 || caughtAll !== 41) throw new Error(`THE CONTROL FAILED: ${starts} starts, ${withRun} with a cloth run on record, the sum not clear of ${GLASS} on every tick reckoned in ${caughtAll}`);
console.log(`KEEPOUT CONTROL: 50 right-hand starts, 41 with a cloth run in ${GLASS} on record, the sum by the ring's own widths not clear of it on every tick reckoned in 41 of 41`);
const rng = (xs: number[]): string => (xs.length ? `${Math.min(...xs).toFixed(2)} to ${Math.max(...xs).toFixed(2)}` : "-");
TARGETS.forEach((t, ti) => {
  for (const [name, pick] of [["glass.You alone", (g: Got) => ({ l: g.lift[ti]!, t: g.turn[ti]!, o: g.over[ti]! })], ["every standing thing", (g: Got) => ({ l: g.liftAll[ti]!, t: g.turnAll[ti]!, o: g.overAll[ti]! })]] as [string, (g: Got) => { l: { turn: number; rise: number } | null; t: number | null; o: number | null }][]) {
    const xs = rows.map((r) => pick(r.got));
    const ls = xs.filter((x) => x.l).map((x) => x.l!);
    const ts = xs.filter((x) => x.t !== null).map((x) => x.t!);
    const os = xs.filter((x) => x.o !== null).map((x) => x.o!);
    console.log(`KEEPOUT TOTAL to ${mm(t)} mm, against ${name}: (a) the elbow's lift found in ${ls.length} of ${rows.length}: ${rng(ls.map((x) => (x.turn * 180) / Math.PI))} deg up, the elbow ${rng(ls.map((x) => x.rise * 1000))} mm higher; (b) the grasp's turn found in ${ts.length} of ${rows.length}: ${rng(ts.map((x) => (Math.abs(x) * 180) / Math.PI))} deg, ${ts.filter((x) => x > 0).length} one way and ${ts.filter((x) => x < 0).length} the other; (c) the hand over the grasp found in ${os.length} of ${rows.length}: ${rng(os.map((x) => x * 1000))} mm`);
  }
});
console.log(`KEEPOUT TOTAL today: the sum against ${GLASS} at the least ${rng(rows.map((r) => r.today * 1000))} mm; the forearm ${rng(rows.map((r) => r.long * 1000))} mm long, ${rng(rows.map((r) => (r.up * 180) / Math.PI))} deg up; today's from-over height ${rng(rows.map((r) => r.overAt * 1000))} mm, the sum there ${rng(rows.map((r) => r.overClear * 1000))} mm, clear (0 mm or more) in ${rows.filter((r) => r.overClear >= 0).length} of ${rows.length}, ${mm(BAR_M)} mm or more in ${rows.filter((r) => r.overClear >= BAR_M).length}`);
