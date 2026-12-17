// A TOUCH ON SAL'S HEAD IS SAID AT HIS HEAD AS DRAWN (the lead's B2932, 2, Dec 7, 2026: "write the row now against
// the drawn head (a touch at the drawn head's surface is said within 10 mm)").
//
// Why. Every touch zone the shop has on a man's head is aimed from world.men.<man>.head (src/shop/hears.ts,
// touchesHeard: which man a bare hand is on, by the stand-in ball of it then (HEAD_TOUCH_M, gone since B3339); and the heights that part crown, cheek and
// pat, from its y). Sal's second measured that world.men.Sal.head does not stand on Sal's head as drawn (the
// lead's B2932: a mean 257 mm on rough and 183 mm on film, night.later seed 1987, ticks 1 to 400; his measure,
// not made again here). So a hand laid on the head the player sees is not on the head the shop hears.
//
// What a row does. Sal is built in Node from the tree's own files as the game joins them (joinFromDisk, seated by
// seatSal, as tests/men.salholdstands.test.ts does) and drawn on every tick of the night from the night's own
// world (man.drawAt). The drawn head is the points of the head file's skin, its shapes and its bones laid on, in
// the room, the neck's skirt left out (as src/scenes/sal/built/places.tool.ts reads the head's box). The night is
// night.later, seed 1987, the hands the hands' own scripted source with the right wrist led by this file.
//
// THE HAND'S POINT here is the player's REAL wrist (world.hands.more.right.real), the point src/shop/hears.ts
// itself measures from: STATED, the shop's builder's default; the world gives no palm point.
// "Within 10 mm": the distance from that point to the nearest point of the drawn skin, on the tick the shop
// raises the event. The nearest POINT of the skin is never nearer than its surface, so the row errs to the
// strict side by at most the skin's own spacing.
import * as THREE from "three";
import { describe, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import type { Inputs, InputSource, Vec3, World } from "../src/core/world";
import { scriptedHands } from "../src/hands/sources/scripted";
import { tablePort } from "../src/hands/table-port";
import { seatSal, type BuiltSal } from "../src/scenes/sal/built/man";
import { headSkirtBelowY } from "../src/scenes/sal/built/places.tool";
import { joinFromDisk, type FileSet } from "../src/scenes/sal/built/testing";

/** How near the drawn head's skin the hand's point is to be when a touch on the head is said, metres (the lead's B2932, 2). */
const SAID_WITHIN_M = 0.01;

/** The drawn head of this tick: the skin's points in the room, their box, its middle, and the top of the crown over the middle. */
const drawnHead = (man: BuiltSal) => {
  man.root.updateWorldMatrix(true, true);
  const skin = man.head.skins[0]!.mesh;
  const count = skin.geometry.attributes.position!.count;
  const below = headSkirtBelowY(skin);
  const points: THREE.Vector3[] = [];
  for (let i = 0; i < count; i++) {
    const local = skin.getVertexPosition(i, new THREE.Vector3());
    if (local.y >= below) points.push(local.applyMatrix4(skin.matrixWorld));
  }
  const box = new THREE.Box3().setFromPoints(points);
  const middle = box.getCenter(new THREE.Vector3());
  // The head's own axes in the room: his right, his up, his forward (the head file's +z looks out of the face).
  const own = new THREE.Matrix4().extractRotation(man.head.root.matrixWorld);
  const side = new THREE.Vector3(1, 0, 0).applyMatrix4(own).normalize();
  const up = new THREE.Vector3(0, 1, 0).applyMatrix4(own).normalize();
  const forward = new THREE.Vector3(0, 0, 1).applyMatrix4(own).normalize();
  const eyes = man.head.eyes.left!.getWorldPosition(new THREE.Vector3()).add(man.head.eyes.right!.getWorldPosition(new THREE.Vector3())).multiplyScalar(0.5);
  const rel = new THREE.Vector3();
  // The crown: the skin's point nearest the head's OWN up line through the middle of the skin's box in the head's
  // own axes, among the points in the top quarter of that box. It is found in the head's axes, so it is the same
  // place of his head however he leans. (Found Dec 7, 2026, 5:34 PM MT, clock read: the crown was first "the
  // highest point within 20 mm, level, of the room's box's middle"; on the rough files, whose skin is coarse, that
  // column held no point of the top of the head once he leaned (ticks 236 to 323 of night.later seed 1987), the
  // crown read (0.042, 1.200, -0.725), 8 mm UNDER the head's middle, and the row led the hand through his head to
  // 22 mm of the skin: a fault of this file's lead, and the cause of the rough crown's 150 mm row saying a pat.)
  // Each point once, in the head's own axes from the eyes (side, up, forward), kept in one array: no object a point.
  const inOwn = new Float64Array(points.length * 3);
  let loS = Infinity, hiS = -Infinity, loU = Infinity, hiU = -Infinity, loF = Infinity, hiF = -Infinity;
  for (let i = 0; i < points.length; i++) {
    rel.copy(points[i]!).sub(eyes);
    const s = (inOwn[3 * i] = rel.dot(side));
    const u = (inOwn[3 * i + 1] = rel.dot(up));
    const f = (inOwn[3 * i + 2] = rel.dot(forward));
    if (s < loS) loS = s;
    if (s > hiS) hiS = s;
    if (u < loU) loU = u;
    if (u > hiU) hiU = u;
    if (f < loF) loF = f;
    if (f > hiF) hiF = f;
  }
  const midS = (loS + hiS) / 2;
  const midF = (loF + hiF) / 2;
  const topQuarter = hiU - (hiU - loU) / 4;
  let crown: THREE.Vector3 | null = null;
  let leastOff = Infinity;
  for (let i = 0; i < points.length; i++) {
    if (inOwn[3 * i + 1]! < topQuarter) continue;
    const offLine = Math.hypot(inOwn[3 * i]! - midS, inOwn[3 * i + 2]! - midF);
    if (offLine < leastOff) { leastOff = offLine; crown = points[i]!; }
  }
  if (!crown) throw new Error("the drawn head has no point of its skin in the top quarter of its own box");
  /** The skin's point furthest along `along` among those within `band` metres of `level` along `axisA` and within `band` of 0 along `axisB`, both measured from the eyes. */
  const furthest = (along: THREE.Vector3, axisA: THREE.Vector3, level: number, axisB: THREE.Vector3, band: number): THREE.Vector3 => {
    let best: THREE.Vector3 | null = null;
    let most = -Infinity;
    for (const p of points) {
      rel.copy(p).sub(eyes);
      if (Math.abs(rel.dot(axisA) - level) > band || Math.abs(rel.dot(axisB) - (axisB === forward ? middle.clone().sub(eyes).dot(forward) : 0)) > band) continue;
      const d = rel.dot(along);
      if (d > most) { most = d; best = p; }
    }
    if (!best) throw new Error("the drawn head has no point of its skin in the band asked for");
    return best;
  };
  // THE THREE PLACES (STATED, this file's own; the lead's B2949 names them and gives no measure):
  //   the temple: the skin's outermost point to his left, within 15 mm of the height of his eyes and of the depth of the box's middle;
  //   the nape: the skin's hindmost point within 15 mm of 0.08 m under the height of his eyes and of his middle line.
  const temple = furthest(side, up, 0, forward, 0.015);
  const nape = furthest(forward.clone().negate(), up, -0.08, side, 0.015);
  const nearest = (at: Vec3) => {
    let least = Infinity;
    for (const p of points) least = Math.min(least, Math.hypot(p.x - at[0], p.y - at[1], p.z - at[2]));
    return least;
  };
  /**
   * The place `m` metres off the skin, out from a point of it along the line from the head's middle through it: the
   * step along that line at which the NEAREST point of the skin is `m` away (found by halving; the line is not the
   * skin's own normal, so a step of `m` along it would stand nearer the skin than `m`). With `further` over 0 the
   * point is `m + further` metres along the line instead, with no halving: a point of the way to the place.
   */
  const off = (at: THREE.Vector3, m: number, further = 0): Vec3 => {
    const out = at.clone().sub(middle).normalize();
    const along = (t: number): Vec3 => at.clone().add(out.clone().multiplyScalar(t)).toArray() as Vec3;
    // No halving for a point asked `further` out: it is a point of the way, not the place of the rest.
    if (further > 0) return along(m + further);
    let lo = 0;
    let hi = 3 * m + 0.03;
    // To 0.5 mm: each halving is one pass over the skin's points, and the place is asked for on every tick.
    while (hi - lo > 0.0005) {
      const mid = (lo + hi) / 2;
      if (nearest(along(mid)) < m) lo = mid;
      else hi = mid;
    }
    return along(hi);
  };
  return { middle: middle.toArray() as Vec3, crown: crown.toArray() as Vec3, places: { crown, temple, nape }, off, halfSize: box.getSize(new THREE.Vector3()).multiplyScalar(0.5).toArray() as Vec3, nearest };
};

/** The most a led wrist steps in one tick, metres: 1.2 m a second at 60 ticks, under the shop's FAST_HAND_MPS (2). */
const LED_STEP_M = 0.02;

/** A night by hands with Sal drawn beside it; the right wrist is led to `to(...)` in `ticks`, rests `hold`, and goes back. `press`, if any, is pressed once on the 31st tick. */
const nightWithSalDrawn = async (set: FileSet, press: string | null = null) => {
  const man = await joinFromDisk(set);
  seatSal(man, config);
  const night = startNight({ preset: "night.later", seed: 1987 });
  const world = night.engine.world as World;
  const hands = scriptedHands(config, tablePort, night.engine.ctx.random, []);
  let n = 0;
  let lead: { from: number; ticks: number; hold: number; to: Vec3 } | null = null;
  /**
   * A lead by a path: the wrist goes from its rest through the points, `ticks[i]` ticks to the i-th, rests `hold`
   * ticks on the last, and goes back the same way. Each point is asked for again on every tick, so that a point
   * read from the drawn head follows him as he moves (found Dec 7, 2026, 4:39 PM MT: Sal's head moves 20 to 40 mm
   * between an aim taken on tick 30 and a hand's rest 170 ticks later).
   */
  let path: { from: number; points: (() => Vec3)[]; ticks: number[]; hold: number } | null = null;
  let ledWas: Vec3 | null = null;
  let mostStep = 0;
  const along = (a: Vec3, b: Vec3, u: number): Vec3 => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u];
  /** A point of the room that rides his drawn head, where it is when the head is at its next tick's place and turn. */
  const aheadOf = (pt: Vec3, w: Readonly<World>): Vec3 => {
    const now = w.men.Sal.headDrawn;
    const next = now?.next;
    if (!now || !next || !aimAhead) return pt;
    const turn = new THREE.Quaternion(next.q[0], next.q[1], next.q[2], next.q[3]).multiply(new THREE.Quaternion(now.q[0], now.q[1], now.q[2], now.q[3]).invert());
    const v = new THREE.Vector3(pt[0] - now.p[0], pt[1] - now.p[1], pt[2] - now.p[2]).applyQuaternion(turn);
    return [next.p[0] + v.x, next.p[1] + v.y, next.p[2] + v.z];
  };
  /** False for a wrist that is to stand still in the room: its points are the room's, not his head's. */
  let aimAhead = true;
  night.setSource({
    name: "scripted",
    gripBlend: 1,
    at(tick: number, w: Readonly<World>): Inputs {
      const inputs = (hands as unknown as { at(tick: number, w: Readonly<World>): Inputs }).at(tick, w);
      // `press` is pressed once, on the 31st tick played (as tests/shop.by-hands.test.ts presses Buy).
      if (press !== null && n === 30) inputs.presses.push(press);
      if (lead && n >= lead.from && n < lead.from + 2 * lead.ticks + lead.hold) {
        const k = n - lead.from;
        const u = k < lead.ticks ? (k + 1) / lead.ticks : k < lead.ticks + lead.hold ? 1 : 1 - (k - lead.ticks - lead.hold + 1) / lead.ticks;
        const hand = inputs.hands.right;
        const p = hand.wrist.p;
        hand.wrist = { p: [p[0] + (lead.to[0] - p[0]) * u, p[1] + (lead.to[1] - p[1]) * u, p[2] + (lead.to[2] - p[2]) * u], q: hand.wrist.q };
      }
      if (path) {
        const total = path.ticks.reduce((a, b) => a + b, 0);
        let k = n - path.from;
        if (k >= 0 && k < 2 * total + path.hold) {
          // The way back is the way there, read backward.
          if (k >= total + path.hold) k = 2 * total + path.hold - 1 - k;
          else if (k >= total) k = total - 1;
          const hand = inputs.hands.right;
          let leg = 0;
          while (k >= path.ticks[leg]!) k -= path.ticks[leg++]!;
          // Only this leg's two ends are asked for: each asking is a reading of the drawn skin.
          // THE AIM IS AT HIS NEXT POSTURE (the lead's B8240, Dec 15, 2026: "use headDrawnNextAt only in the scripted
          // targeting helper before sampling the next posture, not in the shop detector"). The hand set on this
          // step is held against the head drawn on the NEXT tick; an aim read from the head drawn on this one is a
          // step late (MEASURED before this: at the nape, 150 mm, the gap read 150.2, 119.0, 137.9, 150.0 on the
          // tick his call of the ante sits him back, tick 212: the men's builder's measure, 15.7 mm of the bone and
          // its turn). So each point read from the drawn skin is carried by the move of world.men.Sal.headDrawn to
          // its `next` (his own system's sum of the tick after). The shop's zones read nothing of this.
          const stop = (i: number): Vec3 => (i === 0 ? ([...hand.wrist.p] as Vec3) : aheadOf(path!.points[i - 1]!(), w));
          let to = along(stop(leg), stop(leg + 1), (k + 1) / path.ticks[leg]!);
          // A hand is not thrown about by the head it follows: the led wrist steps no more than LED_STEP_M a tick
          // (Sal's drawn head moves up to 42 mm in one tick, which would be 2.5 m a second, a slap's speed).
          if (ledWas) {
            const step = Math.hypot(to[0] - ledWas[0], to[1] - ledWas[1], to[2] - ledWas[2]);
            if (step > LED_STEP_M) to = along(ledWas, to, LED_STEP_M / step);
            mostStep = Math.max(mostStep, Math.min(step, LED_STEP_M));
          }
          ledWas = to;
          hand.wrist = { p: to, q: hand.wrist.q };
        }
      }
      n++;
      return inputs;
    },
  } as unknown as InputSource);
  let latest: ReturnType<typeof drawnHead> | null = null;
  const draw = () => {
    man.drawAt(world as never, world.tick);
    latest = drawnHead(man);
    return latest;
  };
  /** The drawn head of the last tick drawn. */
  const head = () => latest ?? draw();
  /** Steps the night `ticks` ticks, Sal drawn on each; says each hands.* event the shop raised with the hand's distance from the drawn skin on its tick. */
  const play = (ticks: number) => {
    const said: { event: string; tick: number; mm: number }[] = [];
    const mms: number[] = [];
    const acts: string[] = [];
    let heldBack = 0;
    let nearestMm = Infinity;
    for (let i = 0; i < ticks; i++) {
      const before = night.set.shop.dispatchedEvents().length;
      night.engine.step(1);
      const head = draw();
      const more = (world.hands as unknown as { more?: { right?: { real?: { p?: Vec3 }; blockedBy?: { man?: string } | null } } }).more?.right;
      const real = more?.real?.p ?? world.hands.right.wrist.p;
      const mm = head.nearest(real) * 1000;
      nearestMm = Math.min(nearestMm, mm);
      mms.push(mm);
      acts.push(`${world.men.Sal.action}${world.shop.serve !== null ? "+serve" : ""}`);
      if (more?.blockedBy?.man === "Sal") heldBack++;
      for (const e of night.set.shop.dispatchedEvents().slice(before)) if (e.event.startsWith("hands.")) said.push({ event: e.event, tick: world.tick - night.startTick, mm });
    }
    return { said, heldBack, nearestMm, mms, acts, onSal: said.filter((x) => x.event.endsWith(".sal")) };
  };
  /** Steps the night `ticks` ticks with Sal drawn on each and nothing read of him (the way to a later tick of the night). */
  const skip = (ticks: number) => {
    for (let i = 0; i < ticks; i++) {
      night.engine.step(1);
      man.drawAt(world as never, world.tick);
    }
    latest = null;
  };
  const leadByPath = (points: (() => Vec3)[], ticks: number[], hold: number) => { path = { from: n, points, ticks, hold }; return 2 * ticks.reduce((a, b) => a + b, 0) + hold; };
  return { night, world, draw, head, play, skip, leadByPath, standStill: () => { aimAhead = false; }, mostStep: () => mostStep, leadRight: (to: Vec3, ticks: number, hold: number) => (lead = { from: n, ticks, hold, to }) };
};

