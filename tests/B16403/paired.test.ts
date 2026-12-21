import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { it, expect } from "vitest";
import type { World, SoundEvent, System, Thing, Vec3 } from "../../src/core/world";
import type { GameEvent, SeatName } from "../../src/game/events";
import type { Manifest } from "../../src/sound/manifest";
import type { WorldTake } from "../../src/capture/worldtake";
import { captureWithRakes, rakeTracksFor, type RakeCompanion } from "../../src/capture/rake-track";
import { FakeAudio, FakePanner, fakeFile } from "../../src/sound/testing/fake-audio";
import { config, clockNumbers } from "../../src/core/config";
import { TUNING } from "../../src/sound/tuning";
// @ts-expect-error The actual CLI exports plain JavaScript, without declarations.
import { sourceTrackOf, soundLogOf } from "../../tools/mix.mjs";
// @ts-expect-error Stock mixer DSP, not a mock.
import { renderMix, RATE, placeOf } from "../../tools/lib/mixer.mjs";

const id = "money.rake", clock = clockNumbers(), hz = clock.tickHz, per = RATE / hz;
const pieces = (JSON.parse(readFileSync("public/audio/manifest.json", "utf8")) as Manifest).items[id].pieces;
const rig = createHash("sha256").update(readFileSync("public/assets/men/sal-body.rough.glb"))
  .update(readFileSync("config/showcase.json")).update(readFileSync("src/scenes/sal/built/handsteps.ts")).digest("hex");
const hash = (s: string) => createHash("sha256").update(s).digest("hex");
const dist = (a: Vec3, b: Vec3) => Math.hypot(a[0]-b[0], a[1]-b[1], a[2]-b[2]);
const copy = <T,>(x: T): T => JSON.parse(JSON.stringify(x));
const log = (label: string, data: unknown) => console.log(label, JSON.stringify(data));
const seed = 16403;

// Two actual module graphs, the first an OID-checked export of the immutable
// base. No module replacement, no mock of the systems or player.
async function load(base: boolean) {
  const read = (file: string) => import(/* @vite-ignore */ resolve(base ? "out/base/src" : "src", file + ".ts"));
  return {
    take: await read("capture/worldtake") as typeof import("../../src/capture/worldtake"),
    systems: await read("core/systems") as typeof import("../../src/core/systems"),
    engine: await read("core/engine") as typeof import("../../src/core/engine"),
    table: await read("scenes/table/index") as typeof import("../../src/scenes/table"),
    money: await read("scenes/table/money") as typeof import("../../src/scenes/table/money"),
    steps: await read("scenes/table/handsteps") as typeof import("../../src/scenes/table/handsteps"),
    cards: await read("scenes/table/cards") as typeof import("../../src/scenes/table/cards"),
    move: await read("scenes/table/onmove") as typeof import("../../src/scenes/table/onmove"),
    body: await read("scenes/sal/built/testing") as typeof import("../../src/scenes/sal/built/testing"),
    seat: await read("scenes/sal/built/man") as typeof import("../../src/scenes/sal/built/man"),
    giver: await read("scenes/sal/built/handsteps") as typeof import("../../src/scenes/sal/built/handsteps"),
    player: await read("sound/player") as typeof import("../../src/sound/player"),
    list: await read("sound/testing/listread") as typeof import("../../src/sound/testing/listread"),
  };
}
type Lib = Awaited<ReturnType<typeof load>>;
type Case = "push" | "pull" | "split" | "loss" | "ownership" | "gone" | "preset";

