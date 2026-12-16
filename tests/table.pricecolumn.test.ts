// A REAL PRICE OF 3, 4 AND 5 STACKS UNDER SAL'S DRAWN HAND (the lead's B8551, Dec 16, 2026: "one action = one real
// take, touch only, max one reachable column (up to OWED.columnMost)"; B8590).
//
// What it plays: night.later, seed 1987, the three men seated as on the page (seatThree, rough; Sal's own giver
// registered), as tests/men.salballtake does. One thing is bought by the card's own press on tick 30: a bottle
// rocket (3 stacks), a camera (4), a boombox (5). Sal serves it and takes its price from the buyer's pile.
// What is read, on the real night:
//   - the game's money_spent, its row, his one "take the money", the tick of the touch (`owedTakes`);
//   - the column: the stacks of that one touch, the player's and lying the tick before, one under the other;
//   - his hold from the top stack's middle on the tick of the touch (the 30 mm bar), his hands' nearest bone to the
//     top stack then and to each stack while it rides (the 60 mm bar), each stack's longest step (the 60 mm bar);
//   - the money: the felt is the game's count plus what is owed on every tick; the price is taken once, whole;
//   - the next hand: the other men's antes on the ticks of the same night with nothing bought, the dealer's own
//     after his take.
// RED AS LANDED (MEASURED Dec 16, 2026 on lead/gameplay d436a9f3b6 with the batch 025ddaa5ea, and on 6d1c26d881):
// all but the last two assertions hold for 1, 2, 3, 4 and 5 stacks. The last two are told apart (B8608):
//   THE BUNDLE, the column as the one thing his hand has: his nearest bone (ring_1_R, 39.2 mm over the top's
//   middle and 46.5 mm aside) is 60.8 mm from its top stack at the touch and all its ride, 0.8 mm over the bar,
//   with one stack as with five.
//   EACH STACK under the top by itself: 66.5, 70.2, 74.9, 79.3 mm, a stack's height and a little more for each.
// His hold (12.0 mm from the top's middle at the touch, the 30 mm bar) is held. His reach is the men's
// (src/scenes/sal/built/fine.ts); no bar is widened and the test is left red until his hand closes on the column.
// Ticks are counted; nothing waits on wall time. A headset: UNKNOWN.
// Env: ITEMS (a list, "bottle_rocket,camera,boombox"), TICKS (ticks read, 1600).
import * as THREE from "three";
import { describe, expect, it, vi } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import type { Inputs, InputSource, Thing, World } from "../src/core/world";
import type { GameEvent } from "../src/game/events";
import { scriptedHands } from "../src/hands/sources/scripted";
import { tablePort } from "../src/hands/table-port";
import { seatThree } from "../src/scenes/men/nightwrists.tool";
import { registerSalHandSteps } from "../src/scenes/sal/built/handsteps";
import { STEPS } from "../src/scenes/table/handsteps";
import { moneyOf, worthOf } from "../src/scenes/table/money";
import { drawnOnMove, stepsOnMove } from "../src/scenes/table/onmove";
import { owedStacksOf } from "../src/scenes/table/owed";
import { readTheList } from "../src/sound/testing/listread";

vi.setConfig({ testTimeout: 900_000 });
const TICKS = Number(process.env.TICKS ?? 1600);
const ITEMS = (process.env.ITEMS ?? "bottle_rocket,camera,boombox").split(",");
const BONE_MOST_MM = 60;
const far = (a: readonly number[], b: readonly number[]) => Math.hypot(a[0]! - b[0]!, a[1]! - b[1]!, a[2]! - b[2]!);

const start = (item: string | null) => {
  const night = startNight({ preset: "night.later", seed: 1987 });
  const world = night.engine.world as World;
  const hands = scriptedHands(config, tablePort, night.engine.ctx.random, []);
  let n = 0;
  night.setSource({
    name: "scripted",
    gripBlend: 1,
    at(tick: number, w: Readonly<World>): Inputs {
      const inputs = (hands as unknown as { at(tick: number, w: Readonly<World>): Inputs }).at(tick, w);
      if (n++ === 30 && item) inputs.presses.push(`shop.buy:${item}`);
      return inputs;
    },
  } as unknown as InputSource);
  return { night, world };
};
const antesOf = (w: World, into: string[]) => { for (const e of w.game.happenings as (GameEvent & { tick: number })[]) if (e.kind === "ante_paid") { const s = `${e.seat} ${e.tick}`; if (!into.includes(s)) into.push(s); } };

