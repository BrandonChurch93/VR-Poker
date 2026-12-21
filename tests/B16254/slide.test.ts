import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import * as THREE from "three";
import { expect, it } from "vitest";
import { makeWorldTake, parseWorldTake, TAKE_SLICES, worldAt, worldTakeText, type WorldTake } from "../../src/capture/worldtake";
import { clockNumbers, config } from "../../src/core/config";
import { createRandom } from "../../src/core/random";
import { emptyWorld, stillInputs, type FrameInfo, type Stage, type Vec3 } from "../../src/core/world";
import { system as table } from "../../src/scenes/table";
import { vinceBowlWay } from "../../src/scenes/table/vincebowl";
import { buildShopScene } from "../../src/shop/draw3d";
import { createSoundSystem } from "../../src/sound/system";
import { middleOfModel } from "../shop.things-helper";
// @ts-expect-error JavaScript command
import * as offline from "../../tools/mix.mjs";
// @ts-expect-error JavaScript command
import { placeOf, RATE } from "../../tools/lib/mixer.mjs";

const id = "shop.slide", uid = "bought.1", clock = clockNumbers(), stride = RATE / clock.tickHz;
const ctx = () => ({ config, random: createRandom(config.seed), clock });
const mix = (take: object, cut = {}) => offline.mixTake(take, config, { shipped: true, reverb: false, ...cut });
type Ears = { left: Float32Array; right: Float32Array };
const hash = (m: Ears) => createHash("sha256").update(m.left).update(m.right).digest("hex");
const power = (x: Float32Array, t: number) => x.subarray(t * stride, (t + 1) * stride).reduce((a, b) => a + b*b, 0);
function share(m: Ears, t: number) {
  const l = power(m.left, t), r = power(m.right, t);
  return (r - l) / (r + l);
}
// The same source callback as renderMix, including the untracked fallback.
function positions(take: object, row: { at: number[]; tick: number }, ticks: number) {
  const track = "sourceTrackOf" in offline ? offline.sourceTrackOf(take)?.(row) : null;
  return Array.from({ length: ticks }, (_, i) => track?.at(i, null) ?? row.at);
}

// Isolate just the paid row without changing its absolute clock or chosen piece.
function excerpt(full: WorldTake) {
  const rows = full.sound.filter(r => r.id === id);
  assert.equal(rows.length, 1);
  const row = rows[0];
  assert(full.slices.shop.some(([, s]) => (s as {priceDue?: string}).priceDue === uid));
  const startTick = row.tick - 8, ticks = 100, offset = startTick - full.startTick;
  assert(offset > 0 && offset + ticks <= full.ticks);
  const slices = { ...full.slices };
  for (const k of TAKE_SLICES) {
    slices[k] = [[0, worldAt(full, offset)[k]]];
    for (const [t, state] of full.slices[k]) if (t > offset && t <= offset + ticks) slices[k].push([t - offset, state]);
  }
  assert.equal(worldAt(full, offset + 9).sound.events.includes(row), true);
  const take: WorldTake = { ...full, slices, startTick, ticks, sound: rows, soundCount: [[0, 0], [9, 1]] };
  return take;
}