const mm = (a: readonly number[], b: readonly number[]) => Math.hypot(a[0]! - b[0]!, a[1]! - b[1]!, a[2]! - b[2]!) * 1000;
const at = (p: readonly number[]) => `(${p.map((v) => v.toFixed(3)).join(", ")})`;
const at3 = at;

describe("a touch on Sal's head is said at his head as drawn, within 10 mm (the lead's B2932, 2)", () => {
  // SEEN FAILING as plain rows Dec 7, 2026, 4:14 PM MT (clock read), both: the wrist came to 4 mm (rough) and 3 mm
  // (film) of the drawn skin at the crown (-0.010, 1.461, -0.697), Sal held the hand back on 0 ticks, and the shop
  // said nothing; world.men.Sal.head (-0.043, 1.290, -0.880) stood 195 mm (rough) and 194 mm (film) from the drawn
  // head's middle (-0.004, 1.217, -0.704) on tick 30. The mark is the lead's (B2932, 2) and is struck when Sal's
  // second's commit (the mended slice, or world.men.Sal.headDrawn) is under this branch and the zones read it.
  // MEASURED beside it the same minute and not kept as a row (it passed on film, so it guards nothing there): the
  // wrist led to 0.10 m over world.men.Sal.head, where the shop's crown zone stands today, was said hands.head.sal
  // on tick 81 with the hand 14 mm (rough) and 3 mm (film) from the drawn skin: the drawn head is 0.33 by 0.49 by
  // 0.40 m, so the zone of today lies on its back.
  // THE MARK IS STRUCK (the lead's B3005, 4) in the commit that aims the shop's zones at world.men.Sal.headDrawn:
  // both rows were red as marked on that commit's tree with the zones still aimed at world.men.Sal.head, and pass
  // with the zones on the drawn head (the commit's message has both reads).
  it.each(["rough", "film"] as const)("%s files: a hand that comes slowly to rest on the crown of Sal's DRAWN head raises hands.head.sal once, the hand within 10 mm of the drawn skin on that tick", async (set) => {
    const n = await nightWithSalDrawn(set);
    n.night.engine.step(30);
    const head = n.draw();
    const slice = n.world.men.Sal.head;
    console.log(`MEASURED ${set}, night.later seed 1987, tick 30: Sal's drawn head's middle ${at(head.middle)}, half size ${at(head.halfSize)}, crown ${at(head.crown)}; world.men.Sal.head ${slice ? at(slice) : "none"}, ${slice ? mm(slice, head.middle).toFixed(0) : "-"} mm from the drawn middle`);
    n.leadRight(head.crown, 50, 40);
    const got = n.play(2 * 50 + 40 + 120);
    const told = `the right wrist led to the drawn crown ${at(head.crown)}: its nearest to the drawn skin in the lead ${got.nearestMm.toFixed(0)} mm; held back by Sal (blockedBy.man) on ${got.heldBack} ticks; the shop said: ${got.said.map((s) => `${s.event} on tick ${s.tick}, the hand ${s.mm.toFixed(0)} mm from the drawn skin`).join("; ") || "nothing"}`;
    console.log(`MEASURED ${set}: ${told}`);
    expect(got.said.map((s) => s.event), told).toEqual(["hands.head.sal"]);
    expect(got.said[0]!.mm, told).toBeLessThanOrEqual(SAID_WITHIN_M * 1000);
  });
});

