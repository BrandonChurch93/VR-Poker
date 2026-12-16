// THE POUR IS DRAWN WHERE IT GOES (the lead's B8072: "Yes to drawing the stream and wet patch. Those are how a
// player knows where a pour or spill went"; B8104: "moving an existing glass does NOT move a spot, missed
// streams stop, end/restart clear; when cleared, the spill is wiped up too").
//
// WHAT IS ASKED (src/scenes/table/pourdraw.ts, one mesh "poured liquid" under the table's root, written by the
// table's own draw from the world alone; the wet places are pour.ts's, `wetSpotsOf`). The table of the rough
// tier is built as the page builds it, its own step is stepped with the whiskey bottle in the right hand (set
// as tests/table.pour.test.ts sets it), and each tick is drawn:
//   1. nothing poured: the mesh is hidden, with no corner written;
//   2. aimed: the bottle leant over the player's glass: one stream, from the lowest point of the bottle's mouth
//      straight down into the glass, its foot at the top of the drink in it, rising as it fills; no wet place.
//      Stood up: no stream on the next draw, and the mesh is hidden. Leant again: a stream again;
//   3. missed, 60 mm aside: one stream from the mouth to the felt under it, and one wet place there that widens
//      as more lands. Stood up: the stream is gone and the wet place stays as it was. The glass put somewhere
//      else and the bottle carried away: the wet place has not moved. Poured again 0.2 m off: a second wet
//      place, the first unchanged. Poured again on the first: it joins it (two places, the first wider);
//   4. run over: on a tick the full glass runs over, a second column from its rim, outside its wall, down to
//      the felt, and a wet place at the glass's foot;
//   5. empty: a bottle with 15 ml in it, held leant 100 degrees: its stream ends when the last has left, with the bottle
//      still leant; at the player's mouth: a glass he drinks from draws no stream and no wet place; cleared: a
//      vessel put away takes its wet places with it.
// WHAT THIS DOES NOT SHOW: a picture (no frame is rendered here: the mesh's corners and rows are read); how the
// liquid's material looks on a flat place; a stream stopped by a man, a hand or a stack (pour.ts stops it at a
// glass's mouth and the ground alone); sound. Ticks are asserted; nothing is timed.
// MEASURED in Node; nothing here is read in a headset (Headset: UNKNOWN).
import * as THREE from "three";
import { beforeAll, describe, expect, it } from "vitest";
import { clockNumbers, config } from "../src/core/config";
import { markStandIn } from "../src/core/parts";
import { createRandom } from "../src/core/random";
import { emptyWorld, stillInputs, type Ctx, type FrameInfo, type Quat, type Stage, type Thing, type Vec3, type World } from "../src/core/world";
import { HAND, POUR, TABLE, WET, mouthPointOf, rimOf, system, thingById, wetRadiusOf, wetSpotsOf } from "../src/scenes/table";
import { mouthOf } from "../src/scenes/table/peanut";
import { POUR_DRAW, type DrawnStream, type DrawnWet } from "../src/scenes/table/pourdraw";

const clock = clockNumbers();
let mesh: THREE.Mesh;
beforeAll(async () => {
  const ctx: Ctx = { config, random: createRandom(config.seed), clock };
  const root = new THREE.Group();
  const stage = { root, scene: new THREE.Scene(), camera: new THREE.PerspectiveCamera(50, 1, 0.05, 30), tier: "rough", standIn: (id: string, o: THREE.Object3D) => markStandIn(id, o) } as Stage;
  stage.scene.add(root);
  await system.build!(stage, ctx);
  let found: THREE.Mesh | null = null;
  root.traverse((o) => {
    if ((o as THREE.Mesh).isMesh && o.name === "poured liquid") found = o as THREE.Mesh;
  });
  expect(found, "the table's mesh of what pours and lies wet").not.toBeNull();
  mesh = found!;
});

