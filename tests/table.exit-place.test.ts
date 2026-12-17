// WHAT IS BOUGHT, FINED AND LEFT: EACH DEBIT ONCE, THE THING IN ITS PLACE, NOTHING AFTER THE EXIT (the lead's B9684,
// Dec 16, 2026, 9:18 PM MT: "include a check of the delivered thing in its correct place (near-floor objects by
// their floor rules, never through a hand). Verify no post-exit loss/duplicate charges"; B9645: "a fine while a
// price is owed ... cover refund at Leave and no double debit or second physical stack. Tests only").
// Tests only: no source is changed for it. Its fixture is its own; no other test's night is used or changed.
//
// THE NIGHT: the engine's own night (preset night.first, the game's autoplay, the dealer's built hand registered as
// the film has it), stepped to the first quiet tick of the first hand's draw. From there three things are pressed
// 30, 60 and 90 ticks on: a lighter (1 stack), a boombox (5) and a camera (4). Ticks are the tick stepped.
// CONSTRUCTED: the presses are scripted (no finger path) and the hands are the still hands; a fine is raised by the
// fixture's two shop calls (the shop engine's own `handOnMan`, fist then slap) and by nothing else; a Leave is
// pressed at a STATE of the night read off the world, not at a counted tick.
//
// WHAT IS HELD, in every night
//   1. DEBIT ONCE. The game says `money_spent` once for each order and once for the fine, of its price. No stack and
//      no roll is made in the world that was not there at the quiet tick (no second physical stack).
//   2. THE BOOKS AT THE END. No row left, nothing owed; the felt's count of every seat and of the pot is the game's;
//      the game's total is the start's less what went to the house plus what the game says it gave back.
//   3. THE THING IN ITS PLACE. Every thing handed over: in no hand and of no man on any tick from its making to its
//      rest; at rest; never gone after. On the felt: all of it inside the felt, no overlap with any other thing on
//      the table, never over a hand's rest box. By the floor: `where "floor"`, on the boards (landing.ts FLOOR),
//      outside the table's top by LANDING.clearM or more, clear of the built chair and of every other floor thing,
//      and at its own half height from the tick it is seen to its rest (it never rises toward the table or a hand).
//      The lighter lies on the felt and the boombox on the floor; the camera is held to the rules of where it ends.
//   4. THE EXIT. `player_left` once. After it: no `money_spent`, nothing handed over, no order left waiting. What the
//      game says it gives back is the price of every order debited and not handed over, and of nothing else: a
//      handed thing and a fine are not given back. The stacks the dealer had taken for those orders are said back
//      once (`owedBack`) and land on the player's pile; with none taken nothing is said. On every tick from the
//      Leave on the felt's counts, less what is owed, plus the stacks on their way back (owedBackOf: each counted
//      once, none of them in the pile as well), are the game's, but on the Leave's own tick: there the row still
//      stands for one tick, as on a debit's tick, by the untaken part alone. No order waits and no serve is begun
//      at the end. RED CONTROL: the same ticks read with the stacks on their way back NOT counted are off from
//      the Leave to the tick before they are said back (43 ticks where the Leave follows a take by one tick), and
//      on no other. A fine debited before the Leave may be collected by the dealer's hand after it (the lead's
//      B9698); it is not given back.
//   5. A thing in the air on its serve at the Leave is set away and its price given back: not both.
//
// MEASURED on 2dded61228 (a probe, before this file), seed 1987: lighter at rest on the felt at (0.230, 0.130), 51.0 mm
// from the nearest thing; boombox at LANDING.floorAt, 90 mm outside the top, 50 mm from the chair; camera by the
// floor on the other side, 54 mm from the chair. A fine debited before the Leave is collected by the dealer's hand
// after it (68 and 72 ticks) and is not given back: held here only as "taken at most once, the books close".
// NOT HELD: two rows open at once (it did not occur in these nights), a refused fine, a roll broken for change,
// the picture (no frame is drawn), a headset.
import { afterEach, describe, expect, it, vi } from "vitest";
import { config } from "../src/core/config";
import { createEngine } from "../src/core/engine";
import { makeSystems } from "../src/core/systems";
import { stillInputs, type Thing, type World } from "../src/core/world";
import { forgetNoSteps } from "../src/scenes/table/handsteps";
import { hasKind, kindOf } from "../src/scenes/table/kinds";
import { FLOOR, LANDING, footprintOf, gapBetween, hullOf } from "../src/scenes/table/landing";
import { TABLE } from "../src/scenes/table/layout";
import { moneyOf, potOf, worthOf } from "../src/scenes/table/money";
import { owedStacksOf } from "../src/scenes/table/owed";
import { owedBackOf } from "../src/scenes/table/owedback";
import { seatThree } from "../src/scenes/men/nightwrists.tool";
import { registerSalHandSteps } from "../src/scenes/sal/built/handsteps";
import { readTheList } from "../src/sound/testing/listread";