it("paid shop.flare: places the shipped 1.18 s piece at the drawn order, then leaves the landing silent", () => {
  const t = excerpt(parseWorldTake(worldTakeText(makeWorldTake({ preset: "shop.flare", ticks: 900 }))));
  const original = JSON.stringify(t);
  const [play] = offline.soundLogOf(t);
  console.log("recorded", t.startTick, t.sound[0]);
  expect(play).toMatchObject({ tick: 8, source: "Sal", key: null, action: "play", kind: "sound", take: 1, loop: false, offsetTicks: 0, rate: 1 });
  expect(worldAt(t, 9).shop.serve).toMatchObject({ uid, item: "flare", phase: "sliding", since: 748 });
  assert(!worldAt(t, 9).things.list.some(o => o.id === uid));
  expect(worldAt(t, 88).shop.bought).toContainEqual({ uid, item: "flare", tick: 827 });
  const stage = { root: new THREE.Group(), scene: new THREE.Scene(), tier: "film",
    camera: new THREE.PerspectiveCamera(), standIn() {} } as unknown as Stage;
  const drawer = buildShopScene(stage, ctx(), { createCanvas: () => null });
  const points: Vec3[] = Array(10).fill(play.at);
  try {
    for (let n = 10; n <= 89; n++) {
      const w = worldAt(t, n), thing = w.things.list.find(o => o.id === uid);
      assert(thing && thing.data.pathT0 === 748 && thing.data.bought === uid && thing.data.item === "flare");
      drawer.draw(w, { tick: w.tick, frame: n, dt: 1/60, t: n/60, diagnostic: "none" } as unknown as FrameInfo,
        { open: false, pickedUpTonight: false, category: "Buy it again", view: "grid", selectedItemId: null, hoveredItemId: null }, 500);
      assert(drawer.activePropsGroup.visible);
      const models = drawer.activePropsGroup.children.filter(c => c.visible && c.userData.thingId === uid);
      assert.equal(models.length, 1);
      assert.equal(models[0].userData.boughtUid, uid);
      const mid = middleOfModel(models[0]);
      mid.forEach((v, i) => expect(v).toBeCloseTo(thing.p[i], 6));
      points.push(mid);
    }
  } finally { drawer.dispose(); }
  // Independent B16247 live landmarks, b16247-verify.log:67, absolute ticks 749,788,828.
  const live = [[.191018250047386,.859,-.52481832870893],[.224341269416495,.883913572289886,-.137915355327799],[.25,.759,.16]];
  [10,49,89].forEach((n, i) => points[n].forEach((v,k) => expect(v).toBeCloseTo(live[i][k], 6)));
  const tracked = positions(t, play, 101);
  const wrong = tracked.filter((p,n) => points[Math.min(n,89)].some((v,k) => Math.abs(v-p[k]) > 1e-6)).length;
  const m = mix(t), fixed = mix({ ...t, slices: { hands: t.slices.hands } });
  const file = m.used["sound|shop.slide|1"];
  console.log("file", file, "80 model middles", points[10], points[49], points[89], "wrong positions incl tail", wrong);
  expect(file).toMatchObject({ road: "shipped", seconds: 1.18 });
  assert.equal(stride, 800);
  assert.equal(m.stats.played, 1);
  assert(m.stats.truePeakDb <= config.mix.truePeakMaxDb);
  const cut = mix(t, { fromTick: 27, ticks: 30 });
  for (const ear of ["left","right"] as const) {
    assert(!m[ear].subarray(0, 8*stride).some(Boolean));
    assert(!m[ear].subarray(8*stride + Math.round(file.seconds * RATE)).some(Boolean));
    assert.deepEqual(cut[ear].slice(stride,-stride), m[ear].slice(28*stride,56*stride));
  }
  const head = offline.listenerOf(t, config, true);
  const bounds = points.map((p,n) => {
    const h = head(n), b = placeOf(p, h.p, offline.referenceDistanceM, "page", h.q);
    return b.right*b.right - b.left*b.left;
  });
  let audible = 0, misses = 0;
  for (let n=10; n<79; n++) {
    const s = share(m,n);
    if (!Number.isFinite(s)) continue;
    audible++;
    if (s < Math.min(bounds[n],bounds[n+1])-1e-5 || s > Math.max(bounds[n],bounds[n+1])+1e-5) misses++;
  }
  const samples = [12,49,73].map(n => ({ n, actual: share(m,n), fixed: share(fixed,n), expected: bounds[n] }));
  console.log("audible", audible, "outside bounds", misses, samples, "stereo", hash(m), "fixed", hash(fixed));
  assert.equal(JSON.stringify(t), original);
  assert(audible > 55);
  expect(misses).toBe(0);
  assert(samples.every(s => Math.abs(s.actual-s.fixed) > .04));
  assert.equal(wrong, 0);
});

