/**
 * A THING LET GO WITH A NAMED PLACE (the lead's B1908 (2), way (a), Dec 6, 2026: "the table's let-go takes the
 * place the hand names ... and brings the thing there on a computed way, as it already does for a thing's home;
 * the hand makes its stroke at a set speed and asks nothing of the table inside a tick. Table: this is yours
 * (B1829); row first: a thing let go with a named place rests within 10 mm of it on the four seeds, the way
 * stays over the felt and through no standing thing, and 0 calls of restOf fall inside any tick."; and his
 * B1909 (7): "read more[side].sentTo as plain data at the release ...; your row for the let-go to the named
 * place fails first on your own tip.").
 *
 * What is read here, on each of four seeds, the table set up and the hand dealt: the player's right hand takes
 * a stack of his, one of his cards, and his keys, each in turn, and makes the stroke the hands' builder named
 * (5 ticks of 33.33 mm, 2.0 m/s, level, 30 mm over the felt, toward the place); on the fifth tick it lets go
 * and `world.hands.more.right.sentTo = { id, at, tick }` is there for that one tick.
 *   THE MOUSE'S WAY: the place named is the let-go's own answer (letGoPlace) for an asked place, taken before
 *   the stroke. The bar: the thing rests within 10 mm of the named place.
 *   THE MADE-UP PLAYER'S WAY: the place named is the asked place itself, with no call. Where that place is
 *   taken the thing cannot lie there: the bar is 10 mm from the table's answer for it, read on the tick before
 *   the let-go; how far that is from the named place is printed.
 *   ON THE WAY, every tick: the whole outline is over the felt, and where the outline is over a standing
 *   thing's the underside is not lower than that thing's top. The same is held for the lying things (money,
 *   cards) on the way, and on the last leg, straight down over its own place.
 *   A MAN'S MONEY (the lead's B1951 (4), Dec 6, 2026: "row first: a stack named among a man's money does not
 *   come down inside a pile; the let-go's answer counts the men's piles as taken (seen failing on the 1 let-go
 *   a seed your row prints)"). The let-go's answer is letGoPlace (queries.ts): freePlaceNear's, but that a
 *   lying thing is read against the piles of every man but its own too. Before it a stack named
 *   (0.2500, -0.0200) came straight down among Donnie's piles, lower than their tops, 1 let-go a seed; and a
 *   stack or a card named the middle of a man's stack was laid in it.
 *   THE COUNT: letgo.ts, AHEAD_TALLY (falls played ahead by the let-go's own rule inside a tick; rests asked of
 *   restOfLetGo) stands still from the tick before the let-go to the rest. That the count counts is seen on
 *   the keys let go with no place named.
 *   THE NEAREST FREE PLACE (the lead's B1979 (3), Dec 6, 2026: "Ruled: the table's answer is the nearest free
 *   place to the named one. The table's builder writes the row in tests/table.namedplace: for every tested
 *   place the answer lies no more than 10 mm farther from the named place than the nearest free place the row
 *   finds itself on a grid of 5 mm, by the same reading of free; printed: the answer's distance for each
 *   place."). The row's own search: the places of a 5 mm grid over the table, nearest the named place first; a
 *   place of the grid is free when the let-go's answer for that very place is that place (the same reading of
 *   free: the call's own). It goes out to the answer's distance and 10 mm. The places: the file's eight, and
 *   the three the hands' builder sent a stack and the keys to past the bound ((0.44, 0), (-0.3, -0.33),
 *   (0.3, -0.33); his 6:45 PM MT: a stack to (0.44, 0) rests 197.0 mm from the pointer's place).
 * On the code before this row (f823ba9c) the place is not read: the thing leaves with the hand's 2.0 m/s.
 */
import { describe, expect, it } from "vitest";
import { clockNumbers, config } from "../src/core/config";
import { createRandom } from "../src/core/random";
import { emptyWorld, stillInputs, type Ctx, type Quat, type Thing, type Vec3, type World } from "../src/core/world";
import type { Card, SeatName } from "../src/game/events";
import * as table from "../src/scenes/table";
import { HAND, LET_GO, LINE, SEAT_NAMES, TABLE, cardOfThing, dealHands, deckCards, footprintOf, freePlaceNear, gapBetween, groundAt, halfOf, hasKind, kindOf, system, thingById, toPot } from "../src/scenes/table";
import type { ThingsSlice } from "../src/core/world";

