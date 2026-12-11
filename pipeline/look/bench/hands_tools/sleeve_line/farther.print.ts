// farther.print.ts: BY SUM, for the lead's B6520 (3). Read only: no src line changed, no build, no draw, no place
// moved in the world; the moves are the tool's own numbers. One process, one run.
// The 41 right-hand starts with a cloth run in glass.You on record (undercloth.ad2d9f1e.txt). On every fourth
// tick from the hold to the read's end (2 s) and on the last, the arm is the paper's line (the wrist to
// elbowFor's elbow, no lean) with balls of the rough ring's own widths, against glass.You's outline alone.
// The line: from glass.You's middle through the bought thing's place before the take, on the felt's plane.
//   (i)  the thing's place farther from the glass by d along the line: the wrist moved by d, the grasp's turn
//        kept, the elbow solved anew; every 0.5 mm to 400 mm; the least d where the sum is 0 mm or more, and
//        14 mm or more, on every tick reckoned;
//   (i2) the same with the grasp's turn taken anew by the script's own graspPose at the moved place, in the
//        starts where the wrist at the hold is graspPose's own (within 0.2 mm and 0.05 deg, else NOT READ);
//   (ii) glass.You moved away by d the other way along the line, the arm as it is.
// THE LIST, read only (src/scenes/table/bought servePlacesOf, orderChoice; landing firstClear): for each place
// of the order's list after the first: how far it lies along the line from place 1, how much farther from the
// glass, and the sum with the wrist moved by the same step (turn kept; turn anew); the place the table's own
// orderChoice names with the order standing where it stands; and the first clear place of the rest of the list
// with the bought things taken out of the list handed to firstClear (the world not changed).
// THE CONTROL (the tool stops otherwise): 50 starts, 41 with a run on record, the sum not clear on every tick
// reckoned in 41 of 41, today's least sum the record's -52.98 to -46.72 mm.
//   npx tsx /tmp/wp/fo33/farther.print.ts > /tmp/wp/fo33/farther.<tree>.txt
import fs from "node:fs";
import { startNight } from "/home/user/workspace/VR-Poker/src/capture/worldtake";
import { config } from "/home/user/workspace/VR-Poker/src/core/config";
import type { HandSide, Inputs, InputSource, Quat, Vec3, World } from "/home/user/workspace/VR-Poker/src/core/world";
import { add, scale, sub } from "/home/user/workspace/VR-Poker/src/hands/math";
import { graspPose } from "/home/user/workspace/VR-Poker/src/hands/poses";
import type { ThingShape } from "/home/user/workspace/VR-Poker/src/hands/port";
import { orderChoice, orderKind, servePlacesOf, serveSide, serveStart } from "/home/user/workspace/VR-Poker/src/scenes/table/bought";
import { firstClear } from "/home/user/workspace/VR-Poker/src/scenes/table/landing";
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
const STEP = 0.0005; const FAR = 0.4;
const wayOf = (p: Vec3, q: Quat, g: Glass): number => {
  const e = elbowFor("right", { p, q }, config).elbow;
  const d = sub(e, p); const l = Math.sqrt(d[0] * d[0] + d[1] * d[1] + d[2] * d[2]);
  let least = Infinity;
  for (const [a, r] of BALLS) {
    const c = add(p, scale(d, a / l));
    const flat = Math.max(0, Math.sqrt((c[0] - g.x) ** 2 + (c[2] - g.z) ** 2) - g.radius); const high = Math.max(0, c[1] - g.top);
    least = Math.min(least, Math.sqrt(flat * flat + high * high) - r);
  }
  return least;
};
const angle = (a: Quat, b: Quat): number => (2 * Math.acos(Math.min(1, Math.abs(a[0] * b[0] + a[1] * b[1] + a[2] * b[2] + a[3] * b[3]))) * 180) / Math.PI;
// the least d of a scan where the least way over the ticks reaches each target; and whether it falls under again farther
const scan = (way: (d: number) => number): { to0: number | null; to14: number | null; again0: number; again14: number } => {
  let to0: number | null = null; let to14: number | null = null; let again0 = 0; let again14 = 0;
  for (let k = 0; k * STEP <= FAR + 1e-9; k++) {
    const w = way(k * STEP);
    if (w >= 0) { if (to0 === null) to0 = k * STEP; } else if (to0 !== null) again0++;
    if (w >= BAR_M) { if (to14 === null) to14 = k * STEP; } else if (to14 !== null) again14++;
  }
  return { to0, to14, again0, again14 };
};
const M = (x: number | null): string => (x === null ? "NONE to 400 mm" : `${(x * 1000).toFixed(1)} mm`);

