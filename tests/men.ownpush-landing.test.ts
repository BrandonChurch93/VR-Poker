// THE STACKS OF A MAN'S OWN PUSH, LET GO FROM ONE COLUMN ON ONE TICK: NONE COMES DOWN THROUGH ONE THAT STILL GOES
// (the lead's B10973 and B10978, Dec 17, 2026: "a small red reproduction separate from your wrists"; "red made-world
// control first ... no special ID/tick"; "Check both release endpoints and swept pairs over all four paid pieces
// plus change").
//
// A MADE WORLD, NO WRIST: Vince has no stack lying and one roll; a call of 4 breaks the roll (4 paid out of his
// hand, 1 change to his piles). The giver is MADE UP: one hand, the roll's touch +20 and let go +24, the five
// stacks' touch +24, the change taken 150 mm aside and let go +40, the four's let go +64 from one column, the lowest (nth 0) 22 mm over
// where the roll lay in height (MEASURED on the real hand, seed 22: 789 mm). The column's let go place is every
// place of a grid, none chosen for a pot: the table's own pot places are what they are.
// Nothing here says his real hand reaches any of it.
import { afterEach, describe, expect, it } from "vitest";
import { clockNumbers, config } from "../src/core/config";
import { createRandom } from "../src/core/random";
import type { ManName } from "../src/game/events";
import { emptyWorld, stillInputs, type Ctx, type Thing, type Vec3, type World } from "../src/core/world";
import { system } from "../src/scenes/table";
import { moneyOf, potOf, pushToPot, worthOf } from "../src/scenes/table/money";
import { forgetNoSteps, registerHandSteps, registerOwnBreak, type StepsGiver } from "../src/scenes/table/handsteps";
import { drawnOnMove } from "../src/scenes/table/onmove";
import { kindOf } from "../src/scenes/table/kinds";

const clock = clockNumbers(config);
const MAN = "Vince" as ManName;
const WORTH = Math.round(config.game.rollValue / config.game.stackValue);
const CALL = 4;
const LEN = 104;
const [STACK_W, STACK_H, STACK_D] = kindOf("stack").size;
const yawOf = (q: readonly number[]) => Math.atan2(2 * (q[3]! * q[1]! + q[0]! * q[2]!), 1 - 2 * (q[1]! * q[1]! + q[0]! * q[0]!));
type Shown = { id: string; p: Vec3; yaw: number; part: string };
/** Two flat stacks one in the other: their boxes share volume (faces that only touch do not). */
const inOneAnother = (a: { p: Vec3; yaw: number }, b: { p: Vec3; yaw: number }): boolean => {
  if (Math.abs(a.p[1] - b.p[1]) >= STACK_H - 1e-9) return false;
  const axes = [a, b].flatMap((o) => [[Math.cos(o.yaw), -Math.sin(o.yaw)], [Math.sin(o.yaw), Math.cos(o.yaw)]]);
  const reach = (o: { yaw: number }, v: number[]) => (STACK_W * Math.abs(v[0]! * Math.cos(o.yaw) - v[1]! * Math.sin(o.yaw)) + STACK_D * Math.abs(v[0]! * Math.sin(o.yaw) + v[1]! * Math.cos(o.yaw))) / 2;
  return axes.every((v) => Math.abs((a.p[0] - b.p[0]) * v[0]! + (a.p[2] - b.p[2]) * v[1]!) < reach(a, v) + reach(b, v) - 1e-9);
};
const between = (a: Shown, b: Shown, u: number) => ({ p: [a.p[0] + (b.p[0] - a.p[0]) * u, a.p[1] + (b.p[1] - a.p[1]) * u, a.p[2] + (b.p[2] - a.p[2]) * u] as Vec3, yaw: a.yaw + (b.yaw - a.yaw) * u });
const takeAway: (() => void)[] = [];
afterEach(() => {
  while (takeAway.length) takeAway.pop()!();
  forgetNoSteps();
});