const night = () => {
  const world: World = emptyWorld(config, config.seed);
  const ctx: Ctx = { config, random: createRandom(config.seed), clock };
  system.init(world, ctx);
  let tick = 0;
  /** One step of the table and one draw of the world it made. */
  const step = (ticks = 1) => {
    for (let i = 0; i < ticks; i++, tick++) {
      world.tick = tick;
      system.step(world, stillInputs(tick, config), tick, ctx);
      world.shop.gone = [];
    }
    world.tick = tick;
    const f: FrameInfo = { tick, shutter: 0, next: null, frame: 0, seed: config.seed, tier: "rough", diagnostic: "none", captions: false };
    system.draw!(world, f);
  };
  return { world, step, now: () => tick };
};
type Night = ReturnType<typeof night>;
const lean = (rad: number): Quat => [Math.sin(rad / 2), 0, 0, Math.cos(rad / 2)];
const hold = (n: Night, id: string, at: Vec3, q: Quat): void => {
  const o = HAND.gripOffset;
  const x = q[0], w = q[3];
  const oy = o[1] * (1 - 2 * x * x) - o[2] * 2 * x * w;
  const oz = o[1] * 2 * x * w + o[2] * (1 - 2 * x * x);
  n.world.hands.right.wrist = { p: [at[0] - o[0], at[1] - oy, at[2] - oz], q };
  n.world.hands.right.pinch = 1;
  n.world.hands.right.holds = id;
};
const OVER_RIM_M = 0.08;
const HIGH: Vec3 = [0.0, 1.25, 0.75];
const deg = (d: number) => (d * Math.PI) / 180;
const LEAN = -deg(82);
/** Where the grip point must be for the vessel's mouth to stand at `mouth` at this lean: read off a night of its own. */
const gripFor = (id: string, rad: number, mouth: Vec3): Vec3 => {
  const n = night();
  n.step(2);
  const t = thingById(n.world.things, id)!;
  t.data.fill = 0;
  hold(n, t.id, HIGH, lean(0));
  n.step(20);
  hold(n, t.id, HIGH, lean(rad));
  n.step(3);
  const m = mouthPointOf(t);
  return [HIGH[0] + mouth[0] - m[0], HIGH[1] + mouth[1] - m[1], HIGH[2] + mouth[2] - m[2]];
};
/** A night with the whiskey bottle upright and high in the right hand, and the grip that puts its leant mouth over glass.You (and `aside` of that). */
const overGlass = (rad: number, aside: Vec3 = [0, 0, 0]) => {
  const n = night();
  n.step(2);
  const bottle = thingById(n.world.things, "whiskey_bottle")!;
  const glass = thingById(n.world.things, "glass.You")!;
  const rim = rimOf(glass);
  const mouth: Vec3 = [rim[0] + aside[0], rim[1] + OVER_RIM_M + aside[1], rim[2] + aside[2]];
  const grip = gripFor("whiskey_bottle", rad, mouth);
  hold(n, bottle.id, HIGH, lean(0));
  n.step(20);
  return { n, bottle, glass, rim, mouth, grip };
};
const streams = (): DrawnStream[] => (mesh.userData.streams as DrawnStream[]).map((s) => ({ ...s, from: [...s.from] as Vec3, to: [...s.to] as Vec3 }));
const wets = (): DrawnWet[] => (mesh.userData.wets as DrawnWet[]).map((w) => ({ ...w, at: [...w.at] as Vec3 }));
const corners = (): number => mesh.geometry.drawRange.count;
const COLUMN = POUR_DRAW.sides * 6;
const PLACE = POUR_DRAW.corners * 3;
const far = (a: Readonly<Vec3>, b: Readonly<Vec3>): number => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
/** The corners written, as places: every one is finite, and the lowest and highest are given. */
const span = (): { low: number; high: number; finite: boolean } => {
  const p = mesh.geometry.getAttribute("position").array as Float32Array;
  let low = Infinity, high = -Infinity, finite = true;
  for (let i = 0; i < corners(); i++) {
    for (let k = 0; k < 3; k++) if (!Number.isFinite(p[i * 3 + k]!)) finite = false;
    low = Math.min(low, p[i * 3 + 1]!);
    high = Math.max(high, p[i * 3 + 1]!);
  }
  return { low, high, finite };
};

