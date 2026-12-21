// B15361. Finger adapter adapted from B15061/paid-aim. One live purchase,
// one held blast. Both asset tiers observe the same unmodified game and line.
import { beforeAll, expect, it } from "vitest";
import type { Mesh, MeshStandardMaterial } from "three";
import { startNight } from "../../src/capture/worldtake";
import { config } from "../../src/core/config";
import type { HandSide, Vec3 } from "../../src/core/world";
import type { GameEvent } from "../../src/game/events";
import { lerp3, qSlerp } from "../../src/hands/math";
import { jointsOf } from "../../src/hands/skeleton";
import { scriptedHands, type ScriptStep } from "../../src/hands/sources/scripted";
import { tablePort } from "../../src/hands/table-port";
import { SHOP_ITEMS } from "../../src/shop/catalog";
import { aimedTurn } from "../shop.spray-aim";
import { readTheList } from "../../src/sound/testing/listread";
import { manInStream } from "../../src/shop/stream";
import { isSalCigarExtinguished } from "../../src/scenes/room/effects";
import { builtPuffAt, seatSal } from "../../src/scenes/sal/built/man";
import { builtPaths, joinFromDisk, repoPath } from "../../src/scenes/sal/built/testing";
import { plainName } from "../../src/scenes/sal/built/wear";

beforeAll(async () => { await readTheList(); });

async function actor(tier: "rough" | "film") {
  const paths = builtPaths(tier);
  for (const part of ["body", "head"] as const)
    expect(paths[part]).toBe(repoPath("public", "assets", "men", "sal-" + part + "." + tier + ".glb"));
  const built = await joinFromDisk(tier);
  seatSal(built, config);
  const materials = new Set<MeshStandardMaterial>();
  built.head.own!.node.traverse(o => {
    const mesh = o as Mesh;
    if (!mesh.isMesh) return;
    for (const m of Array.isArray(mesh.material) ? mesh.material : [mesh.material])
      if (plainName(m.name) === "clay_ember") materials.add(m as MeshStandardMaterial);
  });
  expect(materials.size).toBeGreaterThan(0);
  const embers = Array.from(materials, m => ({ m, base: m.emissiveIntensity, version: m.version }));
  for (const { base } of embers) expect(base).toBeGreaterThan(0);
  return { tier, built, embers, wrong: 0, litErrors: 0, peakSuppressed: 0 };
}

