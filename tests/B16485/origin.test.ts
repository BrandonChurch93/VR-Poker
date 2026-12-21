// Two settled grips as in B16476. Presses go through the script reader.
// The left blade is inside the middle third of Donnie's hanging mullet.
import { expect, it } from "vitest";
import { clockNumbers, config } from "../../src/core/config";
import { createRandom } from "../../src/core/random";
import { emptyWorld, stillInputs, type HandSide, type Vec3 } from "../../src/core/world";
import { handsSystem } from "../../src/hands/system";
import { tablePort } from "../../src/hands/table-port";
import { makeThing } from "../../src/scenes/table/things";
import { usePress } from "../../src/shop/gags";
import { shopSystem } from "../../src/shop/system";
import { createSound } from "../../src/sound";
import { placeOf } from "../../src/sound/places";
import { FakeAudio, FakePanner, settle } from "../../src/sound/testing/fake-audio";
import { madeUpSite } from "../../src/sound/testing/night";

const cut = "clip.cut", buzz = "clip.buzz", sides = ["left", "right"] as const;
const mustache = usePress({ item: "clippers", kind: "cut", man: "Donnie", zone: "mustache" });
const motor = usePress({ item: "clippers", kind: "switch_on" });

for (const { label, presses, delay } of [
  { label: "script cut only, simultaneous join", presses: [mustache], delay: false },
  { label: "script motor and cut, simultaneous join", presses: [motor, mustache], delay: false },
  { label: "script motor and cut, next tick join", presses: [motor, mustache], delay: true },
  { label: "script motor, physical cut", presses: [motor], delay: false },
  { label: "physical motor and cut", presses: [], delay: false },
]) it(label, async () => {
  const w = emptyWorld(config, 16485, "live", "night.later");
  const ctx = { config, random: createRandom(w.seed), clock: clockNumbers() };
  const hz = ctx.clock.tickHz, hands = handsSystem(tablePort), shop = shopSystem({ config });
  hands.init(w, ctx);
  shop.init(w, ctx);
  const engine = shop.engine();
  for (let n = 0; n < 2; n++) {
    engine.buyDirect("clippers");
    engine.advanceTicks(10 * hz);
  }
  w.tick = engine.tick;
  engine.syncWorld(w);
  const ids = { left: "bought.1", right: "bought.2" };
  expect(w.shop.bought.map(r => [r.uid, r.item])).toEqual(sides.map(s => [ids[s], "clippers"]));
  for (const side of sides) {
    const id = ids[side], man = side === "left" ? "Donnie" : "Vince";
    const head: Vec3 = [side === "left" ? -.4 : .4, 1.3, -.25];
    w.men[man].head = head;
    w.men[man].headDrawn = { p: head, q: [0, 0, 0, 1], halfM: [.1643, .2429, .1821], radiusM: .1643 };
    const p: Vec3 = side === "left" ? [-.4, 1.22, -.34] : [.4, 1.56, -.25];
    const tool = makeThing(w.things, "clippers", p, { id, owner: "You", where: "hand", data: { bought: id, item: "clippers" } });
    tool.heldBy = side;
    Object.assign(w.hands[side], { holds: id, tracked: true, gripBlend: 1 });
    w.hands.more[side].thing = { p, q: tool.q };
  }
  const audio = new FakeAudio();
  const site = madeUpSite({ sounds: [buzz, cut, "clip.on", "clip.off"], lines: [], music: [] });
  const sound = createSound({ makeAudio: () => audio, fetchBytes: site.fetchBytes });
  await sound.prepare();
  const { loader, player } = sound.parts();
  await loader!.idle();
  expect(sound.sitDown()).toBe(true);
  await settle();
  const step = (trigger?: HandSide, script: string[] = []) => {
    const input = stillInputs(w.tick, config);
    input.presses.push(...script);
    for (const side of sides) input.hands[side].holds = w.hands[side].holds;
    if (trigger) input.hands[trigger].pinch = 1;
    hands.step(w, input, w.tick, ctx);
    shop.step(w, input, w.tick, ctx);
    const at = w.tick++;
    audio.advance(1 / hz);
    player!.sync(w);
    return at;
  };
  const rows = (key: string) => w.sound.events.filter(e => e.id === key);
  const pan = () => {
    const starts = audio.starts.filter(n => n.buffer === loader!.buffer(cut, 0));
    expect(starts).toHaveLength(1);
    expect(starts[0]!.stopped).toBeNull();
    expect(starts[0]!.reaches(audio.destination)).toBe(true);
    return [...(audio.made.find(n => n instanceof FakePanner && starts[0]!.reaches(n)) as FakePanner).at];
  };
  step();
  expect(rows(cut)).toHaveLength(0);
  expect(w.shop.hair).toMatchObject({ donnieMustacheWhole: true, donnieMulletCut: false });
  const scripted = presses.includes(mustache), scriptedBuzz = presses.includes(motor);
  const start = step(delay ? undefined : "left", presses);
  const play = rows(cut)[0]!;
  expect(play).toMatchObject({ tick: start, action: "play", loop: true, key: cut, source: "Donnie" });
  if (delay) {
    expect(w.shop.hair).toMatchObject({ donnieMustacheWhole: false, donnieMulletCut: false });
    expect(w.shop.clipperCut).toBeUndefined();
    step("left");
  }
  const hair = { ...w.shop.hair };
  expect(hair).toMatchObject({ donnieMustacheWhole: !scripted, donnieMulletCut: true, donnieMulletMask: 1 });
  const owner = w.shop.clipperCut ?? null;
  const seat = (man: string) => placeOf("seat:" + man, w, config);
  expect(pan()).toEqual(seat("Donnie"));
  expect(w.shop.clipperMotor).toEqual(scriptedBuzz ? undefined : { thing: ids.left, since: start });
  step();
  step("right");
  expect(w.shop.hair.vinceHairCut).toBe(true);
  expect(pan()).toEqual(seat("Donnie"));
  step();
  step("left");
  expect(w.shop.clipperMotor).toEqual(scriptedBuzz ? undefined : { thing: ids.right, since: start });
  const after = w.shop.clipperCut ?? null, heard = pan();
  expect(rows(cut)).toHaveLength(1);
  expect(rows(cut)[0]).toBe(play);
  expect(play.at).toEqual(seat("Donnie"));
  step();
  const end = step("right");
  for (const key of [cut, buzz]) {
    expect(rows(key).map(e => [e.tick, e.action])).toEqual([[start, "play"], [end, "stop"]]);
  }
  expect(w.shop.clipperCut).toBeUndefined();
  console.info(JSON.stringify({ label, start, end, hair, owner, after, heard, expected: seat(scripted ? "Donnie" : "Vince"),
    hooks: engine.sounds.filter(s => s.tick >= start && s.id.startsWith("clip.")) }));
  expect(heard).toEqual(seat(scripted ? "Donnie" : "Vince"));
  expect(owner).toEqual(scripted ? null : { thing: ids.left, man: "Donnie", since: start });
  expect(after).toEqual(scripted ? null : { thing: ids.right, man: "Vince", since: start });
});
