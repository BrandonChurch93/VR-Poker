// Use actual take/toss commands as in men.storycash and men.storyroll.
// No assigned hits, payment events, cash poses, or sound calls.
import assert from "node:assert/strict";
import { beforeAll, it } from "vitest";
import { startNight } from "../../src/capture/worldtake";
import { config } from "../../src/core/config";
import type { Vec3 } from "../../src/core/world";
import { scriptedHands } from "../../src/hands/sources/scripted";
import { tablePort } from "../../src/hands/table-port";
import { holdPointOf } from "../../src/scenes/table/cards";
import { stacksWorth } from "../../src/scenes/table/money";
import { readTheList } from "../../src/sound/testing/listread";

beforeAll(async () => { console.log((await readTheList()).said); });

const throws = [
  ["stack","Vince"], ["roll","Vince"], ["roll","Sal"], ["roll","Donnie"], ["roll","miss"],
] as const;
for (const [kind, target] of throws) it(kind + " to " + target + ": only the confirmed catch sounds", () => {
  const night = startNight({ preset: "night.later", seed: 1987 });
  const { engine } = night, w = engine.world;
  const hands = scriptedHands(config,tablePort,engine.ctx.random,[]);
  night.setSource({ name:"scripted", at:(tick,world) => hands.at(tick,world) });
  engine.step(30);
  const t = w.things.list.find(o => o.owner === "You" && o.kind === kind &&
    (kind === "roll" || o.id === "stack.You.14"))!;
  const toward: [number,number] = [-.62,-.62];
  if (target !== "miss") {
    const eye = tablePort.layout(w).menEyes[target];
    toward[0] = eye[0]; toward[1] = eye[2];
  }
  const start = w.sound.events.length, from = w.tick, units = stacksWorth(t);
  hands.add([{do:"take", hand:"left", thing:t.id}, {do:"toss", hand:"left", toward}, {do:"rest", hand:"left"}]);
  const hits: number[] = [], spends: number[] = [], catches: number[] = [];
  let held = -1, released = -1, landed = -1, point: Vec3 | undefined;
  for (let n = 0; n < 500; n++) {
    const tick = w.tick, view = w.game.view!;
    const you = view.seats.You.stacks, pot = view.potStacks;
    const other = target === "miss" ? 0 : view.seats[target].stacks;
    engine.step(1);
    if (held < 0 && t.heldBy === "left") held = tick;
    if (held >= 0 && released < 0 && t.heldBy === null) released = tick;
    for (const row of w.things.happened) if (row.what === "hit" && row.id === t.id) {
      assert.equal(row.on,target);
      hits.push(tick);
    }
    for (const e of w.game.happenings) {
      if (e.kind !== "money_spent") continue;
      assert(target !== "miss");
      assert.deepEqual([e.to,e.what,e.stacks],[target,"hands.cash:"+t.id,units]);
      const after = w.game.view!;
      assert.equal(after.seats.You.stacks,you-units);
      assert.equal(after.seats[target].stacks,other+units);
      assert.equal(after.potStacks,pot);
      spends.push(tick);
    }
    if (t.data.keptTick === tick) {
      assert(target !== "miss");
      assert.deepEqual([t.owner,t.where,t.data.keptBy,t.data.spot,t.data.path],[target,"man",target,"pile",true]);
      assert(t.data.keptLeaves === t.data.pathT0 && Number(t.data.pathT0) > tick);
      point = [...t.p];
      assert(point.every(Number.isFinite));
      assert.deepEqual(point,holdPointOf(target));
      catches.push(tick);
    }
    if (released >= 0 && landed < 0 && t.where === "table" && t.asleep && !t.data.path) landed = tick;
  }
  const rows = w.sound.events.slice(start).filter(e => e.id === "catch.palm");
  console.log(JSON.stringify({ kind,target,from,held,released,hits,spends,catches,point,landed,owner:t.owner,until:w.tick,rows }));
  assert(held >= from && released > held && landed > released && landed < w.tick-1);
  if (target === "miss") {
    assert.deepEqual([hits,spends,catches,rows],[[],[],[],[]]);
    assert.equal(t.owner,"You");
    return;
  }
  assert.equal(hits.length,1);
  assert.equal(spends.length,1);
  assert(spends[0] >= hits[0] && spends[0] <= hits[0]+2);
  assert.deepEqual(catches,[spends[0]+1]);
  assert(landed > catches[0]);
  assert.equal(t.owner,target);
  assert.deepEqual(rows.map(e => [e.action,e.tick,e.source,e.at,e.loop]),[["play",catches[0],kind,point,false]]);
});