describe("the pour as drawn (B8072, B8104)", () => {
  it("nothing poured: the mesh is hidden with no corner written, the bottle upright in the hand", () => {
    const { n } = overGlass(LEAN);
    n.step(30);
    expect([mesh.visible, corners(), streams().length, wets().length]).toEqual([false, 0, 0, 0]);
  });

  it("aimed: one stream from the bottle's mouth straight down into the glass, its foot at the top of the drink and rising; no wet place; stood up, no stream on the next draw; leant again, a stream again", () => {
    const { n, bottle, glass, rim, grip } = overGlass(LEAN);
    hold(n, bottle.id, grip, lean(LEAN));
    n.step(2);
    const first = streams();
    const m = mouthPointOf(bottle);
    expect(first.length, "streams on the second tick of the lean").toBe(1);
    const s = first[0]!;
    expect([s.id, s.into, s.over]).toEqual(["whiskey_bottle", "glass.You", false]);
    expect(far(s.from, m), "its top against the lowest point of the bottle's mouth, metres").toBeLessThan(1e-9);
    expect([s.to[0], s.to[2]], "it falls straight").toEqual([s.from[0], s.from[2]]);
    expect(Math.hypot(s.to[0] - rim[0], s.to[2] - rim[2]), "its foot inside the glass's mouth, metres").toBeLessThan(POUR.mouthM.glass!);
    const tall = rim[1] - (glass.p[1] - (rim[1] - glass.p[1]));
    const level = (g: Thing) => rim[1] - tall + tall * Number(g.data.fill);
    expect(Math.abs(s.to[1] - level(glass)), "its foot against the top of the drink in the glass, metres").toBeLessThan(1e-9);
    expect([mesh.visible, corners(), wets().length]).toEqual([true, COLUMN, 0]);
    expect(span().finite, "every corner written is a place").toBe(true);
    expect([Math.abs(span().high - m[1]) < 1e-6, Math.abs(span().low - s.to[1]) < 1e-6], "the corners run from the mouth's height to the foot's").toEqual([true, true]);
    n.step(58);
    const later = streams();
    expect(later.length, "streams 60 ticks in").toBe(1);
    expect(later[0]!.to[1], "the foot has risen with the drink").toBeGreaterThan(s.to[1] + 0.01);
    expect(wets().length, "wet places while it goes into the glass").toBe(0);
    // Stood up: the step it is stood up lets nothing go; the draw after it has no stream.
    hold(n, bottle.id, HIGH, lean(0));
    n.step(1);
    const stood = [streams().length, mesh.visible, corners()];
    n.step(30);
    expect([stood, [streams().length, mesh.visible, corners()]], "stood up: on the next draw and 30 ticks on").toEqual([[0, false, 0], [0, false, 0]]);
    hold(n, bottle.id, grip, lean(LEAN));
    n.step(2);
    expect([streams().length, streams()[0]?.into, mesh.visible], "leant again").toEqual([1, "glass.You", true]);
    console.log(`MEASURED aimed: stream from (${s.from.map((v) => v.toFixed(3)).join(", ")}) down ${((s.from[1] - s.to[1]) * 1000).toFixed(1)} mm into glass.You, ${COLUMN} corners; foot rose ${((later[0]!.to[1] - s.to[1]) * 1000).toFixed(1)} mm in 58 ticks; stood up: 0 streams on the next draw`);
  });

  it("missed by 60 mm: a stream to the felt and a wet place there that widens; stood up, the stream is gone and the place stays; the glass and the bottle moved, it has not moved; poured 0.2 m off, a second place; poured on the first again, it joins it", () => {
    const aside: Vec3 = [0.06, 0, 0];
    const { n, bottle, glass, grip } = overGlass(LEAN, aside);
    const glassWas = Number(glass.data.fill);
    hold(n, bottle.id, grip, lean(LEAN));
    n.step(3);
    const s = streams();
    const w0 = wets();
    expect(s.length, "streams").toBe(1);
    expect([s[0]!.into, s[0]!.over, s[0]!.to[1]], "to the felt, into no glass").toEqual(["", false, TABLE.feltY]);
    expect(far(s[0]!.from, mouthPointOf(bottle)), "its top against the bottle's mouth").toBeLessThan(1e-9);
    expect(w0.length, "wet places").toBe(1);
    expect([w0[0]!.id, w0[0]!.on, w0[0]!.at[1]]).toEqual(["whiskey_bottle", "felt", TABLE.feltY]);
    expect(Math.hypot(w0[0]!.at[0] - s[0]!.to[0], w0[0]!.at[2] - s[0]!.to[2]), "the wet place against the stream's foot, metres").toBeLessThan(WET.joinM);
    expect(corners(), "one column and one place").toBe(COLUMN + PLACE);
    n.step(57);
    const w1 = wets();
    expect(w1.length).toBe(1);
    expect(w1[0]!.radius, "it widens as more lands").toBeGreaterThan(w0[0]!.radius);
    expect(w1[0]!.radius, "as wide as its litres make it").toBe(wetRadiusOf(w1[0]!.litres));
    expect(w1[0]!.at, "and has not moved").toEqual(w0[0]!.at);
    expect(Number(glass.data.fill), "the glass took none of it").toBe(glassWas);
    // The end: stood up.
    hold(n, bottle.id, HIGH, lean(0));
    n.step(1);
    expect([streams().length, wets().length, mesh.visible, corners()], "stood up: no stream, the place stays").toEqual([0, 1, true, PLACE]);
    const kept = wets()[0]!;
    // The glass is put somewhere else and the bottle is carried off: the place is the room's.
    glass.p = [glass.p[0] - 0.15, glass.p[1], glass.p[2]];
    hold(n, bottle.id, [HIGH[0] - 0.2, HIGH[1], HIGH[2]], lean(0));
    n.step(120);
    expect(wets(), "120 ticks on, the glass and the bottle moved").toEqual([kept]);
    // A second pour 0.2 m off.
    hold(n, bottle.id, [grip[0], grip[1], grip[2] - 0.2], lean(LEAN));
    n.step(40);
    const two = wets();
    expect(two.length, "wet places after a pour 0.2 m off").toBe(2);
    expect(two.find((w) => far(w.at, kept.at) < 1e-9), "the first is as it was").toEqual(kept);
    const second = two.find((w) => far(w.at, kept.at) >= 1e-9)!;
    expect(Math.abs(Math.hypot(second.at[0] - kept.at[0], second.at[2] - kept.at[2]) - 0.2), "the second is 0.2 m from the first, metres").toBeLessThan(0.02);
    expect(streams().length, "and its stream is drawn").toBe(1);
    // Back on the first.
    hold(n, bottle.id, HIGH, lean(0));
    n.step(20);
    hold(n, bottle.id, grip, lean(LEAN));
    n.step(40);
    const joined = wets();
    expect(joined.length, "wet places after a pour on the first again").toBe(2);
    const firstNow = joined.find((w) => far(w.at, kept.at) < 1e-9)!;
    expect(firstNow.litres, "the first has more").toBeGreaterThan(kept.litres);
    let litres = 0;
    wetSpotsOf(n.world.things, (_x, _y, _z, l) => (litres += l));
    console.log(`MEASURED missed by 60 mm: stream down ${((s[0]!.from[1] - s[0]!.to[1]) * 1000).toFixed(1)} mm to the felt; wet place radius ${(w0[0]!.radius * 1000).toFixed(1)} mm at +3 ticks, ${(w1[0]!.radius * 1000).toFixed(1)} mm at +60 (${(w1[0]!.litres * 1000).toFixed(1)} ml); unmoved after the glass went 150 mm and 120 ticks; second place ${(Math.hypot(second.at[0] - kept.at[0], second.at[2] - kept.at[2]) * 1000).toFixed(1)} mm off; joined: 2 places, the first ${(firstNow.litres * 1000).toFixed(1)} ml, ${(litres * 1000).toFixed(1)} ml wet in all`);
  });

  it("run over: on a tick the full glass runs over a second column stands outside its wall from the rim to the felt, with a wet place at the glass's foot", () => {
    const { n, bottle, glass, rim, grip } = overGlass(-deg(100));
    hold(n, bottle.id, grip, lean(-deg(100)));
    let at = -1;
    for (let i = 0; i < 420 && at < 0; i++) {
      n.step(1);
      if (typeof glass.data.overAt === "number") at = n.now();
    }
    expect(at, "the glass ran over").toBeGreaterThan(0);
    n.step(5);
    const s = streams();
    expect(s.map((x) => [x.into, x.over]), "two columns: into the glass, and over it").toEqual([["glass.You", false], ["glass.You", true]]);
    const over = s[1]!;
    expect([over.from[1], over.to[1]], "from the rim's height to the felt").toEqual([rim[1], TABLE.feltY]);
    const out = Math.hypot(over.from[0] - rim[0], over.from[2] - rim[2]);
    expect(out, "outside the glass's mouth, metres").toBeGreaterThan(POUR.mouthM.glass!);
    expect(out, "and beside it, metres").toBeLessThan(POUR.mouthM.glass! + 0.01);
    const w = wets();
    expect(w.length, "wet places").toBe(1);
    expect(Math.hypot(w[0]!.at[0] - glass.p[0], w[0]!.at[2] - glass.p[2]), "at the glass's foot, metres").toBeLessThan(1e-9);
    expect(corners()).toBe(2 * COLUMN + PLACE);
    n.step(120);
    console.log(`MEASURED run over: second column ${(out * 1000).toFixed(1)} mm from the rim's middle, ${((over.from[1] - over.to[1]) * 1000).toFixed(1)} mm tall; wet at the foot ${(w[0]!.radius * 1000).toFixed(1)} mm wide at +5 ticks, ${(wets()[0]!.radius * 1000).toFixed(1)} mm 120 ticks on`);
    expect(wets()[0]!.radius, "the wet place widens while it runs over").toBeGreaterThan(w[0]!.radius);
  });

  it("empty: the stream ends with the bottle still leant; at his mouth: no stream and no wet place; cleared: a vessel put away takes its wet places with it", () => {
    // Empty.
    const a = overGlass(-deg(100), [0.06, 0, 0]);
    a.bottle.data.fill = 0.02;
    hold(a.n, a.bottle.id, a.grip, lean(-deg(100)));
    a.n.step(3);
    expect(streams().length, "a stream while the last of it leaves").toBe(1);
    let ended = -1;
    for (let i = 0; i < 600 && ended < 0; i++) {
      a.n.step(1);
      if (streams().length === 0) ended = i + 3;
    }
    expect(ended, "the stream ended, ticks from the lean").toBeGreaterThan(0);
    a.n.step(60);
    expect([streams().length, Number(a.bottle.data.fill), Number(a.bottle.data.neck)], "60 ticks on, still leant: no stream, nothing in it").toEqual([0, 0, 0]);
    expect(wets().length, "what it let go lies wet").toBe(1);
    const lay = wets()[0]!.litres;
    // Cleared: put away, its wet places go with it.
    a.bottle.where = "away";
    a.n.step(1);
    expect([wets().length, mesh.visible, corners()], "the bottle put away").toEqual([0, false, 0]);
    // At his mouth.
    const n = night();
    n.step(2);
    const glass = thingById(n.world.things, "glass.You")!;
    const his = mouthOf(n.world);
    const probe = night();
    probe.step(2);
    const pg = thingById(probe.world.things, "glass.You")!;
    pg.data.fill = 0;
    hold(probe, pg.id, HIGH, lean(0));
    probe.step(20);
    hold(probe, pg.id, HIGH, lean(deg(60)));
    probe.step(3);
    const pm = mouthPointOf(pg);
    const grip: Vec3 = [HIGH[0] + his[0] - pm[0], HIGH[1] + his[1] - pm[1], HIGH[2] + his[2] - 0.03 - pm[2]];
    hold(n, glass.id, HIGH, lean(0));
    n.step(20);
    const was = Number(glass.data.fill);
    hold(n, glass.id, grip, lean(deg(60)));
    let drawn = 0;
    for (let i = 0; i < 60; i++) {
      n.step(1);
      drawn += streams().length + wets().length;
    }
    expect(Number(glass.data.fill), "he drank").toBeLessThan(was);
    expect(Number(glass.data.sipL), "litres drunk").toBeGreaterThan(0);
    expect([drawn, mesh.visible], "streams and wet places drawn over the 60 ticks at his mouth").toEqual([0, false]);
    console.log(`MEASURED empty: a bottle with 15 ml: its stream ended +${ended} ticks from the lean, ${(lay * 1000).toFixed(2)} ml wet; put away: 0 places; at his mouth: ${(Number(glass.data.sipL) * 1000).toFixed(1)} ml drunk, 0 streams and 0 wet places drawn in 60 ticks`);
  });
});
