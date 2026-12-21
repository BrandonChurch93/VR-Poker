import { expect, it } from "vitest";
import { clockNumbers, config } from "../../src/core/config";
import { createRandom } from "../../src/core/random";
import { emptyWorld, stillInputs, type HandSide, type Vec3 } from "../../src/core/world";
import { makeThing } from "../../src/scenes/table/things";
import { shopSystem } from "../../src/shop/system";

// Settled grips after two shop deliveries. Away from heads to isolate the
// four switch clicks, keeping the single shared motor between them.
const rig = () => {
  const w = emptyWorld(config, 1987);
  const system = shopSystem({ config });
  const ctx = { config, random: createRandom(w.seed), clock: clockNumbers(config) };
  system.init(w, ctx);
  const shop = system.engine();
  const balance = shop.availableDollars;
  for (let i = 0; i < 2; i++) {
    shop.buyDirect("clippers");
    shop.advanceTicks(10 * config.clock.tickHz);
  }
  expect(shop.availableDollars).toBe(balance - 60);
  w.tick = shop.tick;
  shop.syncWorld(w);
  expect(w.shop.bought.map(b => b.item)).toEqual(["clippers", "clippers"]);
  const grip = (side: HandSide, p: Vec3) => {
    const id = w.shop.bought[side === "left" ? 0 : 1]!.uid;
    const t = makeThing(w.things, "clippers", p, { id, owner: "You", where: "hand", data: { bought: id } });
    t.heldBy = side;
    Object.assign(w.hands[side], { holds: id, tracked: true, gripBlend: 1 });
    const move = (position: Vec3) => {
      t.p = [...position];
      w.hands.more[side].thing = { p: t.p, q: t.q };
      w.hands.more[side].real.p = [...position];
    };
    move(p);
    return { t, move };
  };
  const pair = { left: grip("left", [-.29, .96, .31]), right: grip("right", [.25, .91, .34]) };
  const step = (...pressed: HandSide[]) => {
    const input = stillInputs(w.tick, config);
    for (const side of ["left", "right"] as const) input.hands[side].pinch = Number(pressed.includes(side));
    system.step(w, input, w.tick, ctx);
    return w.tick++;
  };
  const clicks = () => w.sound.events.filter(e => e.id === "clip.on" || e.id === "clip.off")
    .map(e => [e.id, e.tick, e.source, e.at, e.action, e.loop, e.key]);
  step();
  return { w, shop, pair, step, clicks };
};

const click = (id: string, tick: number, at: Vec3) => [id, tick, "clippers", at, "play", false, null];

for (const second of ["left", "right"] as const) {
  it(`follows the ${second} pair past a running spare and snapshots each switch`, () => {
    const { w, pair, step, clicks } = rig();
    const first = second === "left" ? "right" : "left";
    if (second === "left") w.things.list.reverse();
    expect(w.things.list.find(t => t.kind === "clippers")?.id).toBe(pair[first].t.id);
    const initial: Vec3 = [...pair[second].t.p];
    const start = step(first);
    const join = step(second);
    step(second); // held, no repeat
    step();
    const end: Vec3 = [second === "left" ? -.17 : .19, 1.04, .38];
    pair[second].move(end);
    const leave = step(second);
    step();
    const stop = step(first);
    expect(w.sound.events.filter(e => e.id === "clip.buzz" || e.id === "clip.cut")
      .map(e => [e.id, e.action, e.key, e.tick, e.source])).toEqual([
      ["clip.buzz", "play", "clip.buzz", start, "clippers"],
      ["clip.buzz", "stop", "clip.buzz", stop, "clippers"],
    ]);
    expect(clicks()).toEqual([
      click("clip.on", start, pair[first].t.p), click("clip.on", join, initial),
      click("clip.off", leave, end), click("clip.off", stop, pair[first].t.p),
    ]);
  });
}

for (const scripted of [false, true]) {
  it(`keeps generic switch positions for ${scripted ? "scripted" : "anonymous"} uses`, () => {
    const { w, shop, pair, clicks } = rig();
    const index = shop.sounds.length;
    const held = scripted ? { uid: pair.right.t.id, kind: "clippers", scripted: true } : null;
    shop.useItem({ item: "clippers", kind: "switch_on" }, held);
    shop.useItem({ item: "clippers", kind: "switch_off" }, held);
    shop.syncWorld(w, index);
    expect(clicks()).toEqual([click("clip.on", shop.tick, pair.left.t.p), click("clip.off", shop.tick, pair.left.t.p)]);
  });
}
