// A STACK OF A ROLL'S CHANGE THAT THE DEALER'S HAND SETS DOWN AT ITS LANDING LIES FROM THAT TICK (the men's builder's
// ask of 12:49 PM MT Dec 16, 2026, his 1357630e8a, the lead's B9096 and B9104: "Keep the individual heights check
// B8886 until evidence for any revised support on a pair").
//
// A MADE WORLD, A MADE-UP GIVER (the real one is the men's builder's, src/scenes/sal/built/rollbreak.ts, not read
// here): the player's roll is broken for a bet of 3. The dealer's one hand has all five from the swap. The pot's
// three hang under the player's two and are set down one after another, each let go on a tick his hold of it IS
// its landing (nth 3, then nth 2, then nth 4, as his); the hand goes on with the rest over the ones that lie.
// Nothing here says his real hand reaches any of it.
import { afterEach, describe, expect, it } from "vitest";
import { clockNumbers, config } from "../src/core/config";
import { createRandom } from "../src/core/random";
import type { ManName } from "../src/game/events";
import { emptyWorld, stillInputs, type Ctx, type Thing, type Vec3, type World } from "../src/core/world";
import { system } from "../src/scenes/table";
import { breakRoll, moneyOf, moneySpotOf, potOf, pushToPot, worthOf } from "../src/scenes/table/money";
import { ROLL_ACTION, forgetNoSteps, registerHandSteps, type StepsGiver } from "../src/scenes/table/handsteps";
import { drawnOnMove } from "../src/scenes/table/onmove";
import { kindOf } from "../src/scenes/table/kinds";

const clock = clockNumbers(config);
const DEALER = config.game.dealer as ManName;
const WORTH = Math.round(config.game.rollValue / config.game.stackValue);
const BET = 3;
const [STACK_W, STACK_H, STACK_D] = kindOf("stack").size;
const far = (a: readonly number[], b: readonly number[]) => Math.hypot(a[0]! - b[0]!, a[1]! - b[1]!, a[2]! - b[2]!);
const mm = (p: readonly number[]) => `(${p.map((q) => (q * 1000).toFixed(0)).join(", ")})`;
const yawOf = (q: readonly number[]) => Math.atan2(2 * (q[3]! * q[1]! + q[0]! * q[2]!), 1 - 2 * (q[1]! * q[1]! + q[0]! * q[0]!));
/** Two flat stacks one in the other (their boxes share volume; faces that only touch do not). */
const inOneAnother = (a: { p: Vec3; q: readonly number[] }, b: { p: Vec3; q: readonly number[] }): boolean => {
  if (Math.abs(a.p[1] - b.p[1]) >= STACK_H - 1e-9) return false;
  const axes = [a, b].flatMap((o) => { const y = yawOf(o.q); return [[Math.cos(y), -Math.sin(y)], [Math.sin(y), Math.cos(y)]]; });
  const reach = (o: { q: readonly number[] }, v: number[]) => { const y = yawOf(o.q); return (STACK_W * Math.abs(v[0]! * Math.cos(y) - v[1]! * Math.sin(y)) + STACK_D * Math.abs(v[0]! * Math.sin(y) + v[1]! * Math.cos(y))) / 2; };
  return axes.every((v) => Math.abs((a.p[0] - b.p[0]) * v[0]! + (a.p[2] - b.p[2]) * v[1]!) < reach(a, v) + reach(b, v) - 1e-9);
};
const takeAway: (() => void)[] = [];
afterEach(() => {
  while (takeAway.length) takeAway.pop()!();
  forgetNoSteps();
});