it("G4.22: every Sal ember follows the room through the paid blast, frost and same-hand thaw", async () => {
  const item = "extinguisher", man = "Sal", seed = 1060;
  const { category, price } = SHOP_ITEMS.find(i => i.id === item)!;
  const night = startNight({ preset: "night.later", seed, mode: "live", byHands: true, autoplay: false });
  const { engine } = night, w = engine.world, shop = night.set.shop;
  const hands = scriptedHands(config, tablePort, engine.ctx.random, [], { fingersOnly: true });
  const events: GameEvent[] = [];
  let side: HandSide = "right", raise = 0, pinch = false;
  const raised: Vec3 = [0, 1.16, .59];
  night.setSource({ name: hands.name, at(tick, world) {
    const input = hands.at(tick, world);
    if (input.presses.length) throw Error(JSON.stringify(input.presses));
    if (raise) {
      const h = input.hands[side];
      h.wrist = { p: lerp3(h.wrist.p, raised, raise), q: qSlerp(h.wrist.q, aimedTurn(world, side, raised, man)!, raise) };
      h.pinch = pinch ? 1 : 0;
      h.curl = [h.curl[0], pinch ? .9 : .08, h.curl[2], h.curl[3], h.curl[4]];
      h.joints = jointsOf(side, h.wrist, h.pinch, h.curl);
    }
    return input;
  } });
  const step = () => {
    engine.step(1);
    for (const e of w.game.happenings) {
      if (e.kind === "move_refused") throw Error(JSON.stringify(e));
      events.push(e);
    }
  };
  const wait = (done: () => boolean) => {
    for (let i = 0; i < 20000 && !done() && !w.game.over; i++) step();
    expect(done(), JSON.stringify([w.tick, w.game.pending, w.game.view?.stage])).toBe(true);
  };
  const act = (...inputs: ScriptStep[]) => {
    hands.add(inputs);
    wait(() => hands.idle());
    expect(hands.skipped).toEqual([]);
  };
  const tap = (target: Extract<ScriptStep, { do: "tap_card" }>["target"]): ScriptStep =>
    ({ do: "tap_card", hand: "right", target });
  wait(() => w.game.pending?.what === "ante" && w.game.pending.actor === "You");
  const cash = () => w.game.view!.seats.You.dollars;
  const opening = cash();
  act(tap("open"), tap({ category }), tap({ item }), tap("buy"), tap("back"));
  wait(() => w.shop.bought.length === 1);
  const { uid } = w.shop.bought[0];
  expect(w.shop.bought[0].item).toBe(item);
  const tool = w.things.list.find(t => t.id === uid)!;
  wait(() => tool.asleep && tool.where === "table");
  const settled = w.tick;
  side = tool.p[0] < 0 ? "left" : "right";
  act({ do: "take", hand: side, thing: uid }, { do: "wait", seconds: .5 });
  expect(w.hands[side].holds).toBe(uid);
  const taken = w.tick;
  for (let i = 1; i <= 48; i++) { raise = i / 48; step(); }
  expect(price).toBe(40);
  expect(cash()).toBe(opening - price);
  expect(events.filter(e => e.kind === "money_spent")).toMatchObject([{ what: item, dollars: price }]);
  const turn = () => JSON.stringify([w.game.pending,w.game.stepNumber,w.game.view!.potDollars,cash()]);
  const before = turn();
  const actors = [await actor("rough"), await actor("film")];
  const trace: unknown[] = [];
  let line = -1, lineEnd = -1, thaw = -1, outTicks = 0, litTicks = 0;
  const sample = (label = "") => {
    const t = w.tick, out = isSalCigarExtinguished(w,t,config);
    if (turn() !== before || w.hands[side].holds !== uid) throw Error("turn or grip changed");
    if (out) outTicks++; else litTicks++;
    const row = w.talk.speaking.find(l => l.lineId === "G4.22" && l.cutTick === null);
    if (row && line < 0) {
      expect(row.setOffTick).toBe(hit);
      line = row.startTick;
      lineEnd = row.endTick;
      label = "G4.22";
    }
    if (row && t < row.endTick && !out) throw Error("room relit during line");
    if (t > hit && !out && thaw < 0) { thaw = t; label = "clear"; }
    const values = actors.map(a => {
      const { now, face } = a.built.drawAt(w,t);
      const puff = Math.min(1,Math.max(0,builtPuffAt(now),(face.shapes.mouthPucker ?? 0)*2));
      if (out) a.peakSuppressed = Math.max(a.peakSuppressed,puff);
      return a.embers.map(({m,base,version}) => {
        if (m.version !== version) throw Error("material recompiled");
        if (out && m.emissiveIntensity !== 0) a.wrong++;
        if (!out && (!(m.emissiveIntensity > 0) || Math.abs(m.emissiveIntensity - (base + 8*puff)) > 1e-6)) a.litErrors++;
        return m.emissiveIntensity;
      });
    });
    if (label) trace.push({ label, t, out, values, action:w.men.Sal.action });
  };
  const pin = w.tick;
  pinch = true; step(); pinch = false; step();
  const hit = w.tick;
  try {
    expect(manInStream(w,{kind:tool.kind,...w.hands.more[side].thing!})).toBe(man);
    expect(isSalCigarExtinguished(w,hit)).toBe(false);
    sample("primed");
    pinch = true;
    do {
      step();
      sample(w.tick === hit + 1 ? "hit" : "");
      if (w.tick > hit + 1900) throw Error("no answer");
    } while (line < 0 || w.tick < lineEnd);
    expect(w.shop.blastSources).toMatchObject([{ thing: uid, until:null }]);
    expect(shop.engine().recovery.room.cigarLit).toBe(false);
    pinch = false; step(); sample("released");
    while (thaw < 0 && w.tick < lineEnd + 700) { step(); sample(); }
    for (let i = 0; i < 90; i++) { step(); sample(i === 89 ? "restored" : ""); }
    expect(shop.dispatchedEvents().filter(e => e.event.startsWith("use.extinguisher.blast.")))
      .toMatchObject([{ event:"use.extinguisher.blast.sal", dispatchedTick:hit }]);
    expect(w.shop.temper.Sal).toBe(1);
    expect(thaw).toBeGreaterThan(lineEnd);
    expect(outTicks).toBe(thaw - hit - 1);
    expect(litTicks).toBe(92);
    expect(w.shop.marks.Sal.frostUntil).toBeNull();
    expect(actors.map(a => a.litErrors)).toEqual([0,0]);
    expect(actors.map(a => a.wrong)).toEqual([0,0]);
  } finally {
    console.log("EMBER", JSON.stringify({uid,price,settled,taken,pin,hit,line,lineEnd,thaw,outTicks,litTicks,before,
      trace, actors:actors.map(a => ({tier:a.tier,count:a.embers.length,wrong:a.wrong,litErrors:a.litErrors,peakSuppressed:a.peakSuppressed}))}));
    for (const a of actors) a.built.dispose();
  }
},220000);