vi.setConfig({ testTimeout: 900_000 });
const takeAway: (() => void)[] = [];
afterEach(() => { while (takeAway.length) takeAway.pop()!(); forgetNoSteps(); });

type Poly = ReturnType<typeof hullOf>;
const SEATS = ["You", "Sal", "Vince", "Donnie"] as const;
const PRICE: Record<string, number> = { lighter: 1, boombox: 5, camera: 4, fine: config.shop.fineStacks };
const BUYS: [number, string][] = [[30, "lighter"], [60, "boombox"], [90, "camera"]];
const quiet = (w: World): boolean => w.men.Sal.action === "idle" && w.things.waitingDeal === null && !w.things.list.some((t) => t && (t.kind === "card" || t.kind === "stack") && t.data.path === true);
const rectOf = (poly: Poly) => { const r = { x0: Infinity, x1: -Infinity, z0: Infinity, z1: -Infinity }; for (const p of poly) { r.x0 = Math.min(r.x0, p[0]); r.x1 = Math.max(r.x1, p[0]); r.z0 = Math.min(r.z0, p[1]); r.z1 = Math.max(r.z1, p[1]); } return r; };
const HANDS: Poly[] = [1, -1].map((side) => { const h = LANDING.handBox; return hullOf([[side * h.x0, h.z0], [side * h.x1, h.z0], [side * h.x1, h.z1], [side * h.x0, h.z1]]); });

/** What the fixture knows of the night before a step: enough to say a state at which to leave or to call. */
interface Seen {
  w: World;
  t0: number;
  /** Stacks the dealer has taken, by the row's order (`what`). */
  taken: Map<string, number>;
  /** The debits said so far. */
  spends: { tick: number; what: string; stacks: number; dollars: number; to: string }[];
  /** The orders handed over so far (the shop's `bought`). */
  handed: { uid: string; item: string; tick: number }[];
}
interface Plan {
  name: string;
  /** The first of the fixture's two shop calls is made on the first tick this is so; the second 150 ticks later. Absent: no fine. */
  call?: (s: Seen) => boolean;
  /** Leave is pressed on the first tick this is so. Absent: the player stays. */
  leave?: (s: Seen) => boolean;
}
interface Bought { id: string; kind: string; first: number; held: number; inHand: number; rest: number; handGap: number; yMost: number; yLeast: number; lostAt: number; last: Thing }

