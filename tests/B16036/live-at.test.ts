import { beforeAll, expect, it } from "vitest";
import { startNight } from "../../src/capture/worldtake";
import { config } from "../../src/core/config";
import { emptyWorld, stillInputs, type Vec3, type World } from "../../src/core/world";
import { add, lerp3, rot, scale, sub } from "../../src/hands/math";
import { pinchPointLocal } from "../../src/hands/skeleton";
import { scriptFor } from "../../src/hands/player-script";
import { scriptedHands } from "../../src/hands/sources/scripted";
import { tablePort } from "../../src/hands/table-port";
import { TABLE } from "../../src/scenes/table/layout";
import { createShopEngine } from "../../src/shop/engine";
import { placeOf } from "../../src/sound/places";
import { readTheList } from "../../src/sound/testing/listread";

beforeAll(async () => { await readTheList(); });
const relevant = (w: World) => w.sound.events.filter(e =>
  ["coins.break", "coins.scatter", "hit.slap", "hit.pat"].includes(e.id));
const check = (w: World, tick: number, ids: string[], source: string, at: Vec3) => {
  const rows = relevant(w);
  console.log(JSON.stringify({ tick, ids, source, at, rows }));
  expect(rows.map(r => [r.tick, r.id, r.source, r.action])).toEqual(ids.map(id => [tick, id, source, "play"]));
  expect(rows.map(r => r.at)).toEqual(ids.map(() => at));
};
const coins = ["coins.break", "coins.scatter"];

it("anonymous scripted uses retain the table and seat with no contact", () => {
  const w = emptyWorld(config, 1), shop = createShopEngine();
  shop.useItem({ item: "quarters", kind: "crack_roll" });
  shop.handOnMan({ kind: "slap", man: "Vince" });
  const cursor = shop.syncWorld(w);
  shop.syncWorld(w, cursor);
  console.log("anonymous", JSON.stringify(relevant(w)));
  expect(relevant(w).map(r => [r.id, r.source, r.at])).toEqual([
    ...coins.map(id => [id, "table", placeOf("table", w, config)]),
    ["hit.slap", "Vince", placeOf("seat:Vince", w, config)],
  ]);
});

for (const valid of [true, false]) it("outgoing Donnie cheek or bad-head fallback " + valid, () => {
  const w = emptyWorld(config, 1), shop = createShopEngine();
  shop.beginAnswer({ man: "Donnie", event: "hands.slap.donnie", tick: 0, heldItem: null });
  let cursor = shop.syncWorld(w);
  w.hands.head.p = valid ? [0.1, 1.2, 0.7] : [NaN, Infinity, 0];
  for (let i = 1; i <= 64; i++) {
    shop.advanceTicks(1);
    w.tick = i;
    cursor = shop.syncWorld(w, cursor);
    if (i < 64 && relevant(w).length) throw Error("early outgoing sound");
  }
  check(w, 64, ["hit.slap"], "head", valid ? [0.1 + 0.08, 1.2 - 0.05, 0.7] : placeOf("seat:You", w, config)!);
});

