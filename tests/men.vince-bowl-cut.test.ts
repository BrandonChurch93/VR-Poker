// B8976/B8979: both seed 1987 schedules, without depending on the jacket build.
import * as THREE from "three";
import { expect, it } from "vitest";
import { clockNumbers, config } from "../src/core/config";
import { createRandom } from "../src/core/random";
import { emptyWorld, stillInputs, type Ctx, type World } from "../src/core/world";
import { seatThree } from "../src/scenes/men/nightwrists.tool";
import { HAND, system } from "../src/scenes/table";
import { carriedGlassOf } from "../src/scenes/table/glasshold";
import { VINCE_BOWL, vinceBowlPalmAt } from "../src/scenes/table/vincebowl";
import { BOWL_HAND } from "../src/scenes/vince/bowlhand";

const clock = clockNumbers();
const fixture = (jacket: boolean, endTick = 74128) => {
  const world = emptyWorld(config, 1987);
  const ctx: Ctx = { config, random: createRandom(1987), clock };
  system.init(world, ctx);
  const sip = { action: "sip", variant: jacket ? 2 : 1, since: jacket ? 73968 : 73896,
    line: "B5.04", lineSince: 72314, span: jacket ? 204 : 216 };
  const man = world.men.Vince;
  Object.assign(man, { action: "sip", variant: sip.variant, actionSince: sip.since,
    actionUntil: sip.since + sip.span, lineAtStart: sip.line, lineSinceAtStart: sip.lineSince });
  world.tick = 74070;
  const step = () => {
    const t = world.tick;
    if (t === 74077) world.talk.speaking = [{ speaker: "Vince", what: "line", lineId: "E4.08",
      momentId: "E4.m02", startTick: 74076, endTick, cutTick: null }];
    system.step(world, stillInputs(t, config), t, ctx);
    if (t === 74079) Object.assign(man, { action: "idle", variant: 0, actionSince: 74080, actionUntil: 74096,
      cut: true, cutOf: sip, before: sip, befores: [sip], beforesLong: [sip], lineId: "E4.08",
      lineSince: 74076, lineAtStart: "E4.08", lineSinceAtStart: 74076 });
    world.tick++;
  };
  return { world, step, ctx, glass: world.things.list.find(t => t.id === "glass.Vince")! };
};

it("a fresh offer and a return clear old release coordinates; an unsuccessful pickup leaves none", () => {
  const { world, step } = fixture(true);
  while (world.tick < 74078) step();
  const bowl = world.things.list.find(t => t.id === VINCE_BOWL.id)!;
  const stale = { releaseX: 1, releaseY: 2, releaseZ: 3 };
  const clear = () => { for (const key of Object.keys(stale)) expect(bowl.data).not.toHaveProperty(key); };
  expect(world.things.vinceBowl).toBeUndefined();
  Object.assign(bowl.data, stale);
  while (world.tick < 74121) step();
  clear();
  const way = world.things.vinceBowl!;
  while (world.tick < way.downTick + 2) step();
  Object.assign(bowl.data, stale);
  world.game.happenings = [{ kind: "deal_started" }] as never;
  step();
  world.game.happenings = [];
  clear();
  expect(way.back).toBe(true);
  while (world.tick < way.awayTick!) step();
  world.hands.left.holds = VINCE_BOWL.id;
  step();
  expect(bowl.where).toBe("away");
  expect(way.givenTick).toBeNull();
  clear();
});

