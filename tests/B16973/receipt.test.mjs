import { expect, it, vi } from "vitest";
import { createHash } from "node:crypto";
import { readFileSync, realpathSync } from "node:fs";
import { join } from "node:path";
import { TAKE_SLICES, worldTakeText, parseWorldTake } from "../../src/capture/worldtake";
import { clockNumbers, config as cfg } from "../../src/core/config";
import { emptyWorld } from "../../src/core/world";
import { giveActFile, forgetActFiles } from "../../src/faces/acts";
import { readPerformance } from "../../src/faces/performance";
import { allowedGestures } from "../../src/sound/gesture-approval";
import { createPlayer } from "../../src/sound/player";
import { FakeAudio, FakeBuffer } from "../../src/sound/testing/fake-audio";
import { prepareBurstWindows } from "../../src/sound/wordless-bursts";
import { decode } from "../../pipeline/sound/lib/files.mjs";
import { gesturePlan } from "../../tools/lib/gesture-plan.mjs";
import { recordTriggers, receiptReader, receiptPlan } from "../../tools/lib/gesture-receipt.mjs";

// Test-only proposal as in B16966. No playback route obtains permission
// from the receipt. The ordinary plan's file verification stays in force.
const stage = vi.hoisted(() => ({}));
vi.mock("../../src/sound/gesture-approval", async original => {
  const real = await original();
  return { ...real, allowedGestures: (list, cuts) => real.allowedGestures(list, cuts ?? stage.cuts) };
});
const digest = b => createHash("sha256").update(b).digest("hex");
const id = "F1.43", startTick = 100, ticks = 28, seed = 16973, preset = "test", clock = clockNumbers(cfg);
const head = {p:[0,1,0], q:[0,0,0,1], mouth:[0,1,-.5], halfM:[.1,.1,.1], radiusM:.1};
const makeWorld = () => {
  const w = emptyWorld(cfg,seed,"live",preset);
  w.tick = startTick;
  w.ui.screen = "seated";
  w.game.started = true;
  w.men.Donnie.headDrawn = head;
  return w;
};

// Controlled witness markers, not a gameplay sample. Each spans three
// states so a late retry would still find the original witness on screen.
function mark(w) {
  const since = [103,109,115,121].find(t => t <= w.tick && w.tick < t+3);
  w.men.Donnie.witness = since ? {id,since} : null;
}
function stock() {
  const w = makeWorld(), slices = Object.fromEntries(TAKE_SLICES.map(k => [k,[]]));
  for (let i=0; i<=ticks; i++) {
    w.tick = startTick+i;
    mark(w);
    for (const k of TAKE_SLICES) slices[k].push([i,JSON.parse(JSON.stringify(w[k]))]);
  }
  return parseWorldTake(worldTakeText({format:"vr-poker-world-take", version:1, mode:"capture",
    preset, seed, clock, startTick, ticks, slices, sound:[], soundCount:[[0,0]]}));
}
async function play(list,reader,observer) {
  const w = makeWorld(), audio = new FakeAudio(), starts = [], attempts = [];
  const buffer = new FakeBuffer(1,30240,48000);
  const loader = { pieces:k => list.items[k]?.pieces ?? [], fileState:() => "loaded",
    buffer() {
      attempts.push(w.tick);
      // A claim without an attach: the loader lost its buffer after the probe.
      return observer && w.tick === 115 ? undefined : buffer;
    }, want(){}, release(){} };
  const player = createPlayer({audio, config:cfg, clock, loader, canResumeBed:() => true});
  await player.resume();
  for (let i=0; i<=ticks; i++) {
    if (i) {
      audio.advance(1/60);
      reader.step(w);
      w.tick++;
    }
    mark(w);
    observer?.observe(w);
    if (observer && w.tick === 104) observer.decoded(w,id);
    if (observer && w.tick === 109) continue;
    const before = audio.starts.length;
    player.sync(w,reader);
    player.sync(w,reader);
    for (const s of audio.starts.slice(before)) if (s.buffer === buffer) starts.push(w.tick);
  }
  expect(w.sound.events).toEqual([]);
  return {starts,attempts};
}