const night = async (seed: number, plan: Plan) => {
  await readTheList();
  const seated = await seatThree("rough");
  takeAway.push(registerSalHandSteps(seated.men.Sal as never, config));
  const set = makeSystems();
  const engine = createEngine({ seed, mode: "capture", preset: "night.first", config, systems: set.systems, autoplay: true });
  const w = engine.world as World;
  for (let i = 0; i < 15000 && w.game.view?.stage !== "before_draw"; i++) engine.step(1);
  for (let i = 0; i < 3000 && !quiet(w); i++) engine.step(1);
  expect(w.game.view?.stage, "the night came to the first hand's draw").toBe("before_draw");
  const t0 = w.tick;
  const due = new Map<number, string[]>(BUYS.map(([off, item]) => [t0 + off, [`shop.buy:${item}`]]));
  let leaveNow = false;
  let pressed = -1;
  engine.setSource({ name: "scripted", at: (tick) => ({ ...stillInputs(tick, config), presses: [...(due.get(tick) ?? []), ...(leaveNow && pressed < 0 ? ((pressed = tick), ['move:{"do":"leave"}']) : [])] }) });
  const shopEng = set.shop.engine();
  const total0 = SEATS.reduce((n, s) => n + worthOf(moneyOf(w.things, s)), 0) + worthOf(potOf(w.things));
  const seen: Seen = { w, t0, taken: new Map(), spends: [], handed: [] };
  const moneyIds = new Set(w.things.list.filter((t) => t && (t.kind === "stack" || t.kind === "roll")).map((t) => t.id));
  const newMoney: string[] = [];
  const left: { tick: number; givenBack: number; dollars: number }[] = [];
  const backs: { tick: number; things: string[]; stacks: number }[] = [];
  const things = new Map<string, Bought>();
  const fineTakes: number[] = [];
  const takes: string[] = [];
  const backWays = new Map<string, string[]>();
  let lastTaken = -1;
  let fist = -1;
  let slapped = false;
  let handedAtLeave: string[] = [];
  let spendsAtLeave: Seen["spends"] = [];
  let takenAtLeave = new Map<string, number>();
  let inAirAtLeave: string[] = [];
  let calm = 0;
  const offAfter: { tick: number; read: number[]; game: number[] }[] = [];
  const fineThings: string[] = [];
  const offPlain: number[] = [];
  const twice: string[] = [];
  for (let i = 0; i < 12000; i++) {
    if (plan.call && fist < 0 && plan.call(seen)) { fist = w.tick; shopEng.handOnMan({ kind: "fist", man: "Sal" }); }
    if (fist >= 0 && !slapped && w.tick >= fist + 150) { slapped = true; shopEng.handOnMan({ kind: "slap", man: "Sal" }); }
    if (plan.leave && !leaveNow && plan.leave(seen)) {
      leaveNow = true;
      handedAtLeave = seen.handed.map((h) => h.item);
      spendsAtLeave = [...seen.spends];
      takenAtLeave = new Map(seen.taken);
      inAirAtLeave = w.things.list.filter((t) => t && typeof t.data?.bought === "string" && t.where !== "away" && t.where !== "table" && t.where !== "floor").map((t) => t.id);
    }
    engine.step(1);
    const T = w.tick - 1;
    for (const e of w.game.happenings) {
      if (e.kind === "money_spent") seen.spends.push({ tick: T, what: String(e.what), stacks: e.stacks, dollars: e.dollars, to: String(e.to) });
      if (e.kind === "player_left") left.push({ tick: T, givenBack: e.givenBack ?? 0, dollars: e.dollars });
    }
    const ob = w.things.owedBack;
    if (ob && !backs.some((b) => b.tick === ob.tick)) backs.push({ tick: ob.tick, things: [...ob.things], stacks: ob.stacks });
    const o = w.things.owedTaken;
    if (o && o.tick !== lastTaken) {
      lastTaken = o.tick;
      for (const x of (w.things.owedTakes ?? [o]).filter((y) => y.tick === o.tick)) {
        seen.taken.set(x.what, (seen.taken.get(x.what) ?? 0) + x.things.length);
        if (x.kind === "fine") { fineTakes.push(x.tick); fineThings.push(...x.things); }
        takes.push(`${x.what} ${x.things.join("+")}@${x.tick}`);
      }
    }
    for (const id of backs.flatMap((b) => b.things)) {
      const t = w.things.list.find((x) => x && x.id === id);
      const now = t ? `${String(t.owner)}/${String(t.data.spot)}/${t.where}` : "not in the world";
      const way = backWays.get(id) ?? [];
      if (way.length === 0 || way[way.length - 1]!.split("@")[0] !== now) { way.push(`${now}@${T}`); backWays.set(id, way); }
    }
    while (seen.handed.length < w.shop.bought.length) { const b = w.shop.bought[seen.handed.length]!; seen.handed.push({ uid: String(b.uid), item: String(b.item), tick: T }); }
    for (const t of w.things.list) if (t && (t.kind === "stack" || t.kind === "roll") && !moneyIds.has(t.id)) { moneyIds.add(t.id); newMoney.push(`${t.id}@${T}`); }
    let moving = false;
    for (const t of w.things.list) {
      if (!t || typeof t.data?.bought !== "string") continue;
      let s = things.get(t.id);
      if (!s) { s = { id: t.id, kind: t.kind, first: T, held: 0, inHand: 0, rest: -1, handGap: Infinity, yMost: -Infinity, yLeast: Infinity, lostAt: -1, last: t }; things.set(t.id, s); }
      s.last = t;
      if (s.rest < 0) {
        moving = true;
        if (t.heldBy !== null) s.held++;
        if (t.where === "hand" || t.where === "man") s.inHand++;
        if (t.where !== "away" && hasKind(t.kind)) {
          s.yMost = Math.max(s.yMost, t.p[1]);
          s.yLeast = Math.min(s.yLeast, t.p[1]);
          const foot = footprintOf(t);
          for (const h of HANDS) s.handGap = Math.min(s.handGap, gapBetween(foot, h));
        }
        if ((t.where === "table" || t.where === "floor") && t.data.path !== true && t.heldBy === null && Math.hypot(t.v[0], t.v[1], t.v[2]) < 0.001) s.rest = T;
      } else if (s.lostAt < 0 && t.where === "away") s.lostAt = T;
    }
    // From the Leave on, every stack counts once: a taken stack the game has given back and the felt has not yet
    // (owedback.ts, owedBackOf: in the dealer's hand or on its way to it) counts for the player until it lands.
    if (left.length > 0) {
      const onWay = owedBackOf(w);
      const mine = new Set(moneyOf(w.things, "You").map((t) => t.id));
      for (const t of onWay) if (mine.has(t.id)) twice.push(`${t.id}@${T}`);
      const g = [...SEATS.map((s) => w.game.view!.seats[s].stacks), w.game.view!.potStacks];
      const f = [...SEATS.map((s) => worthOf(moneyOf(w.things, s))), worthOf(potOf(w.things))];
      const toSal = (w.things.owed ?? []).filter((x) => x.to === "Sal").reduce((a, x) => a + Math.max(0, x.stacks), 0);
      const read = [f[0]! - owedStacksOf(w.things) + onWay.length, f[1]! + toSal, f[2]!, f[3]!, f[4]!];
      if (read.join() !== g.join()) offAfter.push({ tick: T, read, game: g });
      // RED CONTROL: the same tick read with the stacks on their way back NOT counted.
      if ([read[0]! - onWay.length, ...read.slice(1)].join() !== g.join()) offPlain.push(T);
    }
    // The night is read on for 600 ticks after all that was begun is done: the last thing at rest and the fine
    // taken where the player stays; the game over and no row left where he leaves.
    const rows = (w.things.owed ?? []).length;
    const done = plan.leave
      ? left.length > 0 && w.game.over && rows === 0
      : seen.handed.length === BUYS.length && !moving && rows === 0 && (!plan.call || fineTakes.length > 0);
    calm = done ? calm + 1 : 0;
    if (calm >= 600) break;
  }
  const game = [...SEATS.map((s) => w.game.view!.seats[s].stacks), w.game.view!.potStacks];
  const felt = [...SEATS.map((s) => worthOf(moneyOf(w.things, s))), worthOf(potOf(w.things))];
  return { w, t0, plan, seen, total0, newMoney, left, backs, things: [...things.values()], fineTakes, fineThings, takes, backWays, offPlain, pressed, fist, offAfter, twice, handedAtLeave, spendsAtLeave, takenAtLeave, inAirAtLeave, game, felt, calm };
};

