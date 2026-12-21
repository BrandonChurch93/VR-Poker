// The second pair starts the only motor. No set rows, carry/replay or hair contacts.
// Engine purchases, scripted hand take and finger closes. No edited things or sound rows.
// Real live player; instrumented Web Audio, Opus granule lengths only, no listening claim.
import { readFileSync } from "node:fs";
import { expect, it } from "vitest";
import { startNight } from "../../src/capture/worldtake";
import { config } from "../../src/core/config";
import { scriptedHands } from "../../src/hands/sources/scripted";
import { tablePort } from "../../src/hands/table-port";
import { createShopEngine } from "../../src/shop/engine";
import { createSound } from "../../src/sound/index";
import { FakeAudio, FakeBuffer, FakePanner, fakeSite, settle } from "../../src/sound/testing/fake-audio";
import { readTheList } from "../../src/sound/testing/listread";

const motor = "clip.buzz";
const ids = [motor, "clip.on", "clip.off"];
const first = "bought.1", second = "bought.2";

async function ear() {
  const manifest = JSON.parse(readFileSync("public/audio/manifest.json", "utf8"));
  const items = Object.fromEntries(ids.map(id => [id, manifest.items[id]]));
  const files: Record<string, string | ArrayBuffer> = {
    "audio/manifest.json": JSON.stringify({ ...manifest, items }),
  };
  for (const stem of [manifest.sets.first.probe, ...ids.map(id => items[id].pieces[0].file)]) {
    const path = "audio/opus/" + stem + ".ogg";
    files[path] = Uint8Array.from(readFileSync("public/" + path)).buffer;
  }
  const audio = new FakeAudio();
  const sound = createSound({
    makeAudio: () => audio,
    fetchBytes: fakeSite(files).fetchBytes,
    async decode(bytes) {
      const file = Buffer.from(bytes);
      const head = file.indexOf("OpusHead"), last = file.lastIndexOf("OggS");
      if (head < 0 || last <= head) throw new Error("expected shipped Opus");
      const samples = Number(file.readBigUInt64LE(last + 6)) - file.readUInt16LE(head + 10);
      return new FakeBuffer(file[head + 9], samples, 48000, "opus");
    },
  });
  expect((await sound.prepare()).set).toBe("first");
  const { loader, player } = sound.parts();
  await loader!.idle();
  loader!.want(ids);
  await Promise.all(ids.map(id => loader!.demand(id)));
  await loader!.idle();
  expect(sound.sitDown()).toBe(true);
  await settle();
  const sources = (id: string) => audio.starts.filter(s => s.buffer === loader!.buffer(id, 0));
  const position = (id: string) => {
    const starts = sources(id);
    expect(starts.length, id).toBe(1);
    const node = starts[0];
    expect(node.reaches(audio.destination)).toBe(true);
    expect(node.stopped).toBeNull();
    expect(node.started?.when).toBe(audio.currentTime);
    const pan = audio.made.find(p => p instanceof FakePanner && node.reaches(p)) as FakePanner;
    expect(pan.panningModel).toBe("HRTF");
    return pan.at;
  };
  return { audio, player: player!, sources, position };
}

it("starts the motor at the sole running second pair, not the first order on the felt", async () => {
  await readTheList();
  const night = startNight({ preset: "night.later", mode: "live", seed: 1987, byHands: true, autoplay: false });
  const { engine } = night, w = engine.world, shop = night.set.shop.engine();
  const hands = scriptedHands(config, tablePort, engine.ctx.random, []);
  const { audio, player, sources, position } = await ear();
  let buys = 0, pinch: number | null = null;
  let side: "left" | "right" = "left";
  night.setSource({
    name: "scripted",
    at(tick, world) {
      const input = hands.at(tick, world);
      if (buys < 2 && world.game.pending?.actor === "You" && world.game.pending.what === "ante") {
        input.presses.push("shop.buy:clippers");
        buys++;
      }
      if (pinch !== null) input.hands[side].pinch = pinch;
      return input;
    },
  });
  const step = (count = 1) => {
    for (let i = 0; i < count; i++) {
      audio.advance(1 / config.clock.tickHz);
      engine.step(1);
      player.sync(w);
    }
  };
  const pairs = () => w.things.list.filter(t => t.kind === "clippers");
  for (let i = 0; i < 6000; i++) {
    step();
    if (w.shop.bought.length === 2 && pairs().length === 2 && pairs().every(t => t.asleep)) break;
  }
  expect(shop.buying.purchaseHistory.map(p => [p.uid, p.itemId, p.priceDollars])).toEqual([
    [first, "clippers", 30], [second, "clippers", 30],
  ]);
  expect(pairs().map(t => t.id)).toEqual([first, second]);
  step(120);
  side = pairs()[1].p[0] < 0 ? "left" : "right";
  hands.add([{ do: "take", hand: side, thing: second }]);
  step(150);
  expect(w.hands[side].holds).toBe(second);
  pinch = 0;
  step(5);
  expect(sources(motor).length).toBe(0);
  const start = w.tick;
  pinch = 1;
  step();
  const [idle, held] = pairs();
  expect([idle.id, idle.heldBy, idle.where, held.id, held.heldBy, held.where]).toEqual(
    [first, null, "table", second, side, "hand"],
  );
  const target = [...held.p], spare = [...idle.p];
  expect(target).not.toEqual(spare);
  const rows = () => w.sound.events.filter(r => r.id === motor);
  const hook = shop.sounds.find(s => s.id === motor && s.tick === start);
  const click = position("clip.on"), pan = position(motor);
  expect(click).toEqual(target);
  expect(sources(motor)[0].loop).toBe(true);
  console.info(JSON.stringify({ start, side, spare, target, click, hook: hook?.source, row: rows()[0], pan }));
  step(4); // A held trigger must not add a second play.
  pinch = 0;
  step(5);
  const stop = w.tick;
  pinch = 1;
  step();
  expect(position("clip.off")).toEqual(pairs()[1].p);
  expect(rows().map(r => [r.action, r.key, r.loop, r.tick, r.source])).toEqual([
    ["play", motor, true, start, "clippers"], ["stop", motor, false, stop, "clippers"],
  ]);
  expect(w.sound.events.some(r => r.id === "clip.cut")).toBe(false);
  expect(sources(motor).length).toBe(1);
  expect(sources(motor)[0].stopped).toBeCloseTo(audio.currentTime + rows()[1].fadeTicks / config.clock.tickHz, 6);
  expect({ hook: hook?.source, row: rows()[0].at, pan }).toEqual({
    hook: "thing:" + second, row: target, pan: target,
  });
});

it.each([false, true])("keeps the non-hand motor generic (scripted: %s)", scripted => {
  const shop = createShopEngine();
  shop.useItem({ item: "clippers", kind: "switch_on" },
    scripted ? { kind: "clippers", uid: second, scripted: true } : null);
  expect(shop.sounds.filter(s => s.id === motor).map(s => s.source)).toEqual(["clippers"]);
});