describe("the touch zone on Sal's head as drawn: said with the real wrist 20 mm from the drawn skin, not said at 150 mm (the lead's B2949, 2: at the crown, at a temple and at the nape, on both tiers)", () => {
  // THE FORM RULED (B2948, B2949): world.men.<man>.headDrawn = { p, q, halfM } with radiusM beside them; the shop's
  // zones read that ellipsoid grown by a margin of the shop's choosing. These rows do not read the slice: they read
  // Sal as drawn, so they stand whatever the slice is called, and pass when the zone stands on the drawn head.
  //
  // THE WAY THE HAND GOES: from its rest to 0.5 m over the middle of the drawn head (70 ticks), from there to
  // 0.25 m further out than the distance asked along the line from the head's middle through the place (50 ticks), then in along
  // that line to the place (50 ticks, 0.005 m a tick or less), rests 40 ticks, and goes back the same way. So the
  // hand comes to the nape and the temple from outside and never through him. The place is found again on every
  // tick from Sal as drawn on the tick before, so the resting hand keeps its distance from a head that moves.
  //
  // WHEN THE HAND SETS OUT (Dec 15, 2026; the lead's B8190: "keep the original assertions/limits for the rest runs by
  // testing an actual rest; verify the moving ante case separately"). The rows set out on tick 30 and rested on ticks
  // 201 to 240. On the stage f2981e9132 Sal calls the ante whole (the men's 7b803a49): MEASURED 10:59 PM MT (clock
  // read), night.later seed 1987, the hands' own source, world.men.Sal.action by ticks: idle to 123, "call the ante"
  // 124 to 255, "ante" to 307, "lean back" to 395, "idle" 396 to 615, "nudge" 616 to 663, "idle" 664 to 779, "lean
  // back" to 867, "idle" 868 to 1155, "nudge" from 1156 (the player antes nothing: the game waits on him). So tick
  // 201 is in the ante's performance, his hand coming back from the felt (the men's builder, 11:00 PM MT: STATED),
  // and no rest.
  //   AT REST: the hand sets out on tick AT_REST_FROM, 880, comes in on ticks 881 to 1050 and rests on ticks 1051 to
  //     1090: the whole way in and the rest lie in the idle of 868 to 1155, and at the nudge of 1156 the hand is
  //     0.25 m further out on its way back. Every bar is the bar it was. (Tried first, 11:04 PM MT: setting out on
  //     tick 260, the way in through his "lean back": the nape's 150 mm rows read 117 and 119 mm at the nearest.)
  //   IN THE ANTE: the hand sets out on tick 30 as before, the same bars; what differs is named in each row.
  const PLACES = ["crown", "temple", "nape"] as const;
  const REST_TICKS = 40;
  const AT_REST_FROM = 880;
  const IN_ANTE_FROM = 30;
  const play = async (set: FileSet, place: (typeof PLACES)[number], mmOff: number, from: number = AT_REST_FROM) => {
    const n = await nightWithSalDrawn(set);
    n.night.engine.step(30);
    if (from > 30) n.skip(from - 30);
    const head = n.draw();
    const at = head.places[place];
    const to = head.off(at, mmOff / 1000);
    const ticks = n.leadByPath(
      [() => { const m = n.head().middle; return [m[0], m[1] + 0.5, m[2]]; }, () => n.head().off(n.head().places[place], mmOff / 1000, 0.25), () => n.head().off(n.head().places[place], mmOff / 1000)],
      [70, 50, 50],
      REST_TICKS,
    );
    const got = n.play(ticks + 120);
    // While the hand rests (the 40 ticks after the 170 of the way there) he goes on sitting as he sits: the nearest and the furthest the skin came to the hand.
    // HE ANSWERS THE TOUCH NOW (the men's body answers, src/scenes/sal/puppet/respond.ts; the lead's B8077 and B8108,
    // Dec 15, 2026). MEASURED by 10:34 PM MT (clock read) on the stage 5e8e190f512e, the temple and the nape, both tiers: the touch is
    // said on tick 202 or 203 with the skin 20 mm off, his action is "idle" to that tick and "answer" from tick 204,
    // and in the answer his drawn head goes in steps (30 to 50 mm on ticks 228, 232, 236, 240, still between): the
    // rest's 5 to 35 mm cannot hold through an answer that moves his head. The bars are read on the rest's ticks
    // BEFORE HIS ANSWER BEGINS (all 40 where he does not answer); the whole rest is printed as before.
    const whole = got.mms.slice(170, 170 + REST_TICKS);
    const answerAt = got.acts.findIndex((a, i) => i >= 170 && a.startsWith("answer"));
    const rest = answerAt >= 0 && answerAt < 170 + REST_TICKS ? got.mms.slice(170, Math.max(171, answerAt)) : whole;
    const restMm = { least: Math.min(...rest), most: Math.max(...rest), wholeLeast: Math.min(...whole), wholeMost: Math.max(...whole), answerAt, idleToSaid: got.onSal[0] ? got.acts[got.onSal[0].tick - from - 1] ?? "" : "", restActs: [...new Set(got.acts.slice(170, answerAt >= 170 && answerAt < 170 + REST_TICKS ? answerAt : 170 + REST_TICKS))], inActs: [...new Set(got.acts.slice(0, got.onSal[0] ? got.onSal[0].tick - from : 170))], from };
    const told = `${set}, the ${place} of Sal's drawn head ${at3(at.toArray())}, the real wrist led to ${mmOff} mm off it ${at3(to)}: while it rested the drawn skin stood ${restMm.least.toFixed(0)} to ${restMm.most.toFixed(0)} mm from it; its nearest in the whole lead ${got.nearestMm.toFixed(0)} mm; the led wrist's largest step ${(n.mostStep() * 1000).toFixed(1)} mm a tick; held back by Sal (blockedBy.man) on ${got.heldBack} ticks; the shop said: ${got.said.map((s) => `${s.event} on tick ${s.tick}, the hand ${s.mm.toFixed(0)} mm from the drawn skin`).join("; ") || "nothing"}`;
    console.log(`MEASURED ${told}`);
    console.log(`MEASURED ${set}, the ${place}, ${mmOff} mm: his answer begins ${answerAt < 0 ? "on no tick" : `on tick ${answerAt + from + 1}`}; the skin from the resting hand before it ${restMm.least.toFixed(0)} to ${restMm.most.toFixed(0)} mm (${rest.length} ticks), over the whole rest ${restMm.wholeLeast.toFixed(0)} to ${restMm.wholeMost.toFixed(0)} mm`);
    return { got, told, restMm };
  };
  const cells = (["rough", "film"] as const).flatMap((set) => PLACES.map((place) => [set, place] as const));

  // FOUR OF THE TWELVE WERE RED until the zones were aimed at world.men.Sal.headDrawn (the 20 mm rows at the crown
  // and the temple, both tiers: nothing said, the zones aimed from world.men.Sal.head, 195 mm from the drawn head's
  // middle), marked NOT MET (B2949). Their marks are struck in that commit (the lead's B3005, 4), which has what
  // each read before and after. Two rows changed colour before that, Dec 7, 2026, 5:37 PM MT, by two mends of this
  // file's own lead (the led wrist held to LED_STEP_M a tick, the crown found in the head's own axes): the rough
  // crown's 20 mm row turned red (it had been said as a slap with the hand led into his head) and the rough crown's
  // 150 mm row turned green (it had been said as a pat with the hand led through his head).
  const row = (_set: FileSet, _place: (typeof PLACES)[number], _mmOff: number, name: string, fn: () => Promise<void>) => it(name, fn);

  for (const [set, place] of cells) {
    row(set, place, 20, `${set} files, the ${place}: the wrist led slowly to rest 20 mm off the drawn skin is said on Sal, once`, async () => {
      const { got, told, restMm } = await play(set, place, 20);
      // He goes on moving while the hand rests: the row is a row of a hand 20 mm off only if, while it rested and before he answered, the skin stood between 5 and 35 mm from it.
      expect(restMm.least, `the drawn skin's nearest to the resting hand: ${told}`).toBeGreaterThanOrEqual(5);
      expect(restMm.most, `the drawn skin's furthest from the resting hand: ${told}`).toBeLessThanOrEqual(35);
      expect(got.onSal.length, told).toBe(1);
      // THE ANSWER FOLLOWS THE CONTACT (B8077): he sits idle on the tick the touch is said, and his body's answer begins after it, within 6 ticks.
      const saidAt = got.onSal[0]!.tick - restMm.from - 1;
      expect(restMm.idleToSaid, `his action on the tick the touch is said: ${told}`).toBe("idle");
      // AN ACTUAL REST (B8190): idle on every tick of the hand's way in.
      expect(restMm.inActs, `his actions on the hand's way in, to the tick the touch is said: ${told}`).toEqual(["idle"]);
      expect(restMm.answerAt, `the tick his answer begins (the touch said on ${saidAt + restMm.from + 1}): ${told}`).toBeGreaterThan(saidAt);
      expect(restMm.answerAt, `the tick his answer begins (the touch said on ${saidAt + restMm.from + 1}): ${told}`).toBeLessThanOrEqual(saidAt + 6);
      expect(got.said.length, told).toBe(1);
    });
  }

  for (const [set, place] of cells) {
    row(set, place, 150, `${set} files, the ${place}: the wrist led slowly to rest 150 mm off the drawn skin is not said`, async () => {
      const { got, told, restMm } = await play(set, place, 150);
      // AN ACTUAL REST (B8190): idle on every tick of the hand's way in and of its rest.
      expect(restMm.inActs, `his actions on the hand's way in: ${told}`).toEqual(["idle"]);
      expect(restMm.restActs, `his actions while the hand rested: ${told}`).toEqual(["idle"]);
      expect(got.nearestMm, `the hand's nearest to the drawn skin in the whole lead: ${told}`).toBeGreaterThanOrEqual(120);
      expect(got.said, told).toEqual([]);
    });
  }

  // IN THE ANTE (B8190: "verify the moving ante case separately (no moving-the-goalpost)"): the hand sets out on tick
  // 30 and comes to rest on tick 201, while he calls the ante (world.men.Sal.action "call the ante", 124 to 255). The
  // bars are the bars of the rows at rest, each one; the one line that differs is his action on the tick the touch
  // is said, which is the ante's own name here, not "idle".
  for (const [set, place] of cells) {
    row(set, place, 20, `${set} files, the ${place}, WHILE HE CALLS THE ANTE: the wrist led slowly to rest 20 mm off the drawn skin is said on Sal, once, and he answers it`, async () => {
      const { got, told, restMm } = await play(set, place, 20, IN_ANTE_FROM);
      expect(restMm.least, `the drawn skin's nearest to the resting hand: ${told}`).toBeGreaterThanOrEqual(5);
      expect(restMm.most, `the drawn skin's furthest from the resting hand: ${told}`).toBeLessThanOrEqual(35);
      expect(got.onSal.length, told).toBe(1);
      const saidAt = got.onSal[0]!.tick - restMm.from - 1;
      expect(restMm.idleToSaid, `his action on the tick the touch is said: ${told}`).toBe("call the ante");
      expect(restMm.answerAt, `the tick his answer begins (the touch said on ${saidAt + restMm.from + 1}): ${told}`).toBeGreaterThan(saidAt);
      expect(restMm.answerAt, `the tick his answer begins (the touch said on ${saidAt + restMm.from + 1}): ${told}`).toBeLessThanOrEqual(saidAt + 6);
      expect(got.said.length, told).toBe(1);
    });
  }

  for (const [set, place] of cells) {
    row(set, place, 150, `${set} files, the ${place}, WHILE HE CALLS THE ANTE: the wrist led slowly to rest 150 mm off the drawn skin is not said`, async () => {
      const { got, told, restMm } = await play(set, place, 150, IN_ANTE_FROM);
      expect(restMm.restActs, `his actions while the hand rested: ${told}`).toEqual(["call the ante"]);
      expect(got.said, told).toEqual([]);
      // The same bar as at rest, on every tick. His head goes where the ante's performance has it; the led hand,
      // 20 mm a tick at the most, is aimed at his next posture (aheadOf, above; the lead's B8240). Before that aim
      // this read 119.03 (rough) and 119.10 (film) on tick 212; with it 138 on both.
      for (let i = 0; i < got.mms.length; i++) expect(got.mms[i], `the real gap on tick ${IN_ANTE_FROM + 1 + i}: ${told}`).toBeGreaterThanOrEqual(120);
      expect(got.nearestMm, `the hand's nearest to the drawn skin in the whole lead: ${told}`).toBeGreaterThanOrEqual(120);
    });
  }

  // A WRIST THAT STANDS STILL IN THE ROOM WHILE HE MOVES INTO IT (the lead's B8240, Dec 15, 2026: "add a separate
  // stationary-wrist case for movement into the zone"). The rows above lead the hand with his head. Here the hand
  // goes as there (70, 50 and 50 ticks from tick 30) to a place read from his drawn nape, and from tick STILL_FROM
  // that place is the room's: it is not read again and nothing is carried ahead. He calls the ante; on tick 212 his
  // performance sits him back (the men's builder's measure: the head bone 15.7, 10.5, 7.4 and 3.0 mm on ticks 212
  // to 224, the nape's skin further by the head's turn). The real gap is read on every tick.
  const STILL_FROM = 195;
  const still = async (set: FileSet, mmOff: number) => {
    const n = await nightWithSalDrawn(set);
    n.standStill();
    n.night.engine.step(30);
    let fixed: Vec3[] | null = null;
    const pts = (): Vec3[] => {
      const h = n.head();
      return [[h.middle[0], h.middle[1] + 0.5, h.middle[2]], h.off(h.places.nape, mmOff / 1000, 0.25), h.off(h.places.nape, mmOff / 1000)];
    };
    const point = (i: number) => (): Vec3 => {
      if (fixed === null && n.world.tick - n.night.startTick >= STILL_FROM) fixed = pts();
      return (fixed ?? pts())[i]!;
    };
    const ticks = n.leadByPath([point(0), point(1), point(2)], [70, 50, 50], REST_TICKS);
    const got = n.play(ticks + 120);
    // Index i of the play is tick 31 + i: the rest is ticks 201 to 240, his sitting back ticks 212 to 224.
    const gapOn = (tick: number) => got.mms[tick - 31]!;
    const before = got.mms.slice(170, 181);
    const rest = got.mms.slice(170, 170 + REST_TICKS);
    const told = `${set}, a wrist still in the room from tick ${STILL_FROM}, ${mmOff} mm off his drawn nape: the real gap on ticks 201 to 211 ${Math.min(...before).toFixed(1)} to ${Math.max(...before).toFixed(1)} mm, on 212 ${gapOn(212).toFixed(1)}, 216 ${gapOn(216).toFixed(1)}, 220 ${gapOn(220).toFixed(1)}, 224 ${gapOn(224).toFixed(1)}, 228 ${gapOn(228).toFixed(1)}, 240 ${gapOn(240).toFixed(1)}; least over the rest ${Math.min(...rest).toFixed(1)} mm; his actions over the rest ${[...new Set(got.acts.slice(170, 170 + REST_TICKS))].join(", ")}; held back by Sal on ${got.heldBack} ticks; the shop said: ${got.said.map((x) => `${x.event} on tick ${x.tick}, the gap ${x.mm.toFixed(1)} mm`).join("; ") || "nothing"}`;
    console.log(`MEASURED ${told}`);
    return { got, told, before, rest, gapOn };
  };
  // MEASURED Dec 15, 2026 (rough, by trying the distance): still at 60 and 80 mm the touch is said on arrival, tick
  // 201; at 100 mm on tick 212 (the gap 101.6 to 103.0 before, 73.0 on that tick); at 120 mm on tick 216 (121.8 to
  // 122.9 before, 92.9 on tick 212, 73.9 on 216); at 140 mm nothing (141.8 to 142.5 before, 81.5 at the least).
  const STILL_NEAR_MM = 120;
  const STILL_FAR_MM = 190;
  for (const set of ["rough", "film"] as const) {
    row(set, "nape", STILL_NEAR_MM, `${set} files, the nape, WHILE HE CALLS THE ANTE, A WRIST STILL IN THE ROOM ${STILL_NEAR_MM} mm off it: nothing is said while he sits as he sat; he sits back into it and the touch is said on Sal, once, on a tick of that move, and he answers it`, async () => {
      const { got, told, before, gapOn } = await still(set, STILL_NEAR_MM);
      // Before he moves: the wrist is where it was led, and nothing is said.
      expect(Math.min(...before), told).toBeGreaterThanOrEqual(STILL_NEAR_MM - 5);
      expect(Math.max(...before), told).toBeLessThanOrEqual(STILL_NEAR_MM + 5);
      expect(got.said.filter((x) => x.tick < 212), told).toEqual([]);
      // He moves into it: said once, on Sal, on a tick of his sitting back (212 to 224), the real gap by then at
      // the least 15 mm less than where the wrist was put.
      expect(got.onSal.length, told).toBe(1);
      expect(got.said.length, told).toBe(1);
      const saidOn = got.onSal[0]!.tick;
      expect(saidOn, told).toBeGreaterThanOrEqual(212);
      expect(saidOn, told).toBeLessThanOrEqual(224);
      expect(gapOn(saidOn), told).toBeLessThanOrEqual(STILL_NEAR_MM - 15);
      expect(got.acts[saidOn - 31 - 1], told).toBe("call the ante");
      const answerAt = got.acts.findIndex((a, i) => i >= saidOn - 31 && a.startsWith("answer"));
      expect(answerAt, told).toBeGreaterThanOrEqual(0);
      expect(answerAt + 31, `his answer begins on tick ${answerAt + 31}: ${told}`).toBeLessThanOrEqual(saidOn + 6);
    });
    row(set, "nape", STILL_FAR_MM, `${set} files, the nape, WHILE HE CALLS THE ANTE, A WRIST STILL IN THE ROOM ${STILL_FAR_MM} mm off it: he sits back toward it, the real gap is 120 mm or more on every tick, and nothing is said`, async () => {
      const { got, told, before, rest } = await still(set, STILL_FAR_MM);
      expect(Math.min(...before), told).toBeGreaterThanOrEqual(STILL_FAR_MM - 5);
      // He did move toward the still wrist (else the row holds nothing the led rows do not).
      expect(Math.min(...rest), told).toBeLessThanOrEqual(Math.min(...before) - 15);
      // The same bar as the led rows, on every tick of the whole play.
      for (let i = 0; i < got.mms.length; i++) expect(got.mms[i], `tick ${31 + i}: ${told}`).toBeGreaterThanOrEqual(120);
      expect(got.said, told).toEqual([]);
      expect([...new Set(got.acts.slice(170, 170 + REST_TICKS))], told).toEqual(["call the ante"]);
    });
  }
});