const clock = clockNumbers();
const SEEDS = [1987, 2, 5, 9];
/** The bar: a thing let go with a named place rests within this of it, metres. */
const REST_M = 0.01;
/** The stroke the hands' builder named (5:39 PM MT): ticks, metres a tick, and how far over the felt. */
const STROKE = { ticks: 5, stepM: 2.0 / 60, overM: 0.03 };
/** Places asked past the player's bound: on the free felt, at the pot, beside the men's money. */
const ASKED: [number, number][] = [[0, 0.05], [-0.12, 0.02], [0.15, 0.06], [0.05, -0.08], [-0.2, 0.1], [0.25, -0.02], [0, 0.161], [-0.3, -0.1]];
/** The row's own grid for the nearest free place (B1979, 3), metres; and how much farther than it the answer may lie. */
const NEAR = { gridM: 0.005, moreM: 0.01 };
/** The places the nearest free place is read for: the file's, and the three the hands' builder sent things to past the bound. */
const NEAR_ASKED: [number, number][] = [...ASKED, [0.44, 0], [-0.3, -0.33], [0.3, -0.33]];
const mm = (m: number) => (m * 1000).toFixed(1);
const said = (p: readonly [number, number] | null) => (p ? `(${p[0].toFixed(4)}, ${p[1].toFixed(4)})` : "none");
const tally = (): { falls: number; rests: number } => {
  const t = (table as unknown as { AHEAD_TALLY?: { falls: number; rests: number } }).AHEAD_TALLY;
  return t ? { falls: t.falls, rests: t.rests } : { falls: NaN, rests: NaN };
};

/** The let-go's own answer for a place (queries.ts, letGoPlace); on the code before it, freePlaceNear's. */
const answerFor = (things: ThingsSlice, id: string, at: readonly [number, number]): [number, number] | null => {
  const own = (table as unknown as { letGoPlace?: typeof freePlaceNear }).letGoPlace;
  return own ? own(things, id, at) : freePlaceNear(things, id, at);
};
/** A man's pile: money that lies as a pile before a seat that is not `seat`, a pile's height or more over the felt. */
const menPiles = (things: ThingsSlice, seat: string): Thing[] =>
  things.list.filter((g) => hasKind(g.kind) && kindOf(g.kind).flat && g.where === "table" && g.heldBy === null && g.owner !== null && g.owner !== seat && g.data.spot === "pile" && g.p[1] + halfOf(g) - groundAt(g.p[0], g.p[2]).y >= LET_GO.pileM);
/** The pot's money: what lies on the table as the pot's (money.ts, toPot). */
const potMoney = (things: ThingsSlice): Thing[] => things.list.filter((g) => hasKind(g.kind) && g.where === "table" && g.heldBy === null && g.data.spot === "pot");

const setUp = (seed: number) => {
  const world: World = emptyWorld(config, seed);
  const ctx: Ctx = { config, random: createRandom(seed), clock };
  system.init(world, ctx);
  let tick = 0;
  const step = (ticks = 1) => {
    for (let i = 0; i < ticks; i++, tick++) {
      world.tick = tick;
      system.step(world, stillInputs(tick, config), tick, ctx);
    }
  };
  step(5);
  const deck = deckCards(world.things).reverse().map(cardOfThing);
  const hands = Object.fromEntries(SEAT_NAMES.map((seat, s) => [seat, [0, 1, 2, 3, 4].map((k) => deck[k * SEAT_NAMES.length + s])])) as Record<SeatName, Card[]>;
  step(dealHands(world.things, hands, SEAT_NAMES, 0, clock, 1 / clock.tickHz) + 2);
  return { world, things: world.things, step, tick: () => tick };
};
type Made = ReturnType<typeof setUp>;
/** The ante: one stack of each seat's becomes the pot's (money.ts, toPot, the game's own call), stepped until all of it lies. */
const ante = (n: Made) => {
  for (const seat of SEAT_NAMES) {
    const stack = n.things.list.find((g) => g.kind === "stack" && g.owner === seat && g.where === "table" && g.data.spot === "pile");
    expect(stack, `${seat} has a stack for the ante`).toBeDefined();
    toPot(n.things, stack!, n.tick(), clock);
  }
  const ofPot = () => n.things.list.filter((g) => g.data.spot === "pot");
  for (let i = 0; i < 400 && ofPot().some((g) => g.data.path || !g.asleep || g.where !== "table"); i++) n.step();
  n.step(10);
  expect(ofPot().every((g) => g.where === "table" && !g.data.path && g.asleep), "the ante lies on the table").toBe(true);
  expect(potMoney(n.things).length, "pieces of the pot's money").toBe(SEAT_NAMES.length);
};
const gripAt = (n: Made, at: Vec3) => {
  const o = HAND.gripOffset;
  n.world.hands.right.wrist = { p: [at[0] - o[0], at[1] - o[1], at[2] - o[2]], q: [0, 0, 0, 1] as Quat };
};
/**
 * HIS SIDE OF HIS LINE, BY THIS FILE'S OWN READING (the lead's B11376, Dec 18, 2026: "independently restrict
 * rays/grid to legal landings for own stack, roll and keys when aimed on the line or short; explicitly assert
 * same-side and nearest, retain every case, tolerance and all unaffected pins"; B11369: "A placement on the line is
 * not an instruction to bet."). The player sits at +z: a place is on his side when it is no nearer the table's
 * middle than LINE.radius and not on the far half of the felt. Read here from the layout's one number, not from
 * the table's isPastLineOf, so that the two are held against each other.
 */
