// THE WINNER'S HAND AND THE AWARD BEFORE IT IS SEEN TO ARRIVE (the lead's B10123, Dec 17, 2026: "whether, as a player
// who won, you can grab any stack while the visible cash is still in the pot, or miss it while your hand is on it. If
// yes, capture red reproduction first"). A REPRODUCTION, test only: no product line is changed with this file.
//
// What is known before it (tests/table.release-crossing, THE AWARD'S WORLD): the world has the stacks of a pushed pot
// off their places and at rest at the winner's long before the dealer's hand is drawn letting them go. Here the
// winner is the player and his hand is the hands unit's own, by the mouse (src/hands/sources/mouse.ts, tablePort).
// CONSTRUCTED: the deck (the player is dealt the winning hand), the pressed moves, the mouse's events. The night is
// played twice the same to the push (PASS ONE reads the places and ticks; the other passes aim by them).
// A and D ask the early place (the award's, a man's match's); C and E ask that the same hand still takes what is seen
// (the award once it is drawn arrived; a stack of his own on the pile under it); B is read only. F, G and H read the
// port itself every tick of PASS ONE (what any hand is offered, no reach in it): the award, the men's pushes, what stays.
// NOT HELD: a tracked hand, a headset, the film tier, a page.
import { describe, expect, it, vi } from "vitest";
import { config } from "../src/core/config";
import { createEngine } from "../src/core/engine";
import { makeSystems } from "../src/core/systems";
import { createRandom } from "../src/core/random";
import { emptyWorld, stillInputs, type HandInput, type Thing, type World } from "../src/core/world";
import { freshDeck } from "../src/game/cards";
import type { Card } from "../src/game/events";
import type { PlayerInput } from "../src/game/game";
import { add, rot, sub } from "../src/hands/math";
import { controllerHands, GRIP_TO_WRIST } from "../src/hands/sources/controllers";
import { mouseHands, pastHisLine } from "../src/hands/sources/mouse";
import { scriptedHands, type ScriptedHands } from "../src/hands/sources/scripted";
import { trackedHands } from "../src/hands/sources/tracked";
import { tablePort } from "../src/hands/table-port";
import { handsTuning } from "../src/hands/tuning";
import { seatThree } from "../src/scenes/men/nightwrists.tool";
import { registerSalHandSteps } from "../src/scenes/sal/built/handsteps";
import { LINE, TABLE } from "../src/scenes/table/layout";
import { isPastLineOf, moneyOf, potOf, worthOf } from "../src/scenes/table/money";
import { HAND, freePlaceNear, pushWith } from "../src/scenes/table/queries";
import { drawnOnMove, stepsOnMove } from "../src/scenes/table/onmove";
import { yawOf } from "../src/scenes/table/kinds";
import { outlineOverlap } from "../src/scenes/table/putplace";
import { footprintHolds, halfOf, pileAt, radiusOf, stacksMeet } from "../src/scenes/table/things";
import { readTheList } from "../src/sound/testing/listread";

vi.setConfig({ testTimeout: 600_000 });

const RANKS: Record<string, Card["rank"]> = { "2": 2, "3": 3, "4": 4, "5": 5, "6": 6, "7": 7, "8": 8, "9": 9, T: 10, J: 11, Q: 12, K: 13, A: 14 } as never;
const parse = (s: string): Card[] => s.split(" ").map((tok) => ({ rank: RANKS[tok[0]!]!, suit: tok[1]!.toLowerCase() as Card["suit"] }));
const dealDeck = (hands: Record<"Donnie" | "You" | "Vince" | "Sal", string>): Card[] => {
  const out: Card[] = [];
  for (let i = 0; i < 5; i++) for (const seat of ["Donnie", "You", "Vince", "Sal"] as const) out.push(parse(hands[seat])[i]!);
  const used = new Set(out.map((c) => `${c.rank}${c.suit}`));
  return [...out, ...freshDeck().filter((c) => !used.has(`${c.rank}${c.suit}`))];
};
const WIN_H1 = dealDeck({ You: "AS KS QS JS TS", Donnie: "2C 4D 6H 8S 9C", Vince: "3C 5D 7H 9S TC", Sal: "2D 4H 6S 8C TD" });

type V3 = [number, number, number];
const at3 = (p: readonly number[]): V3 => [p[0]!, p[1]!, p[2]!];
const far = (a: V3, b: V3): number => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
const mm = (p: V3): string => `(${p.map((x) => (x * 1000).toFixed(1)).join(", ")})`;
const short = (id: string): string => id.replace("stack.", "");

type One = { key: string; id: string; man: string; kind: string; sent: number; nth: number; from: V3; to?: V3; touch?: number; letGo?: number; rest?: number; drawnLast?: number;
  /** the first tick the table has it the player's (owner "You") */
  mine?: number;
  /** THE PORT: ticks it is offered to a hand (tablePort.all) while it is not drawn where the world has it; the first and last such tick */
  early?: number; earlyFirst?: number; earlyLast?: number;
  /** B10191: an explicit name can ask the hand to slide a distant stack back. */
  namedEarly?: number; namedThere?: number;
  /** THE PORT: the first tick it is offered at rest and drawn where the world has it */
  there?: number };
type Row = { id: string; key: string; drawn: V3 | null; lies: V3; part: string; held: string | null; path: boolean };
type Rec = {
  pushed: number;
  /** the radius of his line as the hands are given it (tablePort.layout) */
  lineRadius: number;
  to: string[];
  /** the felt against the game on the push and at the end */
  counts: string[];
  /** every stack stamped with a man's move of money, by the stamp: the award's ("pot") and the men's own pushes */
  moves: One[];
  /** by tick: each stack on such a move: where it is drawn (null: where the world has it) and where the world has it */
  rows: Map<number, Row[]>;
  /** by tick: the player's own stacks that lie and are on no such move */
  own: Map<number, { id: string; p: V3; offered: boolean }[]>;
  /** by tick: what each of the player's hands holds */
  holds: Map<number, [string | null, string | null]>;
  screen: [number, number] | null;
  /** from the push on: pairs of lying stacks the world has inside one another (more than half a millimetre both ways), by first tick */
  inside: Map<string, number>;
  /** from the push on: a stack in his hand the world has inside a lying stack: first and last tick, ticks the lying one is drawn there (seen) or not (unseen) */
  heldIn: Map<string, { first: number; last: number; seen: number; unseen: number }>;
  /** every stack at the end: where the world has it */
  last: Map<string, { p: V3; where: string; held: string | null; owner: string; offered: boolean; asleep: boolean }>;
  /** 100 ticks after the push: every thing on the table, flat place and radius (to find a clear place of the felt) */
  snap: { x: number; z: number; r: number; kind: string }[];
  /** from the push on, by tick, the pile at Opt.pile: its lying stacks no hand is offered (`not`), its lying stacks not drawn where the world has them (`und`), the top one a hand is offered, the stack in his hand and whether it touches the pile */
  pile: Map<number, { not: number; und: number; top: string | null; held: string | null; touch: boolean }>;
  /** lines of a script that could not be played */
  skipped: string[];
};
type Mouse = ReturnType<typeof mouseHands>;
type Opt = {
  /** the night's seed (7 if not given) */
  seed?: number;
  /** ticks after the push the night is played on (140 if not given) */
  on?: number;
  /** the world's place of the pile to watch */
  pile?: V3;
  /** the mouse by the live world: called before every tick from the push on */
  drive?: (T: number, w: World, mouse: Mouse) => void;
  /** a hand that is not the mouse's: a scripted way given as a headset's tracked hands or as controllers, fingers only (the hands unit decides what is taken) */
  source?: "tracked" | "controller";
  script?: (T: number, w: World, path: ScriptedHands) => void;
  /** metres each controller is carried higher than the scripted way has it (the script sets them as the night goes): the way's place and turn, trigger and squeeze are the way's own */
  raise?: { left: number; right: number };
};
const controller = ({ wrist, pinch, curl }: HandInput, up = 0) => { const p = sub(wrist.p, rot(wrist.q, GRIP_TO_WRIST)); return { grip: { p: [p[0], p[1] + up, p[2]] as typeof p, q: wrist.q }, trigger: pinch, squeeze: curl[3] }; };
/** The mouse, by the night's own ticks: moved to the screen place of `at`, pressed, let up. */
type Aim = { at: V3; moveAt: number; downAt: number; upAt: number } | null;
const PUSHES = new Set(["pot", "ante", "bet", "call", "raise"]);

const play = async (aim: Aim, opt: Opt = {}): Promise<Rec> => {
  await readTheList();
  const mouse = mouseHands(config, tablePort);
  let press: PlayerInput | null = null;
  const set = makeSystems({ config, playerByHands: true, stackedDeck: () => WIN_H1 });
  const path = opt.source ? scriptedHands(config, tablePort, createRandom(5), [], { fingersOnly: true }) : null;
  const inner = !path ? mouse
    : opt.source === "tracked" ? trackedHands((tick, wd) => { const i = path.at(tick, wd); return { head: i.head, left: i.hands.left.joints, right: i.hands.right.joints }; }, stillInputs(0, config))
    : controllerHands((tick, wd) => { const i = path.at(tick, wd); return { head: i.head, left: controller(i.hands.left, opt.raise?.left), right: controller(i.hands.right, opt.raise?.right) }; }, stillInputs(0, config));
  const engine = createEngine({ seed: opt.seed ?? 7, mode: "live", config, systems: set.systems,
    source: { name: inner.name, at(tick: number, world: World) {
      const input = inner.at(tick, world);
      if (press) input.presses.push("move:" + JSON.stringify(press));
      press = null;
      return input;
    } } as never });
  const w = engine.world as World;
  const seated = await seatThree("rough");
  const offSal = registerSalHandSteps(seated.men.Sal as never, config);
  const rec: Rec = { pushed: -1, lineRadius: NaN, to: [], counts: [], moves: [], rows: new Map(), own: new Map(), holds: new Map(), screen: null, inside: new Map(), heldIn: new Map(), last: new Map(), snap: [], pile: new Map(), skipped: [] };
  const moves = new Map<string, One>();
  const was = new Map<string, V3>();
  let pressedAt = -100;
  const count = (why: string): void => {
    const felt = [worthOf(moneyOf(w.things, "You")), worthOf(potOf(w.things))].join();
    const game = [w.game.view!.seats.You.stacks, w.game.view!.potStacks].join();
    rec.counts.push(`${why}: felt You,pot ${felt}; game ${game}`);
  };
  for (let i = 0; i < 20000 && !w.game.over && !(rec.pushed >= 0 && w.tick > rec.pushed + (opt.on ?? 140)); i++) {
    const p = w.game.pending;
    if (rec.pushed < 0 && p?.actor === "You" && w.tick > pressedAt + 3) {
      const v = w.game.view!;
      const what = String((p as { what?: unknown }).what);
      press = what === "ante" ? { do: "push_stacks", stacks: config.game.anteStacks }
        : v.stage === "draw" ? { do: "knock" }
        : v.stage === "showdown" || what === "show" ? { do: "show" }
        : v.toCallStacks > 0 ? { do: "push_stacks", stacks: v.toCallStacks } : { do: "knock" };
      pressedAt = w.tick;
    }
    if (aim) {
      if (w.tick === aim.moveAt) { rec.screen = mouse.screenOf(aim.at); if (rec.screen) mouse.push(w.tick, { type: "move", x: rec.screen[0], y: rec.screen[1] }); }
      if (w.tick === aim.downAt) mouse.push(w.tick, { type: "down" });
      if (w.tick === aim.upAt) mouse.push(w.tick, { type: "up" });
    }
    if (rec.pushed >= 0) { opt.drive?.(w.tick, w, mouse); if (path) opt.script?.(w.tick, w, path); }
    engine.step(1);
    const T = w.tick;
    for (const e of w.game.happenings) {
      const x = e as unknown as Record<string, unknown>;
      if (x.kind === "pot_pushed" && rec.pushed < 0) { rec.pushed = T; rec.to = (x.to as string[]).slice(); count("pot_pushed"); }
    }
    const row: Row[] = [];
    const own: { id: string; p: V3; offered: boolean }[] = [];
    // THE PORT, read only: every thing a hand may take this tick (no reach, no hand in it)
    const offered = new Set(tablePort.all(w).map((x) => x.id));
    for (const t of w.things.list as Thing[]) {
      if (!t || t.kind !== "stack") continue;
      const d = t.data as Record<string, unknown>;
      const stamped = typeof d.mvSeat === "string" && typeof d.mvFirst === "number" && PUSHES.has(String(d.mvKind));
      const key = `${t.id}@${String(d.mvFirst)}`;
      if (stamped && !moves.has(key)) moves.set(key, { key, id: t.id, man: String(d.mvSeat), kind: String(d.mvKind), sent: T, nth: Number(d.mvNth), from: was.get(t.id) ?? at3(t.p) });
      const m = stamped ? moves.get(key) : undefined;
      if (m) {
        if (m.mine === undefined && t.owner === "You") m.mine = T;
        if (m.touch === undefined) { const s = stepsOnMove(w.things.list, t); if (s && !s.alone) { m.touch = s.steps.touch; m.letGo = s.steps.letGo; } }
        if (m.rest === undefined && T > m.sent + 1 && d.path !== true && t.where === "table") { m.rest = T; m.to = at3(t.p); }
        const drawn = t.where === "away" || t.heldBy !== null ? null : drawnOnMove(w, t, T);
        const seen = drawn && !drawn.hidden ? at3(drawn.p) : null;
        if (seen && far(seen, at3(t.p)) > 1e-6) m.drawnLast = T;
        const notThere = drawn !== null && (drawn.hidden === true || (seen !== null && far(seen, at3(t.p)) > 0.001));
        if (offered.has(t.id) && notThere) { m.early = (m.early ?? 0) + 1; m.earlyFirst ??= T; m.earlyLast = T; }
        if (t.owner === "You" && t.where === "table" && t.heldBy === null && !d.path && tablePort.playersLying?.(w, t.id)) {
          if (notThere) m.namedEarly ??= T;
          else if (m.rest !== undefined) m.namedThere ??= T;
        }
        if (offered.has(t.id) && !notThere && m.rest !== undefined && t.heldBy === null && m.there === undefined) m.there = T;
        if (drawn || t.heldBy !== null) row.push({ id: t.id, key, drawn: seen, lies: at3(t.p), part: drawn ? String(drawn.part) : "", held: t.heldBy, path: d.path === true });
      } else if (t.owner === "You" && t.where === "table" && t.heldBy === null && d.path !== true) own.push({ id: t.id, p: at3(t.p), offered: offered.has(t.id) });
      was.set(t.id, at3(t.p));
    }
    rec.rows.set(T, row);
    rec.own.set(T, own);
    rec.holds.set(T, [w.hands.left.holds, w.hands.right.holds]);
    if (rec.pushed >= 0) {
      const lying = (w.things.list as Thing[]).filter((t) => t && t.kind === "stack" && t.where === "table" && t.heldBy === null && (t.data as Record<string, unknown>).path !== true);
      for (let a = 0; a < lying.length; a++) for (let b = a + 1; b < lying.length; b++) {
        const x = lying[a]!, y = lying[b]!;
        if (Math.hypot(x.p[0] - y.p[0], x.p[2] - y.p[2]) < radiusOf(x) + radiusOf(y) - 0.0005 && Math.abs(x.p[1] - y.p[1]) < halfOf(x) + halfOf(y) - 0.0005) {
          const k = `${short(x.id)}/${short(y.id)}`;
          if (!rec.inside.has(k)) rec.inside.set(k, T);
        }
      }
      if (T === rec.pushed + 100) for (const t of w.things.list as Thing[]) if (t && t.where === "table" && t.kind !== "table") rec.snap.push({ x: t.p[0], z: t.p[2], r: radiusOf(t), kind: t.kind });
      if (opt.pile) {
        const at = opt.pile;
        const pile = lying.filter((t) => Math.hypot(t.p[0] - at[0], t.p[2] - at[2]) < 0.02);
        const top = pile.filter((t) => offered.has(t.id)).sort((a, b) => b.p[1] - a.p[1])[0];
        const inHand = (w.things.list as Thing[]).find((t) => t && t.kind === "stack" && (t.heldBy === "left" || t.heldBy === "right"));
        const touch = inHand ? pile.some((y) => Math.hypot(inHand.p[0] - y.p[0], inHand.p[2] - y.p[2]) < radiusOf(inHand) + radiusOf(y) + 0.0005 && Math.abs(inHand.p[1] - y.p[1]) < halfOf(inHand) + halfOf(y) + 0.0005) : false;
        const und = pile.filter((t) => { const d = drawnOnMove(w, t, T); return d !== null && (d.hidden === true || far(at3(d.p), at3(t.p)) > 0.001); }).length;
        rec.pile.set(T, { not: pile.filter((t) => !offered.has(t.id)).length, und, top: top?.id ?? null, held: inHand?.id ?? null, touch });
      }
      for (const h of w.things.list as Thing[]) {
        if (!h || h.kind !== "stack" || (h.heldBy !== "left" && h.heldBy !== "right")) continue;
        // (and a roll that stands on the table, the lead's B10234 "held carry and roll": MEASURED before the mend, T, the
        // stack went through his roll, 27 mm half height, which the hand's keep-out of what stands tall does not read)
        const rolls = (w.things.list as Thing[]).filter((t) => t && t.kind === "roll" && t.where === "table" && t.heldBy === null);
        for (const y of [...lying, ...rolls]) {
          if (!(Math.hypot(h.p[0] - y.p[0], h.p[2] - y.p[2]) < radiusOf(h) + radiusOf(y) - 0.0005 && Math.abs(h.p[1] - y.p[1]) < halfOf(h) + halfOf(y) - 0.0005)) continue;
          const d = drawnOnMove(w, y, T);
          const unseen = d !== null && (d.hidden === true || far(at3(d.p), at3(y.p)) > 0.001);
          const k = y.kind === "roll" ? `${short(h.id)} in the roll ${y.id}` : `${short(h.id)} in ${short(y.id)}`;
          const e = rec.heldIn.get(k) ?? { first: T, last: T, seen: 0, unseen: 0 };
          e.last = T;
          if (unseen) e.unseen++; else e.seen++;
          rec.heldIn.set(k, e);
        }
      }
    }
  }
  const offeredLast = new Set(tablePort.all(w).map((x) => x.id));
  for (const t of w.things.list as Thing[]) if (t && t.kind === "stack") rec.last.set(t.id, { p: at3(t.p), where: t.where, held: t.heldBy, owner: String(t.owner), offered: offeredLast.has(t.id), asleep: t.asleep === true });
  if (path) rec.skipped = path.skipped.slice();
  rec.lineRadius = tablePort.layout(w).lineRadius;
  count("the end");
  offSal();
  seated.leave();
  rec.moves = [...moves.values()];
  return rec;
};

// A replay holds every stack and both hands on every tick. Only the baselines
// and the shared A pickup have more than one reader; release all other traces.
const held = new Map<string, Promise<Rec>>();
const once = (name: string, f: () => Promise<Rec>): Promise<Rec> => {
  if (name !== "A" && name !== "first" && !name.startsWith("first.")) return f();
  if (!held.has(name)) held.set(name, f());
  return held.get(name)!;
};
const first = (seed = 7): Promise<Rec> => (seed === 7 ? once("first", () => play(null)) : once(`first.${seed}`, () => play(null, { seed })));
const flat = (a: V3, b: V3): number => Math.hypot(a[0] - b[0], a[2] - b[2]);
const awardOf = (rec: Rec): One[] => rec.moves.filter((m) => m.kind === "pot" && m.sent >= rec.pushed).sort((a, b) => a.nth - b.nth);
/** The men's own pushes before the award: Donnie's and Vince's stacks that go to the pot under their hands. */
const matchesOf = (rec: Rec): One[] => rec.moves.filter((m) => m.kind !== "pot" && (m.man === "Donnie" || m.man === "Vince") && m.sent < rec.pushed);
/** Of `list`, the stack the world has at rest soonest, the tick to press on (two ticks after that rest) and its row then. */
const targetOf = (rec: Rec, list: One[]) => {
  const t = list.filter((m) => m.rest !== undefined && m.to !== undefined && (m.drawnLast ?? 0) > m.rest! + 10).sort((a, b) => a.rest! - b.rest! || a.sent - b.sent)[0]!;
  const tick = t.rest! + 2;
  const row = rec.rows.get(tick)!.find((r) => r.key === t.key)!;
  return { t, tick, row };
};
/** The first tick from `from` either hand holds anything, and what. */
const firstHold = (rec: Rec, from: number): { tick: number; id: string } | null => {
  for (const [tick, [l, r]] of rec.holds) { const id = l ?? r; if (tick >= from && id) return { tick, id }; }
  return null;
};
/** What a pass with the mouse found: the stack taken, whether it is on a man's move, and how it was drawn the tick before. */
const foundOf = (rec: Rec, from: number) => {
  const got = firstHold(rec, from);
  const then = got ? rec.rows.get(got.tick - 1)?.find((r) => r.id === got.id) : undefined;
  const apart = then?.drawn ? far(then.drawn, then.lies) : 0;
  return {
    got, then, apart,
    early: got && then?.drawn && apart > 0.001 ? [`${short(got.id)} taken on tick ${got.tick}, drawn ${(apart * 1000).toFixed(1)} mm from where his hand took it (${then.part})`] : [],
    text: got ? `his hand holds ${short(got.id)} from tick ${got.tick}; the tick before it was drawn ${then?.drawn ? `${mm(then.drawn)} (${then.part}), the world had it ${mm(then.lies)}, ${(apart * 1000).toFixed(1)} mm apart` : "where the world has it"}` : "his hand holds nothing to the end",
  };
};

