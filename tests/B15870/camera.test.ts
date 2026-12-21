import { expect, it } from "vitest";
import { clockNumbers, config } from "../../src/core/config";
import { createRandom } from "../../src/core/random";
import { emptyWorld, stillInputs, type HandSide } from "../../src/core/world";
import { makeThing } from "../../src/scenes/table/things";
import { printsOutOf } from "../../src/shop/printout";
import { shopSystem } from "../../src/shop/system";

// Both purchases are served by the shop. Start at the settled grip boundary,
// not a headset/reach test. Observe the positions actually sent to addSound.
const rig = () => {
  const w = emptyWorld(config, 1987, "live", "night.later");
  const system = shopSystem({ config });
  const ctx = { config, clock: clockNumbers(config), random: createRandom(w.seed) };
  system.init(w, ctx);
  const shop = system.engine();
  for (let n = 0; n < 2; n++) {
    shop.buyDirect("camera");
    shop.advanceTicks(10 * config.clock.tickHz);
  }
  w.tick = shop.tick;
  shop.syncWorld(w);
  expect(w.shop.bought.map(b => b.item)).toEqual(["camera", "camera"]);
  const grip = (side: HandSide) => {
    const id = w.shop.bought[side === "left" ? 0 : 1]!.uid;
    const t = makeThing(w.things, "camera", side === "left" ? [-.28, .95, .22] : [.31, 1.08, .26],
      { id, owner: "You", where: "hand", data: { bought: id, item: "camera" } });
    t.heldBy = side;
    Object.assign(w.hands[side], { holds: id, tracked: true, gripBlend: 1 });
    w.hands.more[side].thing = { p: t.p, q: t.q };
    return t;
  };
  const cameras = { left: grip("left"), right: grip("right") };
  const step = (press?: HandSide) => {
    const input = stillInputs(w.tick, config);
    for (const side of ["left", "right"] as const) {
      input.hands[side].tracked = true;
      input.hands[side].pinch = Number(press === side);
    }
    system.step(w, input, w.tick, ctx);
    w.tick++;
  };
  const rows = () => w.sound.events.filter(s => s.id.startsWith("camera."))
    .map(({ id, action, source, tick, at }) => ({ id, action, source, tick, at }));
  step();
  return { w, shop, cameras, step, rows };
};

const triple = (tick: number, at: readonly number[]) =>
  ["camera.shot", "camera.print", "camera.charge"].map(id => ({ id, action: "play", source: "camera", tick, at }));

for (const side of ["left", "right"] as const) {
  it(`places one triple at the ${side} camera listed second, even with both held`, () => {
    const { w, cameras, step, rows } = rig();
    const other = side === "left" ? "right" : "left";
    if (side === "left") w.things.list.reverse();
    expect(w.things.list.find(t => t.kind === "camera")?.id).toBe(cameras[other].id);
    const tick = w.tick, target = [...cameras[side].p];
    step(side);
    step(side); // held
    step();
    step(other); // fresh trigger, still recharging
    expect(w.shop.flashTick).toBe(tick);
    expect(printsOutOf(w)).toMatchObject([{ since: tick, from: cameras[side].id, lens: { hand: side } }]);
    expect(rows()).toEqual(triple(tick, target));
  });
}

it("does not fire the other camera for a stale purchase identity", () => {
  const { w, cameras, step, rows } = rig();
  cameras.right.data.bought = cameras.left.id;
  step("right");
  expect(printsOutOf(w)).toHaveLength(0);
  expect(rows()).toEqual([]);
});

for (const scripted of [false, true]) {
  it(`keeps first-of-kind placement for a ${scripted ? "scripted order" : "nameless snap"}`, () => {
    const { w, shop, cameras, rows } = rig();
    const index = shop.sounds.length;
    const shot = shop.useItem({ item: "camera", kind: "snap", centerMan: null },
      scripted ? { uid: cameras.right.id, kind: "camera", scripted: true } : null);
    expect(shot.effect.blocked).not.toBe(true);
    expect(shot.resolutions).toEqual([]);
    shop.syncWorld(w, index);
    expect(rows()).toEqual(triple(shop.tick, cameras.left.p));
  });
}