for (const tier of ["rough", "film"] as const) {
  it(tier + ": once the bowl is taken, moving it left or right cannot steer Vince's returning arm", async () => {
    const seated = await seatThree(tier, true);
    try {
      const vince = seated.men.Vince;
      const wrist = seated.bones.Vince.R;
      const arm = ["upper_arm_R", "forearm_R", "hand_R"].map(name => vince.root.getObjectByName(name)!);
      const pose = (w: World) => {
        vince.drawAt(w, w.tick);
        wrist.updateWorldMatrix(true, false);
        return arm.flatMap(b => b.matrixWorld.toArray());
      };
      for (const when of ["held", "carried", "over the felt"] as const) {
        const grab = (direction: number) => {
          const { world, step, ctx } = fixture(false);
          if (when === "over the felt") {
            // Same clear landing fixture as table.vincebowl.test; a catch on the landing arc.
            for (const x of world.things.list) if (x.kind === "keys" || ((x.kind === "stack" || x.kind === "roll") && x.owner === "Vince")) x.where = "away";
          }
          while (world.tick < 74079) step();
          const way = world.things.vinceBowl!;
          expect(way.held).toBe(when !== "over the felt");
          const t = when === "held" ? way.downTick + 55 : way.downTick - 10;
          while (world.tick < t) step();
          const b = world.things.list.find(x => x.id === VINCE_BOWL.id)!;
          const hand = world.hands.left, o = HAND.gripOffset;
          const point = vinceBowlPalmAt(world, t)!;
          pose(world);
          const last = wrist.getWorldPosition(new THREE.Vector3());
          hand.wrist = { p: [b.p[0] - o[0], b.p[1] - o[1], b.p[2] - o[2]], q: [0, 0, 0, 1] };
          hand.pinch = 1;
          hand.holds = b.id;
          step();
          expect(way.givenTick).toBe(t);
          const frames = [pose(world)];
          const startX = b.p[0];
          let peak = last.distanceTo(wrist.getWorldPosition(new THREE.Vector3())) * 1000;
          const restart: World = JSON.parse(JSON.stringify(world));
          for (let i = 1; i <= BOWL_HAND.fallSteps * (clock.tickHz / clock.puppetStepHz); i++) {
            const before = wrist.getWorldPosition(new THREE.Vector3());
            if (i <= 6) hand.wrist.p[0] += direction * 0.015;
            restart.hands.left.wrist.p[0] = hand.wrist.p[0];
            system.step(restart, stillInputs(restart.tick, config), restart.tick, ctx);
            restart.tick++;
            step();
            frames.push(pose(world));
            peak = Math.max(peak, before.distanceTo(wrist.getWorldPosition(new THREE.Vector3())) * 1000);
            expect(pose(restart)).toEqual(frames[i]);
            expect(restart.things.list.find(x => x.id === b.id)).toEqual(b);
            if (i === 5) {
              // A seek has no preceding draw of this world to supply the release point.
              const seek: World = JSON.parse(JSON.stringify(world));
              expect(pose(seek)).toEqual(frames[i]);
              const shown = vince.drawAt(seek, seek.tick) as { bowl?: { asked: number[] } };
              expect(shown.bowl?.asked).toEqual([point[0], point[1] + BOWL_HAND.palmOverM, point[2]]);
            }
          }
          expect((b.p[0] - startX) * direction).toBeGreaterThan(0.08);
          expect(peak).toBeLessThanOrEqual(60);
          return frames;
        };
        const left = grab(-1), right = grab(1);
        for (let i = 0; i < left.length; i++) expect(left[i], "return tick +" + i).toEqual(right[i]);
      }
    } finally { seated.leave(); }
  }, 60000);

  it(tier + ": Vince puts the glass down before reaching for his bowl and gives it once", async () => {
    const seated = await seatThree(tier, true);
    try {
      const vince = seated.men.Vince as unknown as { root: THREE.Object3D; drawAt(w: World, t: number):
        { bowl?: { to: number; off: number }; now: { name: string; step: number } } };
      const wrist = vince.root.getObjectByName("hand_R")!;
      for (const jacket of [false, true]) {
        const { world, step, glass } = fixture(jacket);
        const made = jacket ? 74120 : 74077;
        let last: THREE.Vector3 | undefined, peak = 0, at = 0, carry = 0, given: number | null = null;
        while (world.tick < made + 150) {
          step();
          const t = world.tick;
          const shown = vince.drawAt(world, t);
          const p = wrist.getWorldPosition(new THREE.Vector3());
          const mm = last ? p.distanceTo(last) * 1000 : 0;
          if (mm > peak) { peak = mm; at = t; }
          last = p;
          if (t === 74076) expect(shown.now).toMatchObject({ name: "vince.action.sip." + (jacket ? 3 : 2), step: jacket ? 27 : 45 });
          const way = world.things.vinceBowl;
          if (t >= 74078 && t <= made) {
            expect(!!carriedGlassOf(world, glass, t)).toBe(t < made);
            expect(way).toBeUndefined();
            expect(shown.bowl).toBeUndefined();
          }
          if (t <= made) continue;
          expect(way).toMatchObject({ madeTick: made, lineStart: 74076, riseTick: made + 20, restTick: 74643 });
          if (t >= way!.riseTick && t <= way!.downTick) {
            expect(shown.bowl?.to).toBe(1);
            expect(shown.bowl!.off * 1000).toBeLessThanOrEqual(2);
            if (t >= way!.fromTick) carry++;
          }
          const hand = world.hands.left;
          if (t === way!.downTick + 1) {
            const [x, y, z] = way!.rest, o = HAND.gripOffset;
            hand.wrist = { p: [x - o[0], y - o[1], z - o[2]], q: [0, 0, 0, 1] };
            hand.pinch = 0;
          }
          if (t === way!.downTick + 11) { hand.pinch = 1; hand.holds = VINCE_BOWL.id; }
          if (way!.given) {
            given ??= way!.givenTick;
            expect(way!.givenTick).toBe(given);
          }
        }
        expect(given).not.toBeNull();
        expect(world.things.list.filter(t => t.id === VINCE_BOWL.id)).toMatchObject([{ owner: "You", heldBy: "left" }]);
        expect(carry).toBe(37);
        console.log({ tier, jacket, peak, at, given, carry });
        expect(peak, "wrist mm at " + at).toBeLessThanOrEqual(60);
      }
    } finally { seated.leave(); }
  }, 60000);
}

