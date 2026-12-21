// Engine purchases, scripted hand take and finger closes. No edited things or sound rows.
     3	// Real live player; instrumented Web Audio, Opus granule lengths only, no listening claim.
     4	import { readFileSync } from "node:fs";
     5	import { expect, it } from "vitest";
     6	import { startNight } from "../../src/capture/worldtake";
     7	import { clockNumbers, config } from "../../src/core/config";
     8	import { scriptedHands } from "../../src/hands/sources/scripted";
     9	import { tablePort } from "../../src/hands/table-port";
    10	import { createHash } from "node:crypto";
// @ts-expect-error JavaScript command
import { mixTake, soundLogOf, sourceTrackOf } from "../../tools/mix.mjs";
    11	import { createSound } from "../../src/sound/index";
    12	import { FakeAudio, FakeBuffer, FakePanner, fakeSite, settle } from "../../src/sound/testing/fake-audio";
    13	import { readTheList } from "../../src/sound/testing/listread";
    14	
    15	const motor = "clip.buzz";
    16	const ids = [motor, "clip.on", "clip.off"];
    17	const first = "bought.1", second = "bought.2";
    18	
    19	async function ear() {
    20	  const manifest = JSON.parse(readFileSync("public/audio/manifest.json", "utf8"));
    21	  const items = Object.fromEntries(ids.map(id => [id, manifest.items[id]]));
    22	  const files: Record<string, string | ArrayBuffer> = {
    23	    "audio/manifest.json": JSON.stringify({ ...manifest, items }),
    24	  };
    25	  for (const stem of [manifest.sets.first.probe, ...ids.map(id => items[id].pieces[0].file)]) {
    26	    const path = "audio/opus/" + stem + ".ogg";
    27	    files[path] = Uint8Array.from(readFileSync("public/" + path)).buffer;
    28	  }
    29	  const audio = new FakeAudio();
    30	  const sound = createSound({
    31	    makeAudio: () => audio,
    32	    fetchBytes: fakeSite(files).fetchBytes,
    33	    async decode(bytes) {
    34	      const file = Buffer.from(bytes);
    35	      const head = file.indexOf("OpusHead"), last = file.lastIndexOf("OggS");
    36	      if (head < 0 || last <= head) throw new Error("expected shipped Opus");
    37	      const samples = Number(file.readBigUInt64LE(last + 6)) - file.readUInt16LE(head + 10);
    38	      return new FakeBuffer(file[head + 9], samples, 48000, "opus");
    39	    },
    40	  });
    41	  expect((await sound.prepare()).set).toBe("first");
    42	  const { loader, player } = sound.parts();
    43	  await loader!.idle();
    44	  loader!.want(ids);
    45	  await Promise.all(ids.map(id => loader!.demand(id)));
    46	  await loader!.idle();
    47	  expect(sound.sitDown()).toBe(true);
    48	  await settle();
    49	  const sources = (id: string) => audio.starts.filter(s => s.buffer === loader!.buffer(id, 0));
    50	  const position = (id: string) => {
    51	    const starts = sources(id);
    52	    expect(starts.length, id).toBe(1);
    53	    const node = starts[0];
    54	    expect(node.reaches(audio.destination)).toBe(true);
    55	    expect(node.stopped).toBeNull();
    56	    expect(node.started?.when).toBe(audio.currentTime);
    57	    const pan = audio.made.find(p => p instanceof FakePanner && node.reaches(p)) as FakePanner;
    58	    expect(pan.panningModel).toBe("HRTF");
    59	    return pan.at;
    60	  };
    61	  return { audio, player: player!, sources, position };
    62	}
    63	
    64	it("carries the one motor back to the table and freezes its release, live and offline", async () => {
    65	  await readTheList();
    66	  const night = startNight({ preset: "night.later", mode: "live", seed: 1987, byHands: true, autoplay: false });
    67	  const { engine } = night, w = engine.world, shop = night.set.shop.engine();
    68	  const hands = scriptedHands(config, tablePort, engine.ctx.random, []);
    69	  const { audio, player, sources, position } = await ear();
    70	  let buys = 0, pinch: number | null = null;
    71	  let side: "left" | "right" = "left";
    72	  night.setSource({
    73	    name: "scripted",
    74	    at(tick, world) {
    75	      const input = hands.at(tick, world);
    76	      if (buys < 2 && world.game.pending?.actor === "You" && world.game.pending.what === "ante") {
    77	        input.presses.push("shop.buy:clippers");
    78	        buys++;
    79	      }
    80	      if (pinch !== null) input.hands[side].pinch = pinch;
    81	      return input;
    82	    },
    83	  });
    84	  const step = (count = 1) => {
    85	    for (let i = 0; i < count; i++) {
    86	      audio.advance(1 / config.clock.tickHz);
    87	      engine.step(1);
    88	      player.sync(w);
    89	    }
    90	  };
    91	  const pairs = () => w.things.list.filter(t => t.kind === "clippers");
    92	  for (let i = 0; i < 6000; i++) {
    93	    step();
    94	    if (w.shop.bought.length === 2 && pairs().length === 2 && pairs().every(t => t.asleep)) break;
    95	  }
    96	  expect(shop.buying.purchaseHistory.map(p => [p.uid, p.itemId, p.priceDollars])).toEqual([
    97	    [first, "clippers", 30], [second, "clippers", 30],
    98	  ]);
    99	  expect(pairs().map(t => t.id)).toEqual([first, second]);
   100	  step(120);
   101	  side = pairs()[1].p[0] < 0 ? "left" : "right";
   102	  const served = [...pairs()[1].p];
  hands.add([{ do: "take", hand: side, thing: second }]);
   103	  step(150);
   104	  expect(w.hands[side].holds).toBe(second);
   105	  pinch = 0;
   106	  step(5);
   107	  expect(sources(motor).length).toBe(0);
   108	  const startTick = w.tick, clock = clockNumbers(config);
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
