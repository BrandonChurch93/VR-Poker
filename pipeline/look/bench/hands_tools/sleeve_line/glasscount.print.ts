// The hands' builder: what the SCRIPT'S OWN COUNT says of glass.You on the 50 right-hand starts where the right
// sleeve's cloth was read against it (SLEEVE_UNDER_CLOTH_READ.md: the cloth inside its outline in 41 of 50).
// Named as NEXT in the mail of 1:28 PM MT Dec 11. Read only: no src line changed, nothing drawn, no cloth posed,
// tree ad2d9f1e alone. No recorded number is printed again: the cloth's first, last and deepest tick of each start
// are taken from the print sleeve_line/undercloth.ad2d9f1e.txt as the places to read, and are not read again.
// The take is begun as under.print.ts begins it (night.later, the order bought half a second in, served, two
// seconds more, then the script's take of the first bought thing by the right hand).
// THE SCRIPT'S SUM: src/hands/sources/scripted.ts 592 to 610 (solidClear) reckoned here in the tool against
// glass.You alone, on the world's right wrist and fingers of that tick (the hand as it stood; the script itself
// reads its asked poses ahead): the least over the hand's balls (the wrist, the palm, five finger ends, the
// knuckles; the watch's balls are the left hand's alone) of how far the ball's middle is outside the glass's round
// outline and over its top, less the ball's radius. Over 0: the script's count calls the hand clear of the glass.
// Read while glass.You has not moved 0.1 mm from where it stood at the take's start.
//   npx tsx /tmp/wp/fo20/glasscount.print.ts > /tmp/wp/fo20/glasscount.<tree>.txt
import fs from "node:fs";
import { startNight } from "/home/user/workspace/VR-Poker/src/capture/worldtake";
import { config } from "/home/user/workspace/VR-Poker/src/core/config";
import type { FiveFingers, HandSide, Inputs, InputSource, Pose, Vec3, World } from "/home/user/workspace/VR-Poker/src/core/world";
import { add, rot } from "/home/user/workspace/VR-Poker/src/hands/math";
import { HAND, handPoints } from "/home/user/workspace/VR-Poker/src/hands/skeleton";
import { scriptedHands } from "/home/user/workspace/VR-Poker/src/hands/sources/scripted";
import { tablePort } from "/home/user/workspace/VR-Poker/src/hands/table-port";

const hz = config.clock.tickHz;
const AFTER_TICKS = Math.round(4.5 * hz);
const SERVE_TICKS = 40 * hz;
const SEEDS = [1987, 1, 2, 3, 4, 5, 6, 7, 8, 9];
const ORDERS: [string, number][] = [["bottle_rocket", 1], ["dice", 2], ["darts", 3], ["quarters", 1], ["flare", 1]];
const SIDE: HandSide = "right";
const KEPT_OFF_M = 0.011;
const mm = (v: number): string => (v * 1000).toFixed(2);

type Was = { first: number; last: number; deep: number };
const WAS = new Map<string, Was>();
for (const l of fs.readFileSync("/tmp/wp/fo19/undercloth.ad2d9f1e.txt", "utf8").split("\n")) {
  const m = /^UNDERCLOTH (\S+) (\d+): .*glass\.You on \d+ ticks \((\d+) to (\d+)\), the most under its top [\d.]+ mm at tick (\d+)/.exec(l);
  if (m) WAS.set(`${m[1]} ${m[2]}`, { first: Number(m[3]), last: Number(m[4]), deep: Number(m[5]) });
}

/** scripted.ts 592 to 610, against the glass alone. */
const clearBy = (world: Readonly<World>): { clear: number; ball: string; across: number; over: number } | null => {
  const o = tablePort.all(world).find((t) => t.id === "glass.You");
  if (!o) return null;
  const hand = world.hands[SIDE];
  const pose: Pose = hand.wrist;
  const curl = (hand.curl ?? [0, 0, 0, 0, 0]) as FiveFingers;
  const points = handPoints(SIDE, pose, hand.pinch ?? 0, curl);
  const balls: { c: Vec3; r: number; name: string }[] = [
    { c: pose.p as Vec3, r: HAND.wristRadius, name: "the wrist" },
    { c: add(pose.p as Vec3, rot(pose.q, HAND.palmCollider)), r: HAND.palmRadius, name: "the palm" },
    ...points.tips.map((c, k) => ({ c, r: HAND.tipRadius, name: `the end of finger ${k}` })),
    ...points.knuckles.map((c, k) => ({ c, r: HAND.knuckleRadius, name: `knuckle ${k}` })),
  ];
  const top = o.p[1] + o.halfHeight;
  let clear = Infinity; let ball = "";
  for (const b of balls) {
    const across = Math.max(0, Math.hypot(b.c[0] - o.p[0], b.c[2] - o.p[2]) - o.radius);
    const c = Math.hypot(across, Math.max(0, b.c[1] - top)) - b.r;
    if (c < clear) { clear = c; ball = b.name; }
  }
  return { clear, ball, across: Math.hypot(pose.p[0] - o.p[0], pose.p[2] - o.p[2]) - o.radius, over: pose.p[1] - top };
};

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


