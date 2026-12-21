// B15613: settled grips as in B15458, not player reach or a live performance.
import { expect, it } from "vitest";
import type { Mesh } from "three";
import { config, clockNumbers } from "../../src/core/config";
import { createRandom } from "../../src/core/random";
import { emptyWorld, stillInputs, type ShopHair, type Vec3 } from "../../src/core/world";
import { headOf } from "../../src/faces/head";
import { add, rot } from "../../src/hands/math";
import { parseGlb } from "../../src/scenes/sal/built/testing";
import { makeThing } from "../../src/scenes/table/things";
import box from "../../src/scenes/donnie/built/head.json";
import { shopSystem } from "../../src/shop/system";

import { createBench } from "../../src/talk/bench";
import { applyHair, hairShown } from "../../src/faces/hair";
import { createShopEngine } from "../../src/shop/engine";
import { writeShopMemory } from "../../src/shop/memory";

const half = box.halfM as Vec3;
const cut = "use.clippers.mullet.donnie", skin = "use.clippers.skin.donnie";
const read = (h: ShopHair & { donnieMulletMask?: number }) => h.donnieMulletCut ? h.donnieMulletMask ?? 7 : 0;
// Inside the measured hanging hair box, in drawn-head axes, not room axes.
const at = (x: number): Vec3 => [x, -.08, -.115];

function fixture(yaw: number) {
  const shop = shopSystem({ config }), w = emptyWorld(config, 1987);
  const ctx = { config, clock: clockNumbers(), random: createRandom(1987) };
  shop.init(w, ctx);
  const e = shop.engine();
  for (const name of ["clippers", "tonic"] as const) {
    e.buyDirect(name);
    e.advanceTicks(10 * config.clock.tickHz);
  }
  w.tick = e.tick;
  e.syncWorld(w);
  expect(w.shop.bought.map(b => b.item)).toEqual(["clippers","tonic"]);
  const tools = (["left", "right"] as const).map((side, i) => {
    const id = w.shop.bought[i].uid;
    const t = makeThing(w.things, i ? "tonic" : "clippers", [0,1,0], { id, owner: "You", data: { bought: id } });
    t.heldBy = side;
    t.where = "hand";
    Object.assign(w.hands[side], { holds: id, tracked: true, gripBlend: 1 });
    return { t, side };
  });
  const p: Vec3 = [.68, 1.34, -.12], q: [number,number,number,number] = [0,Math.sin(yaw/2),0,Math.cos(yaw/2)];
  w.men.Donnie.head = p;
  w.men.Donnie.headDrawn = { p, q, halfM: half, radiusM: Math.min(...half) };
  function step(at?: Vec3, pulse?: "left" | "right", restore = false) {
    const input = stillInputs(w.tick, config);
    for (const { t, side } of tools) {
      const own = side === "left" ? at : restore ? [0,.28,0] as Vec3 : undefined;
      t.p = own ? add(p, rot(q, own)) : [side === "left" ? -.2 : .2,.91,.43];
      w.hands.more[side].thing = { p: t.p, q: t.q };
      w.hands.more[side].real.p = [...t.p];
      input.hands[side].tracked = true;
      input.hands[side].pinch = side === pulse ? 1 : 0;
    }
    shop.step(w, input, w.tick, ctx);
    w.tick++;
  }
  const leave = () => { for (let k = 0; k < 96; k++) step(); };
  const heard = () => shop.dispatchedEvents().filter(v => v.event.startsWith("use.")).map(v => v.event);
  const audio = (id: string) => w.sound.events.filter(s => s.id === id).map(s => s.action);
  step(); step(undefined, "right"); step(); step(undefined, "left"); step();
  return { shop, w, e, p, q, step, leave, heard, audio };
}