const onHisSide = (p: readonly [number, number]): boolean => Math.hypot(p[0], p[1]) >= LINE.radius && p[1] >= 0;
/** A stack, the roll or the car keys of the player's, asked a place on his line or short of it: only a place on his side is a legal landing. */
const keepsHisSide = (t: Thing, asked: readonly [number, number]): boolean => (t.kind === "stack" || t.kind === "roll" || t.kind === "keys") && (t.owner ?? "You") === "You" && onHisSide(asked);
/**
 * THE SIDE A THING OF HIS MUST LAND ON for the place named (the lead's B11376 and B11380, Dec 18, 2026: "an
 * independent grid search restricted to legally same-side points for a player's card (both ways), player stack,
 * roll and keys asked short; explicitly assert the returned side"): his card lands on the side named ("his" for
 * a place on his line or short of it, "past" for a place past it); his stack, roll and keys named on his line or
 * short of it land on his side; anything else, and his money named past his line, on either (null).
 */
const sideFor = (t: Thing, named: readonly [number, number]): "his" | "past" | null => {
  if ((t.owner ?? (typeof t.data.seat === "string" ? t.data.seat : "You")) !== "You") return null;
  if (t.kind === "card") return onHisSide(named) ? "his" : "past";
  return keepsHisSide(t, named) ? "his" : null;
};
const WHAT = ["a stack", "a card", "the keys"] as const;
const idOf = (n: Made, what: (typeof WHAT)[number]): string => {
  const list = n.things.list;
  if (what === "the keys") return "keys";
  const t = what === "a stack" ? list.find((g) => g.kind === "stack" && g.owner === "You" && g.where === "table") : list.find((g) => g.kind === "card" && g.data.seat === "You" && g.where === "table");
  expect(t, `${what} of the player's on the table`).toBeDefined();
  return t!.id;
};

/** The thing in his hand on the tick before the let-go: taken, and the stroke made toward the place but for its last tick. */
const inHand = (seed: number, what: (typeof WHAT)[number], asked: [number, number]): { n: Made; id: string } => {
  const n = setUp(seed);
  const id = idOf(n, what);
  const t = thingById(n.things, id)!;
  const y = TABLE.feltY + STROKE.overM + halfOf(t);
  const seat: [number, number] = [0, 0.3];
  const far = Math.hypot(asked[0] - seat[0], asked[1] - seat[1]);
  const u: [number, number] = [(asked[0] - seat[0]) / far, (asked[1] - seat[1]) / far];
  const at = (k: number): Vec3 => [seat[0] + u[0] * (0.02 + k * STROKE.stepM), y, seat[1] + u[1] * (0.02 + k * STROKE.stepM)];
  gripAt(n, at(0));
  n.world.hands.right.holds = id;
  n.step(12);
  expect(t.heldBy, `${what} is in his right hand`).toBe("right");
  for (let k = 1; k < STROKE.ticks; k++) { gripAt(n, at(k)); n.step(); }
  return { n, id };
};
/**
 * The row's own search (B1979, 3): the free place of a 5 mm grid nearest `named`, no farther than `upToM`; a
 * place is free when the let-go's answer for it is that place. Null with none that near. `asked` counts the calls.
 * With `sided` (B11376, B11380), only the places of the grid on the side the thing must land on (sideFor,
 * above): a place on the other side of his line is no legal landing for it. Without it, every place of the
 * grid, as before: the comparator that knows no side.
 */
const nearestOnGrid = (things: ThingsSlice, id: string, named: [number, number], upToM: number, count: { asked: number }, sided = true): [number, number] | null => {
  const g = NEAR.gridM;
  const pts: { p: [number, number]; d: number }[] = [];
  const span = Math.ceil(upToM / g) + 1;
  const cx = Math.round(named[0] / g);
  const cz = Math.round(named[1] / g);
  const side = sided ? sideFor(thingById(things, id)!, named) : null;
  for (let ix = cx - span; ix <= cx + span; ix++) for (let iz = cz - span; iz <= cz + span; iz++) {
    const p: [number, number] = [ix * g, iz * g];
    const d = Math.hypot(p[0] - named[0], p[1] - named[1]);
    if (d <= upToM && Math.hypot(p[0], p[1]) <= TABLE.feltRadius && (side === null || onHisSide(p) === (side === "his"))) pts.push({ p, d });
  }
  pts.sort((a, b) => a.d - b.d || a.p[0] - b.p[0] || a.p[1] - b.p[1]);
  for (const { p } of pts) {
    count.asked++;
    const a = answerFor(things, id, p);
    if (a && Math.hypot(a[0] - p[0], a[1] - p[1]) <= 1e-6) return p;
  }
  return null;
};

