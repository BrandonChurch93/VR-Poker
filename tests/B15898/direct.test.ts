// Frozen before the first run. No page, audio device, imported night or wall clock.
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { expect, it } from "vitest";
import { config } from "../../src/core/config";
import { createRandom } from "../../src/core/random";
import { addSound, emptyWorld, stillInputs, type Ctx, type SoundEvent, type Thing } from "../../src/core/world";
import { shopSystem } from "../../src/shop/system";
import { shopPlayback } from "../../src/sound/shop";
import { SOUND } from "../../src/sound/book";
import { forceOfSpeed, gainOfForce, pieceOfForce, rankedOf } from "../../src/sound/log";
import { gainOfDb, trimDbOf } from "../../src/sound/levels";
import { TUNING } from "../../src/sound/tuning";

const sha = (data: unknown) => createHash("sha256").update(JSON.stringify(data)).digest("hex");
const seed = 15898;
const ctx = (): Ctx => ({ config, clock: config.clock, random: createRandom(seed) });
const manifest = JSON.parse(readFileSync("public/audio/manifest.json", "utf8")).items;
const shop = [...SOUND.values()].filter(s => s.group === "shop");
const targets = shop.filter(s => s.id !== "menu.tap" && !s.loop && manifest[s.id]?.pieces.length > 1);
const ids = new Set(targets.map(s => s.id));
const fields = (s: SoundEvent) => [s.take, s.gain];
const other = ({ take, gain, ...rest }: SoundEvent) => rest;
const expected = (c: Ctx, id: string, last?: number, speed?: number) => {
  const rank = rankedOf(id), pick = c.random.stream("sound.piece." + id);
  const f = speed === undefined ? undefined : forceOfSpeed(id, speed);
  const take = f === undefined ? pick.pick(rank.filter(n => n !== last)) : pieceOfForce(rank, f, last, pick.next);
  const db = (2 * c.random.stream("sound.level." + id).next() - 1) * TUNING.levelSpreadDb + trimDbOf(id, c.config.mix);
  return [take, Math.round(Math.min(1, (f === undefined ? 1 : gainOfForce(f)) * gainOfDb(db)) * 1e6) / 1e6];
};

// Real shop action entry points. Neither sounds nor hook identifiers are supplied to this system.
const events = (mode: "live" | "capture") => {
  const c = ctx(), w = emptyWorld(config, seed, mode), sys = shopSystem({ config });
  sys.init(w, c);
  const e = sys.engine();
  const step = () => {
    sys.step(w, stillInputs(w.tick, config), w.tick, c);
    w.tick++;
    w.things.happened.length = 0;
  };
  const snap = () => e.useItem({ item: "camera", kind: "snap", centerMan: null });
  const recharge = Math.round(config.shop.cameraRechargeSeconds * config.clock.tickHz);
  let blocked = 0;
  for (let i = 0; i < 4; i++) {
    e.tapCategory("Fun and games");
    step();
    snap();
    step();
    if (snap().effect.blocked) blocked++;
    for (const kind of ["play", "stop", "play", "eject"] as const) {
      e.useItem({ item: "boombox", kind });
      step();
    }
    e.tapCategory("Bad ideas");
    step();
    if (i < 3) for (let t = 0; t < recharge; t++) step();
  }
  const log = w.sound.events;
  return { log, blocked, complete: sha(log), normalized: sha(log.map(s => ids.has(s.id) ? other(s) : s)),
    taps: sha(log.filter(s => s.id === "menu.tap")), controls: sha(log.filter(s => !ids.has(s.id))),
    state: sha([w.shop, e.recovery, e.raisedEvents, sys.dispatchedEvents(), e.sounds]),
    unrelated: c.random.stream("game.deck").save() };
};

it("real deck and camera operations keep order, controls and gameplay; vary only eligible fields", () => {
  const a = events("live"), b = events("capture");
  const { log, ...report } = a;
  const rows = (id: string) => log.filter(s => s.id === id);
  const byId = Object.fromEntries([...new Set(log.map(s => s.id))].map(id => [id, rows(id).map(fields)]));
  console.log("B15898 actions " + JSON.stringify({ ...report, byId }));
  expect(a).toEqual(b);
  expect(a.unrelated).toEqual(ctx().random.stream("game.deck").save());
  expect(a.blocked).toBe(4);
  expect(rows("tape.buttons")).toHaveLength(16);
  expect(rows("menu.tap")).toHaveLength(8);
  for (const id of ["camera.shot", "camera.print", "camera.charge"]) expect(rows(id)).toHaveLength(4);
  expect(rows("tape.load")).toHaveLength(3);
  for (const id of ["tape.hiss", config.music.tape.id]) {
    const series = rows(id);
    expect(series.map(s => s.action)).toEqual(Array(8).fill(["play","stop"]).flat());
    expect(series.every(s => s.key !== null && (s.action !== "stop" || s.fadeTicks > 0))).toBe(true);
  }
  for (const s of log.filter(s => !ids.has(s.id) && s.id !== "menu.tap")) expect(fields(s)).toEqual([0,1]);
  const oracle = ctx();
  for (const id of ["menu.tap", "tape.buttons", "camera.shot", "camera.print"]) {
    const series = rows(id);
    const want = series.map((_, i) => expected(oracle, id, series[i - 1]?.take));
    expect.soft(series.map(fields), id).toEqual(want);
    expect.soft(series.every((s,i) => s.take !== series[i-1]?.take), id).toBe(true);
  }
});