type Row = { order: string; seed: number; today: number; a: ReturnType<typeof scan>; a2: ReturnType<typeof scan> | null; b: ReturnType<typeof scan>; next: number; nextRest: number; nextAlong: number; nextWay: number; restAlong: number; restWay: number; firstBar: number; firstOut: number };
const rows: Row[] = [];
let starts = 0; let withRun = 0; let caughtAll = 0;
for (const [order, count] of ORDERS) {
  const places = servePlacesOf(order);
  const kind = orderKind(order);
  if (!kind) throw new Error(`${order}: the table names no kind`);
  for (const seed of SEEDS) {
    starts++;
    const b = begin(order, count, seed);
    if (b.id === null) { console.log(`FARTHER ${order} ${seed}: NOT SERVED`); continue; }
    const id = b.id; const world = b.world;
    const was = WAS.get(`right ${order} ${seed}`);
    const shape0 = tablePort.all(world).find((o) => o.id === id) as ThingShape | undefined;
    const g0 = tablePort.all(world).find((o) => o.id === GLASS);
    if (!shape0 || !g0) throw new Error(`${order} ${seed}: the thing or ${GLASS} is not on the table`);
    const glass: Glass = { x: g0.p[0], z: g0.p[2], radius: g0.radius, top: g0.p[1] + g0.halfHeight };
    const at: Vec3 = [shape0.p[0], shape0.p[1], shape0.p[2]];
    const pose0 = graspPose("right", config, shape0);
    // the table's own choice with the order standing where it stands, and the rest of the list with the bought things left out
    const list = world.things.list;
    const withIt = orderChoice(list, order);
    const rest = firstClear(list.filter((t) => !t.id.startsWith("bought")), kind, places.slice(1), (p) => serveStart(kind, serveSide(p[0])));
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
    if (!was) { console.log(`FARTHER ${order} ${seed}: no cloth run in ${GLASS} on record${glassMoved ? ` (${GLASS} moved)` : ""}; not reckoned`); continue; }
    if (glassMoved) throw new Error(`${order} ${seed}: ${GLASS} moved in a start with a run on record`);
    withRun++;
    const win = snaps.filter((s) => (holdTick >= 0 ? s.tick >= holdTick : s.tick >= snaps[snaps.length - 1]!.tick - 2 * hz));
    const use = win.filter((s, k) => k % 4 === 0 || k === win.length - 1);
    const last = use[use.length - 1]!;
    const least = (f: (s: Snap) => number): number => use.reduce((m, s) => Math.min(m, f(s)), Infinity);
    const today = least((s) => wayOf(s.p, s.q, glass));
    if (today < BAR_M) caughtAll++;
    const fl = Math.sqrt((at[0] - glass.x) ** 2 + (at[2] - glass.z) ** 2);
    const u: Vec3 = [(at[0] - glass.x) / fl, 0, (at[2] - glass.z) / fl];
    // is the wrist on the ticks reckoned the script's own graspPose (its turn; its place but for the lift)?
    const offTurn = Math.max(...use.map((s) => angle(s.q, pose0.q)));
    const offFlat = Math.max(...use.map((s) => Math.sqrt((s.p[0] - pose0.p[0]) ** 2 + (s.p[2] - pose0.p[2]) ** 2)));
    const own = offTurn < 0.05 && offFlat < 0.0002;
    const anew = (step: Vec3) => { const g = graspPose("right", config, { ...shape0, p: add(at, step) }); return (s: Snap): number => wayOf(add(g.p, sub(s.p, pose0.p)), g.q, glass); };
    const a = scan((d) => least((s) => wayOf(add(s.p, scale(u, d)), s.q, glass)));
    const a2 = own ? scan((d) => least(anew(scale(u, d)))) : null;
    const bb = scan((d) => least((s) => wayOf(s.p, s.q, { ...glass, x: glass.x - u[0] * d, z: glass.z - u[2] * d })));
    // the list's places after the first
    const p1 = places[0]!;
    const cells: string[] = []; const ways: number[] = []; const alongs: number[] = [];
    places.forEach((pl, k) => {
      const step: Vec3 = [pl.at[0] - p1.at[0], 0, pl.at[1] - p1.at[1]];
      const along = step[0] * u[0] + step[2] * u[2];
      const farther = Math.sqrt((at[0] + step[0] - glass.x) ** 2 + (at[2] + step[2] - glass.z) ** 2) - fl;
      const kept = least((s) => wayOf(add(s.p, step), s.q, glass));
      const turned = own ? least(anew(step)) : NaN;
      ways.push(kept); alongs.push(along);
      if (k > 0) cells.push(`place ${k + 1} [${pl.at[0]}, ${pl.at[1]}] ${(along * 1000).toFixed(1)} mm along the line, ${(farther * 1000).toFixed(1)} mm farther from the glass, the sum ${mm(kept)} mm (turn anew ${own ? mm(turned) : "NOT READ"})`);
    });
    const idx = (l: { on: string; at: [number, number] } | null): number => (l && l.on === "felt" ? places.findIndex((pl) => Math.abs(pl.at[0] - l.at[0]) < 1e-6 && Math.abs(pl.at[1] - l.at[1]) < 1e-6) + 1 : 0);
    const next = idx(withIt ? withIt.landing : null); const nextRest = idx(rest.landing);
    const firstBar = ways.findIndex((w, k) => k > 0 && w >= BAR_M) + 1; const firstOut = ways.findIndex((w, k) => k > 0 && w >= 0) + 1;
    rows.push({ order, seed, today, a, a2, b: bb, next, nextRest, nextAlong: next > 0 ? alongs[next - 1]! : NaN, nextWay: next > 0 ? ways[next - 1]! : NaN, restAlong: nextRest > 0 ? alongs[nextRest - 1]! : NaN, restWay: nextRest > 0 ? ways[nextRest - 1]! : NaN, firstBar, firstOut });
    const S = (x: ReturnType<typeof scan> | null): string => (x ? `to 0 mm ${M(x.to0)}, to 14 mm ${M(x.to14)} (under again farther on ${x.again0} and ${x.again14} steps)` : "NOT READ");
    console.log(`FARTHER ${order} ${seed}: ${holdTick >= 0 ? `held on tick ${holdTick}` : "NEVER HELD, the last 2 s reckoned"}; ${use.length} ticks reckoned (${use[0]!.tick} to ${last.tick}); the thing ${id} at [${at[0].toFixed(4)}, ${at[2].toFixed(4)}], the list's place 1 [${p1.at[0]}, ${p1.at[1]}]; ${GLASS} at [${glass.x.toFixed(4)}, ${glass.z.toFixed(4)}], ${(fl * 1000).toFixed(1)} mm from the thing; today the sum ${mm(today)} mm; the wrist off graspPose by ${offTurn.toFixed(3)} deg and ${mm(offFlat)} mm (${own ? "its own" : "NOT its own"}); (i) the thing farther, the turn kept: ${S(a)}; (i2) the turn anew: ${S(a2)}; (ii) the glass away: ${S(bb)}; the table's choice with the order standing: ${next > 0 ? `place ${next}` : withIt && withIt.landing.on === "floor" ? "THE FLOOR" : "a place not of the list"} after ${withIt ? withIt.tried : 0} tried; the first clear of the rest with the bought things left out: ${nextRest > 0 ? `place ${nextRest}` : "NONE"}; the first place of the list after place 1 where the sum is 0 mm or more: ${firstOut > 0 ? `place ${firstOut}` : "NONE"}, 14 mm or more: ${firstBar > 0 ? `place ${firstBar}` : "NONE"} of ${places.length}`);
    console.log(`FARTHER ${order} ${seed} LIST: ${cells.join("; ")}`);
  }
}
const lo = Math.min(...rows.map((r) => r.today)); const hi = Math.max(...rows.map((r) => r.today));
if (starts !== 50 || withRun !== 41 || caughtAll !== 41 || mm(lo) !== "-52.98" || mm(hi) !== "-46.72") throw new Error(`THE CONTROL FAILED: ${starts} starts, ${withRun} with a run on record, not clear in ${caughtAll}, today ${mm(lo)} to ${mm(hi)} mm`);
console.log(`FARTHER CONTROL: 50 right-hand starts, 41 with a cloth run in ${GLASS} on record, the sum not clear on every tick reckoned in 41 of 41, today's least sum ${mm(lo)} to ${mm(hi)} mm as on record`);
const rng = (xs: (number | null)[]): string => { const f = xs.filter((x): x is number => x !== null && Number.isFinite(x)); return f.length ? `${(Math.min(...f) * 1000).toFixed(1)} to ${(Math.max(...f) * 1000).toFixed(1)} mm in ${f.length}` : "none"; };
for (const o of [...ORDERS.map((x) => x[0]), "ALL"]) {
  const rs = rows.filter((r) => o === "ALL" || r.order === o);
  const far0 = rs.filter((r) => r.next > 0 && r.a.to0 !== null && r.nextAlong >= r.a.to0).length; const far14 = rs.filter((r) => r.next > 0 && r.a.to14 !== null && r.nextAlong >= r.a.to14).length;
  const rest0 = rs.filter((r) => r.nextRest > 0 && r.a.to0 !== null && r.restAlong >= r.a.to0).length; const rest14 = rs.filter((r) => r.nextRest > 0 && r.a.to14 !== null && r.restAlong >= r.a.to14).length;
  console.log(`FARTHER TOTAL ${o}: ${rs.length} starts; (i) the thing farther, the turn kept: to 0 mm ${rng(rs.map((r) => r.a.to0))}, to 14 mm ${rng(rs.map((r) => r.a.to14))}; (i2) the turn anew, read in ${rs.filter((r) => r.a2).length}: to 0 mm ${rng(rs.map((r) => (r.a2 ? r.a2.to0 : null)))}, to 14 mm ${rng(rs.map((r) => (r.a2 ? r.a2.to14 : null)))}; (ii) the glass away: to 0 mm ${rng(rs.map((r) => r.b.to0))}, to 14 mm ${rng(rs.map((r) => r.b.to14))}; under again farther in ${rs.filter((r) => r.a.again0 + r.a.again14 + r.b.again0 + r.b.again14 + (r.a2 ? r.a2.again0 + r.a2.again14 : 0) > 0).length} starts; the table's choice with the order standing: places ${[...new Set(rs.map((r) => r.next))].sort((x, y) => x - y).join(", ")} (0 is none of the list), ${rng(rs.map((r) => r.nextAlong))} along the line, the sum there ${rng(rs.map((r) => r.nextWay))}; it lies as far as (i) asks to 0 mm in ${far0}, to 14 mm in ${far14}; the sum there 0 mm or more in ${rs.filter((r) => r.nextWay >= 0).length}, 14 mm or more in ${rs.filter((r) => r.nextWay >= BAR_M).length}; the first clear of the rest with the bought things left out: places ${[...new Set(rs.map((r) => r.nextRest))].sort((x, y) => x - y).join(", ")}, ${rng(rs.map((r) => r.restAlong))} along the line, the sum there ${rng(rs.map((r) => r.restWay))}; as far as (i) asks to 0 mm in ${rest0}, to 14 mm in ${rest14}; the sum there 0 mm or more in ${rs.filter((r) => r.restWay >= 0).length}, 14 mm or more in ${rs.filter((r) => r.restWay >= BAR_M).length}; the first place of the list where the sum is 14 mm or more: places ${[...new Set(rs.map((r) => r.firstBar))].sort((x, y) => x - y).join(", ")} (0 is none)`);
}
