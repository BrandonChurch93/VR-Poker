import assert from "node:assert/strict";
import { PerspectiveCamera, Vector3 } from "three";
import { expect, it } from "vitest";
import { clockNumbers, config } from "../../src/core/config";
import { createRandom } from "../../src/core/random";
import { stereoSample } from "../../src/core/stereo";
import { emptyWorld, stillInputs, type Ctx, type Inputs, type StereoSample, type Vec3 } from "../../src/core/world";
import {
  MEN_SOLIDS, TABLE, alwaysComesBack, footprintOf, halfOf, homeOf, insideReach, isFree, isLow,
  kindOf, letFly, placeOf, sight, system, thingById,
} from "../../src/scenes/table";
import { unseenSphere } from "../../src/scenes/table/hidden-cash";

// Synthetic projection inputs passed through the real stereo extractor.
// No headset, image submission, scripted actor, or assertion about pixels.
function eyes(p: Vec3, pitch: number) {
  const camera = new PerspectiveCamera(100, 1, .03, 12);
  camera.position.set(...p);
  camera.rotation.x = pitch;
  const { x, y, z, w } = camera.quaternion;
  const transform = (dx: number) => ({
    position: new Vector3(dx, 0, 0).applyQuaternion(camera.quaternion).add(camera.position),
    orientation: { x, y, z, w },
  });
  const frame = stereoSample({ transform: transform(0), views: ["left", "right"].map((eye, i) => ({
    eye, transform: transform(i ? .032 : -.032), projectionMatrix: camera.projectionMatrix.elements,
  })) });
  assert(frame);
  return frame;
}

it("traces the fixed floor throw through a turn, one stale pair and the first valid hidden return", () => {
  const world = emptyWorld(config, config.seed);
  const ctx: Ctx = { config, random: createRandom(config.seed), clock: clockNumbers() };
  system.init(world, ctx);
  const things = world.things, card = thingById(things, "house_card")!;
  const id = card.id, slot = things.list.indexOf(card), home = homeOf(things, card)!;
  const target: Vec3 = [home.at[0], TABLE.feltY + halfOf(card), home.at[1]];
  const radius = Math.hypot(...kindOf(card.kind).size) / 2;
  expect(home.at).toEqual(placeOf("house_card").at);
  expect(card.p).toEqual(target);
  let tick = 0, firstFloor = -1, rest = -1, arrived = -1;
  const step = (input: Inputs) => {
    world.tick = tick;
    system.step(world, input, tick, ctx);
    assert(things.list[slot] === card && things.list.filter(t => t.id === id).length === 1);
    assert(card.owner === "You" && card.heldBy === null && !card.data.path && card.where !== "man");
    assert(!things.happened.some(e => e.id === id && e.what === "came_back"));
    if (card.where === "floor" && firstFloor < 0) firstFloor = tick;
    if (card.where === "floor" && card.asleep && rest < 0) rest = tick;
    if (card.where === "table" && card.asleep && arrived < 0) arrived = tick;
    tick++;
  };

  // Exact initial state and launch of table.hand-arrives:459–466.
  // The card is never moved by the test again.
  card.p = [.3, TABLE.feltY + .3, .5];
  letFly(card, [2.5, 1, 3], [0, 3, 0]);
  let floor: Vec3 | undefined;
  for (; tick < 3600;) {
    const input = stillInputs(tick, config);
    step(input);
    if (rest < 0) continue;
    floor ??= [...card.p];
    assert.deepEqual(card.p, floor);
    assert(card.where === "floor" && card.asleep && isFree(card));
    for (const head of [input.head, world.hands.head]) {
      const view = sight(head)!;
      assert(view.outside(...floor, radius) && !view.outside(...target, radius));
    }
  }
  const margins = MEN_SOLIDS.map(m => ({
    man: m.name, metres: Math.hypot(card.p[0] - m.x, card.p[2] - m.z) -
      config.seat.vinceStandingM * config.seat.heightsRelativeToVince[m.name] - radius,
  }));
  const reachable = insideReach([card.p[0], card.p[2]]) || footprintOf(card).some(insideReach);
  console.log(JSON.stringify({ firstFloor, rest, floor, tick, arrived, margins, reachable, radius,
    target, slot, head: world.hands.head, position: card.p, where: card.where }));
  assert(floor && firstFloor > 0 && rest >= firstFloor && arrived === -1);
  assert(!reachable && margins.every(m => m.metres > 0));
  assert(alwaysComesBack(card) && isLow(card.kind) && id === card.kind);
  assert(card.data.takeSince == null && !card.data.scripted && !card.data.script && card.data.jolt == null);

  // Independent whole-sphere checks on each eye at both ends. The first
  // geometrically clear pair gets an old stamp. Keep that pose one more
  // step so only the stamp changes before the genuine floor sweep.
  const clear = (s: StereoSample, p: Vec3) => [s.left, s.right].every(eye =>
    eye.some(([x, y, z, d]) => x*p[0] + y*p[1] + z*p[2] + d < -radius - 1e-6));
  const centre: Vec3 = [...world.hands.head.p];
  let previous = eyes(centre, 0);
  let firstHidden = -1, stale = -1, eligible = -1;
  const log: unknown[] = [];
  for (let i = 0; i <= 60; i++) {
    const pitch = i * .02;
    const current = eyes(centre, pitch);
    const now: boolean = clear(current, floor) && clear(current, target);
    const prior: boolean = clear(previous, floor) && clear(previous, target);
    if (now && firstHidden < 0) firstHidden = tick;
    const invalid = now && prior && stale < 0;
    if (invalid) stale = tick;
    const input = stillInputs(tick, config);
    world.tick = tick;
    // Supply the matching hands slice that precedes TABLE in a full step.
    input.head = structuredClone(current.head);
    world.hands.head = structuredClone(current.head);
    input.stereoView = { ...current, previous, tick: invalid ? tick - 1 : tick };
    const check = unseenSphere(world, input, radius);
    if (invalid) assert.equal(check, null);
    else {
      assert(check);
      assert.equal(check(floor) && check(target), now && prior);
    }
    if (!invalid && now && prior && eligible < 0) eligible = tick;
    if (!i || tick === firstHidden || invalid || tick === eligible)
      log.push({ tick, pitch, now, prior, stamp: input.stereoView.tick });
    step(input);
    if (eligible < 0) {
      assert.equal(arrived, -1);
      assert.deepEqual(card.p, floor);
      assert(card.where === "floor" && card.asleep);
    } else {
      assert.equal(arrived, eligible);
      assert.deepEqual(card.p, target);
      assert.deepEqual(card.q, home.q);
      assert(card.where === "table" && card.asleep && card.data.on === "felt");
    }
    if (invalid) i--; // same two input projections next tick, no world rewind
    else previous = current;
  }
  console.log(JSON.stringify({ log, firstHidden, stale, eligible, arrived, last: tick - 1, at: card.p }));
  expect(firstHidden).toBeGreaterThan(3600);
  expect(stale).toBe(firstHidden + 1);
  expect(eligible).toBe(stale + 1);
  expect(arrived).toBe(eligible);
});
