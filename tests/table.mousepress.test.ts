// A MOUSE PRESS ON A STACK OF THE PLAYER'S PILE (the lead's B4055, Dec 8, 2026: "the press on a lower stack
// that pushes the stacks over it up to 113.9 mm before the hold: red row first by the page's own input, then
// one mend (the press takes the top stack of that pile, or the hold comes before the push ...), no bar moved").
//
// The page's own input and nothing else: a later night (night.later, seed 1987) with the mouse hands as its
// source, as the page sets them up (the eyes of room.v1 at 1280 by 720). For each of the player's fifteen
// stacks: the pointer is moved to where the stack's middle is in the picture, stands there 60 ticks, and the
// button is pressed and kept down. Every thing is read on every tick against the same night with no press.
//
// THE BAR (mine; taken by the lead, B4119 and B4124): from the button to the tick a hand holds a stack of the
// pressed pile (the pressed one or one over it, so that either mend meets it), no thing but the stack the hand
// comes to hold lies more than 1 mm from where the night with no press has it on that tick; and a hand does
// come to hold one within 300 ticks. The stack the hand comes to hold is left out of that reading (B4124:
// "the row leaves out the stack the hand comes to hold. That stack's own move before the hold is printed and
// held at most 10 mm (6.3 to 6.4 today), so it cannot grow unseen"). MEASURED before this row (tools/table-scratch/bowl-seat/print-takepush.txt): a press
// on the lowest stack pushes the stacks over it up to 113.9 mm before the hold; a press on a pile's top stack
// moves nothing else. RED when written: no mend is made before the row.
//
// ITS SECOND HALF (the lead's B4119: "from the hold to tick 300 no thing outside the hand lies more than 1 mm
// off in the table's plane and none lies on its side"): from the tick after the hold to 300 ticks after the
// button, every thing no hand holds is read each tick against the night with no press, in the table's plane;
// and a thing lies on its side when its own upright axis is more than 45 degrees from upright and is not so
// in the night with no press. MEASURED when written: up to 169.9 mm at 300 ticks.
// MEASURED in Node; Headset: UNKNOWN; this is the mouse's hand, a tracked hand is not read here.
import { describe, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { eyesFovDegrees, gameViews } from "../src/capture/views";
import { config } from "../src/core/config";
import { type InputSource, type Vec3 } from "../src/core/world";
import { mouseHands } from "../src/hands/sources/mouse";
import { tablePort } from "../src/hands/table-port";

const far3 = (a: readonly number[], b: readonly number[]) => Math.sqrt((a[0]! - b[0]!) ** 2 + (a[1]! - b[1]!) ** 2 + (a[2]! - b[2]!) ** 2);
const flat = (a: readonly number[], b: readonly number[]) => Math.sqrt((a[0]! - b[0]!) ** 2 + (a[2]! - b[2]!) ** 2);
/** The upright part of a thing's own upright axis: 1 upright, 0 on its side. */
const upOf = (q: readonly number[]) => 1 - 2 * (q[0]! * q[0]! + q[2]! * q[2]!);
const ON_ITS_SIDE = Math.SQRT1_2;
const WAIT = 60;
const DOWN = 300;
const BAR_M = 0.001;
const OWN_BAR_M = 0.01;
const make = () => {
  const night = startNight({ preset: "night.later", seed: 1987 });
  const v1 = gameViews["room.v1"];
  const ahead: Vec3 = [v1.aim[0] - v1.from[0], v1.aim[1] - v1.from[1], v1.aim[2] - v1.from[2]];
  const aspect = 1280 / 720;
  const mouse = mouseHands(config, tablePort, { fovDegrees: eyesFovDegrees(config, aspect), aspect, ahead });
  night.setSource(mouse as unknown as InputSource);
  night.engine.step(60);
  return { night, mouse, world: night.engine.world };
};

describe("a mouse press on a stack of the player's pile moves no other thing before the hand holds it (B4055)", () => {
  it("night.later, seed 1987, each of the player's fifteen stacks pressed in turn and the button kept down: before a hand holds a stack of that pile no thing but the stack it takes lies more than 1 mm from where the night with no press has it (that stack no more than 10 mm), and a hand holds one within 300 ticks; from the hold to 300 ticks after the button no thing outside a hand lies more than 1 mm off in the table's plane and none lies on its side", () => {
    const base = make();
    const stacks = base.world.things.list.filter((t) => /^stack\.You\./.test(t.id)).map((t) => ({ id: t.id, p: [t.p[0], t.p[1], t.p[2]] as Vec3 }));
    expect(stacks.length, "the player's stacks as the night lays them").toBe(15);
    const alone: Map<string, Vec3>[] = [];
    const aloneUp: Map<string, number>[] = [];
    for (let k = 1; k <= WAIT + DOWN; k++) {
      base.night.engine.step(1);
      alone.push(new Map(base.world.things.list.map((t) => [t.id, [t.p[0], t.p[1], t.p[2]] as Vec3])));
      aloneUp.push(new Map(base.world.things.list.map((t) => [t.id, upOf(t.q)])));
    }
    const lines: string[] = [];
    const read: { id: string; heldAt: number; worstM: number; who: string; ownM: number; afterM: number; afterWho: string; sides: string[] }[] = [];
    for (const { id, p: home } of stacks) {
      const { night, mouse, world } = make();
      // Its pile: the player's stacks whose middles lie over or under it.
      const pile = new Set(stacks.filter((s) => flat(s.p, home) < 0.03).map((s) => s.id));
      const over = stacks.filter((s) => pile.has(s.id) && s.p[1] > home[1] + 1e-6).length;
      const s = mouse.screenOf(home);
      expect(s && Math.abs(s[0]) <= 1 && Math.abs(s[1]) <= 1, `${id} is in the picture`).toBe(true);
      mouse.push(world.tick, { type: "move", x: s![0], y: s![1] });
      let k = 0;
      let heldAt = -1;
      let held = "";
      let worstM = 0;
      let who = "";
      let whoTick = -1;
      let ownM = 0;
      const most = new Map<string, { d: number; k: number }>();
      let afterM = 0;
      let afterWho = "";
      let afterTick = -1;
      const sides: string[] = [];
      const see = () => {
        k++;
        const holds = [world.hands.left.holds, world.hands.right.holds].find((h) => h !== null && pile.has(h));
        if (heldAt < 0 && holds) {
          heldAt = k - WAIT;
          held = `${holds} in the ${world.hands.left.holds === holds ? "left" : "right"} hand`;
          // The first half is closed here: every thing but the one the hand has come to hold (B4124).
          for (const [tid, m] of most) {
            if (tid === holds) ownM = m.d;
            else if (m.d > worstM) {
              worstM = m.d;
              who = tid;
              whoTick = m.k;
            }
          }
        }
        if (heldAt >= 0) {
          // The second half: after the hold, every thing no hand holds, in the table's plane, and none on its side.
          if (k - WAIT > heldAt) {
            const then = alone[k - 1]!;
            const up = aloneUp[k - 1]!;
            for (const t of world.things.list) {
              if (t.heldBy !== null) continue;
              const h = then.get(t.id);
              if (!h) continue;
              const d = flat(t.p, h);
              if (d > afterM) {
                afterM = d;
                afterWho = t.id;
                afterTick = k - WAIT;
              }
              if (Math.abs(upOf(t.q)) < ON_ITS_SIDE && Math.abs(up.get(t.id) ?? 1) >= ON_ITS_SIDE && !sides.includes(t.id)) sides.push(t.id);
            }
          }
          return;
        }
        const was = alone[k - 1]!;
        for (const t of world.things.list) {
          const h = was.get(t.id);
          if (!h) continue;
          const d = far3(t.p, h);
          const m = most.get(t.id);
          if (!m || d > m.d) most.set(t.id, { d, k: k - WAIT });
        }
      };
      for (let i = 0; i < WAIT; i++) { night.engine.step(1); see(); }
      mouse.push(world.tick, { type: "down" });
      for (let i = 0; i < DOWN; i++) { night.engine.step(1); see(); }
      // Where the others lie at the end, flat, against the night with no press (printed, not asked).
      const was = alone[k - 1]!;
      let endM = 0;
      let endWho = "";
      for (const t of world.things.list) {
        const h = was.get(t.id);
        if (!h || t.heldBy !== null || t.id === id) continue;
        const d = flat(t.p, h);
        if (d > endM) { endM = d; endWho = t.id; }
      }
      lines.push(
        `${id} (${over} over it): ${heldAt < 0 ? "NO HAND HOLDS A STACK OF ITS PILE" : `${held} ${heldAt} ticks after the button`}; before that the stack it took lay ${(ownM * 1000).toFixed(1)} mm at most from its place and another thing lay ${(worstM * 1000).toFixed(1)} mm at most from its place in the night with no press${worstM > 0 ? ` (${who}, tick ${whoTick} from the button)` : ""}; ` +
          `after the hold, to ${DOWN} ticks after the button, a thing no hand holds lay ${(afterM * 1000).toFixed(1)} mm at most from it in the table's plane${afterM > 0 ? ` (${afterWho}, tick ${afterTick})` : ""} and ${sides.length} lay on their sides${sides.length ? ` (${sides.join(", ")})` : ""}; ` +
          `${DOWN} ticks after the button the farthest lies ${(endM * 1000).toFixed(1)} mm from it, flat${endM > 0 ? ` (${endWho})` : ""}`,
      );
      read.push({ id, heldAt, worstM, who, ownM, afterM, afterWho, sides });
    }
    console.log(`MEASURED a mouse press on each of the player's stacks, night.later seed 1987, the page's own input:\n  ${lines.join("\n  ")}`);
    for (const r of read) expect(r.heldAt, `${r.id}: the tick from the button on which a hand holds a stack of its pile (-1: none)`).toBeGreaterThanOrEqual(0);
    for (const r of read) expect(r.worstM, `${r.id}: before the hold, the farthest another thing (${r.who}) lay from its place in the night with no press, metres`).toBeLessThanOrEqual(BAR_M);
    for (const r of read) expect(r.ownM, `${r.id}: before the hold, the farthest the stack the hand took lay from its place in the night with no press, metres`).toBeLessThanOrEqual(OWN_BAR_M);
    for (const r of read) expect(r.afterM, `${r.id}: after the hold, the farthest a thing no hand holds (${r.afterWho}) lay in the table's plane from its place in the night with no press, metres`).toBeLessThanOrEqual(BAR_M);
    for (const r of read) expect(r.sides, `${r.id}: the things that lay on their sides after the hold`).toEqual([]);
  }, 240000);
});