// Independent live and capture worlds. In directed cases only the announcement
// and action are supplied. Real payout, stamping, path stepping and sound.
function directed(m: Lib, kind: Case, mode: "capture" | "live") {
  m.steps.forgetSteps();
  const first = 200, since = first + 3;
  const to: SeatName[] = kind === "pull" ? ["Sal"] : kind === "split" ? ["Vince", "You"] : ["You"];
  let stacks: Thing[] = [];
  let removed = -1;
  const script: System = { slot: "game", name: "paired",
    init(w) {
      for (const s of ["You", "Vince", "Donnie", "Sal"] as const) {
        m.money.makeMoney(w.things, s, 6, 0);
        m.money.pushToPot(w.things, s, 2, 1, clock);
      }
      stacks = m.money.potOf(w.things);
    },
    step(w, _input, t) {
      w.game.happenings = t === first - 1 ? [{kind:"pot_pushed", tick:t, hand:1, to} as GameEvent] : [];
      if (t === since) Object.assign(w.men.Sal, {action: kind === "pull" ? "pull in the pot" : "push the pot",
        actionSince:t, actionUntil:t+160, variant:0, args:kind === "pull" ? [] : to});
      m.steps.stampMen(w.things.list, w.men, t, hz, hz / clock.puppetStepHz);
      m.cards.stepPaths(w.things, t);
      if (kind === "loss" && t === since + 44 + 17) stacks[0].heldBy = "left";
      if (kind === "loss" && t === since + 44 + 18) stacks[0].heldBy = null;
      if (kind === "ownership" && t === since + 44 + 17) stacks[0].owner = "Vince";
      if (kind === "ownership" && t === since + 44 + 18) stacks[0].owner = "You";
      if (kind === "gone" && t === since + 44 + 17) {
        removed = w.things.list.indexOf(stacks[0]);
        if (removed < 0) throw Error("missing source before disappearance");
        w.things.list.splice(removed,1);
      }
      if (kind === "gone" && t === since + 44 + 18) w.things.list.splice(removed,0,stacks[0]);
    }
  };
  const sound = m.systems.makeSystems().systems.find(s => s.name === "sound")!;
  const engine = m.engine.createEngine({seed, mode, config, systems:[script, m.table.showsSystem, sound]});
  engine.step(first - 4);
  return engine;
}

function record(m: Lib, kind: Case) {
  if (kind === "preset") return m.take.makeWorldTake({preset:"hand.pot", seed, ticks:136});
  const e = directed(m, kind, "capture"), w = e.world;
  const take: WorldTake = {format:"vr-poker-world-take", version:1, mode:"capture", seed,
    preset:"B16403", clock, ticks:136, startTick:w.tick, sound:[], soundCount:[], script:[],
    slices:{game:[],things:[],hands:[],men:[],room:[],talk:[],shop:[],ui:[]},
    autoplay:false, cards:null, line:null, captions:false, disturbances:[], standIns:[]};
  const prev = new Map<string, string>();
  for (let t = 0; t <= take.ticks; t++) {
    if (t) e.step(1);
    for (const key of m.take.TAKE_SLICES) {
      const text = JSON.stringify(w[key]);
      if (prev.get(key) !== text) {
        prev.set(key,text);
        take.slices[key].push([t, JSON.parse(text)]);
      }
    }
    if (take.soundCount.at(-1)?.[1] !== w.sound.events.length) take.soundCount.push([t,w.sound.events.length]);
    if (w.game.happenings.some(h => h.kind === "pot_pushed")) take.disturbances.push({tick:t,what:"pot_pushed"});
  }
  take.sound = copy(w.sound.events);
  return take;
}

// Independent oracle: difference fully drawn centers of the same IDs, not
// transaction destinations, step markers, a seat or the adapter's own output.
function oracle(m: Lib, take: WorldTake, r: SoundEvent, kind: Case) {
  const positions: Vec3[] = [];
  const first = take.startTick + (kind === "preset" ? 0 : 4);
  const before = new Map<string, Vec3>();
  let last = r.at!, closed = kind === "split";
  for (let i = r.tick; i <= take.ticks; i++) {
    const w = m.take.worldAt(take, i);
    const group = w.things.list.filter(t => t.data.mvFirst === first && t.data.mvKind === "pot");
    if (i === r.tick) log("COHORT", {kind, first, action:group[0]?.data.mvAction, ids:group.map(t=>t.id)});
    if (!group.length || (before.size > 0 && before.size !== group.length) ||
        group.some(t => t.heldBy !== null || t.data.mvCut !== null || t.owner !== group[0].owner)) closed = true;
    const moving: Vec3[] = [];
    if (!closed) for (const t of group) {
      const pose = m.move.drawnOnMove(w,t,w.tick);
      const p = pose?.p ?? t.p;
      const old = before.get(t.id);
      if (!pose?.hidden && old && dist(old,p) > 1e-6) moving.push(p);
      before.set(t.id,[...p]);
    }
    if (moving.length) last = [0,1,2].map(i => moving.reduce((s,v) => s+v[i],0)/moving.length) as Vec3;
    if (i > r.tick) positions.push([...last]);
  }
  return positions;
}

