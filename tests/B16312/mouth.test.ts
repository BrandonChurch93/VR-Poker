import { readFileSync } from "node:fs";
import { beforeAll, expect, it } from "vitest";
import { startNight } from "../../src/capture/worldtake";
import { config, clockNumbers } from "../../src/core/config";
import { emptyWorld, type SoundEvent, type Vec3 } from "../../src/core/world";
import { finiteMouth, speakerOfLine } from "../../src/sound/line-mouth";
import type { Manifest } from "../../src/sound/manifest";
import { createPlayer } from "../../src/sound/player";
import { FakeAudio, FakeBuffer, FakePanner } from "../../src/sound/testing/fake-audio";
import { readTheList } from "../../src/sound/testing/listread";

const hz = config.clock.tickHz;
const list: Manifest = JSON.parse(readFileSync("public/audio/manifest.json","utf8"));
beforeAll(async () => { await readTheList(); });

// Shipped Opus granule lengths, no sound output. Observe the connected graph BEFORE start.
class Ear extends FakeAudio {
  readonly first: (Vec3 | undefined)[] = [];
  override createBufferSource() {
    const s = super.createBufferSource(), start = s.start.bind(s);
    s.start = (when = 0, offset = 0) => {
      const pan = this.made.find((p): p is FakePanner => p instanceof FakePanner && s.reaches(p));
      this.first.push(pan?.at);
      start(when, offset);
    };
    return s;
  }
  pan(i = 0) {
    return this.made.find((n): n is FakePanner =>
      n instanceof FakePanner && this.starts[i].reaches(n) && n.reaches(this.destination))!;
  }
}

async function setup() {
  const audio = new Ear(), buffers = new Map<string, FakeBuffer>(), held = new Set<string>();
  const player = createPlayer({audio, config, clock:clockNumbers(), loader:{
    want() {}, release() {},
    pieces: id => list.items[id]?.pieces ?? [],
    fileState: id => held.has(id) ? "waiting" : "loaded",
    buffer(id, index = 0) {
      if (held.has(id)) return undefined;
      const path = list.items[id].pieces[index].file;
      if (!buffers.has(path)) {
        const bytes = readFileSync("public/audio/opus/"+path+".ogg");
        const head = bytes.indexOf("OpusHead"), end = bytes.lastIndexOf("OggS");
        if (head < 0 || end <= head) throw Error(path);
        const n = Number(bytes.readBigUInt64LE(end+6)) - bytes.readUInt16LE(head+10);
        buffers.set(path,new FakeBuffer(bytes[head+9],n,48000,"opus"));
      }
      return buffers.get(path);
    },
  }});
  await player.resume();
  const w = emptyWorld(config,1987,"live");
  const sync = (mouth?:Vec3, ...rows:SoundEvent[]) => {
    w.men.Sal.headDrawn = {p:[3,4,5], q:[0,0,0,1], halfM:[1,1,1], radiusM:1,
      mouth, next:{p:[3,4,5], q:[0,0,0,1], mouth:[4,5,6]}};
    w.sound.events.push(...rows);
    w.tick++;
    audio.currentTime = (w.tick-1)/hz;
    const log = JSON.stringify(w.sound.events);
    player.sync(w);
    expect(JSON.stringify(w.sound.events)).toBe(log);
  };
  return {audio,player,held,w,sync};
}

const at: Vec3 = [0,1,-0.6], a:Vec3 = [0.1,1.2,-0.4], b:Vec3 = [-0.1,1.1,-0.5];
const row = (change:Partial<SoundEvent> = {}):SoundEvent => ({
  action:"play", kind:"line", id:"A1.01", tick:0, at, key:"line:Sal", source:"Sal.mouth",
  gain:1, rate:1, take:0, offsetTicks:0, fadeTicks:0, loop:false, ...change,
});

it("accepts exactly three own finite numbers and matching placed speech", () => {
  for (const p of [undefined,null,[],[1,2],[1,2,3,4],new Array(3),[1,,3],[1,"2",3],[Infinity,2,3],[1,2,NaN]]) {
    expect(finiteMouth(p)).toBe(false);
    expect(speakerOfLine(row({at:p as Vec3}))).toBeNull();
  }
  for (const man of ["Sal","Donnie","Vince"])
    expect(speakerOfLine(row({key:"line:"+man,source:man+".mouth"}))).toBe(man);
  for (const bad of [row({silent:true}),row({action:"stop"}),row({action:"set"}),row({kind:"music"}),
    row({key:null}),row({key:"line:Vince"}),row({loop:true}),row({loop:undefined}),
    row({key:"line:Bob",source:"Bob.mouth"}),row({source:"Sal.mouth.extra"})])
    expect(speakerOfLine(bad)).toBeNull();
});