const LEN = 120;
const GRAB = 16;
const SWAP = 28;
/** The pot's three by their count, in the order he sets them down, and the ticks after the swap he lets each go; the player's two after. */
const DOWN = [3, 2, 4];
const DOWN_AT = [14, 24, 34];
const LAST = 60;
const HAND: Vec3 = [0.1, 0.9, -0.45];
const CLEAR = 0.012;
const HOME: Vec3 = [-0.3, 0.8, 0.26];
/** How far under the player's part each of the pot's hangs: the first set down the lowest; 8 mm between the parts. */
const under = (i: number) => -(0.008 + STACK_H * (DOWN.length - i));
/** The landings the table gave the pot's three, read when the giver is asked (by count). */
const lands = new Map<number, Vec3>();
const lerp = (a: Vec3, b: Vec3, u: number): Vec3 => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u];
/** His hold of the player's lowest stack on a tick after the swap: from his hand over each landing in turn, then to the player's place. */
const holdBase = (n: number): Vec3 => {
  const pts: { at: number; p: Vec3 }[] = [{ at: 0, p: HAND }];
  // Over each landing two ticks before, down onto it, and up again two ticks after: what is still in his hand goes on a clear `CLEAR` over what lies.
  DOWN.forEach((nth, i) => {
    const l = lands.get(nth);
    if (!l) return;
    const down: Vec3 = [l[0], l[1] - under(i), l[2]];
    const over: Vec3 = [down[0], down[1] + CLEAR, down[2]];
    pts.push({ at: DOWN_AT[i]! - 2, p: over }, { at: DOWN_AT[i]!, p: down }, { at: DOWN_AT[i]! + 2, p: over });
  });
  pts.push({ at: LAST, p: HOME });
  for (let i = 1; i < pts.length; i++) if (n <= pts[i]!.at) return lerp(pts[i - 1]!.p, pts[i]!.p, Math.max(0, (n - pts[i - 1]!.at) / (pts[i]!.at - pts[i - 1]!.at)));
  return HOME;
};
const setDown: StepsGiver = (move) => {
  if (move.action !== ROLL_ACTION) return null;
  if (move.kind === "roll_in") {
    const touch = move.actionSince + GRAB;
    const letGo = move.actionSince + SWAP;
    return { touch, letGo, holdAt: (t) => lerp([move.from[0], move.from[1], move.from[2]], HAND, Math.min(1, Math.max(0, (t - touch) / (letGo - touch)))) };
  }
  if (move.kind !== "change_out" || move.fromHand !== true) return null;
  const touch = move.actionSince + SWAP;
  const i = DOWN.indexOf(move.nth);
  const pot = Math.hypot(move.to[0], move.to[2]) < 0.25 && i >= 0;
  if (pot) lands.set(move.nth, [move.to[0], move.to[1], move.to[2]]);
  const letGo = touch + (pot ? DOWN_AT[i]! : LAST);
  return { touch, letGo, holdAt: (t) => { const b = holdBase(Math.min(t, letGo) - touch); return [b[0], b[1] + (pot ? under(i) : STACK_H * move.nth), b[2]]; } };
};

const night = () => {
  const world: World = emptyWorld(config, config.seed);
  const ctx: Ctx = { config, random: createRandom(config.seed), clock };
  system.init(world, ctx);
  let tick = 0;
  const step = () => { world.tick = tick; system.step(world, stillInputs(tick, config), tick, ctx); tick++; };
  for (let i = 0; i < 30; i++) step();
  for (const t of moneyOf(world.things, "You")) if (t.kind === "stack") { t.owner = null; t.data.spot = "gone"; t.where = "away"; }
  const roll = moneyOf(world.things, "You").find((t) => t.kind === "roll")!;
  roll.p = [-0.115, roll.p[1], 0.04];
  const counts = () => ({ you: worthOf(moneyOf(world.things, "You")), pot: worthOf(potOf(world.things)) });
  const man = (action: string, since: number, until: number) => { (world.men as Record<string, unknown>)[DEALER] = { action, variant: 0, actionSince: since, actionUntil: until, args: [], queue: [] }; };
  return { world, step, roll, counts, man, now: () => tick };
};