async function liveRead(m: Lib, kind: Case, take: WorldTake, row: SoundEvent, expected: Vec3[]) {
  const e = kind === "preset" ? m.take.startNight({preset:"hand.pot",seed,mode:"live"}).engine : directed(m,kind,"live");
  const delay = kind === "pull" ? 12 : 0;
  const audio = new FakeAudio();
  const buffers = await Promise.all(pieces.map(p=>audio.decodeAudioData(fakeFile("opus",p.seconds,2))));
  let ready = !delay;
  const player = m.player.createPlayer({audio,clock,config,loader:{
    want(){}, release(){}, async demand(){},
    buffer:(name,n=0)=>name===id && ready ? buffers[n] : undefined,
    pieces:name=>name===id ? pieces : [],
    fileState:name=>name===id ? (ready ? "loaded":"waiting"):"absent"
  }});
  await player.resume();
  const w = e.world;
  expect(w.tick).toBe(take.startTick);
  player.sync(w);
  const draw = (n:number) => {e.step(n); audio.advance(n/hz); player.sync(w);};
  draw(row.tick+1);
  const actual = w.sound.events.find(v=>v.id===id && v.tick>=take.startTick);
  expect(actual).toEqual({...row,tick:row.tick+take.startTick});
  if (delay) { expect(audio.starts.length).toBe(0); ready=true; draw(delay); }
  const src = audio.starts.find(v => buffers.some(b=>v.buffer===b));
  expect(src?.started?.offset).toBe(0);
  const pan = audio.made.find((p):p is FakePanner => p instanceof FakePanner && !!src?.reaches(p));
  expect(pan).toBeDefined();
  let worst = 0;
  // No sync at +17 or +18: the one-state detachment is between draws.
  for (const elapsed of [delay,14,16,21,26,33,42,51,65,76]) {
    draw(take.startTick+row.tick+1+elapsed-w.tick);
    const err = dist(pan!.at,expected[elapsed]);
    log("LIVE",{kind,elapsed,tick:w.tick,at:pan!.at,want:expected[elapsed],err});
    worst = Math.max(worst,err);
  }
  expect(w.sound.events.find(r=>r===actual)).toEqual({...row,tick:row.tick+take.startTick});
  return worst;
}