describe("a real price of 3 to 5 stacks is one column under Sal's drawn hand", () => {
  it.each(ITEMS)("%s, night.later seed 1987", async (item) => {
    await readTheList();
    const seated = await seatThree("rough");
    const sal = seated.men.Sal;
    const off = registerSalHandSteps(sal as never, config);
    const bones: THREE.Object3D[] = [];
    for (const side of ["L", "R"] as const) seated.bones.Sal[side].traverse((o) => { if ((o as THREE.Bone).isBone) bones.push(o); });
    const v = new THREE.Vector3();
    // The same night with nothing bought: its antes.
    const plain = start(null);
    const plainAntes: string[] = [];
    for (let i = 0; i < TICKS; i++) { plain.night.engine.step(1); antesOf(plain.world, plainAntes); }
    const { night, world } = start(item);
    let drew = -1, boneName = "", boneAt = [0, 0, 0], touchBone = "";
    const nearBone = (at: readonly number[], tick: number): number => {
      if (drew !== tick) { sal.drawAt(world, tick); drew = tick; }
      sal.root.updateMatrixWorld(true);
      let best = Infinity;
      for (const b of bones) { b.getWorldPosition(v); const d = far([v.x, v.y, v.z], at); if (d < best) { best = d; boneName = b.name; boneAt = [v.x, v.y, v.z]; } }
      return best * 1000;
    };
    let spent = -1, spentStacks = 0, total0 = -1;
    const takes: { tick: number; things: string[]; left: number; kind: string; spent: number }[] = [];
    const acts = new Set<string>();
    const off2: string[] = [];
    const antes: string[] = [];
    let lay = new Map<string, { lies: boolean; owner: string; p: number[] }>();
    let column: { id: string; lay: boolean; owner: string; p: number[] }[] = [];
    let touch = -1, holdMm = -1, boneAtTouch = -1, boneNext = -1;
    const ride = new Map<string, { ticks: number; boneMost: number; holdMost: number; stepMost: number; last: number[] | null; parts: Set<string> }>();
    for (let i = 0; i < TICKS; i++) {
      night.engine.step(1);
      const tick = world.tick - 1;
      const list = world.things.list as Thing[];
      antesOf(world, antes);
      for (const h of world.game.happenings as (GameEvent & { tick: number })[]) if (h.kind === "money_spent" && spent < 0) { spent = h.tick; spentStacks = h.stacks; }
      const s = world.men.Sal!;
      if (s.action === "take the money") acts.add(`${s.actionSince} to ${s.actionUntil}`);
      const view = world.game.view!;
      const game = view.seats.You.stacks;
      const felt = worthOf(moneyOf(world.things, "You"));
      const owed = owedStacksOf(world.things);
      if (total0 < 0) total0 = felt;
      // The row is made on the tick after the game's money_spent (tests/table.fine reads it so): from then on.
      if (felt !== game + owed && !(spent >= 0 && tick <= spent)) off2.push(`tick ${tick}: felt ${felt}, game ${game}, owed ${owed}`);
      for (const t of (world.things as { owedTakes?: { tick: number; things: string[]; left: number; kind: string; spent: number }[] }).owedTakes ?? []) {
        if (takes.some((x) => x.tick === t.tick && x.things[0] === t.things[0])) continue;
        takes.push({ tick: t.tick, things: [...t.things], left: t.left, kind: t.kind, spent: t.spent });
        if (touch < 0) {
          touch = t.tick;
          column = t.things.map((id) => ({ id, lay: lay.get(id)?.lies === true, owner: lay.get(id)?.owner ?? "?", p: lay.get(id)?.p ?? [0, 0, 0] }));
          const top = list.find((x) => x.id === t.things[0])!;
          const sm = stepsOnMove(list, top);
          if (sm) holdMm = far(sm.steps.holdAt(touch), column[0]!.p) * 1000;
          boneAtTouch = nearBone(column[0]!.p, touch);
          touchBone = `${boneName}, ${((boneAt[1]! - column[0]!.p[1]) * 1000).toFixed(1)} mm over it and ${(Math.hypot(boneAt[0]! - column[0]!.p[0], boneAt[2]! - column[0]!.p[2]) * 1000).toFixed(1)} mm aside`;
          boneNext = nearBone(column[0]!.p, touch + 1);
        }
      }
      if (touch >= 0 && tick <= touch + 400) {
        for (const c of column) {
          const t = list.find((x) => x.id === c.id);
          if (!t) continue;
          const d = drawnOnMove(world, t, tick);
          if (!d) continue;
          let r = ride.get(c.id);
          if (!r) ride.set(c.id, (r = { ticks: 0, boneMost: 0, holdMost: 0, stepMost: 0, last: null, parts: new Set() }));
          r.parts.add(d.part);
          const at = [d.p[0], d.p[1], d.p[2]];
          if (r.last && !d.hidden) r.stepMost = Math.max(r.stepMost, far(at, r.last) * 1000);
          r.last = d.hidden ? null : at;
          if (d.part === "rides") {
            r.ticks++;
            r.boneMost = Math.max(r.boneMost, nearBone(at, tick));
            const sm = stepsOnMove(list, t);
            if (sm) r.holdMost = Math.max(r.holdMost, far(sm.steps.holdAt(tick), at) * 1000);
          }
        }
      }
      lay = new Map(list.filter((t) => t.kind === "stack").map((t) => [t.id, { lies: t.where === "table" && t.heldBy === null && t.data.path !== true, owner: String(t.owner), p: [t.p[0], t.p[1], t.p[2]] }]));
    }
    off();
    seated.leave();
    const high = column.map((c, k) => (k === 0 ? 0 : (column[k - 1]!.p[1] - c.p[1]) * 1000));
    const across = column.map((c, k) => (k === 0 ? 0 : Math.hypot(column[k - 1]!.p[0] - c.p[0], column[k - 1]!.p[2] - c.p[2]) * 1000));
    const felt = worthOf(moneyOf(world.things, "You"));
    console.log(`PRICECOLUMN ${item}: money_spent ${spent} (${spentStacks} stacks); his "take the money" ${[...acts].join("; ")}; touches ${takes.map((t) => `${t.tick} ${t.kind} [${t.things.map((x) => x.replace("stack.", "")).join(", ")}] left ${t.left}`).join("; ")}; the column the tick before: ${column.map((c) => `${c.id.replace("stack.", "")} ${c.owner} ${c.lay ? "lies" : "DOES NOT LIE"}`).join(", ")}; each under the one before ${high.slice(1).map((x) => x.toFixed(1)).join(", ")} mm, aside ${across.slice(1).map((x) => x.toFixed(1)).join(", ")} mm; at the touch his hold ${holdMm.toFixed(1)} mm from the top's middle, nearest bone ${boneAtTouch.toFixed(1)} mm (${touchBone}) (his pose of the next tick: ${boneNext.toFixed(1)} mm); while they ride: ${column.map((c) => { const r = ride.get(c.id); return r ? `${c.id.replace("stack.", "")} ${r.ticks} ticks, bone most ${r.boneMost.toFixed(1)}, from the hold most ${r.holdMost.toFixed(1)}, longest step ${r.stepMost.toFixed(1)} mm` : `${c.id.replace("stack.", "")} NOT READ`; }).join("; ")}; the felt ${total0} to ${felt}, the game ${world.game.view!.seats.You.stacks}, owed ${owedStacksOf(world.things)}; ticks the felt is not the game's and what is owed ${off2.length}; antes: ${antes.join(", ")} (with nothing bought: ${plainAntes.join(", ")})`);
    for (const o of off2.slice(0, 5)) console.log(`PRICECOLUMN OFF ${o}`);
    const price = config.shop.items.find((x) => x.id === item)!.price / config.game.stackValue;
    expect(spentStacks, "the game's price").toBe(price);
    // One action, one touch, the whole price.
    expect(acts.size, 'his "take the money"').toBe(1);
    expect(takes.map((t) => [t.kind, t.things.length, t.left]), "the touches").toEqual([["purchase", price, 0]]);
    // The column: the player's, lying, one under the other.
    expect(column.every((c) => c.lay && c.owner === "You"), "each lay and was his the tick before").toBe(true);
    for (const h of high.slice(1)) expect(Math.abs(h - 6), "a stack's height under the one before, mm").toBeLessThan(1.5);
    // The hand: its hold at the touch, a bone at the top then and at each while it rides, no step over the bar.
    expect(holdMm, "his hold from the top's middle at the touch").toBeLessThanOrEqual(STEPS.touchMostM * 1000 + 1e-6);
    for (const c of column) {
      const r = ride.get(c.id)!;
      expect(r, `${c.id} read`).toBeDefined();
      expect(r.ticks, `${c.id} rides`).toBeGreaterThan(0);
      expect(r.stepMost, `${c.id}: longest step`).toBeLessThanOrEqual(STEPS.stepMostM * 1000 + 1e-6);
    }
    // The money and the next hand.
    expect(off2, "ticks the felt is not the game's count and what is owed").toEqual([]);
    expect([felt, owedStacksOf(world.things)], "the felt in the end, owed").toEqual([total0 - price, 0]);
    // The next hand: the other men's antes on their ticks; the dealer's own after his serve and his take (he is
    // the one hand for both; how long the serve keeps him is the shop's and the lead's, not read here).
    const until = Number([...acts][0]!.split(" to ")[1]);
    expect(antes.filter((a) => !a.startsWith("Sal ")), "the other men's antes").toEqual(plainAntes.filter((a) => !a.startsWith("Sal ")));
    expect(antes.filter((a) => a.startsWith("Sal ")).length, "the dealer's ante in the ticks read").toBe(1);
    expect(Number(antes.find((a) => a.startsWith("Sal "))!.split(" ")[1]), "the dealer's ante is after his take").toBeGreaterThanOrEqual(until);
    // LAST, so that a miss here says all above held: a bone of his hands within the 60 mm bar of the top at the
    // touch and of each stack of the column while it rides. The bar is not widened for the lower stacks.
    // TWO THINGS, TOLD APART (the lead's B8608, Dec 16, 2026: "distinguish the physical pose's contact with the whole
    // cash bundle from being in contact with each individual bottom bill"):
    //   THE BUNDLE: the column as the one thing his hand has. A bone within the bar of the stack of it nearest
    //   his hand (the top) at the touch and on every tick it rides.
    //   EACH STACK: a bone within the same bar of every stack of it by itself, the lowest too, which lies a
    //   stack's height further for each one over it.
    const bundleMost = Math.max(boneAtTouch, ...column.map((c) => ride.get(c.id)!.boneMost).slice(0, 1));
    const bundleOver = bundleMost > BONE_MOST_MM ? [`the top, at the touch ${boneAtTouch.toFixed(1)} mm, riding ${ride.get(column[0]!.id)!.boneMost.toFixed(1)} mm`] : [];
    const eachOver = column.slice(1).filter((c) => ride.get(c.id)!.boneMost > BONE_MOST_MM).map((c) => `${c.id.replace("stack.", "")} riding ${ride.get(c.id)!.boneMost.toFixed(1)} mm`);
    console.log(`PRICECOLUMN BUNDLE ${item}: his nearest bone to the bundle (its top stack) ${bundleMost.toFixed(1)} mm at the most; over the ${BONE_MOST_MM} mm bar: ${bundleOver.join(", ") || "none"}`);
    console.log(`PRICECOLUMN EACH ${item}: his nearest bone to each stack under the top, at the most: ${column.slice(1).map((c) => `${c.id.replace("stack.", "")} ${ride.get(c.id)!.boneMost.toFixed(1)}`).join(", ") || "none under it"} mm; over the ${BONE_MOST_MM} mm bar: ${eachOver.join(", ") || "none"}`);
    expect(bundleOver, `THE BUNDLE: his nearest bone over the ${BONE_MOST_MM} mm bar`).toEqual([]);
    expect(eachOver, `EACH STACK under the top: his nearest bone over the ${BONE_MOST_MM} mm bar`).toEqual([]);
  });
});