const run = (letGoAt: readonly [number, number]) => {
  const world: World = emptyWorld(config, config.seed);
  const ctx: Ctx = { config, random: createRandom(config.seed), clock };
  system.init(world, ctx);
  let tick = 0;
  const step = () => { world.tick = tick; system.step(world, stillInputs(tick, config), tick, ctx); tick++; };
  for (let i = 0; i < 30; i++) step();
  // Made: none of his stacks lies in his piles; his first roll lies where it lies.
  for (const t of moneyOf(world.things, MAN).filter((t) => t.kind === "stack")) { t.owner = null; t.data.spot = "gone"; t.where = "away"; }
  const rolls = moneyOf(world.things, MAN).filter((t) => t.kind === "roll");
  const roll = rolls[0]!;
  for (const t of rolls.slice(1)) { t.owner = null; t.data.spot = "gone"; t.where = "away"; }
  const counts = () => ({ his: worthOf(moneyOf(world.things, MAN)), pot: worthOf(potOf(world.things)) });
  const man = (action: string, since: number, until: number) => { (world.men as Record<string, unknown>)[MAN] = { action, variant: 0, actionSince: since, actionUntil: until, args: [], queue: [] }; };
  const asked: string[] = [];
  const giver: StepsGiver = (move) => {
    if (move.action !== "call" || typeof move.ownBreak !== "number" || !move.ownRoll) return null;
    asked.push(`${move.kind}#${move.nth}/${move.of}${move.fromHand === true ? " out of his hand" : ""}`);
    const S = move.actionSince;
    const R = move.ownRoll;
    const P: Vec3 = [letGoAt[0], R[1] + 0.022, letGoAt[1]];
    const hand = (t: number): Vec3 => {
      const u = Math.min(1, Math.max(0, (t - S - 40) / 24));
      return [R[0] + (P[0] - R[0]) * u, R[1] + (P[1] - R[1]) * u, R[2] + (P[2] - R[2]) * u];
    };
    const layer = (n: number) => (t: number): Vec3 => { const h = hand(t); return [h[0], h[1] + STACK_H * n, h[2]]; };
    if (move.kind === "roll_in") return { touch: S + 20, letGo: S + 24, holdAt: hand };
    // The change: off the column's top and 150 mm aside at that height by +36 (clear of the column's outline), let go +40.
    if (move.kind === "change_out") return { touch: S + 24, letGo: S + 40, holdAt: (t) => { const h = layer(move.nth)(t); const u = Math.min(1, Math.max(0, (t - S - 24) / 12)); return [h[0] - 0.15 * u, h[1], h[2]]; } };
    return { touch: S + 24, letGo: S + 64, holdAt: layer(move.nth) };
  };
  takeAway.push(registerHandSteps(MAN, giver));
  takeAway.push(registerOwnBreak(MAN, "call", (shape) => shape.stacks === CALL && shape.worth === WORTH && shape.lying === 0));
  const before = counts();
  const madeBefore = world.things.list.filter((t) => t && t.kind === "stack" && t.id.startsWith(`stack.${MAN}.`)).length;
  const F = tick;
  man("call", F, F + LEN);
  pushToPot(world.things, MAN, CALL, F, clock, { seat: MAN, kind: "call" });
  const after = counts();
  const five = world.things.list.filter((t) => t && t.kind === "stack" && t.id.startsWith(`stack.${MAN}.`)).slice(madeBefore);
  const shownOf = (t: Thing, k: number): Shown | null => {
    const d = drawnOnMove(world, t, k);
    if (d ? d.hidden === true : t.where === "man" || t.where === "away") return null;
    return { id: t.id, p: d ? [d.p[0], d.p[1], d.p[2]] : [t.p[0], t.p[1], t.p[2]], yaw: yawOf(d ? d.q : t.q), part: d ? String(d.part) : "world" };
  };
  const stamps = () => five.map((t) => `${t.id} ${String(t.data.mvKind)}#${String(t.data.mvNth)}/${String(t.data.mvOf)}${t.data.mvFromHand === true ? " hand" : ""}${typeof t.data.mvOwn === "number" ? " own" : ""}`);
  let was: Shown[] = [];
  let stamped: string[] = [];
  let letGo = -1;
  const endpoint: string[] = [], swept: string[] = [], lay: string[] = [], trace: string[] = [];
  let money = 0;
  for (let k = 0; k < 150; k++) {
    if (tick === F + LEN) man("idle", F + LEN, F + LEN + 6000);
    step();
    if (!stamped.length && five.some((t) => typeof t.data.mvSince === "number")) { stamped = stamps(); letGo = Number(five.find((t) => typeof t.data.mvSince === "number")!.data.mvSince) + 64; }
    const c = counts();
    if (c.his !== after.his || c.pot !== after.pot) money++;
    const now = five.map((t) => shownOf(t, tick)).filter((x): x is Shown => !!x);
    for (const x of now) { const w = was.find((y) => y.id === x.id); if (w && w.part !== x.part && (x.part === "world" || x.part === "landed")) lay.push(`${x.id} +${tick - letGo} at ${(x.p[1] * 1000).toFixed(1)}`); }
    for (let i = 0; i < now.length; i++) for (let j = i + 1; j < now.length; j++) {
      const a = now[i]!, b = now[j]!;
      const tag = `${a.id}(${a.part} ${(a.p[1] * 1000).toFixed(1)})/${b.id}(${b.part} ${(b.p[1] * 1000).toFixed(1)}) ${tick > letGo ? "after" : "before"} the let go, +${tick - letGo}`;
      if (inOneAnother(a, b)) endpoint.push(tag);
      const wa = was.find((y) => y.id === a.id), wb = was.find((y) => y.id === b.id);
      if (!wa || !wb) continue;
      let hit = 0;
      for (let s = 1; s < 16; s++) if (inOneAnother(between(wa, a, s / 16), between(wb, b, s / 16))) hit++;
      if (hit) swept.push(`${tag}, ${hit}/15 of the tick, from ${(wa.p[1] * 1000).toFixed(1)}/${(wb.p[1] * 1000).toFixed(1)}`);
    }
    if (tick > letGo && tick <= letGo + 20) trace.push(`+${tick - letGo} ${now.map((x) => `${x.id.slice(-2)} ${x.part} (${x.p.map((q) => (q * 1000).toFixed(1)).join(", ")})`).join(" | ")}`);
    was = now;
  }
  const planned = five.map((t) => `${t.id} ${typeof t.data.mvLandsAt === "number" ? `lies later, +${t.data.mvLandsAt - letGo}` : "lies at its way's end"}`);
  return { before, after, asked, stamped, endpoint, swept, lay, money, trace, planned, lies: five.map((t) => `${t.id} ${t.where} ${String(t.data.spot)} (${t.p.map((q) => (q * 1000).toFixed(0)).join(", ")})`), rollAt: [roll.p[0], roll.p[1], roll.p[2]] };
};