type Night = Awaited<ReturnType<typeof night>>;

/** 1, 2: each debit once, no new money, the books at the end. */
const books = (n: Night): void => {
  const { w, seen } = n;
  const whats = seen.spends.map((s) => s.what);
  expect(new Set(whats).size, `each debit said once: ${whats.join(" ")}`).toBe(whats.length);
  for (const s of seen.spends) expect(s.stacks, `the debit of ${s.what} is its price`).toBe(PRICE[s.what]);
  expect(n.newMoney, "no stack or roll is made in the night").toEqual([]);
  expect(n.fineTakes.length, "a fine is taken at most once").toBeLessThanOrEqual(seen.spends.filter((s) => s.what === "fine").length);
  expect((w.things.owed ?? []).length, "no row is left").toBe(0);
  expect(owedStacksOf(w.things), "nothing is owed").toBe(0);
  expect(n.felt, "the felt's counts are the game's at the end").toEqual(n.game);
  const toHouse = seen.spends.filter((s) => s.to === "house").reduce((a, s) => a + s.stacks, 0);
  const value = seen.spends.length > 0 ? seen.spends[0]!.dollars / seen.spends[0]!.stacks : 1;
  const back = n.left.reduce((a, l) => a + l.givenBack, 0) / value;
  expect(n.game.reduce((a, b) => a + b, 0), "the total: the start's less the house's plus what was given back").toBe(n.total0 - toHouse + back);
};

