// As in B16298/owner, retain changed-only slices and isolate the shipped motor during a cut (fixture from B16483).
// Poses are fixtures, not a reach test. All purchases, switches, releases,
// contact decisions, panner ownership and sound events are production code.
import { createHash } from "node:crypto";
import { expect, it } from "vitest";
import { TAKE_SLICES, parseWorldTake, worldAt, worldTakeText, type WorldTake } from "../../src/capture/worldtake";
import { config, clockNumbers } from "../../src/core/config";
import { createRandom } from "../../src/core/random";
import { emptyWorld, stillInputs, type HandSide, type Vec3 } from "../../src/core/world";
import { handsSystem } from "../../src/hands/system";
import { tablePort } from "../../src/hands/table-port";
import { release } from "../../src/scenes/table/queries";
import { makeThing } from "../../src/scenes/table/things";
import { shopSystem } from "../../src/shop/system";

// @ts-expect-error JavaScript command
import { mixTake, soundLogOf, sourceTrackOf } from "../../tools/mix.mjs";
// @ts-expect-error JavaScript command
import { RATE } from "../../tools/lib/mixer.mjs";

const clock = clockNumbers(), sides = ["left", "right"] as const;
const other = (s: HandSide) => s === "left" ? "right" : "left";
const man = { left: "Sal", right: "Vince" } as const;

type Exit = "off" | "drop" | "lost" | "opposite";

function record(first: HandSide, exit: Exit, from = 0) {
  const w = emptyWorld(config, 16483, "capture", "night.later");
  const ctx = { config, clock, random: createRandom(w.seed) };
  const hands = handsSystem(tablePort), shop = shopSystem({ config });
  hands.init(w, ctx);
  shop.init(w, ctx);
  const engine = shop.engine();
  for (let i = 0; i < 2; i++) {
    engine.buyDirect("clippers");
    engine.advanceTicks(10 * clock.tickHz);
  }
  w.tick = engine.tick;
  engine.syncWorld(w);
  for (const s of sides) {
    const id = w.shop.bought[s === "left" ? 0 : 1].uid;
    const head: Vec3 = [s === "left" ? -.4 : .4, 1.3, -.25];
    w.men[man[s]].head = head;
    w.men[man[s]].headDrawn = { p: head, q: [0, 0, 0, 1], halfM: [.1643, .2429, .1821], radiusM: .1643 };
    const p: Vec3 = s === "left" ? [-.535, 1.36, -.395] : [.4, 1.56, -.25];
    const t = makeThing(w.things, "clippers", p, { id, owner: "You", where: "hand", data: { bought: id, item: "clippers" } });
    t.heldBy = s;
    Object.assign(w.hands[s], { holds: id, tracked: true, gripBlend: 1 });
    w.hands.more[s].thing = { p, q: t.q };
  }
  const take: WorldTake = {
    format: "vr-poker-world-take", version: 1, preset: w.preset, mode: "capture", seed: w.seed,
    startTick: w.tick + from, ticks: 44 - from, clock, autoplay: false, cards: null, line: null,
    captions: false, script: [], sound: [], soundCount: [], standIns: [], disturbances: [],
    slices: Object.fromEntries(TAKE_SLICES.map(s => [s, [] as [number, unknown][]])) as WorldTake["slices"],
  };
  const previous = new Map<string, string>();
  const firstOut = exit === "opposite" ? other(first) : first;
  for (let i = 0; i <= 44; i++) {
    if (i >= from) {
      for (const key of TAKE_SLICES) {
        const data = JSON.stringify(w[key]);
        if (data !== previous.get(key)) take.slices[key].push([i - from, JSON.parse(data)]);
        previous.set(key, data);
      }
      take.sound = w.sound.events.filter(e => e.id === "clip.buzz");
      if (take.soundCount.at(-1)?.[1] !== take.sound.length) take.soundCount.push([i - from, take.sound.length]);
    }
    if (i === 44) break;
    const input = stillInputs(w.tick, config);
    for (const s of sides) input.hands[s].holds = w.hands[s].holds;
    if (i === 1) input.hands[first].pinch = 1;
    if (i === 8) input.hands[other(first)].pinch = 1;
    if (i === 16) {
      if (exit === "lost") input.hands[first].tracked = false;
      else if (exit === "drop") input.hands[first].holds = null;
      else input.hands[firstOut].pinch = 1;
    }
    if (i === 30) input.hands[other(firstOut)].pinch = 1;
    hands.step(w, input, w.tick, ctx);
    if (i === 16 && (exit === "lost" || exit === "drop")) {
      expect(w.hands[first].holds).toBeNull();
      release(w.things, w.hands.more[first].lastHeld!, [0, 0, 0]);
    }
    shop.step(w, input, w.tick, ctx);
    w.tick++;
  }
  expect(w.sound.events.filter(e=>e.id==="clip.cut").map(e=>e.action)).toEqual(["play","stop"]);
  return parseWorldTake(worldTakeText(take));
}

it("shaving: the motor stays with the running pair, not the separate seat-bound cutting loop", () => {
  const t = record("left","lost");
  const [play,stop] = soundLogOf(t), track = sourceTrackOf(t)(play);
  const m = mixTake(t,config,{shipped:true,reverb:false});
  const stride=RATE/clock.tickHz;
  const shares = [5,12,22,28].map(i=>{
    const power=(x:Float32Array)=>x.subarray(i*stride,(i+1)*stride).reduce((s,v)=>s+v*v,0);
    const l=power(m.left),r=power(m.right);
    return (r-l)/(r+l);
  });
  console.log(JSON.stringify({motor:t.sound,shares,pcm:createHash("sha256").update(m.left).update(m.right).digest("hex")}));
  expect(m.used["sound|clip.buzz|0"].road).toBe("shipped");
  expect(m.played).toHaveLength(1);
  expect(shares.map(Math.sign)).toEqual([-1,-1,1,1]);
  for (const i of [5,12,16,17,22,28,30,32]) {
    const w = worldAt(t,Math.min(stop.tick-1,i));
    const id = w.hands[i<=16?"left":"right"].holds;
    expect(track.at(i,stop.tick)).toEqual(w.things.list.find(x=>x.id===id)!.p);
  }
});