const at = [0, .74, -.4], first = [.3, .8, -.3], next = [-.2, .8, .1];
const serve = { uid, item: "flare", since: 101, phase: "sliding" };
const row = { tick: 100, source: "Sal", action: "play", kind: "sound", id, key: null, loop: false, at };
const thing = { id: uid, heldBy: null, where: "table", p: first, data: { bought: uid, item: "flare", pathT0: 101, path: true } };
function fixture() {
  return { format: "vr-poker-world-take", startTick: 100, ticks: 90, clock, sound: [row],
    slices: {
      shop: [[0, {}], [1, { serve }]] as [number, object][],
      things: [[0,{list:[]}], [2,{list:[thing]}], [4,{list:[{ ...thing, p: next }]}]] as [number, object][],
      game: [[0, {}]] as [number, object][],
      hands: [[0, {head:{p:[0,1,.5]}}]],
    } };
}
it("freezes on interruption even if the same UID and path return, and never invents the start of a pre-roll", () => {
  const play = { ...row, tick: 0 };
  const cases = [];
  for (const change of [null, {heldBy:"left"}, {where:"away"}, {p:[NaN,0,0]}, {data:{...thing.data,pathT0:100}},
    {data:{...thing.data,item:"darts"}}, {data:{...thing.data,bought:"bought.2"}}, {data:{...thing.data,path:false}}]) {
    const t = fixture();
    t.slices.things.splice(2,0,[3,{list:change ? [{...thing,p:next,...change}] : []}]);
    cases.push(t);
  }
  for (const change of [null, {...serve, uid:"bought.2"}, {...serve, since:103}]) {
    const t = fixture();
    t.slices.shop.push([3,{serve:change}],[4,{serve}]);
    cases.push(t);
  }
  for (const change of [{over:true},{view:{nightOver:true}}]) {
    const t = fixture();
    t.slices.game.push([3,change],[4,{}]);
    cases.push(t);
  }
  for (const t of cases) expect(positions(t,play,6)).toEqual([at,at,first,first,first,first]);
  expect(positions(fixture(),{...play,tick:-12},6)).toEqual(Array(6).fill(at));
  const old = fixture();
  old.slices.shop[1] = [1,{serve:{...serve,since:99}}];
  expect(positions(old,play,6)).toEqual(Array(6).fill(at));
});

it("stationary delivery and Vince's actual down cue stay byte-identical to no trajectory", () => {
  const stationary = fixture();
  stationary.slices.things = [[0, {list:[]}],[2,{list:[{...thing,p:at}]}]];
  const w = emptyWorld(config, config.seed), c = ctx(), sound = createSoundSystem({ gameSounds:false });
  table.init(w,c);
  sound.init?.(w,c);
  for (let i=0; i<300; i++) {
    w.tick = i;
    if (i===40) {
      for (const o of w.things.list) if (o.kind==="keys" || (o.owner==="Vince" && (o.kind==="stack" || o.kind==="roll"))) o.where="away";
      w.talk.speaking = [{lineId:"E4.08",speaker:"Vince",what:"line",startTick:40,endTick:280,cutTick:null,momentId:"E4.m02"}];
    }
    const inputs = stillInputs(i,config);
    table.step(w,inputs,i,c);
    sound.step(w,inputs,i,c);
  }
  const slides = w.sound.events.filter(e=>e.id===id);
  assert.equal(slides.length,1);
  const bowl = slides[0], way = vinceBowlWay(w)!;
  assert.equal(bowl.tick,way.downTick);
  assert.deepEqual(bowl.at,way.down);
  assert.notEqual(bowl.source,"Sal");
  // Align the competing delivery with the real bowl event, not vice versa.
  const trap = fixture();
  trap.slices.shop[1] = [1,{serve:{...serve,since:bowl.tick+1}}];
  for (const [n,state] of trap.slices.things) if (n>0) {
    Object.assign(state,{list:[{...thing,p:n===2 ? first : next,data:{...thing.data,pathT0:bowl.tick+1}}]});
  }
  for (const t of [stationary, {...trap,startTick:bowl.tick,sound:[bowl]}]) {
    const a=mix(t), b=mix({...t,slices:{hands:t.slices.hands}});
    assert.equal(a.stats.played,1);
    console.log("static", t.sound[0].source, hash(a), hash(b));
    assert.equal(hash(a),hash(b));
  }
});