it("a pending bowl belongs to one live E4.08 only; an absent glass never delays it", () => {
  for (const reason of ["game", "exit", "cut", "missing", "replaced", "exact end", "stale", "absent"]) {
    const { world, step, glass } = fixture(true, reason === "exact end" ? 74120 : reason === "stale" ? 75000 : 74128);
    if (reason === "absent") glass.where = "away";
    while (world.tick < 74079) step();
    if (reason === "absent") {
      expect(world.things.vinceBowl?.madeTick).toBe(74077);
      continue;
    }
    expect(world.things.vinceBowl).toBeUndefined();
    const line = { ...world.talk.speaking[0]! };
    if (reason === "game") world.men.Vince.action = "ante";
    if (reason === "exit") world.game.happenings = [{ kind: "player_left", dollars: 0, midHand: false }] as World["game"]["happenings"];
    if (reason === "cut") world.talk.speaking[0]!.cutTick = world.tick;
    if (reason === "missing") world.talk.speaking = [];
    if (reason === "replaced") world.talk.speaking[0]!.startTick = world.tick;
    if (reason === "exact end") while (world.tick < line.endTick) step();
    // Seek forward with a reservation too old to finish the carry on time.
    if (reason === "stale") world.tick = 74077 + Math.round(VINCE_BOWL.holdSeconds * clock.tickHz);
    step();
    expect(world.things.list.find(t => t.id === VINCE_BOWL.id)?.data.waitSince).toBeUndefined();
    world.game.happenings = [];
    world.talk.speaking = [{ ...line, startTick: world.tick, endTick: world.tick + 100 }];
    for (let i = 0; i < 80; i++) step();
    expect(world.things.vinceBowl).toBeUndefined();
    const reserved = world.things.list.filter(t => t.id === VINCE_BOWL.id);
    expect(reserved).toMatchObject([{ where: "away", owner: null }]);
    expect(reserved[0]!.data.waitSince).toBeUndefined();
    expect(reserved[0]!.data.path).not.toBe(true);
  }
});
