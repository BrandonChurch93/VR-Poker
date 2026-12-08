// A MOUSE PRESS ON A STACK OF THE PLAYER'S PILE (the lead's B4055, Dec 8, 2026: "the press on a lower stack
// that pushes the stacks over it up to 113.9 mm before the hold: red row first by the page's own input, then
// one mend (the press takes the top stack of that pile, or the hold comes before the push ...), no bar moved").
//
// The page's own input and nothing else: a later night (night.later, seed 1987) with the mouse hands as its
// source, as the page sets them up (the eyes of room.v1 at 1280 by 720). For each of the player's fifteen
// stacks: the pointer is moved to where the stack's middle is in the picture, stands there 60 ticks, and the
// button is pressed and kept down. Every thing is read on every tick against the same night with no press.
//
// THE BAR (mine; said to the lead in the mail that names this row): from the button to the tick a hand holds
// a stack of the pressed pile (the pressed one or one over it, so that either mend meets it), no other thing
// lies more than 1 mm from where the night with no press has it on that tick; and a hand does come to hold
// one within 300 ticks. MEASURED before this row (tools/table-scratch/bowl-seat/print-takepush.txt): a press
// on the lowest stack pushes the stacks over it up to 113.9 mm before the hold; a press on a pile's top stack
// moves nothing else. RED when written: no mend is made before the row.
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
const WAIT = 60;
const DOWN = 300;
const BAR_M = 0.001;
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
  it("night.later, seed 1987, each of the player's fifteen stacks pressed in turn and the button kept down: before a hand holds a stack of that pile no other thing lies more than 1 mm from where the night with no press has it, and a hand holds one within 300 ticks", () => {
    const base = make();
    const stacks = base.world.things.list.filter((t) => /^stack\.You\./.test(t.id)).map((t) => ({ id: t.id, p: [t.p[0], t.p[1], t.p[2]] as Vec3 }));
    expect(stacks.length, "the player's stacks as the night lays them").toBe(15);
    const alone: Map<string, Vec3>[] = [];
    for (let k = 1; k <= WAIT + DOWN; k++) {
      base.night.engine.step(1);
      alone.push(new Map(base.world.things.list.map((t) => [t.id, [t.p[0], t.p[1], t.p[2]] as Vec3])));
    }
    const lines: string[] = [];
    const read: { id: string; heldAt: number; worstM: number; who: string }[] = [];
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
      const see = () => {
        k++;
        const holds = [world.hands.left.holds, world.hands.right.holds].find((h) => h !== null && pile.has(h));
        if (heldAt < 0 && holds) {
          heldAt = k - WAIT;
          held = `${holds} in the ${world.hands.left.holds === holds ? "left" : "right"} hand`;
        }
        if (heldAt >= 0) return;
        const was = alone[k - 1]!;
        for (const t of world.things.list) {
          if (pile.has(t.id) && t.id === id) continue;
          const h = was.get(t.id);
          if (!h) continue;
          const d = far3(t.p, h);
          if (d > worstM) {
            worstM = d;
            who = t.id;
            whoTick = k - WAIT;
          }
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
        `${id} (${over} over it): ${heldAt < 0 ? "NO HAND HOLDS A STACK OF ITS PILE" : `${held} ${heldAt} ticks after the button`}; before that another thing lay ${(worstM * 1000).toFixed(1)} mm at most from its place in the night with no press${worstM > 0 ? ` (${who}, tick ${whoTick} from the button)` : ""}; ` +
          `${DOWN} ticks after the button the farthest lies ${(endM * 1000).toFixed(1)} mm from it, flat${endM > 0 ? ` (${endWho})` : ""}`,
      );
      read.push({ id, heldAt, worstM, who });
    }
    console.log(`MEASURED a mouse press on each of the player's stacks, night.later seed 1987, the page's own input:\n  ${lines.join("\n  ")}`);
    for (const r of read) expect(r.heldAt, `${r.id}: the tick from the button on which a hand holds a stack of its pile (-1: none)`).toBeGreaterThanOrEqual(0);
    for (const r of read) expect(r.worstM, `${r.id}: before the hold, the farthest another thing (${r.who}) lay from its place in the night with no press, metres`).toBeLessThanOrEqual(BAR_M);
  }, 240000);
});