it("same-tick collisions carry their own onset speeds, not a later velocity or per-id cache", () => {
  const c = ctx(), w = emptyWorld(config, seed), sys = shopSystem({config});
  sys.init(w,c);
  const thing = (kind: string): Thing => ({ id: "probe." + kind, kind, p:[0.1,0.8,0.3], q:[0,0,0,1],
    v:[0,0,0], w:[0,0,0], asleep:true, heldBy:null, where:"table", owner:null, data:{} });
  const impacts: [string,string,number,string][] = [
    ["ball","floor",0.4,"ball.floor"], ["ball","floor",3,"ball.floor"],
    ["ball","felt",0.8,"ball.table"], ["ball","wall",1.6,"ball.wall"],
    ["hairspray","floor",0.7,"drop.can_floor"], ["hairspray","rail",1.2,"spray.shake"],
    ["extinguisher","felt",0.9,"ext.down"], ["dart","floor",0.75,"darts.bounce"],
  ];
  for (const kind of new Set(impacts.map(i => i[0]))) w.things.list.push(thing(kind));
  for (const [kind,on,speed] of impacts) w.things.happened.push({ what:"landed", id:"probe."+kind, on, speed, at:[0.1,0.8,0.3] });
  sys.step(w, stillInputs(w.tick, config), w.tick, c);
  const rows = w.sound.events.filter(s => ids.has(s.id));
  const oracle = ctx(), last = new Map<string,number>();
  const want = impacts.map(([, ,speed,id]) => {
    const pair = expected(oracle,id,last.get(id),speed);
    last.set(id,pair[0]);
    return pair;
  });
  console.log("B15898 impacts " + JSON.stringify({ normalized:sha(rows.map(other)), rows:rows.map(s=>[s.id,...fields(s)]), want }));
  expect(rows.map(s=>s.id)).toEqual(impacts.map(i=>i[3]));
  expect(rows.map(fields)).toEqual(want);
});

// Separate callback contract: synthetic rows are confined to this matrix, not the action/impact proofs.
it("manifest and book cover 26 families; all other hooks keep their metadata and streams", () => {
  const c = ctx(), w = emptyWorld(config, seed), choose = shopPlayback(c);
  expect(shop).toHaveLength(44);
  expect(targets).toHaveLength(26);
  expect(targets.reduce((n,s)=>n+rankedOf(s.id).length,0)).toBe(65);
  const skip = [...shop.filter(s=>s.id !== "menu.tap" && !ids.has(s.id)).map(s=>({id:s.id})),
    ...["peanut.land","hit.pat","hit.slap","hit.body","hit.head_pat","hair.ruffle","catch.palm","liquid.thrown","not.a.cue"].map(id=>({id})),
    ...[{action:"stop" as const},{action:"set" as const},{kind:"music" as const},{kind:"line" as const},
      {key:"hold"},{loop:true},{take:0},{gain:0}].map(extra=>({id:"camera.shot", ...extra}))];
  for (const h of skip) {
    expect(choose(w,{...h,tick:0}),h.id).toBeUndefined();
    for (const prefix of ["sound.level.","sound.piece."]) expect(c.random.stream(prefix+h.id).save()).toEqual(ctx().random.stream(prefix+h.id).save());
  }
  const oracle = ctx(), failures: string[] = [];
  for (const {id} of targets) {
    expect([...rankedOf(id)].sort()).toEqual(manifest[id].pieces.map((p:{index:number})=>p.index).sort());
    const seen = new Set<number>();
    let last: number | undefined;
    for (let i=0;i<64;i++) {
      const got = choose(w,{id,tick:0});
      if (!got) { failures.push(id); break; }
      expect([got.take,got.gain],id).toEqual(expected(oracle,id,last));
      expect(got.take).not.toBe(last);
      seen.add(got.take);
      last=got.take;
      addSound(w,{id,...got});
    }
    if (seen.size) expect(seen.size,id).toEqual(rankedOf(id).length);
  }
  console.log("B15898 matrix " + JSON.stringify({ missing:failures, protected:skip.length }));
  expect(failures).toEqual([]);
});