it("both live roll sounds use the table's first struck rail point", () => {
  // Paid rail approach only (B15337); no loose quarter throw or poker phase sweep.
  const n = startNight({ preset: "night.later", seed: 1060, mode: "live", byHands: true, autoplay: false });
  const w = n.engine.world, step = () => n.engine.step(1);
  let wrist: Vec3 = [.3, 1.1, .75], pinch = 0, buy = false;
  n.setSource({ name: "scripted", at(tick) {
    const v = stillInputs(tick, config);
    v.hands.right = { tracked: true, wrist: { p: [...wrist], q: [0,0,0,1] }, pinch, curl: [pinch,pinch,0,0,0], joints: null };
    if (buy) { v.presses.push("shop.buy:quarters"); buy = false; }
    return v;
  } });
  const until = (ready: () => boolean) => {
    for (let i = 0; i < 5000 && !ready(); i++) step();
    expect(ready()).toBe(true);
  };
  until(() => w.game.pending?.actor === "You" && w.game.pending.what === "ante");
  buy = true;
  const roll = () => w.things.list.find(t => t.kind === "quarters" && t.id === w.shop.bought.find(b => b.item === "quarters")?.uid);
  until(() => !!roll()?.asleep && roll()?.where === "table");
  for (let i = 0; i < 120; i++) step();
  const id = roll()!.id, p: Vec3 = [...roll()!.p], offset = pinchPointLocal("right");
  const go = (target: Vec3, ticks: number, speed = 1) => {
    for (let i = 0; i < ticks; i++) {
      const d = sub(target, add(wrist, offset));
      wrist = add(wrist, scale(d, Math.min(1, speed / config.clock.tickHz / Math.max(1e-8, Math.hypot(...d)))));
      step();
    }
  };
  go([p[0],p[1]+.12,p[2]],90);
  go(p,40,.3);
  for (let i=0;i<6;i++) step();
  pinch = 1;
  for (let i=0;i<8 && w.hands.right.holds!==id;i++) step();
  expect(w.hands.right.holds).toBe(id);
  const z = Math.sqrt(((TABLE.feltRadius+TABLE.radius)/2)**2-.04), y = TABLE.feltY+TABLE.railRise;
  go([.2,y+.2,z],94);
  let hit: Vec3 | undefined, tick = -1;
  for (let i=0;i<40 && !hit;i++) {
    go([.2,y-.02,z],1,1.5);
    const row = w.things.happened.find(r => r.what === "struck" && r.on === "rail" && r.id === id);
    if (row) { hit = [...row.at]; tick = w.tick - 1; }
  }
  expect(hit).toBeDefined();
  pinch = 0;
  for (let i=0;i<10;i++) step();
  expect(n.set.shop.heardByHands().filter(h => h.what === "quarters.crack_roll")).toMatchObject([{ by: "strike", tick }]);
  check(w, tick, coins, "table", hit!);
}, 45000);

it("live open-hand sound uses the accepted right wrist on the cheek tick", () => {
  // One open Vince contact, using the input path of man-contact/first. Not a skin measurement.
  const n = startNight({ mode: "live", preset: "night.first", seed: 2, byHands: true, autoplay: false });
  const w = n.engine.world, hands = scriptedHands(config, tablePort, n.engine.ctx.random, [], { fingersOnly: true });
  let start = -1, target: Vec3;
  n.setSource({ name: "scripted", at(tick, world) {
    const v = hands.at(tick, world), k = tick - start;
    if (start >= 0 && k < 18) {
      const r = v.hands.right;
      r.wrist = { ...r.wrist, p: lerp3(r.wrist.p, target, Math.min(1, (k+1)/8, (17-k)/8)) };
      r.curl = [0,0,0,0,0]; r.pinch = 0; r.joints = null;
    }
    return v;
  } });
  const prompt = (what: string) => {
    for (let i=0;i<6000 && (w.game.pending?.actor !== "You" || w.game.pending.what !== what || !hands.idle());i++) n.engine.step(1);
    expect(w.game.pending).toMatchObject({ actor: "You", what });
  };
  prompt("ante");
  hands.add(scriptFor(config, tablePort, w, { do: "push_stacks", stacks: config.game.anteStacks }, false)!);
  prompt("turn");
  const h = w.men.Vince.headDrawn!;
  target = add(h.p, rot(h.q, [0,-.04,h.halfM[2]+.02]));
  start = w.tick;
  const wrists = new Map<number, Vec3>();
  for (let i=0;i<50;i++) {
    const tick = w.tick;
    n.engine.step(1);
    wrists.set(tick, [...w.hands.more.right.real.p]);
  }
  const heard = n.set.shop.heardByHands().filter(e => e.tick >= start);
  expect(heard).toMatchObject([{ by: "touch", what: "slap.Vince" }]);
  const tick = heard[0]!.tick;
  check(w, tick, ["hit.slap"], "Vince", wrists.get(tick)!);
}, 45000);
