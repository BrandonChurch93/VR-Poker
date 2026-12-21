// Engine purchases, scripted hand take and finger closes. No edited things or sound rows.
// Real live player; instrumented Web Audio, Opus granule lengths only, no listening claim.
import { readFileSync } from "node:fs";
import { expect, it } from "vitest";
import { startNight } from "../../src/capture/worldtake";
import { clockNumbers, config } from "../../src/core/config";
import { scriptedHands } from "../../src/hands/sources/scripted";
import { tablePort } from "../../src/hands/table-port";
import { createHash } from "node:crypto";
// @ts-expect-error JavaScript command
import { mixTake, soundLogOf, sourceTrackOf } from "../../tools/mix.mjs";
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

it("carries the one motor back to the table and freezes its release, live and offline", async () => {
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
  const served = [...pairs()[1].p];
  hands.add([{ do: "take", hand: side, thing: second }]);
  step(150);
  expect(w.hands[side].holds).toBe(second);
  pinch = 0;
  step(5);
  expect(sources(motor).length).toBe(0);
  const startTick = w.tick, clock = clockNumbers(config);
  const things: [number, typeof w.things][] = [], shopSlices: [number, typeof w.shop][] = [];
  const heads: [number, typeof w.hands][] = [];
  const save = () => {
    const t = w.tick - startTick;
    things.push([t, structuredClone(w.things)]);
    shopSlices.push([t, structuredClone(w.shop)]);
    heads.push([t, structuredClone(w.hands)]);
  };
  save();
  pinch = 1;
  step();
  save();
  expect(w.hands[side].holds).toBe(second);
  expect(position(motor)).toEqual(pairs()[1].p);
  const node = sources(motor)[0];
  const pan = audio.made.find(p => p instanceof FakePanner && node.reaches(p)) as FakePanner;
  const live = [pan.at, pan.at];
  pinch = 0;
  hands.add([{ do: "put", hand: side, at: [served[0], served[2]] }, { do: "rest", hand: side }]);
  let stoppedAt = 0;
  for (let i=0; i<300; i++) {
    step();
    save();
    live.push(pan.at);
    if (node.stopped !== null && !stoppedAt) stoppedAt = audio.currentTime;
    if (stoppedAt && audio.currentTime - stoppedAt > .15) break;
  }
  const sound = w.sound.events.filter(r => r.id === motor);
  const take = { format: "vr-poker-world-take", startTick, ticks: w.tick-startTick, clock, sound,
    slices: { things, shop: shopSlices, hands: heads } };
  const [play,stop] = soundLogOf(take);
  expect(sound.map(s => [s.action,s.source,s.key,s.loop])).toEqual([
    ["play","clippers",motor,true],["stop","clippers",motor,false],
  ]);
  expect(play.tick).toBe(0);
  expect(sources(motor)).toHaveLength(1);
  expect(node.stopped).toBeCloseTo(stoppedAt + stop.fadeTicks/clock.tickHz,6);
  expect(w.hands[side].holds).not.toBe(second);
  expect(w.sound.events.some(r => r.id === "clip.cut")).toBe(false);
  const track = sourceTrackOf(take)(play);
  const dist = (a:number[], b:number[]) => Math.hypot(...a.map((x,i) => x-b[i]));
  const expected = things.map(([,s]) => s.list.find(t=>t.id===second)!);
  const off = live.map((_,i) => track?.at(i,stop.tick) ?? play.at);
  const goal = expected.map((_,i) => expected[Math.min(i,stop.tick-1)].p);
  expect(expected.slice(1,stop.tick).every(t=>t.where==="hand" && t.heldBy===side)).toBe(true);
  const error = (values:number[][]) => Math.max(...values.slice(1).map((p,i)=>dist(p,goal[i+1])));
  const travel = Math.max(...goal.map(p=>dist(p,play.at)));
  const mix = (input:object) => mixTake(input, config, { shipped:true, reverb:false });
  const hash = (m:{left:Float32Array;right:Float32Array}) => createHash("sha256").update(m.left).update(m.right).digest("hex");
  const m = mix(take), pcm = hash(m), fixed = hash(mix({...take,slices:{...take.slices,things:[]}}));
  console.info(JSON.stringify({startTick, stop:stop.tick, fade:stop.fadeTicks, side, travel, onset:play.at,
    receipt:expected[1].data.bought, last:goal.at(-1), live:live.at(-1), offline:off.at(-1),
    liveError:error(live), offlineError:error(off), pcm, fixed, road:m.used["sound|"+motor+"|"+play.take]?.road}));
  expect(travel).toBeGreaterThan(.05);
  expect(m.played).toHaveLength(1);
  expect(m.used["sound|"+motor+"|"+play.take].road).toBe("shipped");
  expect(hash(mix(take))).toBe(pcm);
  expect.soft(error(live),"live carry and hold").toBeLessThan(1e-7);
  expect.soft(error(off),"offline carry and hold").toBeLessThan(1e-7);
  expect.soft(pcm,"moving vs fixed").not.toBe(fixed);
});