for (const yaw of [-1.4, 1.4]) {
  it("one sweep, two fresh passes and a revisit; yaw " + yaw, () => {
    const { shop, w, e, step, leave, heard, audio } = fixture(yaw);
    const a = at(yaw < 0 ? -.08 : .08), b = at(-a[0]);
    step(a);
    const first = w.shop.hair;
    step(at(0)); step(b);
    expect(w.shop.hair).toBe(first);
    expect(heard()).toEqual([cut]);
    expect(e.temper.spokenMomentsTonight.has("G5.m02")).toBe(true);
    leave(); step(b);
    const second = w.shop.hair;
    leave(); step(at(0));
    const third = w.shop.hair;
    leave(); step(a);
    expect(w.shop.hair).toBe(third);
    const masks = [first, second, third].map(read);
    const events = shop.dispatchedEvents().filter(v => !v.event.startsWith("buy.")).map(v => v.event);
    // Feed only the actual mullet rows to a separate talk bench, allowing
    // each sequence to finish. This checks scheduling, not live playback.
    const talk = createBench();
    talk.dealHand(1); talk.settle();
    for (const event of heard()) if (event === cut) {
      talk.tell(event, { man: "Donnie" }); talk.settle(); talk.run(2);
    }
    const ids = talk.ids().filter(id => ["G5.03","G5.r01","G5.04"].includes(id));
    console.log({ yaw, masks, events, ids, loops: audio("clip.cut"), buzz: audio("clip.buzz") });
    expect.soft(masks).toEqual([yaw < 0 ? 2 : 4,6,7]);
    expect.soft(heard()).toEqual([cut,cut,cut,skin]);
    expect.soft(events).toContain("temper.donnie.2");
    expect.soft(ids).toEqual(["G5.03","G5.r01","G5.04"]);
    expect.soft(audio("clip.cut")).toEqual(["play","stop","play","stop","play","stop"]);
    expect(audio("clip.buzz")).toEqual(["play"]);
    expect(e.recovery.room.clippersRunning).toBe(true);
    expect(w.shop.hair.donnieMustacheWhole).toBe(true);
    shop.dispose();
  });
}

it("a head moving under a fixed blade cannot cut the opposite flank", () => {
  const { shop, w, p, q, step, heard, audio } = fixture(.8);
  step(at(-.08));
  const first = w.shop.hair;
  for (let i = 1; i <= 120; i++) {
    const moved = add(p, rot(q, [-.16 * i/120,0,0]));
    w.men.Donnie.head = moved;
    w.men.Donnie.headDrawn = { ...w.men.Donnie.headDrawn!, p: moved };
    step(at(-.08));
  }
  expect(w.shop.hair).toBe(first);
  expect(heard()).toEqual([cut]);
  expect(audio("clip.cut")).toEqual(["play"]);
  shop.dispose();
});

it("physical centre, same-site skin, independent mustache, tonic, new night", () => {
  const { shop, w, e, step, leave, heard, audio } = fixture(.9);
  const whole = w.shop.hair;
  step(at(0)); leave(); step(at(0));
  expect(heard()).toEqual([cut,skin]);
  expect(audio("clip.cut")).toEqual(["play","stop"]);
  expect(w.shop.hair.donnieMustacheWhole).toBe(true);
  leave(); step([0,-.06,.12]);
  expect(w.shop.hair.donnieMustacheWhole).toBe(false);
  expect.soft(read(w.shop.hair)).toBe(1);
  leave(); step(at(.08));
  expect.soft(read(w.shop.hair)).toBe(5);
  expect(w.shop.hair.donnieMustacheWhole).toBe(false);
  leave(); step(undefined, undefined, true);
  expect(w.shop.hair).toStrictEqual(whole);
  leave(); step(at(.08));
  expect.soft(read(w.shop.hair)).toBe(4);
  e.onNewNight(); e.syncWorld(w);
  expect(w.shop.hair).toStrictEqual(whole);
  expect(e.temper.spokenMomentsTonight.has("G5.m02")).toBe(false);
  shop.dispose();
});