/** 3: every thing handed over, in its place. */
const places = (n: Night): void => {
  const { w, seen } = n;
  for (const h of seen.handed) {
    const mine = n.things.filter((s) => s.last.data.bought === h.uid);
    expect(mine.length, `${h.item} is a thing in the world`).toBeGreaterThan(0);
    for (const s of mine) {
      const t = s.last;
      const say = `${h.item} (${s.id})`;
      expect(s.held, `${say} is in no hand on its way`).toBe(0);
      expect(s.inHand, `${say} is never where "hand" or "man" on its way`).toBe(0);
      expect(s.rest, `${say} comes to rest`).toBeGreaterThanOrEqual(0);
      expect(s.lostAt, `${say} is not gone after its rest`).toBe(-1);
      expect(hasKind(t.kind), `${say} has a shape`).toBe(true);
      const foot = footprintOf(t);
      const others = (where: string): number => {
        let least = Infinity;
        for (const g of w.things.list) {
          if (!g || g === t || !hasKind(g.kind) || g.where !== where || g.heldBy !== null) continue;
          least = Math.min(least, gapBetween(foot, footprintOf(g)));
        }
        return least;
      };
      if (h.item === "lighter") expect(t.where, `${say} lies on the felt`).toBe("table");
      if (h.item === "boombox") expect(t.where, `${say} lies on the floor`).toBe("floor");
      if (t.where === "table") {
        expect(Math.max(...foot.map((p) => Math.hypot(p[0], p[1]))), `${say} is all inside the felt`).toBeLessThan(TABLE.feltRadius);
        expect(others("table"), `${say} overlaps no other thing on the table`).toBeGreaterThan(0);
        expect(s.handGap, `${say} is never over a hand's rest box`).toBeGreaterThan(0);
        expect(t.p[1], `${say} lies on the felt's height`).toBeGreaterThan(TABLE.feltY);
      } else {
        expect(t.where, `${say} is on the felt or on the floor`).toBe("floor");
        const r = rectOf(foot);
        expect(r.x0 >= FLOOR.x0 && r.x1 <= FLOOR.x1 && r.z0 >= FLOOR.z0 && r.z1 <= FLOOR.z1, `${say} is on the boards`).toBe(true);
        expect(Math.hypot(Math.max(r.x0, 0, -r.x1), Math.max(r.z0, 0, -r.z1)) - TABLE.radius, `${say} is not under the table's top`).toBeGreaterThanOrEqual(LANDING.clearM - 1e-9);
        const c = FLOOR.chairBuilt;
        expect(Math.hypot(Math.max(c.x0 - r.x1, 0, r.x0 - c.x1), Math.max(c.z0 - r.z1, 0, r.z0 - c.z1)), `${say} is clear of the chair`).toBeGreaterThan(0);
        expect(others("floor"), `${say} overlaps no other thing on the floor`).toBeGreaterThan(0);
        const half = kindOf(t.kind).size[1] / 2;
        expect(Math.abs(s.yMost - half), `${say} stays at its half height on the floor from the tick it is seen`).toBeLessThan(0.002);
        expect(Math.abs(s.yLeast - half), `${say} does not sink`).toBeLessThan(0.002);
        expect(s.yMost, `${say} never rises to the table`).toBeLessThan(TABLE.feltY / 2);
      }
    }
  }
};