it.skipIf(!process.env.B16922_ROOT)("persists only actual attachments; warm dense replay cannot promote a miss", async () => {
  const base = realpathSync(process.env.B16922_ROOT);
  expect(base.startsWith(realpathSync("out/work")+"/")).toBe(true);
  const read = path => readFileSync(join(base,path));
  expect(digest(read("receipt.json"))).toBe("a73228d5d1e6109c0f36112b593794d7e7b04a1a79eca411111fc53e6f804ed1");
  const {proposal,output,pulse} = JSON.parse(read("receipt.json"));
  expect(digest(read("public/audio/manifest.json"))).toBe(output["public/audio/manifest.json"]);
  const raw = JSON.parse(read("public/audio/manifest.json"));
  const list = {items:raw.items, sets:raw.sets, facts:new Map(raw.record.voice.map(r => [r.id,r]))};
  const windows = await prepareBurstWindows([proposal],output,read);
  const file = join(base,"public/audio/opus/voice/"+pulse+".ogg");
  const input = {file, road:{road:"shipped"}, samples:decode(file).mono};
  const take = stock(), bytes = worldTakeText(take);
  const options = {take,cfg,list,windows,loaded:() => true};
  const offline = {...options,events:[],base,shipped:true,inputOf:() => input,history:t =>
    t.mode === "capture" && !t.sound.length && TAKE_SLICES.every(k => t.slices[k].length === t.ticks+1),
    drawnHead:{Donnie:() => head}};
  expect(recordTriggers(options)).toBeUndefined();
  try {
    stage.cuts = [proposal];
    giveActFile(readPerformance(JSON.parse(read("public/faces/F1.43.json"))));
    let now;
    const rec = recordTriggers({...options,loaded:() => now !== 103});
    const observe = w => { now = w.tick; rec.observe(w); };
    const initial = await play(list,rec.reader,{...rec,observe});
    expect(initial.attempts).toContain(115);
    expect(initial.starts).toEqual([121]);
    const {text,pin} = rec.finish(take);
    const parsed = JSON.parse(text);
    expect(parsed.starts).toEqual([[121,id,"voice/"+pulse]]);
    expect(parsed.skipped).toEqual([[109,109]]);
    expect(parsed.cold).toEqual([[103,id,104]]);
    expect(parsed.take).toBe(digest(bytes));
    const stamps = plan => plan.map(v => v.startTick+startTick+1);
    const dense = gesturePlan({...offline,scope:"table",take:{...take,speechReservations:parsed.queues}});
    expect(stamps(dense)).toEqual([103,109,115,121]);
    const exact = receiptPlan(offline,text,pin);
    expect(stamps(exact)).toEqual(initial.starts);
    expect((await play(list,receiptReader(options,text,pin))).starts).toEqual(initial.starts);
    expect((await play(list,receiptReader({...options,loaded:() => false},text,pin))).starts).toEqual([]);
    expect(receiptPlan({...offline,inputOf:() => undefined},text,pin)).toEqual([]);
    expect(receiptPlan({...offline,windows:undefined},text,pin)).toEqual([]);
    for (const [other,body,expected] of [
      [{...take,seed:seed+1},text,pin], [take,text+" ",pin], [take,text,undefined],
      [take,JSON.stringify({...parsed,starts:[[103,id,"voice/"+pulse]]}),pin],
    ]) {
      expect(receiptReader({...options,take:other},body,expected)).toBeUndefined();
      expect(receiptPlan({...offline,take:other},body,expected)).toEqual([]);
    }
    const bad = JSON.stringify({...parsed,starts:[...parsed.starts,...parsed.starts]});
    expect(receiptReader(options,bad,digest(bad))).toBeUndefined();
    expect(receiptPlan(offline,bad,digest(bad))).toEqual([]);
    expect(worldTakeText(take)).toBe(bytes);
    expect(Object.hasOwn(take,"speechReservations")).toBe(false);
    stage.cuts = undefined;
    expect(allowedGestures(list)).toEqual([]);
    expect(receiptReader(options,text,pin)).toBeUndefined();
    expect(receiptPlan(offline,text,pin)).toEqual([]);
    console.log({initial, cold:parsed.cold, skipped:parsed.skipped, dense:stamps(dense), exact:stamps(exact)});
  } finally { stage.cuts = undefined; forgetActFiles(); }
});
