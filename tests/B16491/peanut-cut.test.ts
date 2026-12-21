import { expect, it } from "vitest";
import { clockNumbers, config } from "../../src/core/config";
import { createRandom } from "../../src/core/random";
import { emptyWorld, stillInputs, type HandSide, type Vec3 } from "../../src/core/world";
import { handsSystem } from "../../src/hands/system";
import { tablePort } from "../../src/hands/table-port";
import { handsPress } from "../../src/shop/gags";
import { makeThing } from "../../src/scenes/table/things";
import { shopSystem } from "../../src/shop/system";
import { createSound } from "../../src/sound";
import { placeOf } from "../../src/sound/places";
import { FakeAudio, FakePanner, settle } from "../../src/sound/testing/fake-audio";
import { madeUpSite } from "../../src/sound/testing/night";

const cut = "clip.cut", buzz = "clip.buzz", sides = ["left", "right"] as const;
const men = { left: "Sal", right: "Vince" } as const;

// The press is the standard hand-on-man gag input. Neither the reply nor
// the sound rows are fixtures. Only the settled grips/heads follow B16476.
it.each(["same tick", "previous tick", "none"] as const)("Donnie peanut reply: %s", async when => {
  const w = emptyWorld(config, 16491, "live", "night.later");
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
    const p: Vec3 = side === "left" ? [-.535, 1.36, -.395] : [.4, 1.56, -.25];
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
  const step = (trigger?: HandSide, peanut = false) => {
    const input = stillInputs(w.tick, config);
    for (const s of sides) input.hands[s].holds = w.hands[s].holds;
    if (trigger) input.hands[trigger].pinch = 1;
    if (peanut) input.presses.push(handsPress({ kind: "throw_peanut", man: "Donnie" }));
    hands.step(w, input, w.tick, ctx);
    shop.step(w, input, w.tick, ctx);
    const tick = w.tick++;
    if (peanut) expect(w.shop.peanutReplies).toEqual([{ man: "Donnie", thing: null, tick }]);
    else expect(w.shop.peanutReplies).toBeUndefined();
    audio.advance(1 / hz);
    player!.sync(w);
    return tick;
  };
  const previous = step(undefined, when === "previous tick");
  const start = step("left", when === "same tick");
  const owner = w.shop.clipperCut ?? null;
  const play = rows(cut)[0]!;
  expect(play).toMatchObject({ source: "Sal", tick: start, action: "play", key: cut, loop: true });
  expect(pan(cut)).toEqual(placeOf("seat:Sal", w, config));
  expect(engine.sounds.filter(s => s.id === "peanut.land").map(s => [s.tick, s.source]))
    .toEqual(when === "none" ? [] : [[when === "same tick" ? start : previous, "Donnie"]]);
  step();
  step("right");
  expect(w.shop.hair).toMatchObject({ salSidesCut: true, vinceHairCut: true });
  expect(pan(cut)).toEqual(play.at);
  step();
  const change = step("left");
  const after = w.shop.clipperCut ?? null, heard = [...pan(cut)];
  expect(w.shop.clipperMotor).toEqual({ thing: ids.right, since: start });
  expect(rows(cut)[0]).toBe(play);
  step();
  const end = step("right");
  for (const key of [cut, buzz]) {
    expect(rows(key).map(e => [e.tick, e.action])).toEqual([[start, "play"], [end, "stop"]]);
    expect(starts(key)).toHaveLength(1);
  }
  expect(w.shop.clipperCut).toBeUndefined();
  const expected = placeOf("seat:Vince", w, config);
  console.info(JSON.stringify({ when, start, change, end, owner, after, heard, expected,
    hooks: engine.sounds.filter(s => s.tick >= previous && (s.id.startsWith("clip.") || s.id === "peanut.land")) }));
  expect(heard).toEqual(expected);
  expect(owner).toEqual({ thing: ids.left, man: "Sal", since: start });
  expect(after).toEqual({ thing: ids.right, man: "Vince", since: start });
});