interface Read { potGapMm: number; potWhich: string; underMm: number; pileGapMm: number; pileWhich: string; what: string; asked: [number, number]; named: [number, number]; answer: [number, number] | null; rest: [number, number]; where: string; ticks: number; offFelt: number; throughStanding: string[]; throughLying: string[]; downOnLying: string[]; falls: number; rests: number; stepMs: number; farMm: number; fromAnswerMm: number }
/**
 * One let-go: the thing taken, the stroke made toward the place, the place named on the tick of the let-go
 * (`name` false: nothing named), then stepped to its rest.
 */
const letGoAt = (seed: number, what: (typeof WHAT)[number], askedAt: [number, number] | ((n: Made) => [number, number]), mouse: boolean, name = true, prepare?: (n: Made) => void): Read => {
  const n = setUp(seed);
  prepare?.(n);
  const asked = typeof askedAt === "function" ? askedAt(n) : askedAt;
  const id = idOf(n, what);
  const t = thingById(n.things, id)!;
  const y = TABLE.feltY + STROKE.overM + halfOf(t);
  // The hand takes it and brings it before the player, 20 mm from his seat's point on the line to the place; the stroke ends 187 mm from that point.
  const seat: [number, number] = [0, 0.3];
  const far = Math.hypot(asked[0] - seat[0], asked[1] - seat[1]);
  const u: [number, number] = [(asked[0] - seat[0]) / far, (asked[1] - seat[1]) / far];
  const startM = 0.02;
  const at = (k: number): Vec3 => [seat[0] + u[0] * (startM + k * STROKE.stepM), y, seat[1] + u[1] * (startM + k * STROKE.stepM)];
  gripAt(n, at(0));
  n.world.hands.right.holds = id;
  n.step(12);
  expect(t.heldBy, `${what} is in his right hand`).toBe("right");
  const named: [number, number] = mouse ? (answerFor(n.things, id, asked) ?? asked) : asked;
  for (let k = 1; k < STROKE.ticks; k++) { gripAt(n, at(k)); n.step(); }
  const answer = answerFor(n.things, id, named);
  const before = tally();
  // The scene's own soundness: the hand does not let it go inside a thing (it is let go where the hand had it a tick before).
  {
    const poly = footprintOf(t);
    const under = t.p[1] - halfOf(t);
    const inside = n.things.list.filter((g) => g !== t && hasKind(g.kind) && g.where === "table" && g.heldBy === null && gapBetween(poly, footprintOf(g)) === 0 && g.p[1] + halfOf(g) - under > 1e-6).map((g) => g.id);
    expect(inside, `${what} toward ${said(asked)}: the hand lets it go inside none`).toEqual([]);
  }
  // The tick of the let-go.
  gripAt(n, at(STROKE.ticks));
  n.world.hands.right.holds = null;
  const more = n.world.hands.more.right as unknown as { sentTo?: unknown };
  if (name) more.sentTo = { id, at: [named[0], named[1]], tick: n.tick() };
  const t0 = performance.now();
  n.step();
  const stepMs = performance.now() - t0;
  delete more.sentTo;
  let ticks = 1;
  let offFelt = 0;
  const throughStanding: string[] = [];
  const lying: { said: string; at: [number, number] }[] = [];
  const look = () => {
    if (t.where !== "air" || t.data.path !== true) return;
    const poly = footprintOf(t);
    if (poly.some((p) => Math.hypot(p[0], p[1]) > TABLE.feltRadius + 1e-6)) offFelt++;
    const under = t.p[1] - halfOf(t);
    for (const g of n.things.list) {
      if (g === t || !hasKind(g.kind) || g.where !== "table" || g.heldBy !== null) continue;
      if (gapBetween(poly, footprintOf(g)) !== 0) continue;
      const lowMm = (g.p[1] + halfOf(g) - under) * 1000;
      if (lowMm <= 1e-3) continue;
      if (kindOf(g.kind).flat) lying.push({ said: `${g.id} by ${lowMm.toFixed(1)} mm at tick ${ticks}`, at: [t.p[0], t.p[2]] });
      else throughStanding.push(`${g.id} by ${lowMm.toFixed(1)} mm at tick ${ticks}`);
    }
  };
  look();
  for (; ticks < 600 && !(t.asleep && t.data.path !== true && t.where !== "air"); ticks++) { n.step(); look(); }
  // Past its rest: the rule of the rest (letgo.ts, 6 ticks) and the game have had their say.
  n.step(30);
  const after = tally();
  const rest: [number, number] = [t.p[0], t.p[2]];
  // A lying thing it was lower than: on the way, or on the last leg, straight down over its own place.
  const overPlace = (x: { at: [number, number] }) => Math.hypot(x.at[0] - rest[0], x.at[1] - rest[1]) <= 0.001;
  const throughLying = lying.filter((x) => !overPlace(x)).map((x) => x.said);
  const downOnLying = lying.filter(overPlace).map((x) => x.said);
  // At rest: its outline's gap to the nearest pile of another man's money.
  let pileGapMm = Infinity;
  let pileWhich = "";
  {
    const poly = footprintOf(t);
    for (const g of menPiles(n.things, t.owner ?? "You")) {
      if (g === t) continue;
      const gap = gapBetween(poly, footprintOf(g)) * 1000;
      if (gap < pileGapMm) { pileGapMm = gap; pileWhich = g.id; }
    }
  }
  // At rest: its outline's gap to the nearest piece of the pot's money, and how high its underside is over the felt.
  let potGapMm = Infinity;
  let potWhich = "";
  {
    const poly = footprintOf(t);
    for (const g of potMoney(n.things)) {
      if (g === t) continue;
      const gap = gapBetween(poly, footprintOf(g)) * 1000;
      if (gap < potGapMm) { potGapMm = gap; potWhich = g.id; }
    }
  }
  const underMm = (t.p[1] - halfOf(t) - groundAt(t.p[0], t.p[2]).y) * 1000;
  return {
    potGapMm, potWhich, underMm, pileGapMm, pileWhich, what, asked, named, answer, rest, where: t.where, ticks, offFelt, throughStanding, throughLying, downOnLying,
    falls: after.falls - before.falls, rests: after.rests - before.rests, stepMs,
    farMm: Math.hypot(rest[0] - named[0], rest[1] - named[1]) * 1000,
    fromAnswerMm: answer ? Math.hypot(rest[0] - answer[0], rest[1] - answer[1]) * 1000 : Infinity,
  };
};