/** 4, 5: the exit. */
const exit = (n: Night): void => {
  const { w, seen } = n;
  expect(n.pressed, "the state to leave at was reached and Leave pressed").toBeGreaterThanOrEqual(0);
  expect(n.left.length, "player_left is said once").toBe(1);
  const at = n.left[0]!.tick;
  expect(seen.spends.filter((s) => s.tick > at), "no debit after the exit").toEqual([]);
  expect(seen.handed.filter((h) => h.tick > at), "nothing is handed over after the exit").toEqual([]);
  expect(w.shop.orders, "no order is left waiting").toEqual([]);
  expect(w.shop.serve ?? null, "no serve is left begun").toBeNull();
  expect(n.handedAtLeave, "what was handed over stays handed over").toEqual(seen.handed.map((h) => h.item));
  // Every stack counts once from the Leave on, the ones on their way back too.
  expect(n.twice, "no stack on its way back is counted in the pile as well").toEqual([]);
  // On the Leave's own tick the game has given back and the table's row still stands, dropped on the next tick
  // (the same one tick as a debit's: tests/table.debit-tick). There the gap is the part of those prices no stack
  // was yet taken for, at the player's seat alone. On every other tick there is none.
  const untaken = n.spendsAtLeave.filter((s) => s.to === "house" && !n.handedAtLeave.includes(s.what)).reduce((a, s) => a + s.stacks - (n.takenAtLeave.get(s.what) ?? 0), 0);
  expect(n.offAfter.map((x) => x.tick), "from the Leave on the felt, with what is owed and what is on its way back, is the game's on every tick but the Leave's own").toEqual(untaken > 0 ? [at] : []);
  for (const x of n.offAfter) expect(x.read, "on the Leave's tick the gap is the untaken part of what is given back, at the player's seat alone").toEqual([x.game[0]! - untaken, ...x.game.slice(1)]);
  expect(w.game.over, "the night is over").toBe(true);
  // What is given back: the price of every order debited by the Leave and not handed over; no fine.
  const notHanded = n.spendsAtLeave.filter((s) => s.to === "house" && !n.handedAtLeave.includes(s.what));
  const value = n.spendsAtLeave.length > 0 ? n.spendsAtLeave[0]!.dollars / n.spendsAtLeave[0]!.stacks : 1;
  expect(n.left[0]!.givenBack / value, `given back: the price of ${notHanded.map((s) => s.what).join(", ") || "nothing"}`).toBe(notHanded.reduce((a, s) => a + s.stacks, 0));
  // The stacks the dealer had taken for those orders come back, said once.
  const takenFor = notHanded.reduce((a, s) => a + (n.takenAtLeave.get(s.what) ?? 0), 0);
  // RED CONTROL: read without the stacks on their way back, the books are off on every tick from the Leave to the
  // tick before they are said back, and on no other. So counting them once is what closes the books there.
  if (takenFor > 0 && n.backs.length === 1) expect(n.offPlain, "red control: not counting the stacks on their way back is off from the Leave until they are said back").toEqual(Array.from({ length: n.backs[0]!.tick - at }, (_, k) => at + k));
  else expect(n.offPlain, "red control: with no stack on its way back the two readings are one").toEqual(n.offAfter.map((x) => x.tick));
  expect(n.backs.length, "the stacks back are said once, or not at all with none taken").toBe(takenFor > 0 ? 1 : 0);
  expect(n.backs.reduce((a, b) => a + b.stacks, 0), "as many stacks back as were taken for what is not handed over").toBe(takenFor);
  // Each lands on the player's pile. It lies there at the end, unless the fine debited before the Leave was then
  // collected with it (the dealer's take of the pile's top; MEASURED seed 1987: the lighter's stack back on the
  // pile 5057, taken for the fine 5172).
  for (const id of n.backs.flatMap((b) => b.things)) {
    const t = w.things.list.find((x) => x && x.id === id)!;
    expect((n.backWays.get(id) ?? []).some((x) => x.startsWith("You/pile/table@")), `${id} lands on the player's pile again`).toBe(true);
    if (!n.fineThings.includes(id)) expect([t.owner, t.data.spot, t.where], `${id} lies in the player's pile at the end`).toEqual(["You", "pile", "table"]);
  }
  // A thing in the air on its serve at the Leave: away at the end, and its price was given back above.
  for (const id of n.inAirAtLeave) {
    const s = n.things.find((x) => x.id === id);
    if (!s || s.rest >= 0) continue;
    expect(s.last.where, `${id}, on its serve at the Leave, is away`).toBe("away");
    expect(notHanded.length, "and its price is among what is given back").toBeGreaterThan(0);
  }
};