it("same-night save round trip, legacy whole cut, stale and malformed data", () => {
  const { shop, w, e, step } = fixture(-1);
  const whole = w.shop.hair;
  const old = e.exportMemory();
  expect(old.hair).toStrictEqual({ salBald: true, donnieMustacheWhole: true });
  step(at(-.08));
  const json = writeShopMemory(e.exportMemory());
  const fresh = createShopEngine();
  const restore = (data: unknown) => {
    fresh.restoreMemory(data); fresh.syncWorld(w);
    return w.shop.hair;
  };
  const restored = restore(json);
  console.log({ saved: JSON.parse(json).hair, restored });
  expect.soft(restored).toStrictEqual({ ...whole, donnieMulletCut: true, donnieMulletMask: 2 });
  expect(restore(old)).toStrictEqual(whole);
  for (const bad of [-1,0,8,2.2,Infinity,NaN,"4",true,null]) {
    expect(restore({ ...old, hair: { ...old.hair, donnieMulletMask: bad } })).toStrictEqual(whole);
  }
  const legacy = { ...old, hair: { ...old.hair, donnieMulletCut: true } };
  expect.soft(read(restore(legacy))).toBe(7);
  const direct = () => fresh.useItem({ item: "clippers", kind: "cut", man: "Donnie", zone: "mullet" }).effect.events[0].event;
  expect.soft(direct()).toBe(skin);
  fresh.useItem({ item: "tonic", kind: "shake_on_man", man: "Donnie" });
  expect(fresh.exportMemory().hair).toStrictEqual(old.hair);
  expect(direct()).toBe(cut);
  fresh.syncWorld(w);
  expect(w.shop.hair).toStrictEqual({ ...whole, donnieMulletCut: true });
  expect.soft(read(restore(writeShopMemory(fresh.exportMemory())))).toBe(7);
  fresh.onNewNight();
  expect(fresh.exportMemory().hair).toStrictEqual(old.hair);
  shop.dispose();
});

// Compare every original point against the full legacy nape displacement.
// Independent thirds of the measured node box [-.1285,.1279] metres.
for (const tier of ["rough","film"] as const) {
  it(tier + ": each spatial pass moves only its own original Tripo vertices; exact restore", async () => {
    const { scene } = await parseGlb("public/assets/men/donnie-head." + tier + ".glb");
    const head = headOf("Donnie", tier, scene);
    const mesh = head.root.getObjectByName(tier === "film" ? "hair" : "head") as Mesh;
    const pos = mesh.geometry.getAttribute("position"), part = mesh.geometry.getAttribute("_part");
    const snapshot = () => Float32Array.from({ length: pos.count * 3 }, (_,i) => pos.getComponent(Math.floor(i/3), i%3));
    const original = snapshot();
    const { shop, w, step, leave } = fixture(-1.2);
    const whole = w.shop.hair;
    applyHair(head, { ...whole, donnieMulletCut: true });
    const full = snapshot();
    applyHair(head, whole);
    const results = [];
    for (const [x, mask] of [[.08,4],[0,5],[-.08,7]]) {
      step(at(x));
      const hair = JSON.parse(JSON.stringify(w.shop.hair));
      const wrote = applyHair(head, hair);
      expect(applyHair(head, hair)).toBe(false);
      expect(hairShown(head).key).toBe("donnie.mullet");
      const now = snapshot();
      let wrong = 0, moved = 0, eligible = 0;
      for (let i = 0; i < pos.count; i++) {
        const j = i * 3, dx = original[j] + .0003;
        const bit = Math.abs(dx) < .1282/3 ? 1 : dx < 0 ? 2 : 4;
        const lower = original[j+1] < -.045 && (tier === "film" || Math.round(part.getX(i)) === 6);
        const target = lower && (mask & bit) ? full : original;
        if (lower && (mask & bit)) eligible++;
        if (now[j] !== original[j] || now[j+1] !== original[j+1] || now[j+2] !== original[j+2]) moved++;
        if (now[j] !== target[j] || now[j+1] !== target[j+1] || now[j+2] !== target[j+2]) wrong++;
      }
      results.push({ mask, wrote, eligible, moved, wrong });
      leave();
    }
    step(undefined, undefined, true);
    applyHair(head, w.shop.hair);
    console.log({ tier, points: pos.count, results });
    expect(snapshot().every((v,i) => v === original[i])).toBe(true);
    expect(results.every(r => r.wrote && r.eligible > 0 && r.moved === r.eligible && !r.wrong)).toBe(true);
    shop.dispose();
  }, 30000);
}