describe("a thing let go with a named place is brought there (the lead's B1908, 2)", () => {
  it("the table says it takes a place", () => {
    expect((table as unknown as { LET_GO_TAKES_PLACE?: boolean }).LET_GO_TAKES_PLACE).toBe(true);
  });
  for (const seed of SEEDS) {
    it(`seed ${seed}: a stack, a card and the keys, the place named being the table's own answer: each rests within 10 mm of it, its way over the felt and through nothing, no fall played ahead`, () => {
      const reads = WHAT.flatMap((what) => ASKED.map((asked) => letGoAt(seed, what, asked, true)));
      const worst = reads.reduce((a, r) => (r.farMm > a.farMm ? r : a), reads[0]!);
      const ms = reads.map((r) => r.stepMs).sort((a, b) => a - b);
      console.log(
        `MEASURED seed ${seed}, the place named being the table's answer: ${reads.length} let-goes; from the named place at rest the worst ${worst.farMm.toFixed(2)} mm (${worst.what} asked ${said(worst.asked)} named ${said(worst.named)} rests ${said(worst.rest)}); ` +
          `ticks with the outline off the felt ${reads.reduce((s, r) => s + r.offFelt, 0)}; through a standing thing ${reads.reduce((s, r) => s + r.throughStanding.length, 0)}; through a lying thing on the way ${reads.reduce((s, r) => s + r.throughLying.length, 0)}; let-goes that come straight down among lying things ${reads.filter((r) => r.downOnLying.length > 0).length} (${[...new Set(reads.filter((r) => r.downOnLying.length > 0).map((r) => `${r.what} named ${said(r.named)}`))].join("; ")}); ` +
          `falls played ahead ${reads.reduce((s, r) => s + r.falls, 0)}, rests asked ${reads.reduce((s, r) => s + r.rests, 0)}; the table's step on the tick of the let-go (Node, this machine; Headset: UNKNOWN): the middle ${ms[Math.floor(ms.length / 2)]!.toFixed(3)} ms, the worst ${ms[ms.length - 1]!.toFixed(3)} ms; ` +
          `ticks from the let-go to the rest: the most ${Math.max(...reads.map((r) => r.ticks))}`,
      );
      expect(reads.filter((r) => !(r.farMm <= REST_M * 1000)).map((r) => `${r.what} asked ${said(r.asked)} named ${said(r.named)} rests ${said(r.rest)} on the ${r.where}, ${r.farMm.toFixed(1)} mm off`), "let-goes that rest farther than 10 mm from the named place").toEqual([]);
      expect(reads.filter((r) => r.where !== "table").map((r) => `${r.what} asked ${said(r.asked)}: ${r.where}`), "not at rest on the table").toEqual([]);
      expect(reads.filter((r) => r.offFelt > 0).map((r) => `${r.what} asked ${said(r.asked)}: ${r.offFelt} ticks`), "ways with the outline off the felt").toEqual([]);
      expect(reads.flatMap((r) => r.throughStanding.map((x) => `${r.what} asked ${said(r.asked)}: ${x}`)), "through a standing thing").toEqual([]);
      expect(reads.flatMap((r) => r.throughLying.map((x) => `${r.what} asked ${said(r.asked)}: ${x}`)), "through a lying thing on the way").toEqual([]);
      expect(reads.flatMap((r) => r.downOnLying.map((x) => `${r.what} asked ${said(r.asked)} named ${said(r.named)}: ${x}`)), "straight down over its place, lower than the top of a lying thing").toEqual([]);
      expect(reads.filter((r) => r.falls !== 0 || r.rests !== 0).map((r) => `${r.what} asked ${said(r.asked)}: ${r.falls} falls, ${r.rests} rests`), "falls played ahead from the let-go to the rest").toEqual([]);
    });
    it(`seed ${seed}: the place named with no call (the made-up player's way): each rests within 10 mm of the table's answer for it`, () => {
      const reads = WHAT.flatMap((what) => ASKED.map((asked) => letGoAt(seed, what, asked, false)));
      const taken = reads.filter((r) => r.answer && Math.hypot(r.answer[0] - r.named[0], r.answer[1] - r.named[1]) > 1e-4);
      const worst = reads.reduce((a, r) => (r.fromAnswerMm > a.fromAnswerMm ? r : a), reads[0]!);
      const farthest = reads.reduce((a, r) => (r.farMm > a.farMm ? r : a), reads[0]!);
      console.log(
        `MEASURED seed ${seed}, the place named with no call: ${reads.length} let-goes, ${taken.length} of them at a place the table answers elsewhere; from the table's answer at rest the worst ${worst.fromAnswerMm.toFixed(2)} mm; ` +
          `from the named place the farthest ${farthest.farMm.toFixed(1)} mm (${farthest.what} named ${said(farthest.named)} rests ${said(farthest.rest)}); through a standing thing ${reads.reduce((s, r) => s + r.throughStanding.length, 0)}, a lying thing on the way ${reads.reduce((s, r) => s + r.throughLying.length, 0)}; falls played ahead ${reads.reduce((s, r) => s + r.falls, 0)}`,
      );
      expect(reads.filter((r) => !(r.fromAnswerMm <= REST_M * 1000)).map((r) => `${r.what} named ${said(r.named)} answered ${said(r.answer)} rests ${said(r.rest)} on the ${r.where}, ${r.fromAnswerMm.toFixed(1)} mm from the answer`), "let-goes that rest farther than 10 mm from the table's answer").toEqual([]);
      expect(reads.filter((r) => r.offFelt > 0).length, "ways with the outline off the felt").toBe(0);
      expect(reads.flatMap((r) => r.throughStanding.map((x) => `${r.what} named ${said(r.named)}: ${x}`)), "through a standing thing").toEqual([]);
      expect(reads.filter((r) => r.falls !== 0 || r.rests !== 0).length, "let-goes with a fall played ahead").toBe(0);
      expect(reads.flatMap((r) => r.downOnLying.map((x) => `${r.what} named ${said(r.named)}: ${x}`)), "straight down over its place, lower than the top of a lying thing").toEqual([]);
    });
    it(`seed ${seed}: a stack and a card named the middle of a stack of each man's money (the place named bare) do not come down inside a pile (B1951, 4)`, () => {
      const men = SEAT_NAMES.filter((seat) => seat !== "You");
      // Of each man's stacks on the table: his first, and the one that lies farthest from it.
      const picks = men.flatMap((seat) => [0, 1].map((k) => (n: Made): [number, number] => {
        const own = n.things.list.filter((g) => g.kind === "stack" && g.owner === seat && g.where === "table" && g.data.spot === "pile");
        expect(own.length, `${seat}'s stacks on the table`).toBeGreaterThan(1);
        const first = own[0]!;
        const g = k === 0 ? first : own.reduce((a, b) => (Math.hypot(b.p[0] - first.p[0], b.p[2] - first.p[2]) > Math.hypot(a.p[0] - first.p[0], a.p[2] - first.p[2]) ? b : a), first);
        return [g.p[0], g.p[2]];
      }));
      const reads = (["a stack", "a card"] as const).flatMap((what) => picks.map((pick) => letGoAt(seed, what, pick, false)));
      const least = reads.reduce((a, r) => (r.pileGapMm < a.pileGapMm ? r : a), reads[0]!);
      const farthest = reads.reduce((a, r) => (r.farMm > a.farMm ? r : a), reads[0]!);
      const ms = reads.map((r) => r.stepMs).sort((a, b) => a - b);
      console.log(
        `MEASURED seed ${seed}, a stack and a card named the middle of a man's stack: ${reads.length} let-goes (${men.length} men, 2 stacks each); at rest the least gap to a man's pile ${least.pileGapMm.toFixed(2)} mm (${least.what} named ${said(least.named)} rests ${said(least.rest)}, ${least.pileWhich}); ` +
          `inside a pile (gap 0) ${reads.filter((r) => r.pileGapMm <= 0).length}; let-goes that come straight down lower than a lying thing's top ${reads.filter((r) => r.downOnLying.length > 0).length}; through a lying thing on the way ${reads.reduce((s, r) => s + r.throughLying.length, 0)}; through a standing thing ${reads.reduce((s, r) => s + r.throughStanding.length, 0)}; ` +
          `from the let-go's answer at rest the worst ${Math.max(...reads.map((r) => r.fromAnswerMm)).toFixed(2)} mm; from the named place the farthest ${farthest.farMm.toFixed(1)} mm (${farthest.what} named ${said(farthest.named)} rests ${said(farthest.rest)}); falls played ahead ${reads.reduce((s, r) => s + r.falls, 0)}, rests asked ${reads.reduce((s, r) => s + r.rests, 0)}; ` +
          `the table's step on the tick of the let-go (Node, this machine; Headset: UNKNOWN): the middle ${ms[Math.floor(ms.length / 2)]!.toFixed(3)} ms, the worst ${ms[ms.length - 1]!.toFixed(3)} ms`,
      );
      expect(reads.filter((r) => !(r.pileGapMm > 0)).map((r) => `${r.what} named ${said(r.named)} rests ${said(r.rest)}: in ${r.pileWhich}`), "let-goes that rest inside a man's pile").toEqual([]);
      expect(reads.flatMap((r) => r.downOnLying.map((x) => `${r.what} named ${said(r.named)}: ${x}`)), "straight down over its place, lower than the top of a lying thing").toEqual([]);
      expect(reads.flatMap((r) => r.throughLying.map((x) => `${r.what} named ${said(r.named)}: ${x}`)), "through a lying thing on the way").toEqual([]);
      expect(reads.flatMap((r) => r.throughStanding.map((x) => `${r.what} named ${said(r.named)}: ${x}`)), "through a standing thing").toEqual([]);
      expect(reads.filter((r) => !(r.fromAnswerMm <= REST_M * 1000)).map((r) => `${r.what} named ${said(r.named)} answered ${said(r.answer)} rests ${said(r.rest)}`), "let-goes that rest farther than 10 mm from the let-go's answer").toEqual([]);
      expect(reads.filter((r) => r.where !== "table" || r.offFelt > 0).length, "not at rest on the table, or a way off the felt").toBe(0);
      expect(reads.filter((r) => r.falls !== 0 || r.rests !== 0).length, "let-goes with a fall played ahead").toBe(0);
    });
    for (const what of WHAT) it(`seed ${seed}, ${what}: the let-go's answer lies no more than 10 mm farther from the named place than the nearest free place of a 5 mm grid, at ${NEAR_ASKED.length} places`, () => {
      const lines: string[] = [];
      const farther: string[] = [];
      const noneFound: string[] = [];
      const pastHisLine: string[] = [];
      const count = { asked: 0 };
      let most = { m: -Infinity, said: "" };
      for (const named of NEAR_ASKED) {
        const { n, id } = inHand(seed, what, named);
        const answer = answerFor(n.things, id, named);
        expect(answer, `${what} named ${said(named)}: the let-go has an answer`).not.toBeNull();
        const farM = Math.hypot(answer![0] - named[0], answer![1] - named[1]);
        const near = nearestOnGrid(n.things, id, named, farM + NEAR.moreM, count);
        const nearM = near ? Math.hypot(near[0] - named[0], near[1] - named[1]) : Infinity;
        const side = sideFor(thingById(n.things, id)!, named);
        // The comparator that knows no side, for a thing held to a side: printed, and it holds no bar.
        const any = side === null ? near : nearestOnGrid(n.things, id, named, farM + NEAR.moreM, { asked: 0 }, false);
        const line = `${what} named ${said(named)}${side ? ` (held to ${side === "his" ? "his side of his line" : "the side past his line"})` : ""}: the answer ${said(answer)} ${mm(farM)} mm off; the grid's nearest free place ${near ? `${said(near)} ${mm(nearM)} mm off` : `none within ${mm(farM + NEAR.moreM)} mm`}${side ? `; on any side ${any ? `${said(any)} ${mm(Math.hypot(any[0] - named[0], any[1] - named[1]))} mm off` : "none that near"}` : ""}`;
        lines.push(line);
        if (farM > most.m) most = { m: farM, said: line };
        if (farM > nearM + NEAR.moreM) farther.push(line);
        if (!near) noneFound.push(line);
        if (side !== null && onHisSide(answer!) !== (side === "his")) pastHisLine.push(line);
      }
      console.log(`MEASURED seed ${seed}, the let-go's answer beside the nearest free place of a 5 mm grid (${count.asked} places of the grid asked):\n${lines.join("\n")}\nthe answer farthest from its named place: ${most.said}`);
      // B11376, B11380: a thing of his held to a side of his line is answered a place on that side.
      expect(pastHisLine, "answers on the other side of his line than the thing of his is held to").toEqual([]);
      expect(farther, "answers more than 10 mm farther from the named place than the grid's nearest free place").toEqual([]);
      // The count counts (B2029, 5): the row's own search reads "free" by the same call, so a fault that pushes
      // every answer of the call off its place left the grid with no free place at all, and nothing to be
      // farther than. Seen so on a made fault (every answer 15 mm outward, not committed): 12 of 12 rows passed.
      expect(noneFound, "places where the grid finds no free place within 10 mm past the answer").toEqual([]);
    });
  }
  for (const seed of SEEDS) it(`seed ${seed}: a card named on the pot's money rests flat on the felt and clear of the pot; 0 of the tested places 12 mm high (B1972, 3)`, () => {
    // The places: the middle of each piece of the ante, the pot's own middle, and the two the hands' builder sent
    // (his card named (-0.07, 0.085) with the ante's stack at (0, 0.09) came to rest on it, 12 mm high).
    const picks: ((n: Made) => [number, number])[] = [
      ...SEAT_NAMES.map((_, k) => (n: Made): [number, number] => { const g = potMoney(n.things)[k]!; return [g.p[0], g.p[2]]; }),
      () => [0, 0], () => [-0.07, 0.085], () => [0, 0.09],
    ];
    const reads = picks.map((pick) => letGoAt(seed, "a card", pick, false, true, ante));
    const least = reads.reduce((a, r) => (r.potGapMm < a.potGapMm ? r : a), reads[0]!);
    const highest = reads.reduce((a, r) => (r.underMm > a.underMm ? r : a), reads[0]!);
    console.log(
      `MEASURED seed ${seed}, a card named on the pot's money after an ante of one stack a seat: ${reads.length} let-goes; at rest the least gap to the pot's money ${least.potGapMm.toFixed(2)} mm (named ${said(least.named)} rests ${said(least.rest)}, ${least.potWhich}); ` +
        `the highest underside over the felt ${highest.underMm.toFixed(2)} mm (named ${said(highest.named)} rests ${said(highest.rest)}); over 1 mm high ${reads.filter((r) => r.underMm > 1).length}; ` +
        `the least gap to a man's pile ${Math.min(...reads.map((r) => r.pileGapMm)).toFixed(2)} mm; from the named place the farthest ${Math.max(...reads.map((r) => r.farMm)).toFixed(1)} mm; from the let-go's answer the worst ${Math.max(...reads.map((r) => r.fromAnswerMm)).toFixed(2)} mm`,
    );
    expect(reads.filter((r) => !(r.underMm <= 1)).map((r) => `named ${said(r.named)} rests ${said(r.rest)}: underside ${r.underMm.toFixed(1)} mm over the felt`), "cards that rest over the felt (12 mm on the ante's stack before)").toEqual([]);
    expect(reads.filter((r) => !(r.potGapMm > 0)).map((r) => `named ${said(r.named)} rests ${said(r.rest)}: on ${r.potWhich}`), "cards that rest on the pot's money").toEqual([]);
    expect(reads.filter((r) => !(r.pileGapMm > 0)).map((r) => `named ${said(r.named)} rests ${said(r.rest)}: in ${r.pileWhich}`), "cards that rest inside a man's pile").toEqual([]);
    expect(reads.filter((r) => r.where !== "table").map((r) => `named ${said(r.named)}: ${r.where}`), "cards not at rest on the table").toEqual([]);
    expect(reads.filter((r) => !(r.fromAnswerMm <= REST_M * 1000)).map((r) => `named ${said(r.named)} answered ${said(r.answer)} rests ${said(r.rest)}`), "cards that rest farther than 10 mm from the let-go's answer").toEqual([]);
  });
  it("the count counts: the keys let go with no place named have their fall played ahead inside the tick", () => {
    const r = letGoAt(1987, "the keys", [0, 0.05], true, false);
    console.log(`MEASURED the keys let go at the stroke's speed with no place named: ${r.falls} falls played ahead, ${r.rests} rests asked; at rest ${said(r.rest)}, ${r.farMm.toFixed(1)} mm from the place that was not named`);
    expect(r.falls).toBeGreaterThan(0);
  });
});