const priceRow = (s: Seen, item: string) => (s.w.things.owed ?? []).find((r) => r.kind === "purchase" && r.what === item);
const debited = (s: Seen, what: string): boolean => s.spends.some((x) => x.what === what);
const PLANS: Plan[] = [
  { name: "the player stays" },
  { name: "a price debited, no stack taken", leave: (s) => priceRow(s, "lighter") !== undefined && (s.taken.get("lighter") ?? 0) === 0 },
  { name: "the lighter's stack taken, the lighter not handed over", leave: (s) => (s.taken.get("lighter") ?? 0) === 1 && s.handed.length === 0 },
  { name: "the lighter in the air on its serve", leave: (s) => s.w.things.list.some((t) => t && t.data?.item === "lighter" && typeof t.data.bought === "string" && t.where === "air" && t.data.path === true) },
  { name: "two handed over, the third pressed", leave: (s) => s.handed.length === 2 },
  { name: "the last price taken in part or whole, its thing not handed over", leave: (s) => s.handed.length === 2 && (s.taken.get("camera") ?? 0) > 0 },
  { name: "a fine and the player stays", call: (s) => s.w.tick >= s.t0 + 1 },
  { name: "a fine debited, a price paid and its thing not handed over", call: (s) => s.w.tick >= s.t0 + 1, leave: (s) => debited(s, "fine") && debited(s, "lighter") && s.handed.length === 0 },
  { name: "a fine taken and a price debited, its thing not handed over", call: (s) => s.w.tick >= s.t0 + 1, leave: (s) => (s.taken.get("fine") ?? 0) === 1 && s.spends.some((x) => x.to === "house" && !s.handed.some((h) => h.item === x.what)) },
  { name: "all handed over, then a fine debited", call: (s) => s.handed.length === 3, leave: (s) => s.handed.length === 3 && debited(s, "fine") },
];

describe("what is bought, fined and left: each debit once, the thing in its place, nothing after the exit (B9684)", () => {
  for (const seed of [1987, 2]) {
    for (const plan of PLANS) {
      it(`seed ${seed}: ${plan.name}`, async () => {
        const n = await night(seed, plan);
        console.log(`EXIT-PLACE seed ${seed} "${plan.name}": quiet ${n.t0}; fist ${n.fist}; leave pressed ${n.pressed}; left ${n.left.map((l) => `${l.tick} back ${l.givenBack}`).join() || "-"}; spends ${n.seen.spends.map((s) => `${s.what} ${s.stacks}@${s.tick}`).join(", ")}; takes ${n.takes.join(", ") || "none"}; backs ${n.backs.map((b) => `${b.things.join("+")}@${b.tick}`).join() || "-"}; their ways ${[...n.backWays].map(([k, v]) => `${k}: ${v.join(" > ")}`).join("; ") || "-"}; off after the Leave ${n.offAfter.map((x) => `${x.tick}: ${x.read.join(" ")} against ${x.game.join(" ")}`).join("; ") || "none"}; handed ${n.seen.handed.map((h) => `${h.item}@${h.tick}`).join(", ") || "none"}; things ${n.things.map((s) => `${s.id} ${s.last.where} rest ${s.rest}`).join(", ") || "none"}; game ${n.game.join(" ")}; felt ${n.felt.join(" ")}; start ${n.total0}`);
        expect(n.calm, "the night was read 600 ticks past its end").toBeGreaterThanOrEqual(600);
        if (plan.call) expect(n.seen.spends.filter((s) => s.what === "fine").length, "the fixture's two shop calls raised one fine").toBe(1);
        if (!plan.leave) {
          expect(n.seen.handed.map((h) => h.item), "all three are handed over").toEqual(BUYS.map((b) => b[1]));
          expect(n.left, "the player stays").toEqual([]);
        }
        books(n);
        places(n);
        if (plan.leave) exit(n);
      });
    }
  }
});
