// Settled grips are fixtures, not headset reach. The shop itself processes
// the purchases, triggers, shared loop, resets and transfers.
import { expect, it } from "vitest";
import { clockNumbers, config } from "../../src/core/config";
import { createRandom } from "../../src/core/random";
import { emptyWorld, stillInputs, type HandSide } from "../../src/core/world";
import { makeThing } from "../../src/scenes/table/things";
import { shopSystem } from "../../src/shop/system";
import { motorPlace } from "../../src/sound/clipper";
import { createLoader } from "../../src/sound/loader";
import { createPlayer } from "../../src/sound/player";
import { FakeAudio, FakePanner, settle } from "../../src/sound/testing/fake-audio";
import { madeUpSite } from "../../src/sound/testing/night";
import { TAKE_SLICES, worldAt, worldTakeText, parseWorldTake, type WorldTake } from "../../src/capture/worldtake";
// @ts-expect-error JavaScript command
import { soundLogOf, sourceTrackOf } from "../../tools/mix.mjs";

const motor = "clip.buzz", clock = clockNumbers(config);
const sides = ["left", "right"] as const;
function rig() {
  const w = emptyWorld(config, 1987), system = shopSystem({config});
  const ctx = {config, random:createRandom(w.seed), clock};
  system.init(w,ctx);
  const shop = system.engine();
  for (const _ of sides) {
    shop.buyDirect("clippers");
    shop.advanceTicks(10 * clock.tickHz);
  }
  w.tick = shop.tick;
  shop.syncWorld(w);
  const held = (hand: HandSide) => {
    const id = w.shop.bought[hand === "left" ? 0 : 1].uid;
    const t = makeThing(w.things,"clippers",[hand === "left" ? -.31 : .31,.92,.3],{id,owner:"You",data:{bought:id}});
    t.where = "hand";
    t.heldBy = hand;
    Object.assign(w.hands[hand],{holds:id,tracked:true,gripBlend:1});
    return t;
  };
  const pair = {left:held("left"), right:held("right")};
  const drop = (side:HandSide) => {
    w.hands[side].holds = null;
    pair[side].heldBy = null;
    pair[side].where = "air";
  };
  const step = (...trigger:HandSide[]) => {
    const input = stillInputs(w.tick,config);
    for (const side of sides) {
      input.hands[side].tracked = true;
      input.hands[side].pinch = trigger.includes(side) ? 1 : 0;
    }
    system.step(w,input,w.tick,ctx);
    return w.tick++;
  };
  const rows = () => w.sound.events.filter(r=>r.id===motor);
  step();
  return {w,shop,system,ctx,pair,drop,step,rows};
}

for (const a of sides) {
  const b = a === "left" ? "right" : "left";
  it(a+" owns until release, then the surviving pair switches off", () => {
    const {w,pair,step,drop,rows} = rig();
    const since = step(a);
    step();
    step(b);
    expect(w.shop.clipperMotor).toEqual({thing:pair[a].id,since});
    step();
    drop(a);
    step();
    expect(w.shop.clipperMotor).toEqual({thing:pair[b].id,since});
    expect(motorPlace(since,w.tick,w.shop,w.things)).toEqual(pair[b].p);
    step(b);
    expect(w.shop.clipperMotor).toBeUndefined();
    expect(rows().map(r=>[r.action,r.source,r.key])).toEqual([["play","clippers",motor],["stop","clippers",motor]]);
  });

  it(a+" switches off on the same tick the opposite trigger starts", () => {
    const {w,pair,step,rows} = rig();
    const since = step(a);
    step();
    step(a,b);
    expect(w.shop.clipperMotor).toEqual({thing:pair[b].id,since});
    expect(rows().map(r=>r.action)).toEqual(["play"]);
  });
}