let starts = 0; let withCloth = 0; let clearAll = 0; let notClear = 0; let underKept = 0; let movedN = 0; let movedTouch = 0;
const leastOfRun: number[] = []; const atDeep: number[] = []; const beforeMove: number[] = [];
if (WAS.size !== 41) throw new Error(`the print names ${WAS.size} starts with the cloth inside, 41 wanted`);
for (const [order, count] of ORDERS) {
  for (const seed of SEEDS) {
    starts++;
    const b = begin(order, count, seed);
    if (b.id === null) { console.log(`COUNT ${order} ${seed}: NOT SERVED`); continue; }
    const id = b.id; const world = b.world;
    const g0 = tablePort.all(world).find((o) => o.id === "glass.You");
    if (!g0) { console.log(`COUNT ${order} ${seed}: no glass.You on the table`); continue; }
    const at: Vec3 = [g0.p[0], g0.p[1], g0.p[2]];
    const was = WAS.get(`${order} ${seed}`);
    b.hands.add([{ do: "take", hand: SIDE, thing: id }]);
    let holdTick = -1; let moved = -1;
    let least = Infinity; let leastTick = 0; let leastBall = ""; let under0 = 0; let underK = 0; let read = 0;
    let deepSaid = ""; let firstSaid = "";
    let pre = Infinity; let preTick = 0; let preBall = "";
    for (let i = 1; i <= AFTER_TICKS; i++) {
      b.night.engine.step(1);
      const g = tablePort.all(world).find((o) => o.id === "glass.You");
      if (moved < 0 && (!g || Math.hypot(g.p[0] - at[0], g.p[1] - at[1], g.p[2] - at[2]) > 0.0001)) moved = i;
      if (moved < 0) {
        const c = clearBy(world);
        if (c) {
          if (c.clear < pre) { pre = c.clear; preTick = i; preBall = c.ball; }
          if (was && i >= was.first && i <= was.last) {
            read++;
            if (c.clear <= 0) under0++;
            if (c.clear < KEPT_OFF_M) underK++;
            if (c.clear < least) { least = c.clear; leastTick = i; leastBall = c.ball; }
            if (i === was.first) firstSaid = `${mm(c.clear)} mm`;
            if (i === was.deep) { deepSaid = `${mm(c.clear)} mm, nearest ${c.ball}, the wrist ${mm(c.across)} mm outside the outline and ${mm(c.over)} mm over the top`; atDeep.push(c.clear); }
          }
        }
      }
      if (holdTick < 0 && world.hands[SIDE].holds === id) holdTick = i;
      if (holdTick >= 0 && i >= holdTick + 2 * hz) break;
    }
    if (was) {
      withCloth++; leastOfRun.push(least);
      if (under0) notClear++; else clearAll++;
      if (underK) underKept++;
      console.log(`COUNT ${order} ${seed}: the cloth's run ticks ${was.first} to ${was.last} (${read} read); the script's sum on its first tick ${firstSaid}; on its deepest tick ${was.deep}: ${deepSaid}; the least of the run ${mm(least)} mm at tick ${leastTick}, nearest ${leastBall}; ticks at 0 or under ${under0}; ticks under ${mm(KEPT_OFF_M)} mm ${underK}`);
    } else {
      movedN++;
      if (pre <= 0.002) movedTouch++;
      beforeMove.push(pre);
      console.log(`COUNT ${order} ${seed}: no cloth run; ${moved >= 0 ? `glass.You moved on tick ${moved}` : "glass.You did not move"}; the least of the script's sum before then ${mm(pre)} mm at tick ${preTick}, nearest ${preBall}`);
    }
  }
}
const span = (a: number[]): string => (a.length ? `${mm(Math.min(...a))} to ${mm(Math.max(...a))} mm` : "none");
console.log(`COUNT TOTAL: ${starts} starts; with a cloth run ${withCloth}: the script's sum over 0 on every tick of the run in ${clearAll}, at 0 or under on some tick in ${notClear}, under ${mm(KEPT_OFF_M)} mm on some tick in ${underKept}; the least of the run ${span(leastOfRun)}; on the cloth's deepest tick ${span(atDeep)}`);
console.log(`COUNT TOTAL: without a cloth run ${movedN}: the least of the script's sum before the glass moved ${span(beforeMove)}; 2.00 mm or under in ${movedTouch}`);