async function mixerRead(take: WorldTake, data: RakeCompanion | null, row: SoundEvent, expected: Vec3[], kind: Case) {
  const checked = performance.now();
  const track = await rakeTracksFor(take, data, rig);
  const validatedMs = performance.now()-checked;
  // This is the proposed call site. Stock sourceTrackOf is unmodified.
  const ordinary = sourceTrackOf(take,config);
  const trackOf = (r:SoundEvent) => track(r) ?? ordinary?.(r);
  expect(ordinary?.(row)).toBeNull();
  expect((await rakeTracksFor(take,data,"0".repeat(64)))(row)).toBeNull();
  if (data && kind==="push") {
    expect((await rakeTracksFor({...take,clock:{...take.clock,tickHz:hz+1}},data,rig))(row)).toBeNull();
    expect((await rakeTracksFor({...take,seed:take.seed+1},data,rig))(row)).toBeNull();
    const stale = copy(data);
    stale.plays[0].ids[0] = "other stack";
    expect((await rakeTracksFor(take,stale,rig))(row)).toBeNull();
  }
  expect(track({...row,take:row.take+1})).toBeNull();
  const start = performance.now();
  const path = trackOf(row);
  const at = (i:number):Vec3 => path?.at(row.tick+i,null) ?? row.at!;
  const worst = Math.max(...expected.map((p,i)=>dist(p,at(i))));
  const seek = [...at(22)];
  if (path) {
    at(22)[0] = 777;
    at(54); at(1);
    expect(at(22)).toEqual(seek);
  }
  const lookupMs = performance.now()-start;
  const samples = new Float32Array(RATE*2);
  for(let n=0;n<samples.length;n+=per) samples[n] = 0.125;
  const head:Vec3 = [0.32,1.22,0.61];
  const begin = performance.now();
  const mix = renderMix({events:[row], ticks:take.ticks, tickHz:hz, mix:config.mix,
    trackOf, listed:()=>pieces[row.take], load:()=>samples, reverb:false, listener:()=>head,
    referenceDistanceM:TUNING.pannerRefDistanceM, noPlace:"page"});
  const mixMs = performance.now()-begin;
  let ear = 0;
  for (const i of [2,9,16,25,36,52,68,76]) {
    const n = (row.tick+i)*per;
    const l = mix.left[n], r = mix.right[n], norm = Math.hypot(l,r);
    expect(norm).toBeGreaterThan(0);
    const p = placeOf(expected[i],head,TUNING.pannerRefDistanceM,"page");
    ear = Math.max(ear,Math.abs(l/norm-p.left),Math.abs(r/norm-p.right));
    log("DSP",{kind,i,n,l,r,at:at(i),want:expected[i],left:l/norm,expectedLeft:p.left});
  }
  return {worst,ear,validatedMs,lookupMs,mixMs,keys:data?.plays[0]?.keys.length ?? 0};
}

const receipts = new Map<string,string>();
for (const base of [true,false]) {
  const label = base ? "06cfc295" : "candidate";
  for (const kind of ["push","pull","split","loss","ownership","gone","preset"] as const) {
    it(label+" paired "+kind,async()=>{
      const m = await load(base);
      if (kind==="push") {
        log("LIST",(await m.list.readTheList()).said);
        const sal = await m.body.joinFromDisk("rough");
        m.seat.seatSal(sal,config);
        m.giver.registerSalHandSteps(sal,config);
      }
      expect(m.steps.hasGiver("Sal")).toBe(true);
      let made = 0, before = "";
      const make = () => {
        const take = record(m,kind);
        before = hash(m.take.worldTakeText(take));
        made = performance.now();
        return take;
      };
      const result = base ? {take:make(),companion:null} : await captureWithRakes(make,rig);
      const recordMs = performance.now()-made;
      const text = m.take.worldTakeText(result.take);
      const digest = hash(text);
      expect(digest).toBe(before);
      if (base) receipts.set(kind,digest);
      else expect.soft(digest).toBe(receipts.get(kind));
      const take = m.take.parseWorldTake(text), companion = copy(result.companion);
      const rows: SoundEvent[] = soundLogOf(take).filter((r:SoundEvent)=>r.id===id && r.tick>=0);
      log("TAKE",{label,kind,seed:take.seed,start:take.startTick,bytes:Buffer.byteLength(text),
        digest,sound:hash(JSON.stringify(take.sound)),rows,recordMs,companionBytes:companion?Buffer.byteLength(JSON.stringify(companion)):0});
      expect(rows).toHaveLength(1);
      const row = rows[0];
      const expected = oracle(m,take,row,kind);
      expect(expected.length).toBeGreaterThan(76);
      const dsp = await mixerRead(take,companion,row,expected,kind);
      log("OFFLINE",{label,kind,...dsp});
      expect(m.take.worldTakeText(take)===text).toBe(true);
      const live = await liveRead(m,kind,take,row,expected);
      log("PAIR",{label,kind,live,...dsp});
      if (base && kind!=="split") {
        expect.soft(live).toBeGreaterThan(0.001);
        expect.soft(dsp.worst).toBeGreaterThan(0.001);
        expect.soft(dsp.ear).toBeGreaterThan(0.00001);
      } else {
        expect.soft(live).toBeLessThan(1e-9);
        expect.soft(dsp.worst).toBeLessThan(1e-9);
        expect.soft(dsp.ear).toBeLessThan(1e-6);
        expect.soft(!!companion).toBe(kind!=="split");
      }
    }, 180000);
  }
}
