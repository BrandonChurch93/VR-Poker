// Real paid serve, simulated audio device. Only the boundary cases below
// construct their own orders; the paid route does not write world state.
import assert from "node:assert/strict";
import { it } from "vitest";
import { startNight } from "../../src/capture/worldtake";
import { config } from "../../src/core/config";
import { addSound, emptyWorld, type Vec3, type World } from "../../src/core/world";
import { makeThing } from "../../src/scenes/table/things";
import { createSound } from "../../src/sound/index";
import { FakeAudio, FakeNode, FakePanner, fakeFile } from "../../src/sound/testing/fake-audio";
import { madeUpSite } from "../../src/sound/testing/night";
import { placeOf } from "../../src/sound/places";

const id = "shop.slide";
const hz = config.clock.tickHz;
async function listener() {
  const audio = new FakeAudio();
  const site = madeUpSite({ sounds: [id] });
  const sound = createSound({
    makeAudio: () => audio, log() {},
    // Keep the one-shot alive past arrival to test detachment, even when
    // the selected real-world sample would have finished a little earlier.
    fetchBytes: async url => url.includes("sfx/shop.slide.")
      ? fakeFile(url.endsWith(".ogg") ? "opus" : "mp3", 2, 2) : site.fetchBytes(url),
  }, { shipped: true });
  await sound.prepare();
  const { loader, player } = sound.parts();
  assert(loader && player);
  await loader.idle();
  await player.resume();
  // A live page can have other voices. Follow only the loaded slide pieces
  // and their dry graph (as in livesound.player), not every panner on the page.
  const starts = () => audio.starts.filter(s => s.buffer && loader.pieces(id).some((_, i) => loader.buffer(id, i) === s.buffer));
  function sync(w: World) {
    audio.currentTime = w.tick / hz;
    player!.sync(w);
  }
  function pan() {
    const sources = starts();
    assert.equal(sources.length, 1);
    const p: FakePanner[] = [];
    let node: FakeNode | undefined = sources[0];
    for (let i = 0; node && i < 12; i++) {
      if (node instanceof FakePanner) p.push(node);
      node = node.outputs.find((n): n is FakeNode => n instanceof FakeNode);
    }
    assert.equal(p.length, 1);
    return p[0];
  }
  return { starts, sync, pan };
}

it("one live paid flare slide follows its first off-axis pose and the whole delivery, not Sal", async () => {
  const { engine, notes } = startNight({ preset: "shop.flare", mode: "live" });
  assert.deepEqual(notes, []);
  const w = engine.world;
  const { sync, pan, starts } = await listener();
  let price = false;
  for (let i = 0; i < 5400 && w.shop.serve?.phase !== "sliding"; i++) {
    engine.step(1);
    if ((w.shop as { priceDue?: string }).priceDue === "bought.1") price = true;
  }
  assert(price);
  const serve = w.shop.serve;
  assert(serve && serve.phase === "sliding" && serve.item === "flare");
  const { uid, since } = serve;
  const rows = () => w.sound.events.filter(e => e.id === id);
  const row = structuredClone(rows()[0]);
  assert.equal(row.tick + 1, since);
  assert.equal(row.source, "Sal");
  assert.deepEqual(row.at, placeOf("seat:Sal", w, config));
  const piece = () => w.things.list.find(t => t.id === uid);
  assert(!piece()); // the table has not read the new phase yet
  sync(w);
  const voice = pan();
  assert.deepEqual(voice.at, row.at);
  const trace: { tick: number; point: Vec3; heard: Vec3 }[] = [];
  const ticks = Math.round(config.shop.slideAcrossSeconds * hz);
  for (let i = 0; i <= ticks; i++) {
    engine.step(1);
    sync(w);
    const t = piece();
    assert(t && t.data.bought === uid && t.heldBy === null);
    trace.push({ tick: w.tick, point: [...t.p], heard: voice.at });
  }
  assert(w.shop.bought.some(b => b.uid === uid && b.item === "flare" && b.tick === since + ticks));
  assert.deepEqual(rows(), [row]);
  assert.equal(voice, pan());
  assert.equal(starts().length, 1);
  assert.deepEqual(starts()[0].started, { when: since / hz, offset: 0 });
  const first = trace[0], middle = trace[Math.floor(ticks / 2)], last = trace[ticks];
  const wrong = trace.filter(x => x.point.some((n,i) => n !== x.heard[i]));
  console.log(JSON.stringify({ uid, since, row, first, middle, last, wrong: wrong.length }));
  assert.notEqual(first.point[0], 0);
  assert.notDeepEqual(first.point, middle.point);
  assert.notDeepEqual(middle.point, last.point);
  assert.equal(wrong.length, 0, "the slide panner stayed off its paid delivery");
}, 65_000);

for (const reason of ["bowl", "stale", "cancel", "replace", "missing", "taken", "away", "over", "delivered"] as const)
it("does not follow an unrelated or ended order: " + reason, async () => {
  const w = emptyWorld(config, 1, "live");
  const { sync, pan } = await listener();
  const at: Vec3 = [0, .74, -.4];
  const row = addSound(w, { id, source: reason === "bowl" ? null : "Sal", at });
  w.tick = 2; // grouped frame: thing already exists
  const uid = "bought.1", item = "flare";
  w.shop.serve = { uid, item, phase: "sliding", since: reason === "stale" ? 2 : 1 };
  const t = makeThing(w.things, item, [.21,.9,-.45], { id: uid, where: "air", owner: "You",
    data: { bought: uid, item, path: true, pathT0: 1 } });
  sync(w);
  const voice = pan();
  if (reason === "bowl" || reason === "stale") assert.deepEqual(voice.at, at);
  else assert.deepEqual(voice.at, t.p);
  if (reason === "delivered") {
    w.shop.serve = null;
    w.shop.bought.push({ uid, item, tick: ++w.tick });
    t.where = "table";
    t.data.path = false;
    t.p = [.15,.76,.2];
    sync(w);
    assert.deepEqual(voice.at, t.p);
  }
  const fixed = voice.at;
  w.tick++;
  if (reason === "cancel") w.shop.serve = null;
  if (reason === "replace") w.shop.serve = { uid: "bought.2", item, phase: "sliding", since: w.tick };
  if (reason === "missing") w.things.list = [];
  if (reason === "taken") t.heldBy = "left";
  if (reason === "away") t.where = "away";
  if (reason === "over") w.game.over = true;
  t.p = [-.2,1,.18];
  sync(w);
  assert.deepEqual(voice.at, fixed);
  // Even reusing the old id and restoring a matching pose must not rearm it.
  w.tick++;
  w.game.over = false;
  w.shop.serve = { uid, item, phase: "sliding", since: 1 };
  w.things.list = [t];
  t.heldBy = null;
  t.where = "air";
  t.data.path = true;
  t.p = [.35,.83,.23];
  sync(w);
  assert.deepEqual(voice.at, fixed);
  assert.deepEqual(row.at, at);
});