it("follows one UID across hands and forgets it on reset", () => {
  const {w,pair,step,drop,system,ctx,rows} = rig();
  const since = step("left");
  drop("right");
  w.hands.left.holds = null;
  w.hands.right.holds = pair.left.id;
  pair.left.heldBy = "right";
  pair.left.p = [.45,.91,.42];
  step();
  expect(motorPlace(since,w.tick,w.shop,w.things)).toEqual(pair.left.p);
  expect(rows()).toHaveLength(1);
  system.init(w,ctx);
  expect(w.shop.clipperMotor).toBeUndefined();
});

it("a script's anonymous play stays anonymous even when a hand then starts a pair", () => {
  const {w,shop,step,rows} = rig();
  shop.useItem({item:"clippers",kind:"switch_on"}, {uid:"bought.1",kind:"clippers",scripted:true});
  step();
  step("right");
  expect(w.shop.clipperMotor).toBeUndefined();
  expect(rows().map(r=>r.source)).toEqual(["clippers"]);
});

// A non-zero absolute anchor. Store only changes, including slice zero on
// pre-roll. Keep original event ticks and the actual sound prefix lengths.
function record(preRoll = false) {
  const {w,step,pair,drop,rows} = rig();
  if (preRoll) step("right");
  const take: WorldTake = {
    format:"vr-poker-world-take",version:1,preset:"night.later",mode:"capture",seed:w.seed,
    startTick:w.tick,ticks:0,clock,autoplay:false,cards:null,line:null,captions:false,script:[],
    slices:Object.fromEntries(TAKE_SLICES.map(s=>[s,[] as [number,unknown][]])) as WorldTake["slices"],
    sound:[],soundCount:[],disturbances:[],standIns:[],
  };
  const last = new Map<string,string>();
  const save = () => {
    const t = take.ticks = w.tick-take.startTick;
    for (const key of TAKE_SLICES) {
      const json = JSON.stringify(w[key]);
      if (last.get(key) !== json) take.slices[key].push([t,JSON.parse(json)]);
      last.set(key,json);
    }
    const count = rows().length;
    if (take.soundCount.at(-1)?.[1] !== count) take.soundCount.push([t,count]);
  };
  save();
  if (!preRoll) { step("right"); save(); }
  pair.right.p = [.5,.9,.3];
  step(); save();
  step("left"); save();
  step(); save();
  drop("right");
  step(); save();
  pair.left.p = [-.55,.93,.3];
  step(); save();
  step(); save();
  drop("left");
  step(); save();
  step(); save();
  take.sound = rows();
  return parseWorldTake(worldTakeText(take));
}

it.each([false,true])("round trips changed-only world slices with pre-roll %s and no future sample", pre => {
  const t = record(pre), original = worldTakeText(t);
  const [row,stop] = soundLogOf(t);
  expect(t.startTick).toBeGreaterThan(100);
  expect(row.tick).toBe(pre ? -1 : 0);
  expect(t.slices.things.length).toBeLessThan(t.ticks+1);
  const make = sourceTrackOf(t), track = make(row);
  const expected = [row.at,[.5,.9,.3],[.5,.9,.3],[.5,.9,.3],[-.31,.92,.3],[-.55,.93,.3]];
  if (!pre) expect(track.at(0,stop.tick)).toEqual(row.at);
  expected.forEach((at,index) => {
    const i = index + (pre ? 0 : 1), state = worldAt(t,i);
    expect(state.shop.clipperMotor?.since).toBe(t.sound[0].tick);
    expect(state.sound.events[0].tick).toBe(t.sound[0].tick);
    expect(track.at(i,stop.tick)).toEqual(at);
  });
  expect(track.at(t.ticks,stop.tick)).toEqual(expected.at(-1));
  expect(make(row).at(t.ticks,stop.tick)).toEqual(expected.at(-1));
  expect(worldTakeText(t)).toBe(original);
  expect(worldTakeText(record(pre))).toBe(original);
});

