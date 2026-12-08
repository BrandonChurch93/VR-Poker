// THE PLAYER'S HAND DOES NOT GO THROUGH THE TOP OF A MAN'S HEAD (the lead's B2867).
//
// MEASURED before this by the shop's builder (night.later, seed 1987, tick 60): the hands' solids of a man stood
// under the built heads (a ball r 0.13 at the layout's eyesOf: Sal's eyes y 1.1218 against his head's middle
// 1.2912; Vince 1.2000 against 1.3493; Donnie 1.1770 against 1.2941), and the right wrist led to 0.10 m over the
// middle of Sal's head and rested there 40 ticks was held back on 0 ticks.
//
// HELD HERE for each man: the right wrist led to OVER_M over world.men.<man>.head, the place following his head
// each tick, and rested there REST ticks is held back by that man, and the row says so (blockedBy: the man, his
// "hair" or, as it comes over his brow, his "face"). On every tick, with one kind of exception: a man's pose
// changes in steps (Sal's head moved 105 to 209 mm in one tick three times in the 40, MEASURED Dec 7, 2026), and on
// the tick after such a step the hand, which his head has left, is free while it follows; on such a tick the
// clay wrist is still no nearer the head's middle than the ball's radius (MEASURED: Sal 38 of 40 held back, the
// two free ticks 22 and 26, each the tick after a step of 143 and 105 mm, the wrist 207 and 213 mm from the
// middle against the ball's 172; at rest on the ball the wrist stands 198 mm from the middle).
// THE RADII: Sal's is read from his built head (src/scenes/sal/built/places.json, head.halfSize[0]). Vince's and
// Donnie's are STAND-INS (the men's own head radius, sizesOf(...).head) until the built heads' numbers come (the
// lead's B2883, 3), and the row's print says so.
import { describe, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import type { Inputs, InputSource, Vec3, World } from "../src/core/world";
import { scriptedHands } from "../src/hands/sources/scripted";
import { HEAD_BALL_MEN, HEAD_BALL_STAND_IN, headBallRadiusOf, headDrawnKind, headDrawnMiddle, headDrawnOf } from "../src/hands/head-ball";
import type { HandsMore, HeldBackBy } from "../src/hands/state";
import { tablePort } from "../src/hands/table-port";
import { readTheList } from "../src/sound/testing/listread";

type Man = HeldBackBy["man"];
const OVER_M = 0.1;
const LEAD = 50;
const REST = 40;
/** A step of a man's head in one tick over this, metres, frees the hand on the tick after. */
const STEP_M = 0.05;
/** The men whose ball's radius is a stand-in: the table of src/hands/head-ball.ts says which. */
const STAND_IN: Man[] = HEAD_BALL_MEN.filter((m) => HEAD_BALL_STAND_IN[m]);

/**
 * The middle of the solid the hands hold for a man. Where his row writes headDrawn (Sal's second's tip: the head as
 * drawn, up to 182 mm from world.men.Sal.head, MEASURED Dec 7, 2026) that is what the port reads and the solid
 * leaves `head`; so the hand of these rows is led over it: `next` (the head the hands' step meets) for where the
 * hand is led, the tick's own for how far the wrist stands from it afterwards. Where no headDrawn is written,
 * `head`, as before.
 */
const middleOf = (w: Readonly<World>, man: Man, which: "next" | "now"): Vec3 | undefined => {
  const d = headDrawnOf(w.men[man]);
  if (!d) return w.men[man].head;
  const p = which === "next" ? headDrawnMiddle(d) : d.p;
  return [p[0], p[1], p[2]];
};

const over = (man: Man) => {
  const night = startNight({ preset: "night.later", seed: 1987 });
  const world = night.engine.world;
  const hands = scriptedHands(config, tablePort, night.engine.ctx.random, []);
  let n = 0;
  let from = -1;
  let to: Vec3 = [0, 0, 0];
  const source = {
    name: "scripted",
    gripBlend: 1,
    at(tick: number, w: Readonly<World>): Inputs {
      const inputs = (hands as unknown as { at(tick: number, w: Readonly<World>): Inputs }).at(tick, w);
      if (from >= 0 && n >= from) {
        // the place follows his head as his own row has it this tick (a man who acts moves his head)
        const h = middleOf(w, man, "next");
        if (h) to = [h[0], h[1] + OVER_M, h[2]];
        const u = Math.min(1, (n - from + 1) / LEAD);
        const hand = inputs.hands.right;
        const p = hand.wrist.p;
        hand.wrist = { p: [p[0] + (to[0] - p[0]) * u, p[1] + (to[1] - p[1]) * u, p[2] + (to[2] - p[2]) * u], q: hand.wrist.q };
      }
      n++;
      return inputs;
    },
  } as unknown as InputSource;
  night.setSource(source);
  night.engine.step(60);
  expect(world.men[man].head, `${man}: world.men.${man}.head is written`).toBeDefined();
  const head = middleOf(world, man, "next");
  const eyes = tablePort.layout(world).menEyes[man];
  to = [head![0], head![1] + OVER_M, head![2]];
  from = n;
  night.engine.step(LEAD);
  let heldBack = 0;
  let byHim = 0;
  const parts: Record<string, number> = {};
  let least = 9;
  let nearest = 9;
  let steps = 0;
  const free: string[] = [];
  const unheld: string[] = [];
  const ball = tablePort.solids(world).find((x) => x.name === `${man}.head`);
  // an ellipsoid's ball carries its half sizes: the wrist is surely outside it only past the greatest of them
  const r = ball && ball.kind === "ball" ? (ball.half ? Math.max(ball.half[0], ball.half[1], ball.half[2]) : ball.r) : NaN;
  let was: Vec3 = [...middleOf(world, man, "now")!] as Vec3;
  let stepped = 0;
  for (let i = 0; i < REST; i++) {
    night.engine.step(1);
    const more = (world.hands as unknown as { more: HandsMore }).more.right;
    if (more.blocked) heldBack++;
    if (more.blockedBy && more.blockedBy.man === man) {
      byHim++;
      parts[more.blockedBy.part] = (parts[more.blockedBy.part] ?? 0) + 1;
    }
    const h = middleOf(world, man, "now")!;
    const w = world.hands.right.wrist.p;
    const far = Math.hypot(w[0] - h[0], w[1] - h[1], w[2] - h[2]);
    least = Math.min(least, w[1] - h[1]);
    nearest = Math.min(nearest, far);
    if (!(more.blockedBy && more.blockedBy.man === man)) {
      free.push(`tick ${i} (his head stepped ${(stepped * 1000).toFixed(0)} mm the tick before, the wrist ${(far * 1000).toFixed(0)} mm from its middle)`);
      if (!(stepped > STEP_M && far >= r)) unheld.push(`tick ${i}`);
    }
    stepped = Math.hypot(h[0] - was[0], h[1] - was[1], h[2] - was[2]);
    if (stepped > STEP_M) steps++;
    was = [...h] as Vec3;
  }
  return { heldBack, byHim, parts, least, nearest, r, egg: !!(ball && ball.kind === "ball" && ball.half), steps, free, unheld, headY: head![1], eyesY: eyes[1] };
};

describe("a hand led to the top of a man's head", () => {
  it("is held back by him on every tick it rests 0.10 m over the middle of his head, but the tick after his head steps away", { timeout: 120_000 }, async () => {
    const read = await readTheList();
    console.log(`[head-ball] list read: ${read.said.split("\n")[0]}`);
    const rows = (["Sal", "Vince", "Donnie"] as const).map((man) => ({ man, g: over(man) }));
    for (const { man, g } of rows)
      console.log(
        `[head-ball] ${man}: the ball's radius ${g.r.toFixed(4)} m${g.egg ? " (the greatest half size of his head as drawn, an ellipsoid)" : STAND_IN.includes(man) ? " (A STAND-IN, not read from a built head)" : " (his built head's half width)"}; head's middle y ${g.headY.toFixed(4)}, the layout's eyes y ${g.eyesY.toFixed(4)}; the wrist rested ${REST} ticks ${OVER_M} m over the middle: held back on ${g.heldBack}, by him on ${g.byHim} (${Object.entries(g.parts).map(([k, v]) => `${k} ${v}`).join(", ")}); his head stepped over ${STEP_M * 1000} mm on ${g.steps} ticks; free: ${g.free.join("; ") || "none"}; the clay wrist at the least ${(g.nearest * 1000).toFixed(0)} mm from the middle, ${(g.least * 1000).toFixed(0)} mm over it`,
      );
    for (const { man, g } of rows) {
      expect(g.unheld, `${man}: ticks of ${REST} not held back by him that do not follow a step of his head, or with the wrist inside the ball`).toEqual([]);
      expect(g.byHim, `${man}: ticks of ${REST} held back by him`).toBeGreaterThanOrEqual(REST - g.steps);
      expect(Object.keys(g.parts).filter((k) => k !== "hair" && k !== "face"), `${man}: parts other than his hair and face`).toEqual([]);
      expect(g.parts.hair ?? 0, `${man}: ticks held back by his hair`).toBeGreaterThanOrEqual(30);
    }
  });

  it("is one ball for the hands and the table: the port's ball stands at world.men.<man>.head with the radius the table of head-ball.ts gives (at his head as drawn where his row writes that)", async () => {
    await readTheList();
    const night = startNight({ preset: "night.later", seed: 1987 });
    night.engine.step(60);
    const world = night.engine.world;
    for (const man of HEAD_BALL_MEN) {
      // the port reads a man's head only with a wrist within HEAD_GATE_M of his eyes of the layout (the lead's
      // B3099; tests/hands.head-gate.test.ts): the right wrist is put 0.3 m from them, toward the seat
      const e = tablePort.layout(world).menEyes[man];
      const seat = world.hands.right.wrist.p;
      const d = Math.hypot(seat[0] - e[0], seat[1] - e[1], seat[2] - e[2]);
      const was = world.hands.right.wrist;
      world.hands.right.wrist = { p: [e[0] + ((seat[0] - e[0]) / d) * 0.3, e[1] + ((seat[1] - e[1]) / d) * 0.3, e[2] + ((seat[2] - e[2]) / d) * 0.3], q: was.q };
      const ball = tablePort.solids(world).find((s) => s.name === `${man}.head`);
      world.hands.right.wrist = was;
      expect(ball?.kind, `${man}: a ball`).toBe("ball");
      if (ball?.kind !== "ball") continue;
      const head = world.men[man]?.head;
      expect(head, `${man}: his head's row`).toBeDefined();
      const drawn = headDrawnOf(world.men[man]);
      if (drawn) {
        // a man who writes his head as drawn: the solid stands there (tests/hands.head-egg.test.ts holds its form)
        const m = headDrawnMiddle(drawn);
        expect(ball.c, `${man}: the solid's middle is the middle of his head as drawn, no offset`).toEqual([m[0], m[1], m[2]]);
        if (headDrawnKind(drawn) === "egg") {
          expect(ball.half, `${man}: the half sizes are his row's`).toEqual([drawn.halfM![0], drawn.halfM![1], drawn.halfM![2]]);
          expect(ball.r, `${man}: the radius is the least half size`).toBe(Math.min(drawn.halfM![0], drawn.halfM![1], drawn.halfM![2]));
        } else expect(ball.r, `${man}: the radius is his row's`).toBe(drawn.radiusM);
      } else {
        expect(ball.c, `${man}: the ball's middle is his head's middle, no offset`).toEqual([head![0], head![1], head![2]]);
        expect(ball.r, `${man}: the radius`).toBe(headBallRadiusOf(man));
      }
      expect(ball.r).toBeGreaterThan(0.1);
      expect(ball.r).toBeLessThan(0.3);
      console.log(`[head-ball] ${man}: one ball, middle ${ball.c.map((v) => v.toFixed(4)).join(", ")}, radius ${ball.r.toFixed(4)} m${HEAD_BALL_STAND_IN[man] ? " (A STAND-IN)" : ""}`);
    }
  });
});