it("follows the real post-step live getter from the first to last file tick without touching the night",async () => {
  const {engine} = startNight({preset:"night.first",mode:"live",seed:1987});
  const {audio,player} = await setup();
  const w = engine.world;
  let r: SoundEvent | undefined;
  while (!r && w.tick<600) {
    engine.step(1);
    r = w.sound.events.find(e=>speakerOfLine(e)!==null);
  }
  if (!r) throw Error("no placed live speech");
  expect(w.tick).toBe(r.tick+1);
  const man = speakerOfLine(r)!;
  expect(Object.getOwnPropertyDescriptor(w.men[man],"headDrawn")?.enumerable).toBe(false);
  const events = [r], from = w.tick;
  let gap = 0, movement = 0, first!:Vec3, ticks = 0;
  do {
    const before = JSON.stringify([w.sound,w.men,w.talk]);
    // Isolate the unchanged event, not the head. The engine retains its original world/log.
    player.sync({...w,sound:{events}});
    const mouth = w.men[man].headDrawn!.mouth!;
    if (!ticks) first = [...mouth];
    expect(JSON.stringify([w.sound,w.men,w.talk])).toBe(before);
    const pan = audio.pan();
    gap = Math.max(gap, Math.hypot(...pan.at.map((v,i)=>v-mouth[i])));
    movement = Math.max(movement,Math.hypot(...first.map((v,i)=>v-mouth[i])));
    expect(player.sounding()).toEqual([r.key]);
    ticks++;
    audio.currentTime = ticks/hz;
    engine.step(1);
  } while (audio.currentTime < audio.starts[0].buffer!.duration);
  player.sync({...w,sound:{events}});
  expect(player.sounding()).toEqual([]);
  expect(audio.starts).toHaveLength(1);
  expect(player.stats()).toMatchObject({started:1,playing:0,late:0,notLoaded:0});
  console.info(JSON.stringify({id:r.id,man,from,through:from+ticks-1,ticks,maxGapMm:gap*1000,maxFromFirstMm:movement*1000}));
  expect(movement).toBeGreaterThan(0.001);
  expect(gap).toBe(0);
  expect(audio.first).toEqual([first]);
});

it("places before start and leaves loose replacement and cut tails where last heard",async () => {
  const {audio,sync,player} = await setup();
  sync(a,row());
  const old = audio.pan();
  sync(b,row({id:"D2.01",tick:1}));
  const current = audio.pan(1);
  const afterReplace = old.at;
  sync(a,row({id:"D2.01",tick:2,action:"stop",at:null,source:null,fadeTicks:8}));
  expect(audio.first).toEqual([a,b]);
  expect(afterReplace).toEqual(a);
  expect(current.at).toEqual(b);
  expect(player.sounding()).toEqual([]);
  expect(audio.starts).toHaveLength(2);
});

it("uses current position at held decode, not a delayed pose or offset",async () => {
  const {sync,held,audio,player} = await setup();
  held.add("A1.01");
  sync(a,row());
  expect(player.stats().waitingForFile).toBe(1);
  held.clear();
  sync(b);
  expect(audio.starts[0].started?.offset).toBe(0);
  expect(audio.first).toEqual([b]);
  sync(a);
  expect(audio.pan().at).toEqual(a);
});

it("keeps row then last valid through gaps, returns to tracking, honors explicit placement",async () => {
  const {sync,audio} = await setup();
  sync(undefined,row());
  expect(audio.first).toEqual([at]);
  sync(a);
  sync([NaN,1,2]);
  expect(audio.pan().at).toEqual(a);
  sync(undefined);
  expect(audio.pan().at).toEqual(a);
  sync(b,row({action:"set",tick:4,gain:0.6,at:null,source:null}));
  expect(audio.pan().at).toEqual(b);
  sync(a,row({action:"set",tick:5,at,source:null}));
  sync(b);
  expect(audio.pan().at).toEqual(at);
});

it("does not redirect mismatches, wordless sounds or unplaced lines",async () => {
  const {sync,audio} = await setup();
  sync(a,row({key:"line:Donnie"}),row({key:"wordless:Sal",kind:"sound"}),row({at:null}));
  sync(b);
  expect(audio.first).toEqual([at,at,undefined]);
  expect(audio.pan(0).at).toEqual(at);
  expect(audio.pan(1).at).toEqual(at);
});