describe("the winner's hand and the award before it is seen to arrive (B10123)", () => {
  it("PASS ONE, no hand: the pot is pushed to the player; where the world has each stack and where it is drawn", async () => {
    const rec = await first();
    expect(rec.pushed, "the pot is pushed").toBeGreaterThan(0);
    expect(rec.to, "to the player").toEqual(["You"]);
    const award = awardOf(rec), matches = matchesOf(rec);
    expect(award.length, "stacks of the award").toBeGreaterThan(0);
    expect(matches.length, "stacks of the men's own pushes").toBeGreaterThan(0);
    const { t, tick, row } = targetOf(rec, award);
    const off = (m: One, x?: number): string => (x === undefined ? "never" : `+${x - m.sent}`);
    console.log(`EARLYPICK ONE: pushed ${rec.pushed} to ${rec.to.join()}; ${award.length} stacks of the award, ${matches.length} of the men's own pushes; ${rec.counts.join(" | ")}`);
    for (const m of [...matches, ...award]) console.log(`EARLYPICK ONE ${m.kind} ${m.man} ${short(m.id)} nth ${m.nth} sent ${m.sent}: from ${mm(m.from)} to ${m.to ? mm(m.to) : "?"}; world at rest ${off(m, m.rest)}; hand at it ${off(m, m.touch)}, lets go ${off(m, m.letGo)}; last drawn off the world's place ${off(m, m.drawnLast)}`);
    console.log(`EARLYPICK ONE target ${short(t.id)} on tick ${tick} (+${tick - rec.pushed}): the world has it ${mm(row.lies)} (on a way: ${row.path}), drawn ${row.drawn ? mm(row.drawn) : "where the world has it"} (${row.part}), ${row.drawn ? (far(row.drawn, row.lies) * 1000).toFixed(1) : "0.0"} mm apart`);
    expect(row.path, "the world has it at rest").toBe(false);
    expect(row.drawn, "it is drawn off the world's place").not.toBeNull();
    expect([...rec.holds].filter(([, h]) => h[0] || h[1]).length, "no hand holds anything").toBe(0);
  });

  it("A. HIS HAND AT THE EMPTY-LOOKING PLACE: he takes no stack of the award from where none is drawn", async () => {
    const one = await first();
    const { t, tick, row } = targetOf(one, awardOf(one));
    const rec = await once("A", () => play({ at: row.lies, moveAt: one.pushed + 2, downAt: tick, upAt: one.pushed + 135 }));
    expect(rec.pushed, "the same night").toBe(one.pushed);
    const f = foundOf(rec, one.pushed);
    console.log(`EARLYPICK A: mouse to the world's place of ${short(t.id)} ${mm(row.lies)}, down on tick ${tick} (+${tick - one.pushed}; the dealer's let go +${(t.letGo ?? NaN) - one.pushed}); ${f.text}; ${rec.counts.join(" | ")}`);
    expect(rec.screen, "the place is on his screen").not.toBeNull();
    expect(f.early, "TAKEN FROM WHERE IT IS NOT DRAWN").toEqual([]);
  });

  it("B. HIS HAND ON THE STACK AS DRAWN IN THE POT: what his hand finds there (read only)", async () => {
    const one = await first();
    const { t, tick, row } = targetOf(one, awardOf(one));
    const rec = await once("B", () => play({ at: row.drawn!, moveAt: one.pushed + 2, downAt: tick, upAt: one.pushed + 135 }));
    expect(rec.pushed, "the same night").toBe(one.pushed);
    const f = foundOf(rec, one.pushed);
    console.log(`EARLYPICK B: mouse to where ${short(t.id)} is drawn ${mm(row.drawn!)}, down on tick ${tick} (+${tick - one.pushed}); ${f.text}; ${rec.counts.join(" | ")}`);
    expect(rec.screen, "the place is on his screen").not.toBeNull();
    // READ, not asked: whether a stack still drawn in the pot under the dealer's push is his to take is the lead's to say.
  });

  it("C. ONCE IT IS DRAWN ARRIVED IT IS HIS HAND'S: the top stack of the award on his pile is taken after the last is drawn where the world has it", async () => {
    const one = await first();
    const award = awardOf(one);
    const { t } = targetOf(one, award);
    const top = award.filter((m) => m.to && flat(m.to, t.to!) < 0.02).sort((a, b) => b.to![1] - a.to![1])[0]!;
    const all = Math.max(...award.map((m) => m.drawnLast ?? m.rest ?? 0));
    const rec = await once("C", () => play({ at: top.to!, moveAt: all - 20, downAt: all + 3, upAt: one.pushed + 138 }));
    expect(rec.pushed, "the same night").toBe(one.pushed);
    const f = foundOf(rec, one.pushed);
    console.log(`EARLYPICK C: mouse to the top of that pile, ${short(top.id)} ${mm(top.to!)}, down on tick ${all + 3} (+${all + 3 - one.pushed}; the last of the award is drawn off its place +${all - one.pushed}); ${f.text}; ${rec.counts.join(" | ")}`);
    expect(f.got?.id, "his hand takes the top stack of the award").toBe(top.id);
    expect(f.early, "and it was drawn where he took it").toEqual([]);
  });

  it("D. A MAN'S MATCH BY THE MOUSE (a measure only if its CONTROL takes a stack; G asks the port): he takes no stack of a man's own push from the pot before it is drawn there", async () => {
    const one = await first();
    const { t, tick, row } = targetOf(one, matchesOf(one));
    const rec = await once("D", () => play({ at: row.lies, moveAt: t.sent + 2, downAt: tick, upAt: tick + 60 }));
    const f = foundOf(rec, t.sent);
    console.log(`EARLYPICK D: ${t.man}'s ${t.kind} sent ${t.sent}, ${short(t.id)}: the world has it at rest +${t.rest! - t.sent} at ${mm(row.lies)}, drawn ${mm(row.drawn!)} (${row.part}), his let go +${(t.letGo ?? NaN) - t.sent}; mouse to the world's place, down on tick ${tick} (+${tick - t.sent}); ${f.text}; pushed ${rec.pushed} (pass one ${one.pushed}); ${rec.counts.join(" | ")}`);
    expect(rec.screen, "the place is on his screen").not.toBeNull();
    expect(f.early, "TAKEN FROM WHERE IT IS NOT DRAWN").toEqual([]);
    // CONTROL, read only: the same place once the stack is drawn there. A hand that takes nothing then either does not
    // reach the pot, and D above has not asked the question of a hand that could.
    const after = t.drawnLast! + 4;
    const ctl = await once("Dc", () => play({ at: row.lies, moveAt: t.sent + 2, downAt: after, upAt: after + 60 }));
    const c = foundOf(ctl, t.sent);
    console.log(`EARLYPICK D CONTROL: the same place, down on tick ${after} (+${after - t.sent}; drawn off its place to +${t.drawnLast! - t.sent}); ${c.text}. ${c.got ? "The mouse's hand reaches the pot." : "The mouse's hand takes nothing lying in the pot either: D does NOT measure a man's match."}`);
  });

  it("E. A STACK OF HIS OWN ON THAT PILE STAYS HIS HAND'S: with the award not yet drawn there his hand takes the stack that is seen on top", async () => {
    const one = await first();
    const { t, tick, row } = targetOf(one, awardOf(one));
    const seen = (one.own.get(tick) ?? []).filter((o) => flat(o.p, row.lies) < 0.02).sort((a, b) => b.p[1] - a.p[1])[0];
    expect(seen, "a stack of his own lies under the place").toBeDefined();
    const rec = await once("A", () => play({ at: row.lies, moveAt: one.pushed + 2, downAt: tick, upAt: one.pushed + 135 }));
    const f = foundOf(rec, one.pushed);
    console.log(`EARLYPICK E: the stack seen on top of his pile under ${short(t.id)}'s place on tick ${tick}: ${short(seen!.id)} ${mm(seen!.p)}; ${f.text}`);
    expect(f.got?.id, "his hand takes the stack that is seen there").toBe(seen!.id);
  });

  it("I. AFTER HIS HAND IS AT THAT PLACE (read only): where the world has the undrawn stack after, and stacks the world has inside one another", async () => {
    const one = await first();
    const { t, tick, row } = targetOf(one, awardOf(one));
    const rec = await once("A", () => play({ at: row.lies, moveAt: one.pushed + 2, downAt: tick, upAt: one.pushed + 135 }));
    const got = firstHold(rec, one.pushed);
    const places: string[] = [];
    let was: V3 | null = null, n = 0, lastTick = tick;
    for (const [T, rows] of rec.rows) {
      if (T < tick) continue;
      const r = rows.find((x) => x.key === t.key);
      if (!r) continue;
      lastTick = T;
      if (!was || far(was, r.lies) > 1e-6) { n++; if (places.length < 8) places.push(`+${T - rec.pushed} ${mm(r.lies)}${r.held ? " held " + r.held : ""}`); was = r.lies; }
    }
    const end = (id: string): string => { const e = rec.last.get(id); return e ? `${short(id)} ${mm(e.p)} ${e.where}${e.held ? " held " + e.held : ""}` : `${short(id)} gone`; };
    const ins = (r: Rec): string => `${r.inside.size}${r.inside.size ? " (" + [...r.inside].slice(0, 6).map(([k, T]) => `${k} +${T - r.pushed}`).join(", ") + ")" : ""}`;
    console.log(`EARLYPICK I: his hand holds ${got ? short(got.id) + " from +" + (got.tick - rec.pushed) : "nothing"}; the world's place of ${short(t.id)} from +${tick - rec.pushed}: ${n} places: ${places.join(" -> ")} (rows to +${lastTick - rec.pushed}); at the end (+${[...rec.holds.keys()].pop()! - rec.pushed}): ${end(t.id)}${got ? "; " + end(got.id) : ""}; pairs of lying stacks inside one another from the push on: no hand ${ins(one)}, with his hand ${ins(rec)}; ${rec.counts.join(" | ")}`);
    const column = [...rec.last].filter(([, e]) => e.where === "table" && flat(e.p, row.lies) < 0.02).sort((a, b) => a[1].p[1] - b[1].p[1]).map(([id, e]) => `${short(id)} ${(e.p[1] * 1000).toFixed(1)}`);
    const heldIn = [...rec.heldIn].map(([k, e]) => `${k} +${e.first - rec.pushed}..+${e.last - rec.pushed} (lying one drawn there ${e.seen} ticks, not drawn there ${e.unseen})`);
    console.log(`EARLYPICK I PILE at the end, low to high: ${column.join(", ")}`);
    console.log(`EARLYPICK I HELD: the stack in his hand inside a lying stack of the world: ${heldIn.length}${heldIn.length ? ":\n  " + heldIn.join("\n  ") : ""}`);
    expect(rec.pushed, "the same night").toBe(one.pushed);
  });

  // ---- THE STACK MOVED CLEAR, LET GO, TAKEN AGAIN; A HAND THAT IS NOT THE MOUSE'S (the lead's B10164, B10166) ----
  /** What his hands held, by the changes: "left takes You.6 +55", "left lets go You.6 +101". */
  const holdsOf = (rec: Rec): { tick: number; side: string; id: string; does: "takes" | "lets go" }[] => {
    const out: { tick: number; side: string; id: string; does: "takes" | "lets go" }[] = [];
    let was: [string | null, string | null] = [null, null];
    for (const [tick, now] of rec.holds) {
      if (tick < rec.pushed) continue;
      for (const i of [0, 1] as const) {
        if (now[i] === was[i]) continue;
        if (was[i]) out.push({ tick, side: i === 0 ? "left" : "right", id: was[i]!, does: "lets go" });
        if (now[i]) out.push({ tick, side: i === 0 ? "left" : "right", id: now[i]!, does: "takes" });
      }
      was = [now[0], now[1]];
    }
    return out;
  };
  const holdsText = (rec: Rec): string => holdsOf(rec).map((e) => `${e.side} ${e.does} ${short(e.id)} +${e.tick - rec.pushed}`).join(", ") || "no hand holds anything";
  /** A clear place of the felt on the player's side (100 ticks after the push, no hand): nothing on the table within 45 mm of it, off the pot's ring. */
  const clearOf = (one: Rec, y: number, right: boolean): V3 => {
    for (let z = 0.4; z >= 0.26; z -= 0.02) for (let i = 0; i < 16; i++) {
      const x = (right ? 1 : -1) * (0.1 + i * 0.02);
      const r = Math.hypot(x, z);
      if (r > 0.45 || r < 0.24) continue;
      if (one.snap.every((t) => Math.hypot(t.x - x, t.z - z) - t.r > 0.045)) return [x, y, z];
    }
    throw Error("no clear place of the felt: " + one.snap.length + " things; " + one.snap.filter((t) => t.z > 0.15).map((t) => `${t.kind} ${(t.x * 1000).toFixed(0)},${(t.z * 1000).toFixed(0)} r${(t.r * 1000).toFixed(0)}`).join(" | "));
  };
  /** How the stack taken at `id`'s events ends: where it lies, whose, whether a hand is offered it. */
  const endOf = (rec: Rec, id: string): string => { const e = rec.last.get(id); return e ? `${short(id)} ${mm(e.p)} ${e.where}${e.held ? " held " + e.held : ""}, owner ${e.owner}, ${e.offered ? "offered to a hand" : "NOT offered to a hand"}` : `${short(id)} gone`; };
  const pileText = (rec: Rec, id: string): string => {
    const took = holdsOf(rec).find((e) => e.does === "takes" && e.id === id);
    if (!took) return "no take";
    let lastTouch = -1, clear = -1, lastNot = -1, lastUnd = -1;
    for (const [T, p] of rec.pile) {
      if (T < took.tick) continue;
      if (p.held === id && p.touch) lastTouch = T;
      if (p.not > 0) lastNot = T;
      if (p.und > 0) lastUnd = T;
    }
    const plus = (T: number): string => (T < 0 ? "never" : `+${T - rec.pushed}`);
    for (const [T, p] of rec.pile) if (T > Math.max(lastTouch, took.tick - 1) && p.held === id && !p.touch) { clear = T; break; }
    const at = clear >= 0 ? rec.pile.get(clear)! : null;
    return `the stack in his hand touches the pile last ${plus(lastTouch)}, is clear of it from ${plus(clear)}${at ? `; on that tick the world has ${at.und} lying stacks on the pile that are not drawn there, ${at.not} of the pile's no hand is offered, and the top one a hand is offered is ${at.top ? short(at.top) : "none"}` : ""}; the last tick the pile has a stack not drawn there: ${plus(lastUnd)}; the last tick it has a stack no hand is offered: ${plus(lastNot)}`;
  };

  it("J. THE STACK MOVED CLEAR BY THE MOUSE: taken at the early place, carried to a clear place, let go, taken again and laid by the other hand; it lies his, at rest, offered", async () => {
    const one = await first();
    const { t, tick, row } = targetOf(one, awardOf(one));
    const A = clearOf(one, row.lies[1], true), B = clearOf(one, row.lies[1], false);
    const st = { phase: 0, id: "", at: 0, side: "", sides: [] as string[], log: [] as string[] };
    const P = one.pushed;
    const lies = (w: World, id: string): Thing | null => { const x = (w.things.list as Thing[]).find((g) => g && g.id === id); return x && x.where === "table" && x.heldBy === null && (x.data as Record<string, unknown>).path !== true && x.asleep === true ? x : null; };
    const to = (mouse: Mouse, T: number, p: V3): void => { const sc = mouse.screenOf(p); if (!sc) throw Error("the place is not on his screen"); mouse.push(T, { type: "move", x: sc[0], y: sc[1] }); };
    const tr = releaseTrace();
    const rec = await once("J", () => play(null, { on: 520, pile: row.lies, drive: (T, w, mouse) => {
      tr.step(T, w, mouse);
      // (READ ONLY, the lead's "get J's pre-arrival case isolated": tick by tick from the take until after the last of the
      // award is drawn off its place, the wrist, the stack in his hand and each lying stack of the world it is inside by
      // the 0.5 mm of the HELD rows, with whether that lying stack is drawn where the world has it. MEASURED, seed 7,
      // src/hands/sources/mouse.ts as at Q5 5e0e4eadbe against 537d82659a: +55..+80 the same on both, no lying stack
      // drawn there; +81..+84 drawn there on 4 ticks (6 stack-ticks, 4.7 mm at the deepest) against 3 (6, 4.9 mm).)
      if (T >= P + 50 && T <= P + 92) {
        const hd = (w.things.list as Thing[]).find((t) => t && t.kind === "stack" && (t.heldBy === "left" || t.heldBy === "right"));
        if (hd) {
          const side = hd.heldBy as "left" | "right";
          const ins = (w.things.list as Thing[]).filter((y) => y && y.id !== hd.id && y.kind === "stack" && y.where === "table" && y.heldBy === null && (y.data as Record<string, unknown>).path !== true && Math.hypot(hd.p[0] - y.p[0], hd.p[2] - y.p[2]) < radiusOf(hd) + radiusOf(y) - 0.0005 && Math.abs(hd.p[1] - y.p[1]) < halfOf(hd) + halfOf(y) - 0.0005).map((y) => { const d = drawnOnMove(w, y, T); const deep = Math.min(radiusOf(hd) + radiusOf(y) - Math.hypot(hd.p[0] - y.p[0], hd.p[2] - y.p[2]), halfOf(hd) + halfOf(y) - Math.abs(hd.p[1] - y.p[1])) * 1000; return `${short(y.id)} ${deep.toFixed(1)} mm deep, world ${mm(at3(y.p))} ${d === null ? "DRAWN THERE" : d.hidden === true ? "hidden" : far(at3(d.p), at3(y.p)) > 0.001 ? "drawn at " + mm(at3(d.p)) : "DRAWN THERE(d)"}${y.asleep ? "" : " moving"}`; });
          console.log(`EARLYPICK J PRE +${T - P} ${side} wrist ${mm(at3(w.hands[side].wrist.p))} held ${mm(at3(hd.p))}${ins.length ? " IN " + ins.join("; ") : ""}`);
        }
      }
      const holds = w.hands.left.holds ? "left" : w.hands.right.holds ? "right" : "";
      const id = w.hands.left.holds ?? w.hands.right.holds ?? "";
      if (st.phase === 0) { if (T === P + 2) to(mouse, T, row.lies); if (T === tick) { mouse.push(T, { type: "down" }); st.phase = 1; } }
      else if (st.phase === 1 || st.phase === 4 || st.phase === 7) {
        // the button is down: wait for a hand to hold a stack
        if (holds && id.startsWith("stack.")) { st.id = st.id || id; st.at = T; st.side = holds; st.sides.push(holds); st.log.push(`${holds} holds ${short(id)} +${T - P}`); tr.watch(P, st.id, holds, st.phase === 4 ? B : A); st.phase++; }
      } else if (st.phase === 2 || st.phase === 5 || st.phase === 8) {
        // carry it to a clear place (the right side first, then the left, then the right), let go 45 ticks on
        const place = st.phase === 5 ? B : A;
        if (T === st.at + 2) { to(mouse, T, place); tr.say(T, `the pointer is set on ${mm(place)} at once (one event); no other pointer event until the up`); }
        if (T === st.at + 45) { mouse.push(T, { type: "up" }); tr.begin(T, w); st.at = T; st.phase++; }
      } else if (st.phase === 3 || st.phase === 6 || st.phase === 9) {
        // wait until it lies at rest and no hand holds anything; then (not after the last) point at it and press
        const x = lies(w, st.id);
        if (x && !holds && T > st.at + 5 && st.log[st.log.length - 1]!.includes("holds")) { st.log.push(`lies at rest ${mm(at3(x.p))} +${T - P}`); st.at = T; }
        if (st.phase !== 9 && x && !st.log[st.log.length - 1]!.includes("holds")) {
          // the third take is asked of the hand that has not had it: the key that switches hands (mouse-keys.json, "switch")
          if (st.phase === 6 && st.sides[0] === st.sides[1] && T === st.at + 2) { mouse.push(T, { type: "key", code: "KeyQ", down: true }); mouse.push(T + 1, { type: "key", code: "KeyQ", down: false }); st.log.push(`the hands switched by the key +${T - P}`); }
          if (T === st.at + 6) to(mouse, T, at3(x.p));
          if (T === st.at + 16) { mouse.push(T, { type: "down" }); st.phase++; }
        }
      }
    } }));
    const f = foundOf(rec, P);
    console.log(`EARLYPICK J: mouse to the world's place of ${short(t.id)} ${mm(row.lies)}, down +${tick - P}; clear places ${mm(A)} and ${mm(B)}; ${f.text}`);
    console.log(`EARLYPICK J HANDS: ${holdsText(rec)}`);
    console.log(`EARLYPICK J LOG: ${st.log.join("; ")} (phase ${st.phase})`);
    console.log(`EARLYPICK J PILE: ${st.id ? pileText(rec, st.id) : "no take"}`);
    console.log(`EARLYPICK J RELEASE:\n  ${tr.rows.join("\n  ")}`);
    const jHeldIn = [...rec.heldIn].map(([k, e]) => `${k} +${e.first - P}..+${e.last - P} (${e.last - e.first + 1} ticks; lying one drawn there ${e.seen}, not drawn there ${e.unseen})`);
    console.log(`EARLYPICK J HELD (B10217, read only): the stack in his hand inside a lying stack of the world: ${jHeldIn.length}${jHeldIn.length ? ":\n  " + jHeldIn.join("\n  ") : ""}`);
    const column = [...rec.last].filter(([, e]) => e.where === "table" && flat(e.p, row.lies) < 0.02).sort((a, b) => a[1].p[1] - b[1].p[1]).map(([id, e]) => `${short(id)} ${(e.p[1] * 1000).toFixed(1)}`);
    console.log(`EARLYPICK J END (+${[...rec.holds.keys()].pop()! - P}): ${st.id ? endOf(rec, st.id) : ""}; the pile low to high: ${column.join(", ")}; pairs of lying stacks inside one another: ${rec.inside.size}${rec.inside.size ? " (" + [...rec.inside].slice(0, 6).map(([k, T]) => `${k} +${T - P}`).join(", ") + ")" : ""}; ${rec.counts.join(" | ")}`);
    expect(rec.pushed, "the same night").toBe(P);
    expect(f.early, "TAKEN FROM WHERE IT IS NOT DRAWN").toEqual([]);
    // THE LEAD'S B10209: "A parked desktop pointer shouldn't turn travel of the automatic reach into a throw." In this case
    // the pointer is set once, 2 ticks after the take, and stands 43 ticks until the up, on all three let-gos. MEASURED
    // before any mend (seed 7): let-gos 1 and 2 were throws (23 and 45 ticks in the air with no hand, at rest 58.9 mm
    // and farther from the table's free place); let-go 3 was laid (0 ticks, 0.6 mm). The 1 mm is the bar of
    // tests/table.freeplace.test.ts ("laid at each answer it lies there to 1 mm").
    console.log(`EARLYPICK J LET-GOS: ${tr.done.map((r, i) => `${i + 1}: ${r.air} ticks in the air, at rest ${r.mmFromFree.toFixed(1)} mm from the free place`).join("; ")}`);
    expect(tr.done.length, "three let-gos came to rest").toBe(3);
    // THE LEAD'S B10234: "Cover J too, including carry off a crowded pile". After the award is drawn arrived (the early
    // take's own rows, before it, are another matter) the stack in his hand is in no lying stack on any of the carries.
    const jAll = Math.max(...awardOf(one).map((m) => m.drawnLast ?? m.rest ?? 0));
    const jCarried = [...rec.heldIn].filter(([, e]) => e.last > jAll).map(([k, e]) => `${k} +${e.first - P}..+${e.last - P}`);
    expect(jCarried, "HELD INSIDE A LYING STACK AFTER THE AWARD IS DRAWN ARRIVED").toEqual([]);
    expect(tr.done.map((r) => r.air), "THROWN WITH THE POINTER PARKED: ticks in the air with no hand, each let-go").toEqual([0, 0, 0]);
    for (const [i, r] of tr.done.entries()) expect(r.mmFromFree, `let-go ${i + 1} lies at the table's free place, to 1 mm`).toBeLessThanOrEqual(1);
    const takes = holdsOf(rec).filter((e) => e.does === "takes" && e.id === st.id);
    expect(takes.length, "the stack is taken, let go and taken again").toBeGreaterThanOrEqual(2);
    expect(new Set(takes.map((e) => e.side)).size, "by his left hand and by his right").toBe(2);
    const e = rec.last.get(st.id)!;
    expect([e.where, e.held, e.owner, e.offered, e.asleep], "at the end it lies at rest, his, and a hand is offered it").toEqual(["table", null, "You", true, true]);
    expect(rec.inside.size, "no lying stacks inside one another").toBe(0);
    expect(/felt You,pot (\d+,\d+); game (\d+,\d+)/.exec(rec.counts[1]!)?.[1], "the felt counts as the game does at the end").toBe(/game (\d+,\d+)/.exec(rec.counts[1]!)?.[1]);
  });

  /** A hand that is not the mouse's: the scripted way (take, put, rest) given as tracked hands or controllers, fingers only. */
  const handPass = (name: string, source: "tracked" | "controller", hand: "left" | "right", when: "before" | "after") => async () => {
    const one = await first();
    const { t, row } = targetOf(one, awardOf(one));
    const P = one.pushed;
    const A = clearOf(one, row.lies[1], hand === "right");
    // before: the stack of his own that is seen on top of the pile (the award is not yet drawn there); after: the pile's top once the last of the award is drawn arrived
    const lastDrawn = Math.max(...awardOf(one).map((m) => m.drawnLast ?? 0));
    const seen = (one.own.get(P + 12) ?? []).filter((o) => flat(o.p, row.lies) < 0.02).sort((a, b) => b.p[1] - a.p[1])[0]!;
    const addAt = when === "before" ? P + 12 : lastDrawn + 3;
    let asked = "";
    const rec = await once(name, () => play(null, { on: 520, pile: row.lies, source, script: (T, w, path) => {
      if (T !== addAt) return;
      const top = (w.things.list as Thing[]).filter((g) => g && g.kind === "stack" && g.where === "table" && g.heldBy === null && flat(at3(g.p), row.lies) < 0.02).sort((a, b) => b.p[1] - a.p[1])[0]!;
      asked = when === "before" ? seen.id : top.id;
      path.add([{ do: "take", hand, thing: asked }, { do: "put", hand, at: [A[0], A[2]] }, { do: "rest", hand }]);
    } }));
    const f = foundOf(rec, P);
    const got = f.got?.id ?? "";
    console.log(`EARLYPICK ${name}: ${source} hands, his ${hand}, ${when} the award is drawn arrived (${short(t.id)} at rest in the world +${t.rest! - P}, the last of the award drawn off its place +${lastDrawn - P}): the way reaches for ${short(asked)} from +${addAt - P}, to be laid at ${mm(A)}; ${f.text}; ${holdsText(rec)}; skipped lines: ${rec.skipped.length ? rec.skipped.join(" | ") : "none"}`);
    console.log(`EARLYPICK ${name} PILE: ${got ? pileText(rec, got) : "no take"}`);
    console.log(`EARLYPICK ${name} END (+${[...rec.holds.keys()].pop()! - P}): ${got ? endOf(rec, got) : ""}; pairs of lying stacks inside one another: ${rec.inside.size}; ${rec.counts.join(" | ")}`);
    expect(rec.pushed, "the same night").toBe(P);
    expect(f.early, "TAKEN FROM WHERE IT IS NOT DRAWN").toEqual([]);
    // B10187: fingers carry no target id. Before arrival #4 was nearer than #6;
    // afterwards #13 was nearer than #12. Neither lower stack is exposed here.
    console.log(`EARLYPICK ${name} WHICH: reached for ${short(asked)}, took ${got ? short(got) : "nothing"}${got && got !== asked ? " (NOT the one reached for)" : ""}`);
    expect(got, "the pinch takes the visible top of the pile it approached").toBe(asked);
    const e = rec.last.get(got)!;
    expect([e.where, e.held, e.owner, e.offered], "at the end it lies, his, and a hand is offered it").toEqual(["table", null, "You", true]);
    expect(rec.inside.size, "no lying stacks inside one another").toBe(0);
    expect(/felt You,pot (\d+,\d+); game (\d+,\d+)/.exec(rec.counts[1]!)?.[1], "the felt counts as the game does at the end").toBe(/game (\d+,\d+)/.exec(rec.counts[1]!)?.[1]);
  };
  it("K. TRACKED HANDS BEFORE IT IS DRAWN ARRIVED: his left hand closes at the stack of his own seen on top; it takes no stack from where none is drawn, lays it clear, it lies his", handPass("K", "tracked", "left", "before"));
  it("L. CONTROLLERS BEFORE IT IS DRAWN ARRIVED: his left hand closes at the stack of his own seen on top; it takes no stack from where none is drawn, lays it clear, it lies his", handPass("L", "controller", "left", "before"));
  it("M. TRACKED HANDS AFTER IT IS DRAWN ARRIVED: his right hand closes at the top stack of the award on his pile, takes a stack, lays it clear, it lies his", handPass("M", "tracked", "right", "after"));
  it("N. CONTROLLERS AFTER IT IS DRAWN ARRIVED: his left hand closes at the top stack of the award on his pile, takes a stack, lays it clear, it lies his", handPass("N", "controller", "left", "after"));
  // AFTER IT IS DRAWN ARRIVED THE JUST-WON STACK IS USED AT THE TABLE (the lead's B10184, Dec 17, 2026: "after a dollar
  // arrives actually use the just-won stack as a legal ante or bet by hand, identify the +2 pot, and check losing focus
  // while holding an awarded stack"). The mouse is moved as tests/hands.bet moves it (a way of small steps to the place).
  const hz = config.clock.tickHz;
  const SAID = new Set(["hand_ended", "hand_started", "ante_called", "ante_paid", "turn_started", "move", "move_refused", "nudge_due", "man_tops_up", "stacks_returned", "roll_broken", "deal_started"]);
  const hear = (w: World, T: number, P: number, seen: WeakSet<object>, out: string[]): void => {
    for (const e of w.game.happenings) {
      if (seen.has(e)) continue;
      seen.add(e);
      const x = e as unknown as Record<string, unknown>;
      if (SAID.has(String(x.kind))) out.push(`+${T - P} ${String(x.kind)}${x.seat ? " " + String(x.seat) : ""}${x.move ? " " + String(x.move) : ""}${x.stacks !== undefined ? " " + String(x.stacks) + " stack(s)" : ""}${x.why ? " (" + String(x.why) + ")" : ""}`);
    }
  };
  /** The pointer on a way of small steps: `go` sets the way, `step` is called every tick. */
  const pointer = () => {
    const s = { x: 0, y: -0.2, x0: 0, y0: 0, x1: 0, y1: 0, from: -1, n: 0 };
    return {
      go(mouse: Mouse, T: number, p: V3, seconds: number): void {
        const sc = mouse.screenOf(p);
        if (!sc || Math.abs(sc[0]) > 1 || Math.abs(sc[1]) > 1) throw Error("the place is not on his screen");
        s.x0 = s.x; s.y0 = s.y; s.x1 = sc[0]; s.y1 = sc[1]; s.from = T; s.n = Math.max(1, Math.round(seconds * hz));
      },
      step(mouse: Mouse, T: number): void {
        if (s.from < 0 || T < s.from || T >= s.from + s.n) return;
        const u = (T - s.from + 1) / s.n;
        s.x = s.x0 + (s.x1 - s.x0) * u; s.y = s.y0 + (s.y1 - s.y0) * u;
        mouse.push(T, { type: "move", x: s.x, y: s.y });
      },
      done: (T: number): boolean => s.from >= 0 && T >= s.from + s.n,
    };
  };
  const thingOf = (w: World, id: string): Thing | undefined => (w.things.list as Thing[]).find((g) => g && g.id === id);

  // THE RELEASE, TICK BY TICK (the lead's B10198 and B10201, Dec 17, 2026: "the data around release at each tick for
  // J/P: pointer target, hand reach, palm and stack center, velocity, snap/drop result and legal freeplace"; "trace
  // through the input point, hold-to-let-go choice and movement history leading up to each release"). Read only. A
  // row is the world as it stands when the tick begins (after the step before it); the mouse's own state is its
  // save() (a copy): the pointer on the screen, the button, the hand's mode, its line, stroke and sending.
  const releaseTrace = () => {
    const rows: string[] = [];
    /** One for each let-go that came to rest: ticks in the air with no hand, and how far from the table's free place asked at the up (mm; -1 where it gave none). */
    const done: { air: number; mmFromFree: number }[] = [];
    const s = { until: -1, id: "", side: "left" as "left" | "right", aim: [0, 0, 0] as V3, P: 0, free: null as [number, number] | null, rest: false, on: false, air: 0, airFirst: "" };
    const v3 = (v: readonly number[]): string => `${(Math.hypot(v[0]!, v[1]!, v[2]!) * 1000).toFixed(0)} mm/s`;
    return {
      rows, s, done,
      /** From the take on: every tick is kept. */
      watch(P: number, id: string, side: string, aim: V3): void {
        s.until = -1; s.id = id; s.side = side as "left" | "right"; s.aim = aim; s.P = P; s.rest = false; s.free = null; s.on = true; s.air = 0; s.airFirst = "";
        rows.push(`TAKEN by the ${side}: ${short(id)}; the pointer is to go to ${mm(aim)}`);
      },
      say(T: number, what: string): void { rows.push(`EVENT +${T - s.P}: ${what}`); },
      /** On the tick the button is let up: the pointer's place, and the table's free place for the stack asked there on this tick. */
      begin(T: number, w: World): void {
        s.until = T + 90;
        s.free = tablePort.freePlace?.(w, s.id, [s.aim[0], s.aim[2]]) ?? null;
        rows.push(`EVENT +${T - s.P}: UP; the pointer is on ${mm(s.aim)}; the table's free place for ${short(s.id)} asked there: ${s.free ? `(${(s.free[0] * 1000).toFixed(1)}, ${(s.free[1] * 1000).toFixed(1)}), ${(Math.hypot(s.free[0] - s.aim[0], s.free[1] - s.aim[2]) * 1000).toFixed(1)} mm from the pointer's` : "none"}`);
      },
      step(T: number, w: World, mouse: Mouse): void {
        if (!s.on || s.rest || !s.id || (s.until >= 0 && T > s.until)) return;
        const h = w.hands[s.side], m = w.hands.more[s.side];
        const x = thingOf(w, s.id);
        if (!x) return;
        const grip = add(at3(h.wrist.p), rot(h.wrist.q, HAND.gripOffset as never));
        const d = x.data as Record<string, unknown>;
        const off = (q: V3): string => `${(Math.hypot(q[0] - s.aim[0], q[2] - s.aim[2]) * 1000).toFixed(1)}`;
        const ms = (mouse.save() as { s: Record<string, unknown> }).s;
        const mh = ms[s.side] as { mode: string; line: unknown[]; stroke: { left: number; thrown?: boolean } | null; sendTo: number[] | null; upWaiting: boolean; still: number; carried: number };
        const own = `pointer (${Number(ms.x).toFixed(3)}, ${Number(ms.y).toFixed(3)}) button ${ms.button ? "down" : "up"}; mode ${mh.mode}, line ${mh.line.length}${mh.stroke ? `, stroke ${mh.stroke.left} left${mh.stroke.thrown ? " thrown" : ""}` : ""}${mh.sendTo ? `, sending to (${(mh.sendTo[0]! * 1000).toFixed(1)}, ${(mh.sendTo[2]! * 1000).toFixed(1)})` : ""}${mh.upWaiting ? ", up waiting" : ""}, still ${mh.still}, carried ${mh.carried}`;
        rows.push(`+${T - s.P}: ${own}; wrist ${mm(at3(h.wrist.p))} ${v3(m.v)}; grip point ${mm(grip)}, ${off(grip)} mm flat from the pointer's; stack ${mm(at3(x.p))} ${v3(x.v)}, ${off(at3(x.p))} mm flat from the pointer's${s.free ? `, ${(Math.hypot(x.p[0] - s.free[0], x.p[2] - s.free[1]) * 1000).toFixed(1)} from the free place` : ""}; ${x.where}, held ${String(x.heldBy)}, ${d.path === true ? "on a way" : "on no way"}, ${x.asleep === true ? "asleep" : "awake"}; hand holds ${h.holds ? short(h.holds) : "nothing"}${m.byStroke ? ", by a stroke" : ""}`);
        if (s.until >= 0 && x.where === "air" && x.heldBy === null) { s.air++; if (!s.airFirst) s.airFirst = `+${T - s.P} at ${mm(at3(x.p))}, ${v3(x.v)}, ${((x.p[1] - halfOf(x) - config.seat.tableHeightM) * 1000).toFixed(0)} mm over the felt's height`; }
        if (s.until >= 0 && x.where === "table" && x.heldBy === null && d.path !== true && x.asleep === true && !h.holds) { s.rest = true; done.push({ air: s.air, mmFromFree: s.free ? Math.hypot(x.p[0] - s.free[0], x.p[2] - s.free[1]) * 1000 : -1 }); rows.push(`AT REST +${T - s.P}: ${mm(at3(x.p))}; ticks in the air with no hand: ${s.air}${s.airFirst ? `, first ${s.airFirst}` : ""}`); }
      },
    };
  };
  /** The highest lying stack of the player's on the pile at `at`, as the world has it now. */
  const topOf = (w: World, at: V3): Thing | undefined => (w.things.list as Thing[])
    .filter((t) => t && t.kind === "stack" && t.owner === "You" && t.where === "table" && t.heldBy === null && (t.data as Record<string, unknown>).path !== true && Math.hypot(t.p[0] - at[0], t.p[2] - at[2]) < 0.02)
    .sort((a, b) => b.p[1] - a.p[1])[0];
  const BET_AT: V3 = [0, config.seat.tableHeightM, 0.09];

  it("Q. THE POT AFTER THE AWARD, no hand (read only): what the game says from the push to +521, and what one asking of the port costs", async () => {
    const one = await first();
    const P = one.pushed;
    const said: string[] = [], cost: string[] = [];
    const seen = new WeakSet<object>();
    const rec = await once("Q", () => play(null, { on: 520, drive: (T, w) => {
      hear(w, T, P, seen, said);
      if (T === P + 40 || T === P + 300) {
        const n = 2000;
        const t0 = performance.now();
        let got = 0;
        for (let i = 0; i < n; i++) got += tablePort.all(w).length;
        const ms = performance.now() - t0;
        const onMove = (w.things.list as Thing[]).filter((t) => t && (t.kind === "stack" || t.kind === "roll") && typeof (t.data as Record<string, unknown>)?.mvSeat === "string").length;
        cost.push(`+${T - P}: ${n} askings of the port's whole list, ${(ms / n * 1000).toFixed(1)} microseconds each, ${got / n} things offered, ${onMove} stacks or rolls stamped with a man's move`);
      }
    } }));
    console.log(`EARLYPICK Q SAID: ${said.join("; ")}`);
    console.log(`EARLYPICK Q COST: ${cost.join(" | ")}`);
    console.log(`EARLYPICK Q END: ${rec.counts.join(" | ")}`);
    expect(rec.pushed, "the same night").toBe(P);
    const end = rec.counts[rec.counts.length - 1]!;
    expect(end.split("felt You,pot ")[1]!.split(";")[0], "the felt and the game count the same at the end: " + end).toBe(end.split("game ")[1]);
  });

  it("O. THE JUST-WON STACK PAYS HIS NEXT ANTE BY HIS HAND: once the award is drawn arrived and his ante is asked, the mouse takes the top stack of the award and lays it past the line", async () => {
    const one = await first();
    const P = one.pushed;
    const award = awardOf(one);
    const { row } = targetOf(one, award);
    const all = Math.max(...award.map((m) => m.drawnLast ?? m.rest ?? 0));
    const said: string[] = [];
    const seen = new WeakSet<object>();
    const st = { phase: 0, at: 0, id: "", side: "", asked: -1, laid: -1, paid: -1, log: [] as string[] };
    const ptr = pointer();
    const rec = await once("O", () => play(null, { on: 1500, pile: row.lies, drive: (T, w, mouse) => {
      hear(w, T, P, seen, said);
      ptr.step(mouse, T);
      const p = w.game.pending as { actor?: string; what?: unknown } | null;
      const holds = w.hands.left.holds ? "left" : w.hands.right.holds ? "right" : "";
      const id = w.hands.left.holds ?? w.hands.right.holds ?? "";
      if (st.phase === 0) {
        if (T > all + 3 && p?.actor === "You" && String(p.what) === "ante") {
          const top = topOf(w, row.lies);
          if (!top) throw Error("no stack of his on the pile");
          st.asked = T; st.at = T; st.phase = 1;
          st.log.push(`his ante is asked +${T - P}; the top of his pile is ${short(top.id)} ${mm(at3(top.p))}, stamp ${String((top.data as Record<string, unknown>).mvKind)}`);
          ptr.go(mouse, T, at3(top.p), 0.3);
        }
      } else if (st.phase === 1) {
        if (ptr.done(T) && T >= st.at + Math.round(0.3 * hz) + 12) { mouse.push(T, { type: "down" }); st.phase = 2; }
      } else if (st.phase === 2) {
        if (holds && id.startsWith("stack.")) { st.id = id; st.side = holds; st.at = T; st.phase = 3; st.log.push(`${holds} holds ${short(id)} +${T - P}`); }
      } else if (st.phase === 3) {
        if (T === st.at + 30) ptr.go(mouse, T, BET_AT, 0.7);
        if (T === st.at + 30 + Math.round(0.7 * hz) + 30) { mouse.push(T, { type: "up" }); st.at = T; st.phase = 4; }
      } else if (st.phase === 4) {
        const x = thingOf(w, st.id);
        if (!holds && x && st.laid < 0 && T > st.at + 5 && (x.data as Record<string, unknown>).path !== true && x.heldBy === null) { st.laid = T; st.log.push(`let go and lying +${T - P} at ${mm(at3(x.p))}, owner ${String(x.owner)}`); }
        if (st.paid < 0 && said.some((s) => s.includes("ante_paid You"))) { st.paid = T; st.log.push(`the game says his ante is paid +${T - P}`); }
      }
    } }));
    const x = rec.last.get(st.id);
    console.log(`EARLYPICK O: the award is drawn arrived +${all + 1 - P}; ${st.log.join("; ")} (phase ${st.phase})`);
    console.log(`EARLYPICK O SAID: ${said.join("; ")}`);
    console.log(`EARLYPICK O END (+${[...rec.holds.keys()].pop()! - P}): ${st.id ? `${short(st.id)} ${x ? `${mm(x.p)} ${x.where}, owner ${x.owner}` : "gone"}` : "no take"}; hands ${JSON.stringify([...rec.holds.values()].pop())}; pairs of lying stacks inside one another: ${rec.inside.size}${rec.inside.size ? " (" + [...rec.inside].slice(0, 6).map(([k, T]) => `${k} +${T - P}`).join(", ") + ")" : ""}; ${rec.counts.join(" | ")}`);
    expect(rec.pushed, "the same night").toBe(P);
    expect(st.asked, "his next ante is asked of him after the award is drawn arrived").toBeGreaterThan(all);
    expect(award.map((m) => m.id), "the stack his hand took is one of the award").toContain(st.id);
    expect(st.laid, "he let it go and it lay").toBeGreaterThan(0);
    expect(st.paid, "THE GAME TAKES IT AS HIS ANTE").toBeGreaterThan(0);
    expect([...rec.holds.values()].pop(), "no hand holds anything at the end").toEqual([null, null]);
    const end = rec.counts[rec.counts.length - 1]!;
    expect(end.split("felt You,pot ")[1]!.split(";")[0], "the felt and the game count the same at the end: " + end).toBe(end.split("game ")[1]);
    expect([...rec.inside.keys()], "no lying stacks inside one another").toEqual([]);
  });

  it("R. THE POINTER IS LOST WHILE HE HOLDS A STACK OF THE AWARD: his hand keeps it (no throw, no lay-down, no play); a new press and a release lay it clear; it lies his", async () => {
    const one = await first();
    const P = one.pushed;
    const award = awardOf(one);
    const { row } = targetOf(one, award);
    const all = Math.max(...award.map((m) => m.drawnLast ?? m.rest ?? 0));
    const A = clearOf(one, row.lies[1], true);
    const said: string[] = [];
    const seen = new WeakSet<object>();
    const st = { phase: 0, at: 0, id: "", side: "", lost: -1, kept: [] as string[], laid: -1, log: [] as string[] };
    const ptr = pointer();
    const tr = releaseTrace();
    const rec = await once("R", () => play(null, { on: 520, pile: row.lies, drive: (T, w, mouse) => {
      hear(w, T, P, seen, said);
      tr.step(T, w, mouse);
      ptr.step(mouse, T);
      const holds = w.hands.left.holds ? "left" : w.hands.right.holds ? "right" : "";
      const id = w.hands.left.holds ?? w.hands.right.holds ?? "";
      if (st.phase === 0) {
        if (T === all + 3) {
          const top = topOf(w, row.lies);
          if (!top) throw Error("no stack of his on the pile");
          st.at = T; st.phase = 1;
          st.log.push(`the top of his pile +${T - P} is ${short(top.id)} ${mm(at3(top.p))}, stamp ${String((top.data as Record<string, unknown>).mvKind)}`);
          ptr.go(mouse, T, at3(top.p), 0.3);
        }
      } else if (st.phase === 1) {
        if (ptr.done(T) && T >= st.at + Math.round(0.3 * hz) + 12) { mouse.push(T, { type: "down" }); st.phase = 2; }
      } else if (st.phase === 2) {
        if (holds && id.startsWith("stack.")) { st.id = id; st.side = holds; st.at = T; st.phase = 3; st.log.push(`${holds} holds ${short(id)} +${T - P}`); }
      } else if (st.phase === 3) {
        if (T === st.at + 30) { mouse.push(T, { type: "cancel" }); st.lost = T; st.log.push(`the pointer is lost +${T - P}`); }
        if (st.lost > 0 && (T === st.lost + 1 || T === st.lost + 60 || T === st.lost + 120)) { const x = thingOf(w, st.id); st.kept.push(`+${T - st.lost}: ${holds || "no hand"} holds ${id ? short(id) : "nothing"}, the stack ${x ? `${x.where} held ${String(x.heldBy)} owner ${String(x.owner)}` : "gone"}`); }
        if (st.lost > 0 && T === st.lost + 121) { mouse.push(T, { type: "down" }); st.at = T; st.phase = 4; st.log.push(`a new press +${T - P}`); }
      } else if (st.phase === 4) {
        if (T === st.at + 10) { ptr.go(mouse, T, A, 0.7); tr.watch(P, st.id, holds, A); tr.say(T, `the pointer goes to ${mm(A)} over 0.7 s, then stays`); }
        if (T === st.at + 10 + Math.round(0.7 * hz) + 30) { mouse.push(T, { type: "up" }); tr.begin(T, w); st.at = T; st.phase = 5; st.log.push(`let up +${T - P}`); }
      } else if (st.phase === 5) {
        const x = thingOf(w, st.id);
        if (!holds && x && st.laid < 0 && T > st.at + 5 && x.where === "table" && x.heldBy === null && (x.data as Record<string, unknown>).path !== true && x.asleep === true) { st.laid = T; st.log.push(`lies at rest +${T - P} at ${mm(at3(x.p))}, owner ${String(x.owner)}`); }
      }
    } }));
    console.log(`EARLYPICK R: the award is drawn arrived +${all + 1 - P}; clear place ${mm(A)}; ${st.log.join("; ")} (phase ${st.phase})`);
    console.log(`EARLYPICK R KEPT: ${st.kept.join(" | ")}`);
    console.log(`EARLYPICK R RELEASE:\n  ${tr.rows.join("\n  ")}`);
    console.log(`EARLYPICK R HANDS: ${holdsText(rec)}`);
    console.log(`EARLYPICK R SAID: ${said.join("; ")}`);
    console.log(`EARLYPICK R END (+${[...rec.holds.keys()].pop()! - P}): ${st.id ? endOf(rec, st.id) : "no take"}; pairs of lying stacks inside one another: ${rec.inside.size}; ${rec.counts.join(" | ")}`);
    expect(rec.pushed, "the same night").toBe(P);
    expect(award.map((m) => m.id), "the stack his hand took is one of the award").toContain(st.id);
    expect(st.kept.length, "read three times after the pointer was lost").toBe(3);
    for (const k of st.kept) expect(k, "HIS HAND KEEPS IT WHILE THE POINTER IS LOST").toContain(`${st.side} holds ${short(st.id)}`);
    expect(st.laid, "after a new press and a release it lies at rest").toBeGreaterThan(0);
    const x = rec.last.get(st.id)!;
    expect([x.where, x.held, x.owner, x.offered], "it lies, his, offered to a hand").toEqual(["table", null, "You", true]);
    const end = rec.counts[rec.counts.length - 1]!;
    expect(end.split("felt You,pot ")[1]!.split(";")[0], "the felt and the game count the same at the end: " + end).toBe(end.split("game ")[1]);
    expect([...rec.inside.keys()], "no lying stacks inside one another").toEqual([]);
  });

  it("S. A DELIBERATE SHORT FLICK AT THE SAME PLACE IS A THROW (a control, the lead's B10201): his hand at rest over the place, the pointer flicked and the button let up in the flick; the stack leaves his hand in the air", async () => {
    const one = await first();
    const P = one.pushed;
    const award = awardOf(one);
    const { row } = targetOf(one, award);
    const all = Math.max(...award.map((m) => m.drawnLast ?? m.rest ?? 0));
    const A = clearOf(one, row.lies[1], true);
    // the flick: 108 mm of the felt toward the middle in 4 ticks, the button let up on its third tick
    const F: V3 = [A[0] - 0.1, A[1], A[2] - 0.04];
    const st = { phase: 0, at: 0, id: "", side: "", log: [] as string[] };
    const ptr = pointer();
    const tr = releaseTrace();
    const rec = await once("S", () => play(null, { on: 520, pile: row.lies, drive: (T, w, mouse) => {
      tr.step(T, w, mouse);
      ptr.step(mouse, T);
      const holds = w.hands.left.holds ? "left" : w.hands.right.holds ? "right" : "";
      const id = w.hands.left.holds ?? w.hands.right.holds ?? "";
      if (st.phase === 0) {
        if (T === all + 3) {
          const top = topOf(w, row.lies);
          if (!top) throw Error("no stack of his on the pile");
          st.at = T; st.phase = 1;
          ptr.go(mouse, T, at3(top.p), 0.3);
        }
      } else if (st.phase === 1) {
        if (ptr.done(T) && T >= st.at + Math.round(0.3 * hz) + 12) { mouse.push(T, { type: "down" }); st.phase = 2; }
      } else if (st.phase === 2) {
        if (holds && id.startsWith("stack.")) { st.id = id; st.side = holds; st.at = T; st.phase = 3; st.log.push(`${holds} holds ${short(id)} +${T - P}`); tr.watch(P, id, holds, A); }
      } else if (st.phase === 3) {
        if (T === st.at + 10) { ptr.go(mouse, T, A, 0.7); tr.say(T, `the pointer goes to ${mm(A)} over 0.7 s, then stays 30 ticks`); }
        if (T === st.at + 10 + Math.round(0.7 * hz) + 30) { ptr.go(mouse, T, F, 4 / hz); tr.say(T, `THE FLICK: the pointer goes to ${mm(F)} over 4 ticks`); st.at = T; st.phase = 4; }
      } else if (st.phase === 4) {
        if (T === st.at + 2) { mouse.push(T, { type: "up" }); tr.begin(T, w); st.log.push(`let up in the flick +${T - P}`); st.phase = 5; }
      }
    } }));
    console.log(`EARLYPICK S: the award is drawn arrived +${all + 1 - P}; the place ${mm(A)}, the flick to ${mm(F)}; ${st.log.join("; ")} (phase ${st.phase}); ticks in the air with no hand: ${tr.s.air}${tr.s.airFirst ? `, first ${tr.s.airFirst}` : ""}`);
    console.log(`EARLYPICK S RELEASE:\n  ${tr.rows.join("\n  ")}`);
    console.log(`EARLYPICK S HANDS: ${holdsText(rec)}`);
    console.log(`EARLYPICK S END (+${[...rec.holds.keys()].pop()! - P}): ${st.id ? endOf(rec, st.id) : "no take"}; pairs of lying stacks inside one another: ${rec.inside.size}; ${rec.counts.join(" | ")}`);
    expect(rec.pushed, "the same night").toBe(P);
    expect(award.map((m) => m.id), "the stack his hand took is one of the award").toContain(st.id);
    expect(st.phase, "the button was let up in the flick").toBe(5);
    expect(tr.s.air, "THE FLICK THROWS IT: it leaves his hand in the air").toBeGreaterThan(0);
    const end = rec.counts[rec.counts.length - 1]!;
    expect(end.split("felt You,pot ")[1]!.split(";")[0], "the felt and the game count the same at the end: " + end).toBe(end.split("game ")[1]);
  });

  // B10217 (the lead, 5:13 AM MT, Dec 17: "trace which of 12 stacks at 745 ... verify real mouse no flick release vs
  // slow"). MEASURED on the parked-pointer mend, J, seed 7, let-go 2: the table's free place for the pointer's place
  // (-100, 340) is (-252.8, 358.9); the hand lowered the held stack there to 745.0 mm for 5 ticks and on the let-go
  // it stood at 815.0 mm. Here the same let-go from a hand at rest: no flick, the pointer brought there over 0.7 s
  // and still 60 ticks before the up.
  it("T. A STACK OF THE AWARD LAID BY A HAND AT REST AT THE LEFT CLEAR PLACE (B10217): it is not lowered into the stacks that lie at the table's free place", async () => {
    const one = await first();
    const P = one.pushed;
    const award = awardOf(one);
    const { row } = targetOf(one, award);
    const all = Math.max(...award.map((m) => m.drawnLast ?? m.rest ?? 0));
    const B = clearOf(one, row.lies[1], false);
    const st = { phase: 0, at: 0, id: "", side: "", log: [] as string[], under: [] as string[], low: Infinity, lowAt: 0, speedAtUp: "", atB: null as V3 | null, atUp: null as V3 | null, overAtUp: NaN, high: -Infinity, highAt: 0, lies: NaN, inHand: 0, inHandAt: 0, was: null as { w: V3; x: V3 } | null };
    const ptr = pointer();
    const tr = releaseTrace();
    const rec = await once("T", () => play(null, { on: 520, pile: row.lies, drive: (T, w, mouse) => {
      tr.step(T, w, mouse);
      ptr.step(mouse, T);
      const holds = w.hands.left.holds ? "left" : w.hands.right.holds ? "right" : "";
      const id = w.hands.left.holds ?? w.hands.right.holds ?? "";
      if (st.phase === 0) {
        if (T === all + 3) {
          const top = topOf(w, row.lies);
          if (!top) throw Error("no stack of his on the pile");
          st.at = T; st.phase = 1;
          ptr.go(mouse, T, at3(top.p), 0.3);
        }
      } else if (st.phase === 1) {
        if (ptr.done(T) && T >= st.at + Math.round(0.3 * hz) + 12) { mouse.push(T, { type: "down" }); st.phase = 2; }
      } else if (st.phase === 2) {
        if (holds && id.startsWith("stack.")) { st.id = id; st.side = holds; st.at = T; st.phase = 3; st.log.push(`${holds} holds ${short(id)} +${T - P}`); tr.watch(P, id, holds, B); }
      } else if (st.phase === 3) {
        if (T === st.at + 10) { ptr.go(mouse, T, B, 0.7); tr.say(T, `the pointer goes to ${mm(B)} over 0.7 s, then stays 60 ticks`); }
        if (T === st.at + 10 + Math.round(0.7 * hz) + 60) {
          mouse.push(T, { type: "up" }); tr.begin(T, w); st.at = T; st.phase = 4;
          { const x = thingOf(w, st.id); st.atB = x ? at3(x.p) : null; }
          const m = w.hands.more[st.side as "left" | "right"];
          st.speedAtUp = `${(Math.hypot(m.v[0], m.v[1], m.v[2]) * 1000).toFixed(0)} mm/s`;
          st.log.push(`let up, his hand at rest (wrist ${st.speedAtUp}) +${T - P}`);
          const f = tr.s.free;
          // what one asking of the table's rest for a let-go there costs (the hand asks once, on the up)
          const held0 = thingOf(w, st.id);
          if (f && held0 && tablePort.restOf) {
            const from: V3 = [f[0], config.seat.tableHeightM + halfOf(held0) + 0.002, f[1]];
            const t0 = performance.now();
            let got: readonly number[] | null = null;
            for (let i = 0; i < 200; i++) got = tablePort.restOf(w, st.id, from, [0, 0, 0]);
            st.log.push(`200 askings of the table's rest for a let-go at the free place: ${(((performance.now() - t0) / 200) * 1000).toFixed(1)} microseconds each, answer ${got ? mm(at3(got as never)) : "none"}`);
          }
          if (f) st.under = (w.things.list as Thing[]).filter((t) => t && (t.kind === "stack" || t.kind === "roll") && t.where === "table" && t.heldBy === null && Math.hypot(t.p[0] - f[0], t.p[2] - f[1]) < 0.03)
            .sort((a, b) => a.p[1] - b.p[1]).map((t) => `${short(t.id)} ${(t.p[1] * 1000).toFixed(1)} (${(Math.hypot(t.p[0] - f[0], t.p[2] - f[1]) * 1000).toFixed(1)} mm flat off, owner ${String(t.owner)})`);
        }
      } else if (st.phase === 4) {
        const x = thingOf(w, st.id);
        if (x && x.heldBy !== null && x.p[1] < st.low) { st.low = x.p[1]; st.lowAt = T; }
        if (x) st.lies = x.p[1];
        if (x && x.heldBy !== null) {
          const now = { w: at3(w.hands[st.side as "left" | "right"].wrist.p), x: at3(x.p) };
          if (x.p[1] > st.high) { st.high = x.p[1]; st.highAt = T; }
          // how far it moved in the hand in this tick: its own step less the wrist's
          const d = st.was ? Math.hypot(now.x[0] - st.was.x[0] - (now.w[0] - st.was.w[0]), now.x[1] - st.was.x[1] - (now.w[1] - st.was.w[1]), now.x[2] - st.was.x[2] - (now.w[2] - st.was.w[2])) : 0;
          if (d > st.inHand) { st.inHand = d; st.inHandAt = T; }
          st.was = now;
        }
      }
    } }));
    const heldIn = [...rec.heldIn].map(([k, e]) => `${k} +${e.first - P}..+${e.last - P} (${e.last - e.first + 1} ticks; lying one drawn there ${e.seen}, not drawn there ${e.unseen})`);
    const afterUp = [...rec.heldIn].filter(([, e]) => e.last >= st.at && st.phase === 4).map(([k]) => k);
    console.log(`EARLYPICK T: the award is drawn arrived +${all + 1 - P}; the place ${mm(B)}; ${st.log.join("; ")} (phase ${st.phase}); stacks lying within 30 mm flat of the table's free place at the up, low to high: ${st.under.length ? st.under.join(", ") : "none"}`);
    console.log(`EARLYPICK T LOWEST: in his hand after the up the stack is lowest at ${(st.low * 1000).toFixed(1)} mm (+${st.lowAt - P}); at rest: ${tr.done.map((r) => `${r.air} ticks in the air, ${r.mmFromFree.toFixed(1)} mm from the free place`).join("; ") || "not at rest"}`);
    console.log(`EARLYPICK T HELD: the stack in his hand inside a lying stack of the world: ${heldIn.length}${heldIn.length ? ":\n  " + heldIn.join("\n  ") : ""}`);
    console.log(`EARLYPICK T RELEASE:\n  ${tr.rows.join("\n  ")}`);
    console.log(`EARLYPICK T END (+${[...rec.holds.keys()].pop()! - P}): ${st.id ? endOf(rec, st.id) : "no take"}; pairs of lying stacks inside one another: ${rec.inside.size}; ${rec.counts.join(" | ")}`);
    expect(rec.pushed, "the same night").toBe(P);
    expect(st.phase, "the button was let up").toBe(4);
    expect(tr.done.map((r) => r.air), "laid, not thrown").toEqual([0]);
    expect(afterUp, "HELD INSIDE A LYING STACK ON THE WAY DOWN (after the button's up)").toEqual([]);
    // THE LEAD'S B10234: "earlier lift moving over lying money". The stack is taken from the top of his pile after the
    // award is drawn arrived, so every row here is of the carry. MEASURED before any mend (seed 7): Donnie.12 was held
    // inside Donnie.13, You.13 and Sal.13 of the pile it was taken from, +176..+178, as it was carried off sideways and down.
    const offPile = [...rec.heldIn].filter(([, e]) => e.first < st.at).map(([k, e]) => `${k} +${e.first - P}..+${e.last - P}`);
    expect(offPile, "HELD INSIDE A LYING STACK ON THE WAY OFF THE PILE (from the take to the button's up)").toEqual([]);
    // THE CARRY COMES TO THE POINTER'S PLACE AS BEFORE (the lead, B10234: "Baseline and trace drift against the pointer are
    // important too; add a regression that fails on the former snag"). MEASURED on Q5 before the mend, the pointer 60
    // ticks at rest on the clear place: the stack stood at (-106.2, 773.0, 305.1), 35.5 mm across the felt from the
    // place asked of the pointer (the pointer's line meets the felt farther out), at the carry's own height, 30 mm
    // over the felt. THE FORMER SNAG, MEASURED on a first try of the mend: it stood at (-224.6, 799.0, 281.2), 26 mm
    // too high and 138 mm short, beside the pile it had passed, and did not move again. No money lies under it at the
    // clear place (his roll is 59 mm beside it), so the height asked is the carry's own. The 1 mm is the bar of
    // tests/table.freeplace.test.ts; nothing is pinned to this night but the 35.5.
    console.log(`EARLYPICK T AT THE CLEAR PLACE: the stack in his hand, the pointer at rest there: ${st.atB ? mm(st.atB) : "none"}, ${st.atB ? (flat(st.atB, B) * 1000).toFixed(1) : "?"} mm across the felt from the place asked`);
    expect(st.atB, "the stack is in his hand at the clear place").not.toBeNull();
    expect(Math.abs(st.atB![1] - (config.seat.tableHeightM + 0.003 + 0.03)) * 1000, "AT REST AT THE CLEAR PLACE IT IS AT THE CARRY'S HEIGHT (mm off it)").toBeLessThan(1);
    expect(flat(st.atB!, B) * 1000, "AT REST AT THE CLEAR PLACE IT IS WHERE IT WAS BEFORE THE MEND (mm across the felt from the place asked, 35.5 before)").toBeLessThan(36.5);
    // THE LET-GO'S OWN MOTION IS BOUNDED (the lead, 6:14 AM MT, Dec 17, 2026: "Please bound the extra motion"). After the
    // button's up the stack is never more than 32 mm over where it comes to lie, and it moves no more than 32 mm in
    // the hand in one tick (its own step less the wrist's). The 32 mm is what an ordinary hold does: the level hold
    // (src/hands/system.ts, LEVEL_LAID) takes a held stack 29.4 mm up in the hand and down again by what lies under
    // it; MEASURED on Q5 before any mend, J, an ordinary carry and lay-down on the felt: 31.3 mm in the hand in one
    // tick (+209), 28.8 (+359). MEASURED on a try that rose 28 mm over the pile's top first: 57 mm over where it came
    // to lie.
    console.log(`EARLYPICK T MOTION AFTER THE UP: in his hand the stack is highest at ${(st.high * 1000).toFixed(1)} mm (+${st.highAt - P}), ${((st.high - st.lies) * 1000).toFixed(1)} mm over where it comes to lie (${(st.lies * 1000).toFixed(1)}); the most it moves in the hand in one tick: ${(st.inHand * 1000).toFixed(1)} mm (+${st.inHandAt - P})`);
    expect((st.high - st.lies) * 1000, "AFTER THE UP IT IS NEVER MORE THAN 32 mm OVER WHERE IT COMES TO LIE (mm)").toBeLessThan(32);
    expect(st.inHand * 1000, "AFTER THE UP IT MOVES IN THE HAND NO MORE THAN AN ORDINARY HOLD DOES IN ONE TICK (mm)").toBeLessThan(32);
    const end = rec.counts[rec.counts.length - 1]!;
    expect(end.split("felt You,pot ")[1]!.split(";")[0], "the felt and the game count the same at the end: " + end).toBe(end.split("game ")[1]);
  });

  it("U. A STACK OF THE AWARD CARRIED CLEAR AND BACK OVER THE PILE IT WAS TAKEN FROM (B10234): in his hand it is in no lying stack, going off the pile or coming to it from the side; let go there it is laid, not thrown", async () => {
    const one = await first();
    const P = one.pushed;
    const award = awardOf(one);
    const { row } = targetOf(one, award);
    const all = Math.max(...award.map((m) => m.drawnLast ?? m.rest ?? 0));
    const B = clearOf(one, row.lies[1], false);
    // (the pile's own place across the felt, at the height the clear place is asked at)
    const over: V3 = [row.lies[0], B[1], row.lies[2]];
    const st = { phase: 0, at: 0, id: "", side: "", log: [] as string[], under: [] as string[], low: Infinity, lowAt: 0, speedAtUp: "", atB: null as V3 | null, atUp: null as V3 | null, overAtUp: NaN, high: -Infinity, highAt: 0, lies: NaN, inHand: 0, inHandAt: 0, was: null as { w: V3; x: V3 } | null };
    const ptr = pointer();
    const tr = releaseTrace();
    const rec = await once("U", () => play(null, { on: 520, pile: row.lies, drive: (T, w, mouse) => {
      tr.step(T, w, mouse);
      ptr.step(mouse, T);
      const holds = w.hands.left.holds ? "left" : w.hands.right.holds ? "right" : "";
      const id = w.hands.left.holds ?? w.hands.right.holds ?? "";
      if (st.phase === 0) {
        if (T === all + 3) {
          const top = topOf(w, row.lies);
          if (!top) throw Error("no stack of his on the pile");
          st.at = T; st.phase = 1;
          ptr.go(mouse, T, at3(top.p), 0.3);
        }
      } else if (st.phase === 1) {
        if (ptr.done(T) && T >= st.at + Math.round(0.3 * hz) + 12) { mouse.push(T, { type: "down" }); st.phase = 2; }
      } else if (st.phase === 2) {
        if (holds && id.startsWith("stack.")) { st.id = id; st.side = holds; st.at = T; st.phase = 3; st.log.push(`${holds} holds ${short(id)} +${T - P}`); tr.watch(P, id, holds, over); }
      } else if (st.phase === 3) {
        if (T === st.at + 10) { ptr.go(mouse, T, B, 0.7); tr.say(T, `the pointer goes to ${mm(B)} over 0.7 s, then stays 60 ticks`); }
        if (T === st.at + 10 + Math.round(0.7 * hz) + 60) { const x = thingOf(w, st.id); st.atB = x ? at3(x.p) : null; }
        if (T === st.at + 10 + Math.round(0.7 * hz) + 60) { ptr.go(mouse, T, over, 0.7); tr.say(T, `the pointer goes back to ${mm(over)}, over the pile, over 0.7 s, then stays 60 ticks`); }
        if (T === st.at + 10 + 2 * Math.round(0.7 * hz) + 120) {
          mouse.push(T, { type: "up" }); tr.begin(T, w); st.at = T; st.phase = 4;
          {
            const x = thingOf(w, st.id);
            st.atUp = x ? at3(x.p) : null;
            // how far its under face is over the highest lying stack or roll its circle is over (NaN: over none)
            const under = x ? (w.things.list as Thing[]).filter((t) => t && (t.kind === "stack" || t.kind === "roll") && t.where === "table" && t.heldBy === null && t.id !== x.id && Math.hypot(t.p[0] - x.p[0], t.p[2] - x.p[2]) < radiusOf(x) + radiusOf(t)) : [];
            st.overAtUp = x && under.length ? x.p[1] - halfOf(x) - Math.max(...under.map((t) => t.p[1] + halfOf(t))) : NaN;
          }
          const m = w.hands.more[st.side as "left" | "right"];
          st.speedAtUp = `${(Math.hypot(m.v[0], m.v[1], m.v[2]) * 1000).toFixed(0)} mm/s`;
          st.log.push(`let up, his hand at rest (wrist ${st.speedAtUp}) +${T - P}`);
          const f = tr.s.free;
          // what one asking of the table's rest for a let-go there costs (the hand asks once, on the up)
          const held0 = thingOf(w, st.id);
          if (f && held0 && tablePort.restOf) {
            const from: V3 = [f[0], config.seat.tableHeightM + halfOf(held0) + 0.002, f[1]];
            const t0 = performance.now();
            let got: readonly number[] | null = null;
            for (let i = 0; i < 200; i++) got = tablePort.restOf(w, st.id, from, [0, 0, 0]);
            st.log.push(`200 askings of the table's rest for a let-go at the free place: ${(((performance.now() - t0) / 200) * 1000).toFixed(1)} microseconds each, answer ${got ? mm(at3(got as never)) : "none"}`);
          }
          if (f) st.under = (w.things.list as Thing[]).filter((t) => t && (t.kind === "stack" || t.kind === "roll") && t.where === "table" && t.heldBy === null && Math.hypot(t.p[0] - f[0], t.p[2] - f[1]) < 0.03)
            .sort((a, b) => a.p[1] - b.p[1]).map((t) => `${short(t.id)} ${(t.p[1] * 1000).toFixed(1)} (${(Math.hypot(t.p[0] - f[0], t.p[2] - f[1]) * 1000).toFixed(1)} mm flat off, owner ${String(t.owner)})`);
        }
      } else if (st.phase === 4) {
        const x = thingOf(w, st.id);
        if (x && x.heldBy !== null && x.p[1] < st.low) { st.low = x.p[1]; st.lowAt = T; }
        if (x) st.lies = x.p[1];
        if (x && x.heldBy !== null) {
          const now = { w: at3(w.hands[st.side as "left" | "right"].wrist.p), x: at3(x.p) };
          if (x.p[1] > st.high) { st.high = x.p[1]; st.highAt = T; }
          // how far it moved in the hand in this tick: its own step less the wrist's
          const d = st.was ? Math.hypot(now.x[0] - st.was.x[0] - (now.w[0] - st.was.w[0]), now.x[1] - st.was.x[1] - (now.w[1] - st.was.w[1]), now.x[2] - st.was.x[2] - (now.w[2] - st.was.w[2])) : 0;
          if (d > st.inHand) { st.inHand = d; st.inHandAt = T; }
          st.was = now;
        }
      }
    } }));
    const heldIn = [...rec.heldIn].map(([k, e]) => `${k} +${e.first - P}..+${e.last - P} (${e.last - e.first + 1} ticks; lying one drawn there ${e.seen}, not drawn there ${e.unseen})`);
    const afterUp = [...rec.heldIn].filter(([, e]) => e.last >= st.at && st.phase === 4).map(([k]) => k);
    console.log(`EARLYPICK U: the award is drawn arrived +${all + 1 - P}; the place ${mm(B)}; ${st.log.join("; ")} (phase ${st.phase}); stacks lying within 30 mm flat of the table's free place at the up, low to high: ${st.under.length ? st.under.join(", ") : "none"}`);
    console.log(`EARLYPICK U LOWEST: in his hand after the up the stack is lowest at ${(st.low * 1000).toFixed(1)} mm (+${st.lowAt - P}); at rest: ${tr.done.map((r) => `${r.air} ticks in the air, ${r.mmFromFree.toFixed(1)} mm from the free place`).join("; ") || "not at rest"}`);
    console.log(`EARLYPICK U HELD: the stack in his hand inside a lying stack of the world: ${heldIn.length}${heldIn.length ? ":\n  " + heldIn.join("\n  ") : ""}`);
    console.log(`EARLYPICK U RELEASE:\n  ${tr.rows.join("\n  ")}`);
    console.log(`EARLYPICK U END (+${[...rec.holds.keys()].pop()! - P}): ${st.id ? endOf(rec, st.id) : "no take"}; pairs of lying stacks inside one another: ${rec.inside.size}; ${rec.counts.join(" | ")}`);
    expect(rec.pushed, "the same night").toBe(P);
    expect(st.phase, "the button was let up").toBe(4);
    expect(tr.done.map((r) => r.air), "laid, not thrown").toEqual([0]);
    // MEASURED before any mend (seed 7): 7 rows. Going off the pile as in T (Donnie.13, You.13, Sal.13 from +176); on the
    // way back it went through Donnie.8 of his other pile (+256..+266) and stood in Donnie.11 for 73 ticks (+260..+332)
    // with the pointer at rest over the pile; after the up it went down through You.11 and Sal.11 (to +338) and the
    // table stood it on top again at 809.0 mm. The carry's height is the felt's (30 mm over it) wherever money lies.
    expect(heldIn, "HELD INSIDE A LYING STACK (from the take to the end)").toEqual([]);
    // THE CARRY COMES TO THE POINTER'S PLACE AS BEFORE (the lead, B10234: "Baseline and trace drift against the pointer are
    // important too; add a regression that fails on the former snag"). MEASURED on Q5 before the mend, the pointer 60
    // ticks at rest on the clear place: the stack stood at (-106.2, 773.0, 305.1), 35.5 mm across the felt from the
    // place asked of the pointer (the pointer's line meets the felt farther out), at the carry's own height, 30 mm
    // over the felt. THE FORMER SNAG, MEASURED on a first try of the mend: it stood at (-224.6, 799.0, 281.2), 26 mm
    // too high and 138 mm short, beside the pile it had passed, and did not move again. No money lies under it at the
    // clear place (his roll is 59 mm beside it), so the height asked is the carry's own. The 1 mm is the bar of
    // tests/table.freeplace.test.ts; nothing is pinned to this night but the 35.5.
    console.log(`EARLYPICK U AT THE CLEAR PLACE: the stack in his hand, the pointer at rest there: ${st.atB ? mm(st.atB) : "none"}, ${st.atB ? (flat(st.atB, B) * 1000).toFixed(1) : "?"} mm across the felt from the place asked`);
    expect(st.atB, "the stack is in his hand at the clear place").not.toBeNull();
    expect(Math.abs(st.atB![1] - (config.seat.tableHeightM + 0.003 + 0.03)) * 1000, "AT REST AT THE CLEAR PLACE IT IS AT THE CARRY'S HEIGHT (mm off it)").toBeLessThan(1);
    expect(flat(st.atB!, B) * 1000, "AT REST AT THE CLEAR PLACE IT IS WHERE IT WAS BEFORE THE MEND (mm across the felt from the place asked, 35.5 before)").toBeLessThan(36.5);
    // OVER THE PILE IT STANDS JUST OVER IT ("avoid overshoot and clipping"): at the up, the pointer 60 ticks at rest over
    // the pile, its under face is over the highest lying stack its circle is over by no less than nothing and no
    // more than 5 mm (the hand's own 2 mm, OVER_MONEY_M in src/hands/sources/mouse.ts).
    console.log(`EARLYPICK U OVER THE PILE: at the up the stack is at ${st.atUp ? mm(st.atUp) : "none"}, its under face ${(st.overAtUp * 1000).toFixed(1)} mm over the highest lying stack or roll under it`);
    expect(st.overAtUp * 1000, "OVER THE PILE AT THE UP: mm over the highest lying stack under it").toBeGreaterThanOrEqual(-0.01);
    expect(st.overAtUp * 1000, "OVER THE PILE AT THE UP: mm over the highest lying stack under it").toBeLessThan(5);
    // THE LET-GO'S OWN MOTION IS BOUNDED (the lead, 6:14 AM MT, Dec 17, 2026: "Please bound the extra motion"). After the
    // button's up the stack is never more than 32 mm over where it comes to lie, and it moves no more than 32 mm in
    // the hand in one tick (its own step less the wrist's). The 32 mm is what an ordinary hold does: the level hold
    // (src/hands/system.ts, LEVEL_LAID) takes a held stack 29.4 mm up in the hand and down again by what lies under
    // it; MEASURED on Q5 before any mend, J, an ordinary carry and lay-down on the felt: 31.3 mm in the hand in one
    // tick (+209), 28.8 (+359). MEASURED on a try that rose 28 mm over the pile's top first: 57 mm over where it came
    // to lie.
    console.log(`EARLYPICK U MOTION AFTER THE UP: in his hand the stack is highest at ${(st.high * 1000).toFixed(1)} mm (+${st.highAt - P}), ${((st.high - st.lies) * 1000).toFixed(1)} mm over where it comes to lie (${(st.lies * 1000).toFixed(1)}); the most it moves in the hand in one tick: ${(st.inHand * 1000).toFixed(1)} mm (+${st.inHandAt - P})`);
    expect((st.high - st.lies) * 1000, "AFTER THE UP IT IS NEVER MORE THAN 32 mm OVER WHERE IT COMES TO LIE (mm)").toBeLessThan(32);
    expect(st.inHand * 1000, "AFTER THE UP IT MOVES IN THE HAND NO MORE THAN AN ORDINARY HOLD DOES IN ONE TICK (mm)").toBeLessThan(32);
    const end = rec.counts[rec.counts.length - 1]!;
    expect(end.split("felt You,pot ")[1]!.split(";")[0], "the felt and the game count the same at the end: " + end).toBe(end.split("game ")[1]);
  });


  // THE PORT ITSELF (tablePort.all, what any hand of the player's is offered: the mouse's and a tracked hand's alike;
  // no reach and no hand in it). Read on PASS ONE, every tick. F: the award. G: the men's own pushes. H: what must stay.
  const earlyRows = (list: One[]): string[] => list.filter((m) => (m.early ?? 0) > 0)
    .map((m) => `${m.kind} ${m.man} ${short(m.id)} sent ${m.sent}: offered ${m.early} ticks while not drawn there (+${m.earlyFirst! - m.sent}..+${m.earlyLast! - m.sent}; hand's let go +${(m.letGo ?? NaN) - m.sent})`);
  // B10234 (the lead, 7:07 AM MT, Dec 17, 2026: "Verify normal unobstructed lift AND turn, then the arrival case, both
  // stacks and the hand. If the turn sweeps an otherwise clear second pile on the normal route, limit the orientation
  // during the initial rise"; 6:59 AM: "a release just over a second/third stack"). MEASURED, J, the early take, seed 7:
  // as the carry begins the hand turns and the stack in it goes 55 mm across the felt in six ticks with the wrist
  // where it was (16.7 mm on the first), toward his other pile, 85 mm beside the one it was taken from.
  // Here the ordinary way, after the award is drawn arrived: three stacks are taken one after another from the top of
  // that pile and let go with the pointer at rest. The first is held 30 ticks with the pointer at rest on the pile
  // (the lift alone) and carried to the left clear place over 0.5 s; for the second the pointer is set on the clear
  // place by one event 2 ticks after the take, as in J (the lift, then the far place's turn at once); for the third
  // the pointer is not moved at all, and it is let go over the pile it was taken from.
  // W, MEASURED on 537d82659a: with the first carried away and the second and the third let go where they were taken,
  // on the let-go's way down the second was inside You.13 on 12 ticks (+424..+435) and Sal.13 on 8, 5.8 mm deep, and
  // the third inside You.13 on 10 (+597..+606), 4.0 mm deep; each drawn where the world has it.
  // THE TRACE, MEASURED there: the second came to lie at (-320.6, 791.0, 249.4), its circle over those of ten stacks
  // of the pile it was taken from, 34.2 to 37.2 mm off their axes; Sal.13 lay at 791.0, level with it, and You.13
  // at 797.0. The table, asked on the stack's last tick in the hand where it rests let go there (tablePort.restOf),
  // answered 791.0 from where it was (793.0), from the felt's height and from 12 mm higher alike. The hand laid it
  // at that answer; on the let-go the world had Donnie.13 inside Sal.13 and then stood Sal.13 at 803.0. On the Q5
  // route (src/hands/sources/mouse.ts as 5e0e4eadbe) W has 33 rows and V 29. W IS RED on 537d82659a. So the pile taken from gets lower, what lies at
  // the table's free place for that let-go gets higher, and the second and third are let go over what was laid before.
  // THE HAND'S OWN SAYING OF HIS LINE IS THE TABLE'S (the lead's B10281, 7:41 AM: "Check the line predicate explicitly
  // against the actual table implementation in the test (including equality, either side and limits); avoid a second,
  // divergent rule"). pastHisLine (src/hands/sources/mouse.ts) against isPastLineOf("You") (src/scenes/table/money.ts)
  // with the radius the hand is given (tablePort.layout): on the ring at 3600 turns, 1e-12 to 10 mm inside and outside
  // it, on z = 0 and a hair either side of it, on a 5 mm grid out to 100 mm past the felt's edge.
  it("X. THE HAND'S RULE FOR A PLACE PAST HIS LINE IS THE TABLE'S OWN (B10281): on the ring, either side of it, on z = 0 and out past the felt's edge the two never differ", async () => {
    const one = await first();
    expect(one.lineRadius).toBe(LINE.radius);
    const R = one.lineRadius;
    const places: [number, number][] = [[0, 0], [R, 0], [-R, 0], [0, R], [0, -R], [R, -0], [0, -0], [-0, 0]];
    for (let i = 0; i < 3600; i++) {
      const a = (i / 3600) * 2 * Math.PI;
      for (const d of [0, 1e-12, -1e-12, 1e-9, -1e-9, 1e-6, -1e-6, 0.001, -0.001, 0.01, -0.01]) places.push([(R + d) * Math.cos(a), (R + d) * Math.sin(a)]);
    }
    for (let x = -TABLE.radius - 0.1; x <= TABLE.radius + 0.1; x += 0.005) {
      for (const z of [0, -0, 1e-12, -1e-12, 1e-9, -1e-9, 0.001, -0.001]) places.push([x, z]);
      for (let z = -TABLE.radius - 0.1; z <= TABLE.radius + 0.1; z += 0.005) places.push([x, z]);
    }
    const differ = places.filter(([x, z]) => pastHisLine(R, x, z) !== isPastLineOf("You", [x, z]));
    const past = places.filter(([x, z]) => isPastLineOf("You", [x, z])).length;
    console.log(`EARLYPICK X: ${places.length} places, ${past} past his line by the table, ${places.length - past} not; the hand's rule differs at ${differ.length}${differ.length ? ": " + differ.slice(0, 6).map(([x, z]) => `(${x}, ${z})`).join(", ") : ""}; on the ring exactly (R, 0): table ${isPastLineOf("You", [R, 0])}, hand ${pastHisLine(R, R, 0)}; (0, R): ${isPastLineOf("You", [0, R])}, ${pastHisLine(R, 0, R)}; (0, -R): ${isPastLineOf("You", [0, -R])}, ${pastHisLine(R, 0, -R)}`);
    expect(differ).toEqual([]);
  }, 120000);
  for (const [name, ways, title, seed] of [
    ["V", ["slow", "once", "stay"], "V. THREE STACKS OF THE AWARD TAKEN ONE AFTER ANOTHER FROM HIS PILE, TWO LAID AT THE LEFT CLEAR PLACE AND THE THIRD LET GO WHERE IT WAS TAKEN (B10234): on the lift and the turn, on the way and on each let-go the stack in his hand is in no lying stack; each is laid, not thrown", 7],
    ["W", ["slow", "stay", "stay"], "W. THE SECOND AND THE THIRD STACK LET GO WHERE THEY WERE TAKEN, THE POINTER NOT MOVED (B10234): on the way down the stack in his hand is in no lying stack; each is laid, not thrown", 7],
    // (the lead's B10281, 7:41 AM: "controls and nearby seeds": the same two cases on the nights of seeds 6 and 8, by the same bars)
    ...[6, 8].flatMap((n) => [
      [`V${n}`, ["slow", "once", "stay"], `V${n}. AS V, THE NIGHT OF SEED ${n} (B10281): on the lift and the turn, on the way and on each let-go the stack in his hand is in no lying stack`, n],
      [`W${n}`, ["slow", "stay", "stay"], `W${n}. AS W, THE NIGHT OF SEED ${n} (B10281): on the way down the stack in his hand is in no lying stack; each is laid, not thrown`, n],
    ] as [string, ("slow" | "once" | "stay")[], string, number][]),
  ] as [string, ("slow" | "once" | "stay")[], string, number][]) it(title, async () => {
    const one = await first(seed);
    const P = one.pushed;
    const award = awardOf(one);
    const { row } = targetOf(one, award);
    const all = Math.max(...award.map((m) => m.drawnLast ?? m.rest ?? 0));
    const B = clearOf(one, row.lies[1], false);
    type Take = { id: string; side: string; at: number; from: V3; lift: number; swing: number; swingMost: number; swingAt: number; near: number; nearAt: number; nearText: string; inHand: number; inHandAt: number; up: number; high: number; lies: number; rest: V3 | null; snap: { id: string; kind: string; p: V3; r: number; half: number }[]; beside: string; asked: string };
    const st = { phase: 0, at: all + 3, id: "", side: "left" as "left" | "right", log: [] as string[], rows: [] as string[], was: null as { w: V3; x: V3 } | null, takes: [] as Take[] };
    const ptr = pointer();
    const tr = releaseTrace();
    const lies = (w: World, id: string): Thing | null => { const x = thingOf(w, id); return x && x.where === "table" && x.heldBy === null && (x.data as Record<string, unknown>).path !== true && x.asleep === true ? x : null; };
    /** The stack in his hand on this tick against every lying stack and roll: the least gap (mm; under 0 it is inside one). */
    const measure = (T: number, w: World): void => {
      const x = thingOf(w, st.id);
      const k = st.takes[st.takes.length - 1];
      if (!x || !k || x.heldBy === null) return;
      const h = w.hands[st.side];
      const now = { w: at3(h.wrist.p), x: at3(x.p) };
      const was = st.was ?? now;
      const across = Math.hypot(now.x[0] - was.x[0] - (now.w[0] - was.w[0]), now.x[2] - was.x[2] - (now.w[2] - was.w[2]));
      const inHand = Math.hypot(now.x[0] - was.x[0] - (now.w[0] - was.w[0]), now.x[1] - was.x[1] - (now.w[1] - was.w[1]), now.x[2] - was.x[2] - (now.w[2] - was.w[2]));
      st.was = now;
      let gap = Infinity, text = "none";
      const grip = add(now.w, rot(h.wrist.q, HAND.gripOffset as never));
      let hand = Infinity, handText = "none";
      for (const o of w.things.list as Thing[]) {
        if (!o || o.id === x.id || (o.kind !== "stack" && o.kind !== "roll") || o.where !== "table" || o.heldBy !== null || (o.data as Record<string, unknown>).path === true) continue;
        const f = Math.hypot(x.p[0] - o.p[0], x.p[2] - o.p[2]) - radiusOf(x) - radiusOf(o);
        const u = Math.abs(x.p[1] - o.p[1]) - halfOf(x) - halfOf(o);
        const g = Math.max(f, u);
        if (g < gap) { gap = g; text = `${o.kind === "roll" ? "the roll " + o.id : short(o.id)} (${f < 0 ? "its circle over it" : (f * 1000).toFixed(1) + " mm beside it"}, ${u < 0 ? "level with it" : (u * 1000).toFixed(1) + " mm " + (x.p[1] > o.p[1] ? "over" : "under") + " it"})`; }
        // (the hand: its grip point as a point against the same lying thing)
        const hf = Math.hypot(grip[0] - o.p[0], grip[2] - o.p[2]) - radiusOf(o);
        const hu = Math.abs(grip[1] - o.p[1]) - halfOf(o);
        const hg = Math.max(hf, hu);
        if (hg < hand) { hand = hg; handText = `${o.kind === "roll" ? "the roll " + o.id : short(o.id)} ${(hg * 1000).toFixed(1)} mm`; }
      }
      if (st.phase === 3 && T <= k.at + 40) {
        k.lift = Math.max(k.lift, now.x[1] - k.from[1]);
        k.swing += across;
        if (across > k.swingMost) { k.swingMost = across; k.swingAt = T; }
        if (T >= k.at + 19) st.rows.push(`take ${st.takes.length} +${T - P}: wrist ${mm(now.w)}; stack ${mm(now.x)}, ${(across * 1000).toFixed(1)} mm across the felt in the hand on this tick; nearest lying money to the stack ${text} ${(gap * 1000).toFixed(1)} mm; to the hand's grip point ${handText}`);
      }
      if (gap < k.near) { k.near = gap; k.nearAt = T; k.nearText = text; }
      if (inHand > k.inHand) { k.inHand = inHand; k.inHandAt = T; }
      if (st.phase === 4 && x.p[1] > k.high) k.high = x.p[1];
      // (the table asked, on each tick after the up while his hand has it, where the stack let go right there comes to
      // rest: from where it is, from the felt's own height under it, and from 12 mm higher. The last tick's is kept.)
      if (st.phase === 4 && tablePort.restOf) {
        const ask = (y: number): string => { const a = tablePort.restOf!(w, x.id, [x.p[0], y, x.p[2]], [0, 0, 0]); return a ? mm(at3(a as never)) : "none"; };
        k.asked = `+${T - P}, the stack at ${mm(now.x)}: let go there it rests at ${ask(x.p[1])}; from the felt's height under it ${ask(config.seat.tableHeightM + halfOf(x) + 0.002)}; from 12 mm higher ${ask(x.p[1] + 0.012)}`;
      }
    };
    const realFree = tablePort.freePlace!.bind(tablePort);
    // (the hand's own askings of the table's free place, as it makes them: where and what the table answers)
    const asks: string[] = [];
    const spy = vi.spyOn(tablePort, "freePlace").mockImplementation((w, id, at) => { const r = realFree(w, id, at); const me = thingOf(w as World, id); const under = r && me ? TABLE.feltY + pileAt((w as World).things.list as Thing[], me, r[0], r[1]) : NaN; const text = `${short(id)} at (${(at[0] * 1000).toFixed(1)}, ${(at[1] * 1000).toFixed(1)}): ${r ? `(${(r[0] * 1000).toFixed(1)}, ${(r[1] * 1000).toFixed(1)})` : "none"}${r && me ? ` [owner ${String(me.owner)}, underside there ${(under * 1000).toFixed(1)}; lying stacks whose outline it meets there with their top over that: ${((w as World).things.list as Thing[]).filter((g) => g && g !== me && g.kind === "stack" && g.where === "table" && g.heldBy === null && !(g.data as Record<string, unknown>).path && g.p[1] + halfOf(g) > under + 0.0005 && stacksMeet(r[0], r[1], yawOf(me.q), g.p[0], g.p[2], yawOf(g.q))).map((g) => `${short(g.id)} ${(g.p[1] * 1000).toFixed(1)}`).join(", ") || "none"}]` : ""}`; if (asks[asks.length - 1] !== text) asks.push(text); return r; });
    const rec = await once(name, () => play(null, { ...(seed === 7 ? {} : { seed }), on: 640, pile: row.lies, drive: (T, w, mouse) => {
      tr.step(T, w, mouse);
      ptr.step(mouse, T);
      const holds = w.hands.left.holds ? "left" : w.hands.right.holds ? "right" : "";
      const id = w.hands.left.holds ?? w.hands.right.holds ?? "";
      if (st.phase === 0) {
        if (T === st.at) {
          const top = topOf(w, row.lies);
          if (!top) throw Error("no stack of his on the pile");
          ptr.go(mouse, T, at3(top.p), 0.2);
          st.log.push(`the pointer goes to ${short(top.id)} ${mm(at3(top.p))} +${T - P}`);
          st.phase = 1;
        }
      } else if (st.phase === 1) {
        if (ptr.done(T) && T >= st.at + Math.round(0.2 * hz) + 8) { mouse.push(T, { type: "down" }); st.phase = 2; }
      } else if (st.phase === 2) {
        if (holds && id.startsWith("stack.")) {
          const x = thingOf(w, id)!;
          st.id = id; st.side = holds; st.at = T; st.phase = 3; st.was = null;
          st.takes.push({ id, side: holds, at: T, from: at3(x.p), lift: 0, swing: 0, swingMost: 0, swingAt: T, near: Infinity, nearAt: T, nearText: "none", inHand: 0, inHandAt: T, up: -1, high: -Infinity, lies: NaN, rest: null, snap: [], beside: "", asked: "" });
          st.log.push(`${holds} holds ${short(id)} ${mm(at3(x.p))} +${T - P}`);
          tr.watch(P, id, holds, ways[st.takes.length - 1] === "stay" ? at3(x.p) : B);
        }
      } else if (st.phase === 3) {
        measure(T, w);
        // ("slow": the pointer at rest on the pile 30 ticks, then to the clear place over 0.5 s. "once": the pointer
        // set on the clear place by one event 2 ticks after the take, as in J, so the carry begins with the far
        // place's turn asked at once. "stay": the pointer is not moved; it is let go over the pile it came off)
        if (ways[st.takes.length - 1] === "slow" && T === st.at + 30) { ptr.go(mouse, T, B, 0.5); tr.say(T, `the pointer goes to ${mm(B)} over 0.5 s, then stays 30 ticks`); }
        if (ways[st.takes.length - 1] === "once" && T === st.at + 2) { const sc = mouse.screenOf(B); if (!sc) throw Error("the place is not on his screen"); mouse.push(T, { type: "move", x: sc[0], y: sc[1] }); tr.say(T, `the pointer is set on ${mm(B)} at once (one event); no other pointer event until the up`); }
        if (ways[st.takes.length - 1] === "stay" && T === st.at + 2) tr.say(T, "the pointer stays where it took it; no pointer event until the up");
        if (T === st.at + 30 + Math.round(0.5 * hz) + 30) { mouse.push(T, { type: "up" }); tr.begin(T, w); st.takes[st.takes.length - 1]!.up = T; st.at = T; st.phase = 4; st.log.push(`let up +${T - P}`);
          // (the lying money as it is on the up, to read against where the stack comes to lie)
          st.takes[st.takes.length - 1]!.snap = (w.things.list as Thing[]).filter((o) => o && o.id !== st.id && (o.kind === "stack" || o.kind === "roll") && o.where === "table" && o.heldBy === null && (o.data as Record<string, unknown>).path !== true).map((o) => ({ id: o.id, kind: o.kind, p: at3(o.p), r: radiusOf(o), half: halfOf(o) }));
        }
      } else if (st.phase === 4) {
        measure(T, w);
        const x = lies(w, st.id);
        if (x && !holds && T > st.at + 5) {
          const k = st.takes[st.takes.length - 1]!;
          k.lies = x.p[1]; k.rest = at3(x.p);
          // (what lay, on the up, with its circle over the circle of the place it came to lie at: low to high, how far
          // across the felt, and where it is now)
          k.beside = k.snap.filter((o) => flat(o.p, k.rest!) < o.r + radiusOf(x)).sort((a, b) => a.p[1] - b.p[1]).map((o) => { const n = thingOf(w, o.id); const level = Math.abs(o.p[1] - k.rest![1]) < o.half + halfOf(x) - 0.0005; return `${o.kind === "roll" ? "the roll " + o.id : short(o.id)} ${(o.p[1] * 1000).toFixed(1)} (${(flat(o.p, k.rest!) * 1000).toFixed(1)} mm off${level ? ", LEVEL WITH IT" : ""}${n && n.kind === "stack" ? `, turned ${(yawOf(n.q) * 180 / Math.PI).toFixed(1)}: the held one's middle ${footprintHolds({ ...n, p: [o.p[0], o.p[1], o.p[2]] } as Thing, k.rest![0], k.rest![2]) ? "IS OVER IT" : "is not over it"}, the outlines ${stacksMeet(k.rest![0], k.rest![2], yawOf(x.q), o.p[0], o.p[2], yawOf(n.q)) ? "MEET" : "are apart"}` : ""}${n && far(at3(n.p), o.p) > 0.0005 ? ", now at " + mm(at3(n.p)) : ""})`; }).join(", ");
          st.log.push(`lies at rest ${mm(at3(x.p))} +${T - P}`);
          st.at = T + 6;
          st.phase = st.takes.length < 3 ? 0 : 9;
        }
      }
    } }));
    const heldIn = [...rec.heldIn].map(([k, e]) => `${k} +${e.first - P}..+${e.last - P} (${e.last - e.first + 1} ticks; lying one drawn there ${e.seen}, not drawn there ${e.unseen})`);
    console.log(`EARLYPICK ${name}: the award is drawn arrived +${all + 1 - P}; the place ${mm(B)}; ${st.log.join("; ")} (phase ${st.phase})`);
    console.log(`EARLYPICK ${name} LIFT AND TURN, ticks 19 to 40 of each take:\n  ${st.rows.join("\n  ")}`);
    for (const [i, k] of st.takes.entries()) console.log(`EARLYPICK ${name} TAKE ${i + 1}: ${k.side} holds ${short(k.id)} from ${mm(k.from)} +${k.at - P}; in the first 40 ticks it is lifted ${(k.lift * 1000).toFixed(1)} mm and goes ${(k.swing * 1000).toFixed(1)} mm across the felt in the hand (the most in one tick ${(k.swingMost * 1000).toFixed(1)} mm, +${k.swingAt - P}); from the take to the let-go's end the least gap to lying money ${(k.near * 1000).toFixed(1)} mm (+${k.nearAt - P}, ${k.nearText}); the most it moves in the hand in one tick ${(k.inHand * 1000).toFixed(1)} mm (+${k.inHandAt - P}); let up +${k.up - P}, after it highest ${(k.high * 1000).toFixed(1)}, at rest ${k.rest ? mm(k.rest) : "not"}; lying money on the up with its circle over that place's, low to high: ${k.beside || "none"}; THE TABLE'S REST ASKED on its last tick in the hand: ${k.asked || "not asked"}`);
    console.log(`EARLYPICK ${name} HELD: the stack in his hand inside a lying stack of the world: ${heldIn.length}${heldIn.length ? ":\n  " + heldIn.join("\n  ") : ""}`);
    spy.mockRestore();
    console.log(`EARLYPICK ${name} FREE PLACE ASKED (the hand's askings and the test's, in order, repeats left out): ${asks.join("; ")}`);
    console.log(`EARLYPICK ${name} LET-GOS: ${tr.done.map((r, i) => `${i + 1}: ${r.air} ticks in the air, at rest ${r.mmFromFree.toFixed(1)} mm from the free place`).join("; ")}`);
    console.log(`EARLYPICK ${name} RELEASE:\n  ${tr.rows.join("\n  ")}`);
    console.log(`EARLYPICK ${name} END (+${[...rec.holds.keys()].pop()! - P}): pairs of lying stacks inside one another: ${rec.inside.size}${rec.inside.size ? " (" + [...rec.inside].slice(0, 6).map(([k, T]) => `${k} +${T - P}`).join(", ") + ")" : ""}; ${rec.counts.join(" | ")}`);
    expect(rec.pushed, "the same night").toBe(P);
    expect(st.takes.length, "three stacks were taken").toBe(3);
    expect(st.phase, "and the third lies at rest").toBe(9);
    expect(heldIn, "HELD INSIDE A LYING STACK (from the first take to the end)").toEqual([]);
    expect(tr.done.map((r) => r.air), "each is laid, not thrown: ticks in the air with no hand").toEqual([0, 0, 0]);
    // (let go where it was taken the place the hand asks of the table is the pointer's on the felt, which this test
    // does not have: MEASURED 30.8 mm from the free place asked at the stack's own place, 35.1 on the Q5 route. It
    // is printed above and not held to the 1 mm.)
    for (const [i, r] of tr.done.entries()) if (ways[i] !== "stay") expect(r.mmFromFree, `let-go ${i + 1} lies at the table's free place, to 1 mm`).toBeLessThanOrEqual(1);
    // (the bars of T and U: after the up never more than 32 mm over where it comes to lie)
    for (const [i, k] of st.takes.entries()) expect((k.high - k.lies) * 1000, `let-go ${i + 1}: AFTER THE UP IT IS NEVER MORE THAN 32 mm OVER WHERE IT COMES TO LIE (mm)`).toBeLessThan(32);
    expect(rec.inside.size, "no lying stacks inside one another").toBe(0);
    const end = rec.counts[rec.counts.length - 1]!;
    expect(end.split("felt You,pot ")[1]!.split(";")[0], "the felt and the game count the same at the end: " + end).toBe(end.split("game ")[1]);
  });

  /**
   * THE PAIRED CONTROL (the lead's B10290, 8:16 AM, and B10298, 8:29 AM, Dec 17, 2026: "held stack's true
   * requested release origin, not pointer, must be used for the exact free answer. Add an independent paired
   * control tracing actual tablePort asks and comparing with the unmodified query incl overlap & layer; preserve
   * pointer numbers as separate diagnostics"; "with real controller release and mouse unclamped"). Cases of their
   * own: V, W and the seeds' cases above are as they were and keep their bar by the pointer's place.
   * Every asking of the table's free place the hand itself makes is kept as it is made (the port's call, passed
   * on unchanged) and asked again of the table's own call (queries.ts, freePlaceNear) on the same tick for the
   * same stack and place: the two are one answer. For each answer: the underside the stack would have there
   * (the table's pile rule, pileAt) and every lying stack whose outline it would meet there (stacksMeet) with
   * its top over that underside (overlap and layer): such an answer would lay it inside a stack.
   * For each let-go: the hand's last asking for the stack it has; where the stack came to rest; whether it rests
   * inside a lying stack (never); and, where the table's answer was sound, that it rests there to 1 mm.
   * The pointer's numbers (the old comparison) are printed and held to nothing here.
   */
  type Ask = { T: number; id: string; at: [number, number]; gave: [number, number] | null; stock: [number, number] | null; under: number; meets: string[] };
  /** The lying stacks a stack `me` with its underside at `under` and its middle at (x, z) would be inside: outline met, top over the underside by more than 0.5 mm. */
  const insideAt = (w: World, me: Thing, x: number, z: number, under: number): string[] => (w.things.list as Thing[])
    .filter((g) => g && g.id !== me.id && g.kind === "stack" && g.where === "table" && g.heldBy === null && !(g.data as Record<string, unknown>).path && g.p[1] + halfOf(g) > under + 0.0005 && stacksMeet(x, z, yawOf(me.q), g.p[0], g.p[2], yawOf(g.q)))
    .map((g) => `${short(g.id)} (top ${((g.p[1] + halfOf(g)) * 1000).toFixed(1)}, ${(Math.hypot(g.p[0] - x, g.p[2] - z) * 1000).toFixed(1)} mm off)`);
  /** The lying stacks that lie ON the lying stack `u` (by the world as it is): underside within 0.5 mm of its top, the two outlines meeting as they are turned (stacksMeet). */
  const lyingOn = (w: World, u: Thing): string[] => (w.things.list as Thing[])
    .filter((g) => g && g.id !== u.id && g.kind === "stack" && g.where === "table" && g.heldBy === null && !(g.data as Record<string, unknown>).path && Math.abs(g.p[1] - halfOf(g) - (u.p[1] + halfOf(u))) <= 0.0005 && stacksMeet(g.p[0], g.p[2], yawOf(g.q), u.p[0], u.p[2], yawOf(u.q)))
    .map((g) => `${short(g.id)} (its middle ${(Math.hypot(g.p[0] - u.p[0], g.p[2] - u.p[2]) * 1000).toFixed(1)} mm off, the lower's outline holds it ${footprintHolds(u, g.p[0], g.p[2])})`);
  /** Pairs of lying stacks of the heap within 0.2 m of `at` that are level with one another (nearer in height than a stack's thickness less 0.5 mm) and whose outlines meet as they are turned. */
  const levelPairs = (w: World, at: V3): string[] => {
    const all = (w.things.list as Thing[]).filter((g) => g && g.kind === "stack" && g.where === "table" && g.heldBy === null && !(g.data as Record<string, unknown>).path && flat(at3(g.p), at) < 0.2);
    const out: string[] = [];
    for (let i = 0; i < all.length; i++) for (let j = i + 1; j < all.length; j++) {
      const a = all[i]!, b = all[j]!;
      if (Math.abs(a.p[1] - b.p[1]) < halfOf(a) + halfOf(b) - 0.0005 && stacksMeet(a.p[0], a.p[2], yawOf(a.q), b.p[0], b.p[2], yawOf(b.q))) out.push(`${short(a.id)}/${short(b.id)} (${(a.p[1] * 1000).toFixed(1)}/${(b.p[1] * 1000).toFixed(1)}, ${(Math.hypot(a.p[0] - b.p[0], a.p[2] - b.p[2]) * 1000).toFixed(1)} mm apart)`);
    }
    return out;
  };
  const deg = (q: readonly number[]): string => (yawOf(q as never) * 180 / Math.PI).toFixed(1);
  const askTrace = () => {
    const asks: Ask[] = [];
    const realFree = tablePort.freePlace!.bind(tablePort);
    const spy = vi.spyOn(tablePort, "freePlace").mockImplementation((w, id, at) => {
      const gave = realFree(w, id, at);
      const W = w as World;
      const me = thingOf(W, id);
      const stock = freePlaceNear(W.things, id, [at[0], at[1]]);
      const under = gave && me ? TABLE.feltY + pileAt(W.things.list as Thing[], me, gave[0], gave[1]) : NaN;
      asks.push({ T: W.tick, id, at: [at[0], at[1]], gave, stock, under, meets: gave && me ? insideAt(W, me, gave[0], gave[1], under) : [] });
      return gave;
    });
    return { asks, end: () => spy.mockRestore() };
  };
  const p2 = (p: readonly number[] | null): string => (p ? `(${(p[0]! * 1000).toFixed(1)}, ${(p[1]! * 1000).toFixed(1)})` : "none");
  const same2 = (a: readonly number[] | null, b: readonly number[] | null): boolean => (a === null || b === null ? a === b : a[0] === b[0] && a[1] === b[1]);
  type Go = { id: string; side: string; took: number; from: V3; up: number; origin: V3 | null; pointer: [number, number] | null; byPointer: [number, number] | null; byOrigin: [number, number] | null; rest: V3 | null; restAt: number; restIn: string[]; over: string[]; was: string; turned: string };
  const pairedText = (name: string, P: number, gos: Go[], asks: Ask[]): { last: (Ask | null)[] } => {
    const last = gos.map((g) => asks.filter((a) => a.id === g.id && a.T >= g.took && a.T <= g.restAt).pop() ?? null);
    const differ = asks.filter((a) => !same2(a.gave, a.stock));
    console.log(`EARLYPICK ${name} PAIRED: the hand asked the table's free place ${asks.length} times; the port's answer differs from the table's own call for the same asking at ${differ.length}${differ.length ? ": " + differ.slice(0, 4).map((a) => `+${a.T - P} ${short(a.id)} at ${p2(a.at)}: ${p2(a.gave)} against ${p2(a.stock)}`).join("; ") : ""}`);
    for (const [i, g] of gos.entries()) {
      const a = last[i]!;
      const d = (q: readonly number[] | null): string => (q && g.rest ? (Math.hypot(q[0]! - g.rest[0], q[1]! - g.rest[2]) * 1000).toFixed(1) + " mm" : "none");
      console.log(`EARLYPICK ${name} PAIRED LET-GO ${i + 1}: ${g.side} took ${short(g.id)} from ${mm(g.from)} +${g.took - P} (the tick before: ${g.was}; lying on it: ${g.over.length ? g.over.join(", ") : "nothing"}), let go +${g.up - P} with the stack at ${g.origin ? mm(g.origin) : "?"}; `
        + (a ? `THE HAND'S LAST ASKING +${a.T - P} at ${p2(a.at)} (${g.origin ? (Math.hypot(a.at[0] - g.origin[0], a.at[1] - g.origin[2]) * 1000).toFixed(1) : "?"} mm from the stack): the table answers ${p2(a.gave)}, underside there ${(a.under * 1000).toFixed(1)}, lying stacks it would be inside there: ${a.meets.length ? a.meets.join(", ") : "none"}; ` : "THE HAND MADE NO ASKING for it; ")
        + `AT REST ${g.rest ? mm(g.rest) : "not"} +${g.restAt - P} turned ${g.turned} deg, underside ${g.rest ? ((g.rest[1] - 0.003) * 1000).toFixed(1) : "?"}, inside: ${g.restIn.length ? g.restIn.join(", ") : "none"}; from the hand's answer ${d(a?.gave ?? null)}; `
        + `the table's own call asked at the stack's own place on the let-go ${p2(g.byOrigin)}, the rest from it ${d(g.byOrigin)}; `
        + `POINTER (printed only): on ${p2(g.pointer)}, the table's call asked there ${p2(g.byPointer)}, the rest from it ${d(g.byPointer)}`);
    }
    return { last };
  };
  for (const [name, ways, seed, stockInside] of [
    ["YV", ["slow", "once", "stay"], 7, null],
    // (the control of the table's call as it is. MEASURED before this, W: on the second let-go the hand asked 98 mm
    // from the stack and the table's answer was half over his pile, level with its two top stacks. The third's
    // answer follows where the second came to rest, so it is printed and held to nothing: MEASURED sound (underside
    // 800.0, in nothing) on the first run of these cases with the second at rest on top.)
    ["YW", ["slow", "stay", "stay"], 7, [false, true]],
    ["YV6", ["slow", "once", "stay"], 6, null],
    ["YW6", ["slow", "stay", "stay"], 6, [false, true]],
    ["YV8", ["slow", "once", "stay"], 8, null],
    ["YW8", ["slow", "stay", "stay"], 8, [false, true]],
  ] as [string, ("slow" | "once" | "stay")[], number, boolean[] | null][]) it(`${name}. PAIRED CONTROL, THE MOUSE (B10290), the night of seed ${seed}, three stacks ${ways.join(", ")}: every asking the hand makes of the table's free place is the table's own answer; no stack comes to rest inside a lying stack; where the table's answer is sound it rests there to 1 mm`, async () => {
    const one = await first(seed);
    const P = one.pushed;
    const award = awardOf(one);
    const { row } = targetOf(one, award);
    const all = Math.max(...award.map((m) => m.drawnLast ?? m.rest ?? 0));
    const B = clearOf(one, row.lies[1], false);
    const ptr = pointer();
    const st = { phase: 0, at: all + 3, id: "", side: "left" as "left" | "right", aim: [0, 0, 0] as V3, over: new Map<string, string[]>(), was: new Map<string, string>(), pairs: [] as string[] };
    const gos: Go[] = [];
    const tr = askTrace();
    let rec: Rec;
    try {
      rec = await once(name, () => play(null, { ...(seed === 7 ? {} : { seed }), on: 640, pile: row.lies, drive: (T, w, mouse) => {
        ptr.step(mouse, T);
        const holds = w.hands.left.holds ? "left" : w.hands.right.holds ? "right" : "";
        const id = w.hands.left.holds ?? w.hands.right.holds ?? "";
        const g = gos[gos.length - 1];
        if (st.phase === 0) {
          if (T === st.at) { const top = topOf(w, row.lies); if (!top) throw Error("no stack of his on the pile"); st.aim = at3(top.p); ptr.go(mouse, T, st.aim, 0.2); st.phase = 1; }
        } else if (st.phase === 1) {
          if (ptr.done(T) && T >= st.at + Math.round(0.2 * hz) + 8) { mouse.push(T, { type: "down" }); st.phase = 2; }
        } else if (st.phase === 2) {
          // (before the hold: what lies on each lying stack of his near the pile, as the world has it on this tick)
          if (!holds) { st.over.clear(); st.was.clear(); for (const u of w.things.list as Thing[]) if (u && u.kind === "stack" && u.where === "table" && u.heldBy === null && flat(at3(u.p), row.lies) < 0.15) { st.over.set(u.id, lyingOn(w, u)); st.was.set(u.id, `turned ${deg(u.q)} deg, inside as it lay: ${insideAt(w, u, u.p[0], u.p[2], u.p[1] - halfOf(u)).join(", ") || "none"}`); } if (gos.length === 0) st.pairs = levelPairs(w, row.lies); }
          if (holds && id.startsWith("stack.")) {
            const x = thingOf(w, id)!;
            st.id = id; st.side = holds; st.at = T; st.phase = 3;
            gos.push({ id, side: holds, took: T, from: at3(x.p), up: -1, origin: null, pointer: null, byPointer: null, byOrigin: null, rest: null, restAt: -1, restIn: [], over: st.over.get(id) ?? [], was: st.was.get(id) ?? "?", turned: "?" });
          }
        } else if (st.phase === 3 && g) {
          const way = ways[gos.length - 1];
          if (way === "slow" && T === st.at + 30) { st.aim = B; ptr.go(mouse, T, B, 0.5); }
          if (way === "once" && T === st.at + 2) { const sc = mouse.screenOf(B); if (!sc) throw Error("the place is not on his screen"); st.aim = B; mouse.push(T, { type: "move", x: sc[0], y: sc[1] }); }
          if (T === st.at + 30 + Math.round(0.5 * hz) + 30) {
            const x = thingOf(w, st.id)!;
            mouse.push(T, { type: "up" });
            g.up = T; g.origin = at3(x.p); g.pointer = [st.aim[0], st.aim[2]];
            g.byPointer = freePlaceNear(w.things, st.id, [st.aim[0], st.aim[2]]);
            g.byOrigin = freePlaceNear(w.things, st.id, [x.p[0], x.p[2]]);
            st.at = T; st.phase = 4;
          }
        } else if (st.phase === 4 && g) {
          const x = thingOf(w, st.id);
          if (x && !holds && T > st.at + 5 && x.where === "table" && x.heldBy === null && (x.data as Record<string, unknown>).path !== true && x.asleep === true) {
            g.rest = at3(x.p); g.restAt = T; g.restIn = insideAt(w, x, x.p[0], x.p[2], x.p[1] - halfOf(x)); g.turned = deg(x.q);
            st.at = T + 6; st.phase = gos.length < 3 ? 0 : 9;
          }
        }
      } }));
    } finally { tr.end(); }
    const { last } = pairedText(name, P, gos, tr.asks);
    console.log(`EARLYPICK ${name} PAIRED BEFORE ANY HAND: lying stacks of the heap level with one another whose outlines meet: ${st.pairs.length}${st.pairs.length ? " (" + st.pairs.slice(0, 8).join(", ") + ")" : ""}`);
    console.log(`EARLYPICK ${name} PAIRED END: held inside a lying stack ${rec.heldIn.size}; pairs of lying stacks inside one another ${rec.inside.size}; ${rec.counts[rec.counts.length - 1]}`);
    expect(rec.pushed, "the same night").toBe(P);
    expect([gos.length, st.phase], "three stacks were taken and the third lies at rest").toEqual([3, 9]);
    expect(tr.asks.length, "the hand asked the table's free place").toBeGreaterThan(0);
    expect(tr.asks.filter((a) => !same2(a.gave, a.stock)).length, "THE PORT'S ANSWER IS NOT THE TABLE'S OWN CALL'S").toBe(0);
    expect(last.map((a) => a !== null), "the hand asked for each stack it let go").toEqual([true, true, true]);
    if (stockInside) expect(last.slice(0, stockInside.length).map((a) => a!.meets.length > 0), "the table's own answer as the hand asked it: would it lay the stack inside a lying stack (the control of the table's call as it is)").toEqual(stockInside);
    expect(gos.map((g) => g.restIn), "AT REST INSIDE A LYING STACK").toEqual([[], [], []]);
    expect(gos.map((g) => g.over), "A STACK TAKEN OUT FROM UNDER ONE THAT LAY ON IT").toEqual([[], [], []]);
    for (const [i, g] of gos.entries()) if (last[i]!.meets.length === 0) expect(Math.hypot(last[i]!.gave![0] - g.rest![0], last[i]!.gave![1] - g.rest![2]) * 1000, `let-go ${i + 1}: THE TABLE'S ANSWER TO THE HAND'S OWN ASKING IS SOUND, AND IT RESTS THERE TO 1 mm (mm)`).toBeLessThanOrEqual(1);
    expect([...rec.heldIn.keys()], "HELD INSIDE A LYING STACK").toEqual([]);
    expect(rec.inside.size, "no lying stacks inside one another").toBe(0);
    const end = rec.counts[rec.counts.length - 1]!;
    expect(end.split("felt You,pot ")[1]!.split(";")[0], "the felt and the game count the same at the end: " + end).toBe(end.split("game ")[1]);
  });

  /**
   * THE SAME BY A CONTROLLER (B10298: "real controller release"; "Trace picking a buried stack as a separate
   * issue, whether it affects controller too"). The scripted way, given as controllers, fingers only: his hand
   * takes the top stack of his pile once the award is drawn arrived, puts it down `off` mm from where it lay,
   * toward him (0: back where it was taken), rests, and then closes again at the stack that was under it.
   * Fingers name no place: the hand's askings of the port are counted and printed, none is asked for. The stack
   * is not to come to rest inside a lying stack, and the second pinch is not to take a stack out from under one.
   */
  // (B10380, "intended selection on controller without forced ID": YC as before, the scripted way's pinch at the level of the stack named to the way, which is INSIDE the pile; YD, the same way with the controller carried higher by the thickness of what lies on that stack, so the pinch closes on the pile's top as the way closes on a top stack. No id is given to the hands unit in either.)
  // (B10419, "first contact, next pickup after removal, and paid stack count": YE, the way is given the stack UNDER the top from the first, so the first pinch is sunk into the pile; the stack it takes is put 130 mm toward him; the second pinch closes at the same stack, now with nothing on it.)
  for (const [name, off, down, sunk] of [["YC0", 0, false, false], ["YC36", 36, false, false], ["YD0", 0, true, false], ["YD36", 36, true, false], ["YE130", 130, false, true]] as [string, number, boolean, boolean][]) it(`${name}. PAIRED CONTROL, A CONTROLLER (${sunk ? "B10419" : down ? "B10380" : "B10298"}): his left hand ${sunk ? "closes in his pile at the stack under the top one and takes the top one" : "takes the top stack of his pile"}, puts it down ${off} mm toward him from where it lay, then closes ${down ? "over the stack that was under it, at the top of what lies on it" : "at the stack that was under it"}: the top over the pinch is taken each time, nothing at rest inside a lying stack, no stack taken from under another`, async () => {
    const one = await first();
    const P = one.pushed;
    const award = awardOf(one);
    const { row } = targetOf(one, award);
    const all = Math.max(...award.map((m) => m.drawnLast ?? m.rest ?? 0));
    const hand = "left" as const;
    const st = { phase: 0, id: "", under: "", from: [0, 0, 0] as V3, put: [0, 0] as [number, number], origin: null as V3 | null, byOrigin: null as [number, number] | null, took: -1, up: -1, rest: null as V3 | null, restAt: -1, restIn: [] as string[], at: 0, second: "", secondAt: -1, over: [] as string[], was: "", turned: "", pairs: [] as string[], pinch: "", under2: "", meant: "", top0: "", first: "", wouldLie: [] as string[], others: new Map<string, string>(), nudged: [] as string[], nears: [] as { T: number; text: string; first: string; meant: string; proof: [boolean, boolean, boolean, boolean] | null }[] };
    const raise = { left: 0, right: 0 };
    // (B10440, "first genuine contact wins during one uninterrupted downward close": where each lying stack of his lay, and how it was turned, on the tick the way of a reach was given, the hand still far off; read by this file from the world, not from the port. MEASURED before it: the open hand, trigger 0.00, shoves the top stack 16.7 mm (YC0, second reach) and 28.6 mm (YE130, first reach) with its flat on its way down, 16 and 14 ticks before the trigger moves.)
    const lay0 = new Map<string, { p: V3; q: number[] }>();
    const layNow = (w: World): void => { lay0.clear(); shovedByHim.clear(); for (const g of w.things.list as Thing[]) if (g && g.kind === "stack" && g.owner === "You" && g.where === "table" && g.heldBy === null && !(g.data as Record<string, unknown>).path) lay0.set(g.id, { p: at3(g.p), q: [...g.q] }); };
    const layHolds = (g: Thing, x: number, z: number): boolean => { const l = lay0.get(g.id); return l !== undefined && footprintHolds({ ...g, p: [l.p[0], g.p[1], l.p[2]], q: l.q } as Thing, x, z); };
    const shovedMm = (g: Thing): string => { const l = lay0.get(g.id); return l ? (Math.hypot(g.p[0] - l.p[0], g.p[2] - l.p[2]) * 1000).toFixed(1) : "?"; };
    // (B10525, "independent proof of who pushed ... use world shove stamp/handWas, not the port's own choice": read by this file on every tick of a reach from the world alone: the stacks that carry the table's own mark of a shove (data.byX, byZ) at the very place the table has THIS hand at (things.handWas), the hand empty then, and the other hand not at that place. Emptied when the way of a reach is given and when the hand holds a thing.)
    const shovedByHim = new Set<string>();
    const seeShoves = (w: World): void => {
      const hw = (w.things as unknown as { handWas: Record<"left" | "right", { p: number[]; holds: string | null }> }).handWas;
      const me = hw[hand], other = hw[hand === "left" ? "right" : "left"];
      if (me.holds !== null || w.hands[hand].holds !== null) { shovedByHim.clear(); return; }
      for (const g of w.things.list as Thing[]) {
        const d = g?.data as Record<string, unknown> | undefined;
        if (!g || g.kind !== "stack" || !d || typeof d.byX !== "number" || typeof d.byZ !== "number") continue;
        if (me.p[0] === d.byX && me.p[2] === d.byZ && !(other.p[0] === d.byX && other.p[2] === d.byZ)) shovedByHim.add(g.id);
      }
    };
    /** Is `g` of the pile under the point as the stacks lie NOW: it rests, itself or through lying stacks of his under it (underside within 0.5 mm of a top, the outlines meeting as they are turned), on one whose own outline holds the point. */
    const inPileUnder = (w: World, g: Thing, x: number, z: number): boolean => {
      const his = (w.things.list as Thing[]).filter((o) => o && o.kind === "stack" && o.owner === "You" && o.where === "table" && o.heldBy === null && !(o.data as Record<string, unknown>).path);
      const walk = [g];
      for (let i = 0; i < walk.length; i++) for (const o of his) if (!walk.includes(o) && Math.abs(walk[i]!.p[1] - halfOf(walk[i]!) - (o.p[1] + halfOf(o))) <= 0.0005 && stacksMeet(walk[i]!.p[0], walk[i]!.p[2], yawOf(walk[i]!.q), o.p[0], o.p[2], yawOf(o.q))) walk.push(o);
      return walk.some((o) => o !== g && footprintHolds(o, x, z));
    };
    // (B10380, "quantify overlap using real shapes": the stack in his hand on the last tick he holds it, laid where the table's rule of rest lays it under its middle (pileAt), turned as it is: each lying stack that reaches higher than its underside there and whose outline meets its own, with its place and turn, the area the two outlines share and how deep they are in one another (putplace.ts, outlineOverlap). And every other lying stack's place and turn then, to be compared with the tick the stack put down rests: "other pieces never nudged".)
    const shapesIn = (w: World, x: Thing): string[] => { const under = TABLE.feltY + pileAt(w.things.list as Thing[], x, x.p[0], x.p[2]); return (w.things.list as Thing[]).filter((g) => g && g.id !== x.id && g.kind === "stack" && g.where === "table" && g.heldBy === null && !(g.data as Record<string, unknown>).path && g.p[1] + halfOf(g) > under + 0.0005 && stacksMeet(x.p[0], x.p[2], yawOf(x.q), g.p[0], g.p[2], yawOf(g.q))).map((g) => { const o = outlineOverlap(x.p[0], x.p[2], yawOf(x.q), g.p[0], g.p[2], yawOf(g.q)); return `${short(g.id)} at ${p2([g.p[0], g.p[2]])} turned ${deg(g.q)} deg, top ${((g.p[1] + halfOf(g)) * 1000).toFixed(1)}: the outlines share ${(o.area * 1e6).toFixed(1)} mm2, ${(o.depth * 1000).toFixed(2)} mm deep`; }); };
    const othersNow = (w: World): Map<string, string> => new Map((w.things.list as Thing[]).filter((g) => g && g.id !== st.id && g.kind === "stack" && g.where === "table" && g.heldBy === null && !(g.data as Record<string, unknown>).path).map((g) => [g.id, JSON.stringify([g.p, g.q])]));
    const tr = askTrace();
    // (what the port's reach offers the closing hand at the second pinch, as the hands unit asks it: the point it asks with, the wrist's height, the first stacks offered, each with its reach in its own frame as the hands unit measures it and whether it is at rest)
    const realNear = tablePort.near.bind(tablePort);
    const nearSpy = vi.spyOn(tablePort, "near").mockImplementation((w, point, reach, side) => {
      const out = realNear(w, point, reach, side);
      if ((st.phase === 5 || st.phase === 1) && side === hand && reach === 0.2) {
        const W = w as World;
        const flatReach = (s: { p: readonly number[]; q: readonly number[]; radius: number; halfHeight: number }) => { const o = rot([-s.q[0]!, -s.q[1]!, -s.q[2]!, s.q[3]!] as never, sub(point as never, s.p as never)) as V3; return Math.max(Math.hypot(o[0], o[2]) - s.radius, Math.abs(o[1]) - s.halfHeight) * 1000; };
        // (the stack meant, by the point the hands unit asks with alone, no name: the highest lying stack of his under the wrist whose own outline, as it is turned, holds the point; B10419, the point in the pile or over it)
        const meant = (W.things.list as Thing[]).filter((g) => g && g.kind === "stack" && g.owner === "You" && g.where === "table" && g.heldBy === null && !(g.data as Record<string, unknown>).path && g.p[1] + halfOf(g) < W.hands[side].wrist.p[1] && (footprintHolds(g, point[0]!, point[2]!) || (layHolds(g, point[0]!, point[2]!) && shovedByHim.has(g.id)))).sort((a, b) => b.p[1] - a.p[1])[0]?.id ?? "";
        // (B10525: where the stack offered first holds the point only by the outline it had when the reach began: did this still-empty hand shove this very stack on this reach, by the world's own marks; is it within the hands unit's own reach where it lies NOW; is it of the pile under the point as the stacks lie NOW)
        const f = out[0] && out[0].kind === "stack" ? thingOf(W, out[0].id) : undefined;
        const old = f !== undefined && !footprintHolds(f, point[0]!, point[2]!) && layHolds(f, point[0]!, point[2]!);
        const proof: [boolean, boolean, boolean, boolean] | null = old && f && out[0] ? [shovedByHim.has(f.id), W.hands[side].holds === null, flatReach(out[0]) <= handsTuning.grabReachM * 1000, inPileUnder(W, f, point[0]!, point[2]!)] : null;
        st.nears.push({ T: W.tick, first: out[0]?.id ?? "", meant, proof, text: (st.phase === 1 ? "FIRST PINCH, " : "SECOND PINCH, ") + `tick ${W.tick}: asked at ${mm(point as V3)}, wrist ${(W.hands[side].wrist.p[1] * 1000).toFixed(1)} up; offered ${out.filter((s) => s.kind === "stack").slice(0, 3).map((s) => `${short(s.id)} (top ${((s.p[1] + s.halfHeight) * 1000).toFixed(1)}, reach ${flatReach(s).toFixed(1)} mm, ${thingOf(W, s.id)?.asleep ? "at rest" : "moving"}, its outline under the point ${footprintHolds(thingOf(W, s.id)!, point[0]!, point[2]!)})`).join(", ")}; meant by the point ${meant ? short(meant) : "none"}; the top of his pile at the first (${short(st.top0)}) then: ${(() => { const g = thingOf(W, st.top0); return g ? `${g.where}, ${g.asleep ? "at rest" : "moving"}, held by ${g.heldBy ?? "none"}, at ${mm(at3(g.p))}, speed ${(Math.hypot(g.v[0], g.v[1], g.v[2]) * 1000).toFixed(1)} mm/s, its outline under the point ${footprintHolds(g, point[0]!, point[2]!)}, as it lay when this reach began ${layHolds(g, point[0]!, point[2]!)}, ${shovedMm(g)} mm from where it lay then` : "gone"; })()}` });
      }
      return out;
    });
    let rec: Rec;
    try {
      rec = await once(name, () => play(null, { on: 700, pile: row.lies, source: "controller", raise, script: (T, w, path) => {
        const holds = w.hands[hand].holds ?? "";
        if (st.phase === 1 || st.phase === 5) seeShoves(w as World);
        if (st.phase === 0 && T === all + 3) {
          const pile = (w.things.list as Thing[]).filter((g) => g && g.kind === "stack" && g.owner === "You" && g.where === "table" && g.heldBy === null && (g.data as Record<string, unknown>).path !== true && flat(at3(g.p), row.lies) < 0.02).sort((a, b) => b.p[1] - a.p[1]);
          const top = pile[0]!;
          st.id = top.id; st.top0 = top.id; st.under = pile[1]?.id ?? ""; st.from = at3(top.p);
          st.was = `turned ${deg(top.q)} deg, inside as it lay: ${insideAt(w, top, top.p[0], top.p[2], top.p[1] - halfOf(top)).join(", ") || "none"}`; st.pairs = levelPairs(w, row.lies);
          const far = Math.hypot(top.p[0], top.p[2]);
          st.put = [top.p[0] * (1 + off / 1000 / far), top.p[2] * (1 + off / 1000 / far)];
          layNow(w as World);
          path.add([{ do: "take", hand, thing: sunk && pile[1] ? pile[1].id : top.id }, { do: "put", hand, at: st.put }, { do: "rest", hand }]);
          st.phase = 1;
        } else if (st.phase === 1) {
          if (holds) { st.took = T; st.phase = 2; st.first = holds; if (holds !== st.id) st.id = holds; }
        } else if (st.phase === 2) {
          const x = thingOf(w, st.id)!;
          if (holds) { st.origin = at3(x.p); st.byOrigin = freePlaceNear(w.things, st.id, [x.p[0], x.p[2]]); st.wouldLie = shapesIn(w, x); st.others = othersNow(w); }
          else { st.up = T; st.phase = 3; }
        } else if (st.phase === 3) {
          const x = thingOf(w, st.id);
          if (x && T > st.up + 5 && x.where === "table" && x.heldBy === null && (x.data as Record<string, unknown>).path !== true && x.asleep === true) {
            st.rest = at3(x.p); st.restAt = T; st.restIn = insideAt(w, x, x.p[0], x.p[2], x.p[1] - halfOf(x)); st.turned = deg(x.q);
            const now = othersNow(w); st.nudged = [...st.others].filter(([id, was]) => now.get(id) !== was).map(([id]) => short(id));
            st.at = T + 60; st.phase = 4;
          }
        } else if (st.phase === 4 && T === st.at) {
          const u = thingOf(w, st.under);
          if (u) {
            // (what lies on the stack the second pinch closes at, kept to the tick before the hold)
            st.over = lyingOn(w, u);
            // (YD: carried higher by what lies on it, by the world as it is: the highest top of the lying stacks of his whose underside is on its top and whose outline meets its own, less its own top)
            if (down) raise[hand] = Math.max(0, ...(w.things.list as Thing[]).filter((g) => g && g.id !== u.id && g.kind === "stack" && g.owner === "You" && g.where === "table" && g.heldBy === null && !(g.data as Record<string, unknown>).path && Math.abs(g.p[1] - halfOf(g) - (u.p[1] + halfOf(u))) <= 0.0005 && stacksMeet(g.p[0], g.p[2], yawOf(g.q), u.p[0], u.p[2], yawOf(u.q))).map((g) => g.p[1] + halfOf(g) - (u.p[1] + halfOf(u))));
            layNow(w as World);
            path.add([{ do: "take", hand, thing: u.id }, { do: "rest", hand }]);
            st.phase = 5;
          } else st.phase = 9;
        } else if (st.phase === 5) {
          const u = thingOf(w, st.under);
          if (holds) { st.second = holds; st.secondAt = T; st.phase = 9; raise[hand] = 0; }
          else if (u && u.where === "table" && u.heldBy === null) { st.over = lyingOn(w, u); const h = w.hands[hand]; const grip = add(at3(h.wrist.p), rot(h.wrist.q, HAND.gripOffset as never));
            // (the stack meant, by the grip point alone, no name: the highest lying stack of his whose own outline, as it is turned, is under the grip point)
            const below = (w.things.list as Thing[]).filter((g) => g && g.kind === "stack" && g.owner === "You" && g.where === "table" && g.heldBy === null && !(g.data as Record<string, unknown>).path && g.p[1] + halfOf(g) <= grip[1] + 0.0005 && footprintHolds(g, grip[0], grip[2])).sort((a, b) => b.p[1] - a.p[1]);
            st.meant = below[0]?.id ?? ""; st.under2 = below.slice(0, 3).map((g) => `${short(g.id)} (top ${((g.p[1] + halfOf(g)) * 1000).toFixed(1)}, ${g.asleep ? "at rest" : "moving"})`).join(", "); st.pinch = `the hand's grip point ${mm(grip as V3)}, ${(Math.hypot(grip[0] - u.p[0], grip[2] - u.p[2]) * 1000).toFixed(1)} mm from its middle across the felt, ${((grip[1] - u.p[1] - halfOf(u)) * 1000).toFixed(1)} mm over its top; the stack at ${mm(at3(u.p))}`; }
        }
      } }));
    } finally { tr.end(); nearSpy.mockRestore(); }
    console.log(`EARLYPICK ${name} NEAR: the controller carried ${(raise[hand] * 1000).toFixed(1)} mm higher than the way at the end; ${rec.counts.join(" | ")}; the first pinch took ${st.first ? short(st.first) : "nothing"} (the top of his pile then: ${short(st.top0)}); the port's reach as the hands unit asked it in the two pinches, ${st.nears.length} askings, the last four:\n  ${st.nears.slice(-4).map((n) => n.text).join("\n  ")}`);
    const d = (q: readonly number[] | null): string => (q && st.rest ? (Math.hypot(q[0]! - st.rest[0], q[1]! - st.rest[2]) * 1000).toFixed(1) + " mm" : "none");
    console.log(`EARLYPICK ${name} PAIRED: controllers, his ${hand} takes ${short(st.id)} from ${mm(st.from)} +${st.took - P} (before: ${st.was}; under it ${short(st.under)}), is to put it at ${p2(st.put)}; let go +${st.up - P} with the stack at ${st.origin ? mm(st.origin) : "?"}; the hand's askings of the table's free place: ${tr.asks.length}${tr.asks.length ? " (" + tr.asks.slice(-3).map((a) => `+${a.T - P} ${short(a.id)} at ${p2(a.at)}: ${p2(a.gave)}, inside there: ${a.meets.join(", ") || "none"}`).join("; ") + ")" : ""}; the table's own call asked at the stack's own place on the let-go ${p2(st.byOrigin)}; AT REST ${st.rest ? mm(st.rest) : "not"} +${st.restAt - P} turned ${st.turned} deg, inside: ${st.restIn.length ? st.restIn.join(", ") : "none"}; the rest from the table's call ${d(st.byOrigin)}, from the place put ${d(st.put)}`);
    console.log(`EARLYPICK ${name} PUT-BACK BY THE REAL SHAPES (B10380, B10419): on the last tick in his hand, laid by the table's rule under its middle where it is, turned as it is, the stack would lie in ${st.wouldLie.length}${st.wouldLie.length ? ":\n    " + st.wouldLie.join("\n    ") : ""}\n  at rest it lies ${st.rest && st.origin ? (Math.hypot(st.rest[0] - st.origin[0], st.rest[2] - st.origin[2]) * 1000).toFixed(2) : "?"} mm across the felt from where the hand had it, turned ${st.turned} deg, in ${st.restIn.length}; other lying stacks whose place or turn changed between the let-go and its rest: ${st.nudged.length}${st.nudged.length ? " (" + st.nudged.join(", ") + ")" : ""}`);
    console.log(`EARLYPICK ${name} PAIRED BEFORE ANY HAND: lying stacks of the heap level with one another whose outlines meet: ${st.pairs.length}${st.pairs.length ? " (" + st.pairs.slice(0, 8).join(", ") + ")" : ""}`);
    console.log(`EARLYPICK ${name} PAIRED SECOND PINCH: closes at ${short(st.under)}; the tick before the hold: ${st.pinch}; lying on it then: ${st.over.length ? st.over.join(", ") : "nothing"}; lying stacks of his under the grip point, from the top: ${st.under2 || "none"}; it took ${st.second ? short(st.second) : "nothing"} +${st.secondAt - P}${st.second && st.second === st.under && st.over.length ? " (FROM UNDER WHAT LAY ON IT)" : ""}`);
    console.log(`EARLYPICK ${name} PAIRED END: held inside a lying stack ${rec.heldIn.size}${rec.heldIn.size ? " (" + [...rec.heldIn].slice(0, 4).map(([k, e]) => `${k} +${e.first - P}..+${e.last - P}`).join(", ") + ")" : ""}; pairs of lying stacks inside one another ${rec.inside.size}; ${rec.counts[rec.counts.length - 1]}`);
    expect(rec.pushed, "the same night").toBe(P);
    expect(st.rest !== null, "the stack he put down lies at rest").toBe(true);
    expect(tr.asks.filter((a) => !same2(a.gave, a.stock)).length, "THE PORT'S ANSWER IS NOT THE TABLE'S OWN CALL'S").toBe(0);
    // THE SELECTION (B10380: "intended selection on controller without forced ID"; B10419: "first contact, next pickup after removal, and paid stack count"). The way only steers the hand; the hands unit asks the port's reach and is given no id.
    expect(st.first, "FIRST CONTACT: the first pinch takes the top stack of his pile").toBe(st.top0);
    expect(st.second !== "" && st.second === st.under && st.over.length > 0, "A STACK TAKEN OUT FROM UNDER ONE THAT LAY ON IT").toBe(false);
    const asked2 = st.nears.filter((n) => n.text.startsWith("SECOND"));
    expect(asked2.length, "the hands unit asked the port's reach in the second pinch (no id is given it)").toBeGreaterThan(0);
    // (B10440: meant by the point is the highest lying stack of his under the wrist whose own outline holds the point as it lies, or as it lay when this reach began, before this hand's flat shoved it on its way down.)
    expect(st.second, "the second pinch takes the stack meant by the point the hands unit asked with").toBe(asked2[asked2.length - 1]!.meant);
    // (B10525: each pinch's last asking where the stack offered first holds the point only by its old outline: [this hand's own shove of this very stack on this reach by the world's marks, the hand still empty, within the hands unit's reach where it lies now, of the pile under the point as the stacks lie now])
    const byOld = [st.nears.filter((n) => n.text.startsWith("FIRST")).pop(), asked2[asked2.length - 1]].filter((n) => n && n.proof !== null).map((n) => `${n!.text.split(",")[0]} ${short(n!.first)}: ${n!.proof!.join(", ")}`);
    console.log(`EARLYPICK ${name} OLD OUTLINE (B10525): pinches whose stack offered first holds the point only by the outline it had when the reach began: ${byOld.length}${byOld.length ? " (" + byOld.join("; ") + ") [shoved by this hand on this reach, hand empty, within the hands unit's reach now, of the pile under the point now]" : ""}`);
    expect(byOld.filter((r) => !r.endsWith(": true, true, true, true")), "A STACK OFFERED BY ITS OLD OUTLINE WITHOUT THIS HAND'S OWN SHOVE OF IT ON THIS REACH, WITHIN REACH AND OF THE PILE NOW").toEqual([]);
    if (sunk) expect([st.second, st.over], "NEXT PICKUP AFTER REMOVAL: the stack that was under the top one, with nothing lying on it").toEqual([st.under, []]);
    const end = rec.counts[rec.counts.length - 1]!;
    expect(end.split("felt You,pot ")[1]!.split(";")[0], "the felt and the game count the same at the end: " + end).toBe(end.split("game ")[1]);
    // THE PUT-BACK (1a; all three as before, after the selection so that each is read)
    expect(st.restIn, "AT REST INSIDE A LYING STACK").toEqual([]);
    expect([...rec.heldIn.keys()], "HELD INSIDE A LYING STACK").toEqual([]);
    expect(rec.inside.size, "no lying stacks inside one another").toBe(0);
  });

  /**
   * THE COVERED STACK BY A HAND THAT IS NOT THE MOUSE'S (B10298: "Trace picking a buried stack as a separate
   * issue, whether it affects controller too"; B10320, 8:49 AM: "use the real stack's yaw and actual overlap
   * instead of an invented disc radius, plus 17/31.5/67 mm controls"). The two top stacks of his pile are taken
   * as the night has them once the award is drawn arrived (place, turn, owner, data: copies), into a world with
   * nothing else. The upper is set with its underside on the lower's top and its middle `off` mm from the
   * lower's along the lower's own long side or its short side, turned as the night has it. A pinch comes down
   * over the lower's middle, 0.5 mm over the upper's top, the wrist above. The port's reach (tablePort.near,
   * what fingers and controllers take by) is asked what it offers first. Read against the table's own rules:
   * the lower's outline holds the upper's middle (the pile rule, footprintHolds: there the table lays it ON the
   * lower), the outlines meet as they are turned (stacksMeet), the upper's outline is over the pinch.
   */
  const realPile: { low: Thing | null; top: Thing | null } = { low: null, top: null };
  const nightPile = async (): Promise<typeof realPile> => {
    const one = await first();
    const P = one.pushed;
    const award = awardOf(one);
    const { row } = targetOf(one, award);
    const all = Math.max(...award.map((m) => m.drawnLast ?? m.rest ?? 0));
    await once("Z.real", () => play(null, { on: all + 6 - P, pile: row.lies, drive: (T, w) => {
      if (T !== all + 3) return;
      const pile = (w.things.list as Thing[]).filter((g) => g && g.kind === "stack" && g.owner === "You" && g.where === "table" && g.heldBy === null && (g.data as Record<string, unknown>).path !== true && flat(at3(g.p), row.lies) < 0.02).sort((a, b) => b.p[1] - a.p[1]);
      const copy = (g: Thing): Thing => ({ ...g, p: [...g.p], q: [...g.q], v: [0, 0, 0], w: [0, 0, 0], data: { ...g.data } }) as Thing;
      realPile.top = copy(pile[0]!); realPile.low = copy(pile[1]!);
    } }));
    return realPile;
  };
  it("Z. THE PORT'S REACH FROM ABOVE A STACK OF HIS WITH ANOTHER LYING ON IT (B10298, B10320), the night's own two top stacks as they are turned: where the table's pile rule has the upper lie on the lower and the upper is over the pinch, the reach offers the upper first, not the stack under it", async () => {
    const { low: L, top: U } = await nightPile();
    if (!L || !U) throw Error("the night's two top stacks were not read");
    const long = rot(L.q as never, [1, 0, 0]) as V3, shortSide = rot(L.q as never, [0, 0, 1]) as V3;
    const rows: string[] = [];
    const under: string[] = [];
    for (const [axis, dir, offs] of [["long", long, [0, 10, 17, 18, 25, 31.5, 36, 50, 60, 67, 68]], ["short", shortSide, [0, 10, 17, 18, 25, 31.5, 32]]] as [string, V3, number[]][]) for (const off of offs) {
      const world = emptyWorld(config, 7, "live");
      const low = { ...L, p: [...L.p], q: [...L.q], data: { ...L.data } } as Thing;
      const top = { ...U, p: [L.p[0] + dir[0] * off / 1000, L.p[1] + halfOf(L) + halfOf(U), L.p[2] + dir[2] * off / 1000], q: [...U.q], data: { ...U.data } } as Thing;
      world.things.list.push(low, top);
      const point: V3 = [low.p[0], top.p[1] + halfOf(top) + 0.0005, low.p[2]];
      world.hands.left.wrist.p = [low.p[0], top.p[1] + 0.04, low.p[2] + 0.09];
      const lies = footprintHolds(low, top.p[0], top.p[2]);
      const overPinch = footprintHolds(top, low.p[0], low.p[2]);
      const meet = stacksMeet(top.p[0], top.p[2], yawOf(top.q), low.p[0], low.p[2], yawOf(low.q));
      const got = tablePort.near(world, point, 0.2, "left").map((s) => s.id)[0] ?? "";
      rows.push(`${axis} side ${off} mm: the lower's outline holds the upper's middle ${lies}, the outlines meet ${meet}, the upper is over the pinch ${overPinch}; offered first ${got ? short(got) : "nothing"}${lies && overPinch && got === low.id ? " (THE STACK UNDER IT)" : ""}`);
      if (lies && overPinch && got !== top.id) under.push(`${axis} ${off}`);
    }
    console.log(`EARLYPICK Z: the night's lower ${short(L.id)} at ${mm(at3(L.p))} turned ${(yawOf(L.q) * 180 / Math.PI).toFixed(2)} deg, upper ${short(U.id)} (in the night ${(flat(at3(U.p), at3(L.p)) * 1000).toFixed(1)} mm off it, turned ${(yawOf(U.q) * 180 / Math.PI).toFixed(2)} deg); the lower's long side by the world (${long[0].toFixed(3)}, ${long[2].toFixed(3)}); the pinch over the lower's middle, 0.5 mm over the upper's top:\n  ${rows.join("\n  ")}`);
    expect(under, "THE REACH OFFERS FIRST THE STACK UNDER THE ONE THAT LIES ON IT (the upper's middle off the lower's, mm)").toEqual([]);
  });

  /**
   * THE SAME REACH AT TURNED EDGES, FROM THE SIDE AND BELOW, AND OFF THE PILE (the lead's B10380, 9:23 AM: "Z
   * including rotated edges, side/below controls and off-pile controls"). The night's own two top stacks again.
   * What is wanted first is said by the table's own shapes on each row, by no number of this test: the upper,
   * where it rests on the lower (underside on its top, outlines meeting as turned), is at rest and the player's
   * or no man's, the pinch is not under the lower's underside (the pile's, B10419), the wrist is over the upper's top, and the pinch's
   * place is inside the upper's own outline (footprintHolds); in every other row the reach's ordinary order, the
   * stack whose middle is nearer the pinch (the fallback kept, B10298). Each CONTROL must want the lower.
   */
  it("Z2. THE PORT'S REACH AT TURNED EDGES, FROM THE SIDE AND BELOW, AND OFF THE PILE (B10380): the upper first exactly where it rests on the lower and its own outline, as it is turned, is under the pinch; the lower in every control", async () => {
    const { low: L, top: U } = await nightPile();
    if (!L || !U) throw Error("the night's two top stacks were not read");
    const long = rot(L.q as never, [1, 0, 0]) as V3, shortSide = rot(L.q as never, [0, 0, 1]) as V3;
    const turnQ = (q: readonly number[], degrees: number): [number, number, number, number] => { const h = degrees * Math.PI / 360, s = Math.sin(h), c = Math.cos(h); const [x, y, z, w0] = q as [number, number, number, number]; return [c * x + s * z, c * y + s * w0, c * z - s * x, c * w0 - s * y]; };
    const rows: string[] = [];
    const wrong: string[] = [];
    let ups = 0, lows = 0;
    type Row = { name: string; off?: [number, number]; turn?: number; lift?: number; owner?: string | null; awake?: boolean; at: (low: Thing, top: Thing) => V3; wrist?: number; control?: boolean };
    const along = (o: Thing, dirV: V3, mmOff: number): V3 => [o.p[0] + dirV[0] * mmOff / 1000, 0, o.p[2] + dirV[2] * mmOff / 1000];
    const list: Row[] = [];
    // turned edges: the upper 20 mm off along the lower's long side, turned a further 30, 60, 90 degrees; the pinch 1 mm inside and 1 mm outside the upper's own short edge and long edge, on either side
    for (const turn of [0, 30, 60, 90]) for (const [edge, half] of [["short", 31.5], ["long", 67]] as [string, number][]) for (const side of [1, -1]) for (const d of [-1, 1]) {
      list.push({ name: `turned ${turn} deg, pinch ${d < 0 ? "1 mm inside" : "1 mm outside"} the upper's ${edge} edge${side < 0 ? " (far side)" : ""}`, off: [20, 0], turn, at: (_low, top) => along(top, rot(top.q as never, edge === "short" ? [0, 0, 1] : [1, 0, 0]) as V3, side * (half + d)) });
    }
    // The controls: the upper lies 20 mm off along the lower's long side (inside both outlines over the lower's middle) and the pinch is over the lower's middle 0.2 mm over its top, as a pinch closes partway into a pile (tests/hands.covered-stack.test.ts): the lower's middle is the nearer.
    const overLow = (low: Thing): V3 => [low.p[0], low.p[1] + halfOf(low) + 0.0002, low.p[2]];
    list.push({ name: "the upper 20 mm off, the pinch over the lower's middle 0.2 mm over its top (the controls' own place, no control)", off: [20, 0], at: overLow });
    // from the side and from below
    list.push({ name: "CONTROL from the side: the pinch level with the lower's middle, 5 mm past its short edge", control: true, off: [20, 0], at: (low) => { const p = along(low, shortSide, 36.5); return [p[0], low.p[1], p[2]]; } });
    // (B10419: a pinch sunk into the pile from above takes the top over it; under the whole pile it does not)
    list.push({ name: "the pinch sunk into the pile: over the lower's middle, 1 mm under its top", off: [20, 0], at: (low) => [low.p[0], low.p[1] + halfOf(low) - 0.001, low.p[2]] });
    list.push({ name: "the pinch sunk into the pile: over the lower's middle, 0.1 mm over its underside", off: [20, 0], at: (low) => [low.p[0], low.p[1] - halfOf(low) + 0.0001, low.p[2]] });
    list.push({ name: "CONTROL under the whole pile: the pinch over the lower's middle, 0.1 mm under its underside", control: true, off: [20, 0], at: (low) => [low.p[0], low.p[1] - halfOf(low) - 0.0001, low.p[2]] });
    list.push({ name: "CONTROL the wrist 1 mm under the upper's top", control: true, off: [20, 0], wrist: -0.001, at: overLow });
    // off the pile
    list.push({ name: "CONTROL off the upper: it lies 60 mm off along the long side, the pinch over the lower's far end 50 mm the other way", control: true, off: [60, 0], at: (low) => { const p = along(low, long, -50); return [p[0], low.p[1] + halfOf(low) + 0.0002, p[2]]; } });
    list.push({ name: "CONTROL the upper 2 mm clear of the lower's top (it does not rest on it)", control: true, off: [20, 0], lift: 0.002, at: overLow });
    list.push({ name: "CONTROL the upper off the lower altogether (140 mm along the long side), the pinch over the lower's middle", control: true, off: [140, 0], at: overLow });
    list.push({ name: "CONTROL the upper a man's money", control: true, off: [20, 0], owner: "Vince", at: overLow });
    list.push({ name: "CONTROL the upper not at rest", control: true, off: [20, 0], awake: true, at: overLow });
    for (const r of list) {
      const world = emptyWorld(config, 7, "live");
      const low = { ...L, p: [...L.p], q: [...L.q], data: { ...L.data } } as Thing;
      const off = r.off ?? [0, 0];
      const top = { ...U, p: [L.p[0] + (long[0] * off[0] + shortSide[0] * off[1]) / 1000, L.p[1] + halfOf(L) + halfOf(U) + (r.lift ?? 0), L.p[2] + (long[2] * off[0] + shortSide[2] * off[1]) / 1000], q: turnQ(U.q, r.turn ?? 0), data: { ...U.data } } as Thing;
      if (r.owner !== undefined) top.owner = r.owner as never;
      if (r.awake) top.asleep = false;
      world.things.list.push(low, top);
      const a = r.at(low, top);
      const point: V3 = [a[0], a[1] !== 0 ? a[1] : top.p[1] + halfOf(top) + 0.0005, a[2]];
      world.hands.left.wrist.p = [point[0], top.p[1] + halfOf(top) + (r.wrist ?? 0.03), point[2] + 0.09];
      const rests = Math.abs(top.p[1] - halfOf(top) - (low.p[1] + halfOf(low))) <= 0.000001 && stacksMeet(top.p[0], top.p[2], yawOf(top.q), low.p[0], low.p[2], yawOf(low.q));
      const inLow = footprintHolds(low, point[0], point[2]), inTop = footprintHolds(top, point[0], point[2]);
      const free = top.asleep === true && (top.owner === "You" || top.owner === null);
      const onUpper = rests && free && inTop && point[1] >= low.p[1] - halfOf(low) && world.hands.left.wrist.p[1] > top.p[1] + halfOf(top);
      const nearer = Math.hypot(point[0] - top.p[0], point[1] - top.p[1], point[2] - top.p[2]) < Math.hypot(point[0] - low.p[0], point[1] - low.p[1], point[2] - low.p[2]) ? top.id : low.id;
      const want = onUpper ? top.id : nearer;
      const got = tablePort.near(world, point, 0.2, "left").map((s) => s.id)[0] ?? "";
      if (want === top.id) ups++; else lows++;
      rows.push(`${r.name}: the upper rests on the lower ${rests}, the pinch inside the lower's outline ${inLow}, inside the upper's ${inTop}; wanted first ${short(want)} (${onUpper ? "the upper is under the pinch" : "the ordinary reach, the nearer middle"}), offered first ${got ? short(got) : "nothing"}${got !== want ? " (NOT THE ONE WANTED)" : ""}`);
      if (got !== want) wrong.push(r.name);
      if (r.control && want !== low.id) wrong.push(r.name + " (THE CONTROL IS NO CONTROL)");
    }
    console.log(`EARLYPICK Z2: ${rows.length} rows, the upper wanted on ${ups}, the lower on ${lows}:\n  ${rows.join("\n  ")}`);
    expect([ups > 0, lows > 0], "the rows ask for the upper and for the lower").toEqual([true, true]);
    expect(wrong, "THE REACH DOES NOT OFFER FIRST THE STACK THE PINCH COMES DOWN ON").toEqual([]);
  });

  /**
   * ZS. THE STACK THE SAME HAND'S FLAT SHOVED ON ITS WAY DOWN (the lead's B10440, B10483, Dec 17, 2026: "first genuine
   * contact wins during one uninterrupted downward close"; "same physical fingertip distance to the CURRENT actual
   * stack (no grabbing where a stack used to be), same owner and continuous contact and reject a second hand's push or
   * anything leaving the supported pile; clear on hand switch/detach, gesture cancellation, pause/recenter and new
   * night. Open hand pushes stay.").
   *
   * The night's own two top stacks as they are turned, the upper laid 20 mm along the lower's long side. The pinch's
   * point is 5 mm inside the upper's short edge, over the lower, 0.2 mm over the lower's top. An open, empty left
   * hand comes along the lower's long side, its palm level with the upper stack only, 6 mm a tick: the table's own
   * shove (queries.ts, pushWith, as it is) is asked on each tick with the place the table had the hand at and has it
   * now, and the upper is carried by the speed it gives. The solver is stood in for by this file (READ, things.ts:
   * a thing goes by its speed; at rest it is asleep and the shove's marks are taken off it). The hands unit's asking
   * of the reach on each tick an empty hand moves is made as the hands unit makes it. Then the hand stands, the
   * stack rests, and the fingers close at the point.
   */
  it("ZS. THE PORT'S REACH AFTER THE SAME HAND'S FLAT SHOVED THE UPPER ON ITS WAY DOWN (B10440, B10483): the upper first where the pinch is inside the outline it had before that shove and it still rests on the lower; the lower after the hand went away or back up, another hand shoved it, it left the pile or changed owner, a second closing, a hold, a lost hand, the other hand, a new night", async () => {
    const { low: L, top: U } = await nightPile();
    if (!L || !U) throw Error("the night's two top stacks were not read");
    const long = rot(L.q as never, [1, 0, 0]) as V3, shortSide = rot(L.q as never, [0, 0, 1]) as V3;
    const hzS = config.clock.tickHz;
    const made = () => {
      const world = emptyWorld(config, 7, "live");
      world.tick = 500;
      const low = { ...L, p: [...L.p], q: [...L.q], v: [0, 0, 0], data: { ...L.data } } as Thing;
      const top = { ...U, p: [L.p[0] + long[0] * 0.02, L.p[1] + halfOf(L) + halfOf(U), L.p[2] + long[2] * 0.02], q: [...L.q], v: [0, 0, 0], data: { ...U.data } } as Thing;
      world.things.list.push(low, top);
      const lay: V3 = at3(top.p);
      // the point: 5 mm inside the upper's short edge on the side the hand comes from, 0.2 mm over the lower's top
      const point: V3 = [top.p[0] - long[0] * 0.062, low.p[1] + halfOf(low) + 0.0002, top.p[2] - long[2] * 0.062];
      const topTop = top.p[1] + halfOf(top);
      // the hand's grip point: its palm (HAND.palmBelowM under it) at the upper stack's middle height, over the lower's top
      const gy = top.p[1] + HAND.palmBelowM;
      const g = (alongMm: number, y = gy): V3 => [lay[0] + long[0] * alongMm / 1000, y, lay[2] + long[2] * alongMm / 1000];
      const set = (side: "left" | "right", at: V3) => { world.hands[side].wrist.p = [point[0], topTop + 0.03, point[2] + 0.09]; world.things.handWas[side] = { p: at, holds: null }; };
      set("left", g(-76)); set("right", [0.4, gy, 0.4]);
      /** one tick: the hands unit's asking for a hand that moved, then the table's shove as it is, then the solver stood in for */
      const tick = (side: "left" | "right", now: V3 | null): string[] => {
        world.tick++;
        const was = world.things.handWas[side].p as V3;
        let pushed: string[] = [];
        if (now) {
          tablePort.near(world, now, 0.3, side);
          pushed = pushWith(world.things, was, now, null, hzS);
          world.things.handWas[side] = { p: now, holds: null };
        }
        for (const t of world.things.list as Thing[]) {
          const d = t.data as Record<string, unknown>;
          if (pushed.includes(t.id)) { t.p[0] += t.v[0] / hzS; t.p[2] += t.v[2] / hzS; d.still = 0; }
          else if (!t.asleep) { t.v = [0, 0, 0]; d.still = Number(d.still ?? 0) + 1; if (Number(d.still) >= 6) { t.asleep = true; delete d.byX; delete d.byZ; delete d.still; } }
          delete d.pushed;
        }
        return pushed;
      };
      /** the open hand comes 24 mm along the lower's long side in four ticks, stands eight, and the stack rests */
      const shove = (): string[] => { const all: string[] = []; for (let k = 1; k <= 4; k++) all.push(...tick("left", g(-76 + 6 * k))); for (let k = 0; k < 8; k++) tick("left", null); return all; };
      const first = (side: "left" | "right" = "left", at: V3 = point): string => { world.tick++; return tablePort.near(world, at, 0.2, side).map((s) => s.id)[0] ?? ""; };
      const rests = (): boolean => Math.abs(top.p[1] - halfOf(top) - (low.p[1] + halfOf(low))) <= 0.000001 && stacksMeet(top.p[0], top.p[2], yawOf(top.q), low.p[0], low.p[2], yawOf(low.q));
      return { world, low, top, lay, point, g, gy, set, tick, shove, first, rests };
    };
    const rows: string[] = [];
    // THE SHOVE ITSELF, and the positive
    {
      const m = made();
      const before = m.first();
      const m2 = made();
      const pushed = m2.shove();
      const moved = Math.hypot(m2.top.p[0] - m2.lay[0], m2.top.p[2] - m2.lay[2]) * 1000;
      const lowMoved = Math.hypot(m2.low.p[0] - L.p[0], m2.low.p[2] - L.p[2]) * 1000;
      rows.push(`before any shove the reach offers first ${short(before)}; the open hand's flat shoved ${[...new Set(pushed)].map(short).join(", ") || "nothing"}: the upper ${moved.toFixed(1)} mm, the lower ${lowMoved.toFixed(1)} mm; then the upper at rest ${m2.top.asleep}, resting on the lower ${m2.rests()}, the point inside its outline as it lies ${footprintHolds(m2.top, m2.point[0], m2.point[2])}, inside the lower's ${footprintHolds(m2.low, m2.point[0], m2.point[2])}`);
      expect(before, "before any shove the upper is under the pinch and is offered first").toBe(m.top.id);
      expect(pushed.includes(m2.top.id) && moved > 5, "THE ORDINARY SHOVE STAYS: the open hand's flat shoves the upper as before, past the point").toBe(true);
      expect([m2.top.asleep, m2.rests(), footprintHolds(m2.top, m2.point[0], m2.point[2]), footprintHolds(m2.low, m2.point[0], m2.point[2])], "after the shove the upper rests on the lower, off the point; the lower is under it").toEqual([true, true, false, true]);
      const shapes = (m2.world.tick++, tablePort.near(m2.world, m2.point, 0.2, "left"));
      rows.push(`after the same hand's shove the reach offers first ${short(shapes[0]?.id ?? "")}, where it lies now ${mm(at3(shapes[0]?.p ?? [0, 0, 0]))} (it lay ${mm(m2.lay)})`);
      expect(shapes[0]?.id, "FIRST CONTACT: the upper this hand's own flat shoved off the point is offered first").toBe(m2.top.id);
      expect(at3(shapes[0]!.p), "the reach gives the stack where it lies NOW: the hands unit measures its fingertips to that").toEqual(at3(m2.top.p));
      expect(m2.first(), "asked again in the same closing: the same").toBe(m2.top.id);
      // the same layout with no shove seen (a world the port never saw the hand in): the lower, as ever
      const cold = emptyWorld(config, 7, "live");
      cold.tick = 500;
      cold.things.list.push({ ...m2.low, p: [...m2.low.p], q: [...m2.low.q], data: { ...m2.low.data } } as Thing, { ...m2.top, p: [...m2.top.p], q: [...m2.top.q], data: { ...m2.top.data } } as Thing);
      cold.hands.left.wrist.p = [...m2.world.hands.left.wrist.p] as V3;
      const coldFirst = tablePort.near(cold, m2.point, 0.2, "left").map((s) => s.id)[0] ?? "";
      rows.push(`CONTROL the same stacks where they lie after the shove, no shove seen: offered first ${short(coldFirst)}`);
      expect(coldFirst, "CONTROL: with no shove of this hand's seen, the stack that used to be under the point is not offered first").toBe(m2.low.id);
    }
    // THE NEGATIVES: each after the same shove; the lower is offered first
    // (B10525: "a rise after dropping another cm, even if below the first shove's Y, must release memory"; first its control: the hand goes on down and stays down, the upper is still offered first.)
    {
      const m = made();
      m.shove();
      const here = m.world.things.handWas.left.p as V3;
      m.tick("left", [here[0], here[1] - 0.01, here[2]]);
      for (let k = 0; k < 8; k++) m.tick("left", null);
      const got = m.first();
      rows.push(`CONTROL the hand goes on down 10 mm after the shove and stays: the upper at rest ${m.top.asleep}, resting on the lower ${m.rests()}, off the point ${!footprintHolds(m.top, m.point[0], m.point[2])}; offered first ${short(got)}`);
      expect([m.top.asleep, m.rests(), footprintHolds(m.top, m.point[0], m.point[2]), got], "CONTROL: the hand goes on down and stays down: the upper it shoved is still offered first").toEqual([true, true, false, m.top.id]);
    }
    /** the same shove with the other hand's place, as the table has it, the very same on every tick: whose shove it was cannot be told */
    const shoveBoth = (m: ReturnType<typeof made>): void => { for (let k = 1; k <= 4; k++) { m.tick("left", m.g(-76 + 6 * k)); m.world.things.handWas.right = { p: [...(m.world.things.handWas.left.p as V3)] as V3, holds: null }; } for (let k = 0; k < 8; k++) m.tick("left", null); };
    const negatives: [string, (m: ReturnType<typeof made>) => void, ("left" | "right")?, ((m: ReturnType<typeof made>) => void)?][] = [
      ["the hand went on down 10 mm, then back up 1 mm, still under where it first shoved (B10525)", (m) => { const here = m.world.things.handWas.left.p as V3; m.tick("left", [here[0], here[1] - 0.01, here[2]]); for (let k = 0; k < 8; k++) m.tick("left", null); m.tick("left", [here[0], here[1] - 0.009, here[2]]); for (let k = 0; k < 8; k++) m.tick("left", null); }],
      ["both hands at the very same place while it was shoved, the left closes (B10525)", () => undefined, "left", shoveBoth],
      ["both hands at the very same place while it was shoved, the right closes (B10525)", () => undefined, "right", shoveBoth],
      ["the hand went away across the felt and came back", (m) => { const here = m.world.things.handWas.left.p as V3; m.tick("left", m.g(-400)); m.tick("left", here); }],
      ["the hand went back up 1 mm and came down again", (m) => { const here = m.world.things.handWas.left.p as V3; m.tick("left", [here[0], m.gy + 0.001, here[2]]); m.tick("left", here); }],
      ["the other hand shoved the upper 2 ticks across its short side", (m) => { const c = at3(m.top.p); const side = (k: number): V3 => [c[0] - shortSide[0] * (0.07 - 0.004 * k), m.gy, c[2] - shortSide[2] * (0.07 - 0.004 * k)]; m.set("right", side(0)); m.tick("right", side(1)); m.tick("right", side(2)); for (let k = 0; k < 8; k++) m.tick("right", null); m.set("right", [0.4, m.gy, 0.4]); }],
      ["the upper left the pile (lies 200 mm off, at rest)", (m) => { m.top.p[0] += long[0] * 0.2; m.top.p[2] += long[2] * 0.2; m.top.p[1] = m.low.p[1]; }],
      ["the upper changed owner (the pot's)", (m) => { m.top.owner = null as never; }],
      ["the upper is a man's", (m) => { m.top.owner = "Vince" as never; }],
      ["the upper moves again", (m) => { m.top.asleep = false; }],
      ["a second closing (the first took nothing)", (m) => { m.world.hands.more.left.closedAt = m.world.tick; m.first(); m.world.hands.more.left.closedAt = m.world.tick + 1; }],
      ["the hand held and let go a thing since", (m) => { m.world.hands.more.left.letGoAt = m.world.tick; }],
      ["the hand was lost by its source", (m) => { m.world.hands.left.tracked = false; m.first(); m.world.hands.left.tracked = true; }],
      ["the other hand closes there", () => undefined, "right"],
      ["a new night (the tick goes back)", (m) => { m.world.tick = 100; }],
    ];
    const wrong: string[] = [];
    for (const [name, then, side, ownShove] of negatives) {
      const m = made();
      if (ownShove) ownShove(m); else m.shove();
      const armed = footprintHolds(m.top, m.point[0], m.point[2]) === false;
      then(m);
      if (side === "right") m.world.hands.right.wrist.p = [...m.world.hands.left.wrist.p] as V3;
      const got = m.first(side ?? "left");
      rows.push(`${name}: offered first ${short(got)}${got !== m.low.id ? " (NOT THE LOWER)" : ""}`);
      if (!armed) wrong.push(name + " (THE SHOVE DID NOT TAKE THE UPPER OFF THE POINT)");
      if (got !== m.low.id) wrong.push(name);
    }
    console.log(`EARLYPICK ZS: ${rows.length} rows:\n  ${rows.join("\n  ")}`);
    expect(wrong, "THE STACK A HAND SHOVED IS STILL OFFERED FIRST AFTER ITS CONTACT ENDED").toEqual([]);
  });

  it("F. THE PORT, THE AWARD: no stack of the award is offered to a hand while it is not drawn where the world has it", async () => {
    const rec = await first();
    const rows = earlyRows(awardOf(rec));
    console.log(`EARLYPICK F: ${rows.length} of ${awardOf(rec).length} stacks of the award offered while not drawn there${rows.length ? ":\n  " + rows.join("\n  ") : ""}`);
    expect(rows, "OFFERED WHERE IT IS NOT DRAWN").toEqual([]);
  });
  it("P. NAMED RETURN: the reverse stroke cannot take an award before the same stack can be touched (B10191)", async () => {
    const award = awardOf(await first());
    expect(award.length).toBeGreaterThan(0);
    const early = award.filter(m => m.namedEarly !== undefined).map(m => [short(m.id), m.namedEarly! - m.sent]);
    expect(early, "a named return was allowed while the dealer was still moving the money").toEqual([]);
    for (const m of award) {
      expect(m.there, m.id).toBeDefined();
      expect(m.namedThere, m.id).toBe(m.there);
    }
  });
  it("G. THE PORT, THE MEN'S OWN PUSHES: no stack a man pushes to the pot is offered to a hand while it is not drawn where the world has it", async () => {
    const rec = await first();
    const rows = earlyRows(matchesOf(rec));
    console.log(`EARLYPICK G: ${rows.length} of ${matchesOf(rec).length} stacks of the men's own pushes offered while not drawn there${rows.length ? ":\n  " + rows.join("\n  ") : ""}`);
    expect(rows, "OFFERED WHERE IT IS NOT DRAWN").toEqual([]);
  });
  it("H. THE PORT, WHAT STAYS: each stack is offered once it is drawn where the world has it; his own lying stacks are offered every tick", async () => {
    const rec = await first();
    const all = [...matchesOf(rec), ...awardOf(rec)];
    // the tick after the last it is drawn off its place (a stack never drawn off it: the tick the world has it at rest)
    const due = (m: One): number => Math.max(m.rest ?? 0, (m.drawnLast ?? 0) + 1);
    const late = all.filter((m) => m.rest !== undefined && (m.there === undefined || m.there > due(m)))
      .map((m) => `${m.kind} ${m.man} ${short(m.id)} sent ${m.sent}: drawn there from +${due(m) - m.sent}, offered ${m.there === undefined ? "never" : `+${m.there - m.sent}`}`);
    let ownTicks = 0;
    const notOffered: string[] = [];
    for (const [tick, own] of rec.own) for (const o of own) { ownTicks++; if (!o.offered && notOffered.length < 8) notOffered.push(`${short(o.id)} on tick ${tick}`); }
    const waits = awardOf(rec).map((m) => (m.there ?? NaN) - m.sent);
    const mine = awardOf(rec).map((m) => (m.mine ?? NaN) - m.sent);
    // AVAILABILITY IS BY ARRIVAL, NOT BY OWNER (the lead's B10166): read only here; F holds it.
    console.log(`EARLYPICK H OWNER: the table has the award the player's (owner You) +${Math.min(...mine)}..+${Math.max(...mine)} after the push; it is first offered to a hand, drawn where the world has it, +${Math.min(...waits)}..+${Math.max(...waits)}; stacks offered before they are drawn there: ${awardOf(rec).filter((m) => (m.early ?? 0) > 0).length} of ${awardOf(rec).length}`);
    console.log(`EARLYPICK H: the award is first offered drawn where the world has it +${Math.min(...waits)}..+${Math.max(...waits)} after the push; offered later than drawn there: ${late.length}${late.length ? " (" + late.join("; ") + ")" : ""}; his own lying stacks: ${ownTicks} stack-ticks, not offered: ${notOffered.length}${notOffered.length ? " (" + notOffered.join(", ") + ")" : ""}`);
    expect(late, "OFFERED LATER THAN IT IS DRAWN THERE").toEqual([]);
    expect(ownTicks, "his own lying stacks were read").toBeGreaterThan(0);
    expect(notOffered, "HIS OWN LYING STACK NOT OFFERED").toEqual([]);
  });
});
