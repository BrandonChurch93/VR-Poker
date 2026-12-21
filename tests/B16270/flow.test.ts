import { createHash } from "node:crypto";
import { expect, it } from "vitest";
import { config, clockNumbers } from "../../src/core/config";
import { createRandom } from "../../src/core/random";
import { emptyWorld, type Thing, type World } from "../../src/core/world";
import { stepLiquids } from "../../src/scenes/table/glass";
import { lostByLean, stepPours } from "../../src/scenes/table/pour";
import { hold } from "../../src/scenes/table/queries";
import { makeThing } from "../../src/scenes/table/things";
import { POUR, stepPour } from "../../src/sound/things";
import { servedPair } from "../both-extinguishers/pair";
// @ts-expect-error JavaScript command
import { mixTake, soundLogOf, sourceTrackOf } from "../../tools/mix.mjs";
// @ts-expect-error JavaScript command
import { RATE } from "../../tools/lib/mixer.mjs";

const clock = clockNumbers(config), stride = RATE / clock.tickHz;
const holdTicks = Math.round(POUR.holdSeconds * clock.tickHz);
type Ears = { left: Float32Array; right: Float32Array };
const hash = (m: Ears) => createHash("sha256").update(m.left).update(m.right).digest("hex");
const power = (x: Float32Array, t: number) => x.subarray(t*stride, (t+1)*stride).reduce((s,v) => s+v*v, 0);
function share(m: Ears, t: number) {
  const l = power(m.left,t), r = power(m.right,t);
  return (r-l)/(r+l);
}
const mix = (t: object) => mixTake(t, config, { shipped: true, reverb: false });

// Isolate one shipped voice. Real production actions with imposed grips; record
// state T+1 after stepping T, as in capture/worldtake.ts. No invented sound rows.
function record(id: string, w: World, a: Thing, b: Thing, step: (i: number) => void, moving: boolean) {
  const startTick = w.tick, ticks = 48;
  const things: [number, { list: Thing[] }][] = [];
  const save = () => things.push([w.tick - startTick, { list: structuredClone(w.things.list) }]);
  save();
  for (let i=0; i<ticks; i++) {
    if (moving && i===5) a.p[0] = .41;
    if (moving && i===17) b.p[0] = -.38;
    if (moving && i===24) b.p[0] = .36;
    if (moving && i===35) b.p[0] = -.44; // appears only at the stop tick
    step(i);
    save();
  }
  const sound = w.sound.events.filter(r => r.id===id);
  expect(sound.map(r => [r.tick-startTick,r.action])).toEqual([[0,"play"],[12,"set"],[36,"stop"]]);
  expect(sound[0]).toMatchObject({ key:id, kind:"sound", loop:true, source:"thing:"+a.id });
  expect(sound[1]).toMatchObject({ key:id, kind:"sound", loop:true, source:"thing:"+b.id });
  return { format:"vr-poker-world-take", startTick, ticks, clock, sound,
    slices:{ things, hands:[[0,{head:{p:[0,1,.82],q:[0,0,0,1]}}]] } };
}

function pour(moving: boolean) {
  const w = emptyWorld(config,1987,"live"), ctx = { config, clock, random:createRandom(w.seed) };
  w.tick = 300;
  const a = makeThing(w.things,"whiskey_bottle",[-.33,1.15,.35],{data:{fill:.5}});
  const b = makeThing(w.things,"beer_bottle",[.32,1.15,.35],{data:{fill:.5,sealed:false}});
  expect(hold(w.things,a.id,"left",{p:a.p,q:a.q})).toBe(true);
  expect(hold(w.things,b.id,"right",{p:b.p,q:b.q})).toBe(true);
  return record("pour.stream",w,a,b,i => {
    w.things.happened.length = 0;
    a.q = i<12 ? [0,0,1,0] : [0,0,0,1];
    b.q = i>=12 && i<=36-holdTicks ? [0,0,1,0] : [0,0,0,1];
    stepLiquids(w.things,lostByLean);
    stepPours(w.things,w.tick,clock.tickHz,w);
    stepPour(w,ctx);
    w.tick++;
  },moving);
}

function blast(moving: boolean) {
  const {w,horns,press} = servedPair(true);
  press(null); press("left"); press(null); press("right"); press(null);
  return record("ext.blast",w,horns.left.tank,horns.right.tank,
    i => press(i<12 ? "left" : i<36 ? "right" : null),moving);
}

for (const run of [pour,blast]) {
  it(run.name+": moves on either side of the handoff, including the pour hold, and freezes the fade", () => {
    const t = run(true), original = structuredClone(t);
    const still = run(false), steady = mix(still);
    expect(hash(steady)).toBe(hash(mix({...still,slices:{...still.slices,things:[]}})));
    const m = mix(t), row = t.sound[0];
    expect(m.used["sound|"+row.id+"|"+row.take].road).toBe("shipped");
    expect(m.played).toHaveLength(1);
    expect(t).toEqual(original);
    const shares = [3,8,14,20,29,36].map(i => share(m,i));
    console.log(row.id, "R-L shares 3,8,14,20,29,36", shares, "steady", hash(steady), "moving", hash(m));
    expect(power(m.left,43)+power(m.right,43)).toBe(0);
    expect(shares.map(Math.sign)).toEqual([-1,1,1,-1,1,1]);
  });

  it(run.name+": exact identity, no future position, bad slices hold, no other loop follows", () => {
    const t = run(true), [play,set] = soundLogOf(t);
    const make = sourceTrackOf(t);
    for (const patch of [{source:"seat:You"},{source:"thing:"},{key:"other"},{loop:false},{kind:"music"},{id:"pour.end"}])
      expect(make({...play,...patch})).toBeNull();
    const track = make(play);
    expect(track?.at(5,36)).toEqual(play.at);
    expect(track.at(6,36)[0]).toBe(.41);
    track.set(set);
    expect(track.at(12,36)).toEqual(set.at);
    const pick = (i:number) => t.slices.things[i][1].list.find(x=>"thing:"+x.id===set.source)!;
    const prior = [...pick(18).p];
    expect(track.at(18,36)).toEqual(prior);
    pick(19).p[0] = NaN;
    t.slices.things[20][1].list = [];
    pick(21).kind = "die";
    pick(21).p[0] = .8;
    t.slices.things[22][1].list.push({...pick(22),p:[.8,1,0]});
    for (const i of [19,20,21,22]) expect(track.at(i,36)).toEqual(prior);
    expect(track.at(25,36)[0]).toBe(.36);
    expect(track.at(36,36)[0]).toBe(.36);
    const pre = make({...play,tick:-50});
    pre.set({...set,tick:-2});
    expect(pre.at(18,36)).toEqual(prior);
    const again = make(play);
    expect(again.at(0,36)).toEqual(play.at);
    again.set({...set,source:"seat:You"});
    expect(again.at(25,36)).toEqual(set.at);
  });
}
