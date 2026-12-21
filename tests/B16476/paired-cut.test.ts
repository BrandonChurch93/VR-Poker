// The two settled grips and drawn-head fixtures follow clippers-dual/voices.
// The hands read the switches and tracking loss. Never inject a cut or a sound.
import { expect, it } from "vitest";
import { clockNumbers, config } from "../../src/core/config";
import { createRandom } from "../../src/core/random";
import { emptyWorld, stillInputs, type HandSide, type Vec3 } from "../../src/core/world";
import { handsSystem } from "../../src/hands/system";
import { tablePort } from "../../src/hands/table-port";
import { release } from "../../src/scenes/table/queries";
import { makeThing } from "../../src/scenes/table/things";
import { shopSystem } from "../../src/shop/system";
import { createSound } from "../../src/sound";
import { placeOf } from "../../src/sound/places";
import { FakeAudio, FakePanner, settle } from "../../src/sound/testing/fake-audio";
import { madeUpSite } from "../../src/sound/testing/night";

const cut = "clip.cut", buzz = "clip.buzz", sides = ["left", "right"] as const;
const men = { left: "Sal", right: "Vince" } as const;
type Action = "on" | "off" | "lost" | "drop";

async function rig(contact = true) {
  const w = emptyWorld(config, 16476, "live", "night.later");
  const ctx = { config, random: createRandom(w.seed), clock: clockNumbers() };
  const hz = ctx.clock.tickHz, hands = handsSystem(tablePort), shop = shopSystem({ config });
  hands.init(w, ctx);
  shop.init(w, ctx);
  const engine = shop.engine();
  for (const side of sides) {
    engine.buyDirect("clippers");
    engine.advanceTicks(10 * hz);
  }
  w.tick = engine.tick;
  engine.syncWorld(w);
  const ids = { left: "bought.1", right: "bought.2" };
  expect(w.shop.bought.map(r => [r.uid, r.item])).toEqual(sides.map(s => [ids[s], "clippers"]));
  for (const side of sides) {
    const id = ids[side], man = men[side];
    const head: Vec3 = side === "left" ? [-.4, 1.3, -.25] : [.4, 1.3, -.25];
    w.men[man].head = head;
    w.men[man].headDrawn = { p: head, q: [0, 0, 0, 1], halfM: [.1643, .2429, .1821], radiusM: .1643 };
    const p: Vec3 = !contact ? [head[0], .92, .3] : side === "left" ? [-.535, 1.36, -.395] : [.4, 1.56, -.25];
    const tool = makeThing(w.things, "clippers", p, { id, owner: "You", where: "hand", data: { bought: id, item: "clippers" } });
    tool.heldBy = side;
    Object.assign(w.hands[side], { holds: id, tracked: true, gripBlend: 1 });
    w.hands.more[side].thing = { p, q: tool.q };
  }
  const audio = new FakeAudio();
  const site = madeUpSite({ sounds: [buzz, cut, "clip.on", "clip.off"], lines: [], music: [] });
  const sound = createSound({ makeAudio: () => audio, fetchBytes: site.fetchBytes });
  expect((await sound.prepare()).set).toBe("first");
  const { loader, player } = sound.parts();
  await loader!.idle();
  expect(sound.sitDown()).toBe(true);
  await settle();
  const rows = (key: string) => w.sound.events.filter(r => r.id === key);
  const starts = (key: string) => audio.starts.filter(n => n.buffer === loader!.buffer(key, 0));
  const pan = (key: string) => {
    const sources = starts(key);
    expect(sources).toHaveLength(1);
    expect(sources[0]!.stopped).toBeNull();
    expect(sources[0]!.reaches(audio.destination)).toBe(true);
    const node = audio.made.find(n => n instanceof FakePanner && sources[0]!.reaches(n)) as FakePanner;
    return node.at;
  };
  const step = (side?: HandSide, how?: Action) => {
    const input = stillInputs(w.tick, config);
    for (const s of sides) input.hands[s].holds = w.hands[s].holds;
    if (side) {
      if (how === "lost") input.hands[side].tracked = false;
      else if (how === "drop") input.hands[side].holds = null;
      else input.hands[side].pinch = 1;
    }
    hands.step(w, input, w.tick, ctx);
    if (side && (how === "lost" || how === "drop")) {
      expect(w.hands[side].holds).toBeNull();
      expect(w.hands.more[side].letGoAt).toBe(w.tick);
      release(w.things, ids[side], [0, 0, 0]);
    }
    shop.step(w, input, w.tick, ctx);
    const tick = w.tick++;
    audio.advance(1 / hz);
    player!.sync(w);
    return tick;
  };
  const seat = (side: HandSide) => placeOf("seat:" + men[side], w, config);
  return { w, audio, player: player!, rows, starts, pan, step, seat, hz };
}

for (const first of sides) {
  const second = first === "left" ? "right" : "left";
  it.each(["off", "lost", "drop", "other off"] as const)(first + " starts; %s leaves only the surviving cutter audible", async how => {
    const r = await rig();
    r.step();
    const start = r.step(first, "on");
    const original = r.rows(cut)[0]!;
    expect(original.source).toBe(men[first]);
    expect(r.pan(cut)).toEqual(r.seat(first));
    r.step();
    r.step(second, "on");
    expect(r.w.shop.hair).toMatchObject({ salSidesCut: true, vinceHairCut: true });
    expect(r.pan(cut)).toEqual(r.seat(first));
    r.step();
    const otherOff = how === "other off", survivor = otherOff ? first : second;
    const changed = r.step(otherOff ? second : first, otherOff ? "off" : how);
    const heard = r.pan(cut);
    expect(r.rows(cut)[0]).toBe(original);
    expect(original.at).toEqual(r.seat(first));
    expect(r.pan(buzz)).toEqual(r.w.things.list.find(t => t.id === r.w.hands[survivor].holds)!.p);
    r.step();
    expect(r.pan(cut)).toEqual(heard);
    const end = r.step(survivor, "off");
    console.info(JSON.stringify({ first, how, start, changed, end, heard, expected: r.seat(survivor) }));
    for (const key of [cut, buzz]) {
      expect(r.rows(key).map(e => [e.tick, e.key, e.action])).toEqual([[start, key, "play"], [end, key, "stop"]]);
      expect(r.starts(key)).toHaveLength(1);
      expect(r.starts(key)[0]!.stopped).toBeCloseTo(r.audio.currentTime + r.rows(key)[1]!.fadeTicks / r.hz, 6);
    }
    expect(r.rows("clip.off")).toHaveLength(how === "lost" || how === "drop" ? 1 : 2);
    for (let i = 0; i < r.hz; i++) r.step();
    for (const key of [cut, buzz]) {
      expect(r.player.sounding()).not.toContain(key);
      expect(r.starts(key)[0]!.reaches(r.audio.destination)).toBe(false);
      expect(r.rows(key)).toHaveLength(2);
    }
    expect(heard).toEqual(r.seat(survivor));
  });
}

it("two running motors away from hair never start a cutting loop", async () => {
  const r = await rig(false);
  r.step();
  r.step("left", "on");
  r.step("right", "on");
  r.step("left", "lost");
  r.step("right", "off");
  expect(r.rows(buzz).map(e => e.action)).toEqual(["play", "stop"]);
  expect(r.rows(cut)).toEqual([]);
  expect(r.starts(cut)).toEqual([]);
});