// The let go places: a grid over the felt on his side of the pot, 40 mm apart. None is the real hand's.
const GRID: (readonly [number, number])[] = [];
for (const x of [-0.26, -0.22, -0.18, -0.14]) for (const z of [-0.04, 0, 0.04, 0.08]) GRID.push([x, z]);

describe("a man's own push, four out of his hand let go from one column on one tick (made world, made-up hand)", () => {
  it("at every let go place of the grid: the money is whole, the pieces are the break's, and no two stacks are one in another, on a tick or between two", () => {
    const rows = GRID.map((g) => ({ g, r: run(g) }));
    const first = rows[0]!.r;
    console.log(`OWNPUSH MADE before ${JSON.stringify(first.before)} after ${JSON.stringify(first.after)} stamped ${first.stamped.join(" | ")}`);
    console.log(`OWNPUSH MADE end ${first.lies.join(" | ")}`);
    for (const { g, r } of rows) {
      console.log(`OWNPUSH PLACE (${(g[0] * 1000).toFixed(0)}, ${(g[1] * 1000).toFixed(0)}) endpoint ${r.endpoint.length} swept ${r.swept.length} money off ${r.money} | lies ${r.lay.join("; ")}`);
      for (const x of r.endpoint) console.log(`  ENDPOINT ${x}`);
      for (const x of r.swept) console.log(`  SWEPT ${x}`);
      console.log(`  PLANNED ${r.planned.join(" | ")}`);
      if (r.endpoint.length + r.swept.length > 0) for (const x of r.trace) console.log(`  TRACE ${x}`);
    }
    for (const { r } of rows) {
      expect(r.after.pot - r.before.pot).toBe(CALL);
      expect(r.before.his - r.after.his).toBe(CALL);
      expect(r.money).toBe(0);
      expect(r.stamped.filter((s) => /call#\d\/4 hand own/.test(s)).length).toBe(CALL);
      expect(r.stamped.filter((s) => /change_out#4\/5 hand/.test(s)).length).toBe(1);
    }
    expect(rows.map(({ g, r }) => `(${(g[0] * 1000).toFixed(0)}, ${(g[1] * 1000).toFixed(0)}) endpoint ${r.endpoint.length} swept ${r.swept.length}`).filter((s) => !s.endsWith("endpoint 0 swept 0"))).toEqual([]);
  }, 240_000);
});