describe("the touch zone on Sal's head as drawn WHILE HE SERVES (the lead's B3095, 3: the serve's lean)", () => {
  // Why. While the shop's serve leans Sal (src/scenes/sal/built/man.ts: serveRig.applyLean) his head as drawn goes
  // with the lean and what the shop reads for his head does not. MEASURED Dec 7, 2026, 7:23 PM MT, night.later seed
  // 1987, Buy pressed for the clippers on the 31st tick, the serve on ticks 31 to 259: world.men.Sal.headDrawn.p
  // (Sal's second's c6beddd5) stood up to 262.5 mm from the middle of the drawn skin's box (mean 103.0 mm; out of the
  // serve 11.4 mm at the most), and world.men.Sal.head up to 290.3 mm.
  //
  // What the row plays. The same night and buy. The hand goes as in the rows above (70, 50 and 50 ticks) but sets
  // out on tick 56, so it comes to rest on tick 226 and rests SERVE_REST_TICKS ticks. That is where he holds the lean
  // nearly still: MEASURED 7:33 PM MT, on ticks 224 to 243 the drawn crown moves 3.2 mm a tick at the most (0 on 15
  // of the 20), where it moves 4 to 10 mm a tick on ticks 190 to 222 and 38.5 mm on tick 244.
  //
  // WHERE THE REST IS, Dec 17, 2026 (the lead's B10183 and B10194: "do not change timings to get a green ... use the
  // actual delivered marker ... retain the deadline the kit actually sets"). The serve no longer begins on the tick
  // after the press: Sal takes the price first and serves at the next gap in the game (kit/13-SHOP.md, lines 37 and
  // 39). MEASURED on bd89d6ab, this night and buy: the order on tick 31, his reach from tick 547, his slide from tick
  // 748, the bought row on tick 827; the hand of these rows, set out on tick 56 as before, rested on ticks 226 to 241
  // with no serve in the world ("0 of 16 in the serve", all four rows red). The rows were always of the hold of the
  // lean near the end of his slide: the serve stood on ticks 31 to 259 then (above), his reach is 149 ticks and his
  // slide 79 (149 + 79 = 228 = 259 - 31), so his slide began on tick 180 and the rest, from tick 226, began 46 ticks
  // into it. So the hand is placed from the slide and from nothing else: the night is played once with no hand led,
  // to read the tick his slide begins; the hand sets out SLIDE_LEAD_TICKS before it (the old 180 less the old 56) and
  // comes to rest 46 ticks into it. The night the rows read must begin its slide on that same tick, or the row says
  // so. No bar is changed: 16 of 16 ticks of the rest in the serve, the skin 5 to 35 mm from the resting hand, the
  // touch said once.
  const SERVE_REST_TICKS = 16;
  /** The hand's way to its rest: 70, 50 and 50 ticks. */
  const LEAD_TICKS = [70, 50, 50];
  /** The rest begins this many ticks into his slide: 226 less 180, as it stood when the rows were written. */
  const REST_INTO_SLIDE = 46;
  const SLIDE_LEAD_TICKS = LEAD_TICKS.reduce((a, b) => a + b, 0) - REST_INTO_SLIDE;
  /** The tick of the night his slide begins on (world.shop.serve: phase "sliding", since), with no hand led; -1 where he never slides within the shop's own wait and a serve's length. */
  const slideBegins = new Map<FileSet, number>();
  const slideOf = async (set: FileSet): Promise<number> => {
    const known = slideBegins.get(set);
    if (known !== undefined) return known;
    const n = await nightWithSalDrawn(set, "shop.buy:clippers");
    n.night.engine.step(30);
    n.draw();
    let at = -1;
    for (let i = 0; i < 2_400 && at < 0; i++) {
      n.skip(1);
      const serve = n.world.shop.serve as { phase?: string; since?: number } | null;
      if (serve !== null && serve.phase === "sliding" && typeof serve.since === "number") at = serve.since - n.night.startTick;
    }
    slideBegins.set(set, at);
    return at;
  };
  const play = async (set: FileSet) => {
    const slide = await slideOf(set);
    expect(slide, `${set}: Sal's slide of the clippers begins within 2400 ticks of the buy`).toBeGreaterThan(30 + SLIDE_LEAD_TICKS);
    /** The tick of the night the hand sets out on (it was 56). */
    const OUT = slide - SLIDE_LEAD_TICKS;
    const n = await nightWithSalDrawn(set, "shop.buy:clippers");
    n.night.engine.step(30);
    n.draw();
    n.skip(OUT - 1 - 30 - 25);
    n.play(25);
    expect(n.world.tick - n.night.startTick, `${set}: the hand sets out on tick ${OUT}`).toBe(OUT - 1);
    const ticks = n.leadByPath(
      [() => { const m = n.head().middle; return [m[0], m[1] + 0.5, m[2]]; }, () => n.head().off(n.head().places.crown, 0.02, 0.25), () => n.head().off(n.head().places.crown, 0.02)],
      LEAD_TICKS,
      SERVE_REST_TICKS,
    );
    const said: { event: string; tick: number; mm: number }[] = [];
    const mms: number[] = [];
    const serving: boolean[] = [];
    let slidFrom = -1;
    const acts: string[] = [];
    let heldBack = 0;
    for (let i = 0; i < ticks + 60; i++) {
      const got = n.play(1);
      said.push(...got.said);
      mms.push(got.mms[0]!);
      acts.push(got.acts[0]!);
      heldBack += got.heldBack;
      serving.push(n.world.shop.serve !== null);
      const serve = n.world.shop.serve as { phase?: string; since?: number } | null;
      if (slidFrom < 0 && serve !== null && serve.phase === "sliding" && typeof serve.since === "number") slidFrom = serve.since - n.night.startTick;
    }
    // The night read is the night the hand was placed by: his slide began on the tick the hand was timed from.
    expect(slidFrom, `${set}: with the hand led, his slide begins on the tick it began on with no hand led`).toBe(slide);
    const rest = mms.slice(170, 170 + SERVE_REST_TICKS);
    const restMm = { least: Math.min(...rest), most: Math.max(...rest) };
    const servedInRest = serving.slice(170, 170 + SERVE_REST_TICKS).filter(Boolean).length;
    const last = serving.lastIndexOf(true);
    const told = `${set}, the serve under way ${last < 0 ? "on no tick of the lead" : `to tick ${last + OUT} of the night`}, the hand at rest on ticks ${OUT + 170} to ${OUT + 169 + SERVE_REST_TICKS}, ${REST_INTO_SLIDE} ticks into his slide from tick ${slide} (${servedInRest} of ${SERVE_REST_TICKS} in the serve): while it rested the drawn skin stood ${restMm.least.toFixed(0)} to ${restMm.most.toFixed(0)} mm from it; the led wrist's largest step ${(n.mostStep() * 1000).toFixed(1)} mm a tick; held back by Sal (blockedBy.man) on ${heldBack} ticks; the shop said: ${said.map((x) => `${x.event} on tick ${x.tick}, the hand ${x.mm.toFixed(0)} mm from the drawn skin`).join("; ") || "nothing"}`;
    console.log(`MEASURED ${told}`);
    // To the tick the touch is said, and through the whole rest (each tick: the night's tick, the skin's mm from the hand, his action).
    const onSal = said.filter((x) => x.event.endsWith(".sal"));
    const saidAt = onSal[0] ? onSal[0].tick - OUT : -1;
    const before = saidAt >= 170 ? mms.slice(170, saidAt + 1) : rest;
    const toSaid = { least: Math.min(...before), most: Math.max(...before) };
    let jump = { mm: 0, tick: -1 };
    for (let i = 171; i < 170 + SERVE_REST_TICKS; i++) if (Math.abs(mms[i]! - mms[i - 1]!) > jump.mm) jump = { mm: Math.abs(mms[i]! - mms[i - 1]!), tick: i + OUT };
    console.log(`MEASURED ${set}, the serve: the touch said on tick ${saidAt + OUT}; the skin from the resting hand to that tick ${toSaid.least.toFixed(0)} to ${toSaid.most.toFixed(0)} mm; its largest change in one tick of the rest ${jump.mm.toFixed(0)} mm on tick ${jump.tick}; the rest: ${mms.slice(170, 170 + SERVE_REST_TICKS).map((v, i) => `${170 + i + OUT}:${v.toFixed(0)}:${acts[170 + i]}`).join(" ")}`);
    return { said, onSal, told, restMm, toSaid, servedInRest };
  };
  // RED, both tiers, Dec 7, 2026, 7:34 PM MT, on the shop's b7bb779a (the zones aimed at world.men.Sal.head): the
  // hand rested 19 to 20 mm off the drawn crown on all 16 ticks, in the serve, and the shop said nothing. An expected
  // failure by name, the lead's B3095 (3), a seventh mark of this file: struck when Sal's head as the shop reads it
  // carries the serve's lean (Sal's second's, B3096).
  //
  // STRUCK, Dec 7, 2026: Sal's second's 80f8c892 carries the serve's lean in world.men.Sal.headDrawn (his MEASURED
  // 11.6 mm rough, 10.7 mm film at the most from the drawn skin's middle through the serve), and this commit aims the
  // zones at it. MEASURED 8:17 PM MT on a scratch of the shop's eefc57cd with 80f8c892: with his sum and the zones
  // still on world.men.Sal.head both rows failed as marked; 8:20 PM MT with the zones on the head as drawn both pass.
  //
  // TWO ROWS OF ONE (Dec 15, 2026; the lead's B8108: "fix real failures, do not ease the bars"). MEASURED 10:34 PM MT (clock read) on
  // the stage 5e8e190f512e, both tiers: the touch is said once, on tick 226, the hand 20 mm from the drawn skin; on
  // tick 228 the drawn skin stands 160 mm (rough) and 149 mm (film) from the hand that was 20 mm off it on tick 227:
  // his head as drawn goes about 140 mm in ONE tick, his action "serve" before and after, and the hand, led 20 mm a
  // tick, is back at 20 mm on tick 234. The row was red on the rest's 5 to 35 mm and never came to what the shop
  // says. It is two rows now, the same bars: (1) what the shop says, the hand's distance read to the tick it is said;
  // (2) the rest's 5 to 35 mm over all 16 ticks, a plain row, RED while his head jumps (the men's: src/scenes/sal).
  it.each(["rough", "film"] as const)("%s files, while Sal serves: the wrist resting 20 mm off the drawn crown is said on Sal, once", async (set) => {
    const { said, onSal, told, toSaid, servedInRest } = await play(set);
    // The row is a row of a hand at rest 20 mm off his crown while he serves: every tick of the rest in the serve,
    // the skin between 5 and 35 mm from the resting hand to the tick the touch is said.
    expect(servedInRest, told).toBe(SERVE_REST_TICKS);
    expect(toSaid.least, `the drawn skin's nearest to the resting hand, to the tick it is said: ${told}`).toBeGreaterThanOrEqual(5);
    expect(toSaid.most, `the drawn skin's furthest from the resting hand, to the tick it is said: ${told}`).toBeLessThanOrEqual(35);
    expect(onSal.length, told).toBe(1);
    expect(said.length, told).toBe(1);
  });

  it.each(["rough", "film"] as const)("%s files, while Sal serves and is touched: his head as drawn stays under the resting hand, the skin 5 to 35 mm from it on all 16 ticks of the rest", async (set) => {
    const { told, restMm, servedInRest } = await play(set);
    expect(servedInRest, told).toBe(SERVE_REST_TICKS);
    expect(restMm.least, `the drawn skin's nearest to the resting hand: ${told}`).toBeGreaterThanOrEqual(5);
    expect(restMm.most, `the drawn skin's furthest from the resting hand: ${told}`).toBeLessThanOrEqual(35);
  });
});