it("refuses missing, old, ambiguous, invalid and unrelated records", () => {
  const t = record(), [row] = soundLogOf(t), make = sourceTrackOf(t);
  for (const patch of [{key:"other"},{source:"thing:bought.2"},{action:"set"},{loop:false},
    {id:"clip.cut"},{kind:"line"},{at:null},{tick:0.5}]) expect(make({...row,...patch})).toBeNull();
  for (const shop of [undefined,[],[[0,{}]],[[0,null],[1],[3,{}]],[[0,{}],[3,{}],[1,{}]]])
    expect(sourceTrackOf({...t,slices:{...t.slices,shop}})(row)).toBeNull();
  expect(sourceTrackOf({...t,startTick:0})(row)).toBeNull();
  const stale = structuredClone(t);
  stale.slices.shop = [[0,worldAt(t,0).shop],[1,worldAt(t,1).shop],[3,worldAt(t,0).shop],[4,worldAt(t,5).shop]];
  const expired = sourceTrackOf(stale)(row);
  expect(expired.at(2,8)).toEqual([.5,.9,.3]);
  expect(expired.at(6,8)).toEqual([.5,.9,.3]);
  const w = worldAt(t,2), since = t.sound[0].tick;
  const owner = w.things.list.find(x=>x.id==="bought.2")!;
  const at = () => motorPlace(since,w.tick,w.shop,w.things);
  expect(at()).toEqual(owner.p);
  w.things.list.push(structuredClone(owner));
  expect(at()).toBeNull();
  w.things.list.pop();
  w.shop.bought.push({...w.shop.bought[1]});
  expect(at()).toBeNull();
  w.shop.bought.pop();
  for (const change of [{kind:"lighter"},{where:"away"},{heldBy:null},{p:[0,NaN,0]},
    {data:{bought:"bought.1"}},{data:{bought:owner.id,broken:true}}]) {
    const before = {...owner};
    Object.assign(owner,change);
    expect(at()).toBeNull();
    Object.assign(owner,before);
  }
  expect(motorPlace(since+1,w.tick,w.shop,w.things)).toBeNull();
  expect(motorPlace(since,since,w.shop,w.things)).toBeNull();
  const track = make(row);
  expect(track.at(2,3)).toEqual(owner.p);
  expect(track.at(t.ticks,3)).toEqual(owner.p);
});

it("moves a live panner to the survivor but never moves a fading voice to a restart", async () => {
  const site = madeUpSite({sounds:[motor],lines:[],music:[]});
  const audio = new FakeAudio();
  const loader = createLoader({fetchBytes:site.fetchBytes,decode:b=>audio.decodeAudioData(b),log:()=>{},now:()=>0});
  loader.begin();
  for (let i=0;i<40;i++) await settle();
  await loader.demand(motor);
  const player = createPlayer({audio,loader,config,clock});
  await player.resume();
  const {w,step,pair,rows} = rig();
  const sync = (...s:HandSide[]) => {
    step(...s);
    audio.advance(1/clock.tickHz);
    player.sync(w);
  };
  sync("right");
  const voices = () => audio.starts.filter(s=>s.buffer===loader.buffer(motor,0));
  const pan = (i:number) => audio.made.find(p=>p instanceof FakePanner && voices()[i].reaches(p)) as FakePanner;
  const first = pan(0);
  expect(first.at).toEqual(pair.right.p);
  sync();
  sync("left");
  expect(first.at).toEqual(pair.right.p);
  sync();
  sync("right");
  expect(first.at).toEqual(pair.left.p);
  sync();
  sync("left");
  expect(voices()).toHaveLength(1);
  expect(voices()[0].stopped).toBeCloseTo(audio.currentTime+rows()[1].fadeTicks/clock.tickHz,6);
  sync("right");
  expect(voices()).toHaveLength(2);
  expect(pan(1).at).toEqual(pair.right.p);
  expect(first.at).toEqual(pair.left.p);
  expect(rows().map(r=>r.action)).toEqual(["play","stop","play"]);
});
