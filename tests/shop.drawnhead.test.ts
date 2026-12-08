// A TOUCH ON SAL'S HEAD IS SAID AT HIS HEAD AS DRAWN (the lead's B2932, 2, Dec 7, 2026: "write the row now against
// the drawn head (a touch at the drawn head's surface is said within 10 mm)").
//
// Why. Every touch zone the shop has on a man's head is aimed from world.men.<man>.head (src/shop/hears.ts,
// touchesHeard: which man a bare hand is on, by HEAD_TOUCH_M of it; and the heights that part crown, cheek and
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
          const stop = (i: number): Vec3 => (i === 0 ? ([...hand.wrist.p] as Vec3) : path!.points[i - 1]!());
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
      if (more?.blockedBy?.man === "Sal") heldBack++;
      for (const e of night.set.shop.dispatchedEvents().slice(before)) if (e.event.startsWith("hands.")) said.push({ event: e.event, tick: world.tick - night.startTick, mm });
    }
    return { said, heldBack, nearestMm, mms, onSal: said.filter((x) => x.event.endsWith(".sal")) };
  };
  const leadByPath = (points: (() => Vec3)[], ticks: number[], hold: number) => { path = { from: n, points, ticks, hold }; return 2 * ticks.reduce((a, b) => a + b, 0) + hold; };
  return { night, world, draw, head, play, leadByPath, mostStep: () => mostStep, leadRight: (to: Vec3, ticks: number, hold: number) => (lead = { from: n, ticks, hold, to }) };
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
  it.fails.each(["rough", "film"] as const)("%s files: a hand that comes slowly to rest on the crown of Sal's DRAWN head raises hands.head.sal once, the hand within 10 mm of the drawn skin on that tick: NOT MET (B2932): the shop's zones on a man's head are aimed from world.men.Sal.head, which does not stand on his head as drawn (Sal's second mends the slice or adds headDrawn)", async (set) => {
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
  const PLACES = ["crown", "temple", "nape"] as const;
  const REST_TICKS = 40;
  const play = async (set: FileSet, place: (typeof PLACES)[number], mmOff: number) => {
    const n = await nightWithSalDrawn(set);
    n.night.engine.step(30);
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
    const rest = got.mms.slice(170, 170 + REST_TICKS);
    const restMm = { least: Math.min(...rest), most: Math.max(...rest) };
    const told = `${set}, the ${place} of Sal's drawn head ${at3(at.toArray())}, the real wrist led to ${mmOff} mm off it ${at3(to)}: while it rested the drawn skin stood ${restMm.least.toFixed(0)} to ${restMm.most.toFixed(0)} mm from it; its nearest in the whole lead ${got.nearestMm.toFixed(0)} mm; the led wrist's largest step ${(n.mostStep() * 1000).toFixed(1)} mm a tick; held back by Sal (blockedBy.man) on ${got.heldBack} ticks; the shop said: ${got.said.map((s) => `${s.event} on tick ${s.tick}, the hand ${s.mm.toFixed(0)} mm from the drawn skin`).join("; ") || "nothing"}`;
    console.log(`MEASURED ${told}`);
    return { got, told, restMm };
  };
  const cells = (["rough", "film"] as const).flatMap((set) => PLACES.map((place) => [set, place] as const));

  // THE ROWS RED TODAY (seen failing plain Dec 7, 2026, 4:48 PM MT, clock read; the zones are still aimed from
  // world.men.Sal.head, which stands 195 mm from the drawn head's middle). Each is marked NOT MET (B2949) with what
  // was measured, and its mark is struck in the commit that aims the zones at world.men.Sal.headDrawn.
  const NOT_MET: Record<string, string> = {
    "rough crown 20": "nothing said; the skin 19 to 23 mm from the resting hand",
    "rough temple 20": "nothing said; the skin 17 to 20 mm from the resting hand",
    "film crown 20": "nothing said; the skin 19 to 23 mm from the resting hand",
    "film temple 20": "nothing said; the skin 16 to 20 mm from the resting hand",
  };
  // TWO ROWS CHANGED COLOUR Dec 7, 2026, 5:37 PM MT (clock read) by two mends of this file's own lead, the shop's
  // files untouched: the led wrist held to LED_STEP_M a tick, and the crown found in the head's own axes.
  //   rough crown 20: was green, said as hands.slap.sal (Sal held the hand back on 19 ticks: the lead went into
  //     his head, see the crown above); seen failing plain 5:37 PM, nothing said, the skin 19 to 23 mm from the
  //     resting hand, held back on 0 ticks. Marked with the other three under the lead's word of 4:43 PM ("Commit
  //     all twelve with the red ones marked NOT MET (B2949)").
  //   rough crown 150: was marked (hands.pat.sal said, held back on 6 ticks: the lead went through his head);
  //     passes plain, nothing said, the skin 149 to 152 mm from the resting hand, never nearer than 149 mm. Its
  //     mark is struck.
  const row = (set: FileSet, place: (typeof PLACES)[number], mmOff: number, name: string, fn: () => Promise<void>) => {
    const why = NOT_MET[`${set} ${place} ${mmOff}`];
    if (why) it.fails(`${name}: NOT MET (B2949): ${why}`, fn);
    else it(name, fn);
  };

  for (const [set, place] of cells) {
    row(set, place, 20, `${set} files, the ${place}: the wrist led slowly to rest 20 mm off the drawn skin is said on Sal, once`, async () => {
      const { got, told, restMm } = await play(set, place, 20);
      // He goes on moving while the hand rests: the row is a row of a hand 20 mm off only if, while it rested, the skin stood between 5 and 35 mm from it.
      expect(restMm.least, `the drawn skin's nearest to the resting hand: ${told}`).toBeGreaterThanOrEqual(5);
      expect(restMm.most, `the drawn skin's furthest from the resting hand: ${told}`).toBeLessThanOrEqual(35);
      expect(got.onSal.length, told).toBe(1);
      expect(got.said.length, told).toBe(1);
    });
  }

  for (const [set, place] of cells) {
    row(set, place, 150, `${set} files, the ${place}: the wrist led slowly to rest 150 mm off the drawn skin is not said`, async () => {
      const { got, told } = await play(set, place, 150);
      expect(got.nearestMm, `the hand's nearest to the drawn skin in the whole lead: ${told}`).toBeGreaterThanOrEqual(120);
      expect(got.said, told).toEqual([]);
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
  const SERVE_REST_TICKS = 16;
  const play = async (set: FileSet) => {
    const n = await nightWithSalDrawn(set, "shop.buy:clippers");
    n.night.engine.step(30);
    n.draw();
    n.play(25);
    const ticks = n.leadByPath(
      [() => { const m = n.head().middle; return [m[0], m[1] + 0.5, m[2]]; }, () => n.head().off(n.head().places.crown, 0.02, 0.25), () => n.head().off(n.head().places.crown, 0.02)],
      [70, 50, 50],
      SERVE_REST_TICKS,
    );
    const said: { event: string; tick: number; mm: number }[] = [];
    const mms: number[] = [];
    const serving: boolean[] = [];
    let heldBack = 0;
    for (let i = 0; i < ticks + 60; i++) {
      const got = n.play(1);
      said.push(...got.said);
      mms.push(got.mms[0]!);
      heldBack += got.heldBack;
      serving.push(n.world.shop.serve !== null);
    }
    const rest = mms.slice(170, 170 + SERVE_REST_TICKS);
    const restMm = { least: Math.min(...rest), most: Math.max(...rest) };
    const servedInRest = serving.slice(170, 170 + SERVE_REST_TICKS).filter(Boolean).length;
    const last = serving.lastIndexOf(true);
    const told = `${set}, the serve under way ${last < 0 ? "on no tick of the lead" : `to tick ${last + 56} of the night`}, the hand at rest on ticks 226 to ${225 + SERVE_REST_TICKS} (${servedInRest} of ${SERVE_REST_TICKS} in the serve): while it rested the drawn skin stood ${restMm.least.toFixed(0)} to ${restMm.most.toFixed(0)} mm from it; the led wrist's largest step ${(n.mostStep() * 1000).toFixed(1)} mm a tick; held back by Sal (blockedBy.man) on ${heldBack} ticks; the shop said: ${said.map((x) => `${x.event} on tick ${x.tick}, the hand ${x.mm.toFixed(0)} mm from the drawn skin`).join("; ") || "nothing"}`;
    console.log(`MEASURED ${told}`);
    return { said, onSal: said.filter((x) => x.event.endsWith(".sal")), told, restMm, servedInRest };
  };
  // RED, both tiers, Dec 7, 2026, 7:34 PM MT, on the shop's b7bb779a (the zones aimed at world.men.Sal.head): the
  // hand rested 19 to 20 mm off the drawn crown on all 16 ticks, in the serve, and the shop said nothing. An expected
  // failure by name, the lead's B3095 (3), a seventh mark of this file: struck when Sal's head as the shop reads it
  // carries the serve's lean (Sal's second's, B3096).
  it.fails.each(["rough", "film"] as const)("%s files, while Sal serves: the wrist resting 20 mm off the drawn crown is said on Sal, once: NOT MET (B3095): nothing said; the serve's lean is not in Sal's head as the shop reads it (up to 262 mm off in the serve)", async (set) => {
    const { said, onSal, told, restMm, servedInRest } = await play(set);
    // The row is a row of a hand at rest 20 mm off his crown while he serves: every tick of the rest in the serve,
    // the skin between 5 and 35 mm from the resting hand.
    expect(servedInRest, told).toBe(SERVE_REST_TICKS);
    expect(restMm.least, `the drawn skin's nearest to the resting hand: ${told}`).toBeGreaterThanOrEqual(5);
    expect(restMm.most, `the drawn skin's furthest from the resting hand: ${told}`).toBeLessThanOrEqual(35);
    expect(onSal.length, told).toBe(1);
    expect(said.length, told).toBe(1);
  });
});