describe("the pot's part of a roll's change set down by the dealer's hand at its landing (B9096)", () => {
  it("each of the pot's three lies from the tick his hand lets it go at its landing: it is drawn where the world has it, not held up by the stacks still in his hand that pass over it; no two stacks are drawn one in another; no drawn step over 60 mm; the counts are the game's", () => {
    lands.clear();
    const { world, step, counts, man, now } = night();
    takeAway.push(registerHandSteps(DEALER, setDown));
    const before = counts();
    const F = now();
    const since = F + 3;
    const made = breakRoll(world.things, "You", F, clock);
    const bet = pushToPot(world.things, "You", BET, F, clock);
    expect(made.length).toBe(WORTH);
    expect(bet.map((t) => Number(t.data.mvNth)).sort()).toEqual([2, 3, 4]);
    const on = counts();
    expect(on).toEqual({ you: before.you - BET, pot: before.pot + BET });
    const touch = since + SWAP;
    const idOf = (t: Thing) => t.id.slice(t.id.lastIndexOf(".") + 1);
    const was = new Map<string, Vec3>();
    const longest = new Map<string, number>();
    const laidUp: string[] = [];
    const inOne: string[] = [];
    const letGoAt = new Map<string, number>();
    const worldLies = new Map<string, number>();
    let off = 0;
    for (let k = 0; k < since - F + LEN + 80; k++) {
      const tick = now();
      if (tick === since) man(ROLL_ACTION, since, since + LEN);
      step();
      const c = counts();
      if (c.you !== on.you || c.pot !== on.pot) off++;
      const rows = made.map((t) => {
        const d = drawnOnMove(world, t, tick);
        return { t, id: idOf(t), p: (d ? d.p : [t.p[0], t.p[1], t.p[2]]) as Vec3, q: d ? d.q : t.q, part: d ? String(d.part) : "world", hidden: d ? d.hidden === true : t.where === "man" || t.where === "away" };
      });
      for (const r of rows) {
        if (r.hidden) continue;
        const w = was.get(r.id);
        if (w) longest.set(r.id, Math.max(longest.get(r.id) ?? 0, far(r.p, w)));
        was.set(r.id, r.p);
        const lies = r.t.where === "table" && r.t.data.path !== true;
        if (lies && !worldLies.has(r.id)) worldLies.set(r.id, tick - touch);
        // It lies in the world: drawn there, to 1 mm.
        if (lies && far(r.p, r.t.p) > 0.001) laidUp.push(`+${tick - touch} ${r.id} ${r.part} drawn ${(r.p[1] * 1000).toFixed(1)} world ${(r.t.p[1] * 1000).toFixed(1)}`);
      }
      if (process.env.SETDOWN_ROWS && tick - touch >= 12 && tick - touch <= 38) console.log(`SETDOWN ROW +${tick - touch}: ${rows.map((r) => `${r.id} ${r.hidden ? "hidden" : `${r.part} ${mm(r.p)} w ${r.t.where}${r.t.data.path === true ? "/way" : ""} ${(r.t.p[1] * 1000).toFixed(0)}`}`).join(" | ")}`);
      const seen = rows.filter((r) => !r.hidden);
      for (let i = 0; i < seen.length; i++) for (let j = i + 1; j < seen.length; j++) if (inOneAnother(seen[i]!, seen[j]!)) inOne.push(`+${tick - touch} ${seen[i]!.id}/${seen[j]!.id}`);
    }
    for (const t of made) letGoAt.set(idOf(t), (DOWN.includes(Number(t.data.mvNth)) && moneySpotOf(t) === "pot" ? DOWN_AT[DOWN.indexOf(Number(t.data.mvNth))]! : LAST));
    for (const t of made) console.log(`SETDOWN ${t.id} nth ${Number(t.data.mvNth)} ${moneySpotOf(t)}: his let go +${letGoAt.get(idOf(t))} after the touch; lies in the world +${worldLies.get(idOf(t)) ?? "-"}; longest drawn step ${((longest.get(idOf(t)) ?? 0) * 1000).toFixed(1)} mm; at ${mm(t.p)}, where ${t.where}`);
    console.log(`SETDOWN TICKS A STACK THAT LIES IN THE WORLD IS DRAWN ELSEWHERE ${laidUp.length}${laidUp.length ? `: ${laidUp.slice(0, 40).join("; ")}` : ""}`);
    console.log(`SETDOWN STACK-PAIR TICKS ONE IN ANOTHER ${inOne.length}${inOne.length ? `: ${inOne.slice(0, 40).join("; ")}` : ""}`);
    expect(off).toBe(0);
    expect(counts()).toEqual(on);
    expect(made.every((t) => t.where === "table" && t.data.path !== true)).toBe(true);
    // Each of the pot's three lies in the world from his let go (the one landing, B8908).
    // (Read after the tick's step: his hand has it through the let go's tick, the world has it lying on the next.)
    for (const t of bet) expect(worldLies.get(idOf(t)), `${t.id} lies in the world the tick after his let go`).toBe(letGoAt.get(idOf(t))! + 1);
    expect.soft(laidUp, "ticks a stack that lies in the world is drawn elsewhere").toEqual([]);
    expect.soft(inOne, "stack-pair ticks one in another").toEqual([]);
    for (const [id, d] of longest) expect.soft(d, `longest drawn step of ${id}`).toBeLessThanOrEqual(0.06);
  });
});
