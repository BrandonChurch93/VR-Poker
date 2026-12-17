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
import type { Thing, World } from "../src/core/world";
import { freshDeck } from "../src/game/cards";
import type { Card } from "../src/game/events";
import type { PlayerInput } from "../src/game/game";
import { mouseHands } from "../src/hands/sources/mouse";
import { tablePort } from "../src/hands/table-port";
import { seatThree } from "../src/scenes/men/nightwrists.tool";
import { registerSalHandSteps } from "../src/scenes/sal/built/handsteps";
import { moneyOf, potOf, worthOf } from "../src/scenes/table/money";
import { drawnOnMove, stepsOnMove } from "../src/scenes/table/onmove";
import { halfOf, radiusOf } from "../src/scenes/table/things";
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
  /** THE PORT: ticks it is offered to a hand (tablePort.all) while it is not drawn where the world has it; the first and last such tick */
  early?: number; earlyFirst?: number; earlyLast?: number;
  /** THE PORT: the first tick it is offered at rest and drawn where the world has it */
  there?: number };
type Row = { id: string; key: string; drawn: V3 | null; lies: V3; part: string; held: string | null; path: boolean };
type Rec = {
  pushed: number;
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
  last: Map<string, { p: V3; where: string; held: string | null }>;
};
/** The mouse, by the night's own ticks: moved to the screen place of `at`, pressed, let up. */
type Aim = { at: V3; moveAt: number; downAt: number; upAt: number } | null;
const PUSHES = new Set(["pot", "ante", "bet", "call", "raise"]);

const play = async (aim: Aim): Promise<Rec> => {
  await readTheList();
  const mouse = mouseHands(config, tablePort);
  let press: PlayerInput | null = null;
  const set = makeSystems({ config, playerByHands: true, stackedDeck: () => WIN_H1 });
  const engine = createEngine({ seed: 7, mode: "live", config, systems: set.systems,
    source: { name: "mouse", at(tick: number, world: World) {
      const input = mouse.at(tick, world);
      if (press) input.presses.push("move:" + JSON.stringify(press));
      press = null;
      return input;
    } } as never });
  const w = engine.world as World;
  const seated = await seatThree("rough");
  const offSal = registerSalHandSteps(seated.men.Sal as never, config);
  const rec: Rec = { pushed: -1, to: [], counts: [], moves: [], rows: new Map(), own: new Map(), holds: new Map(), screen: null, inside: new Map(), heldIn: new Map(), last: new Map() };
  const moves = new Map<string, One>();
  const was = new Map<string, V3>();
  let pressedAt = -100;
  const count = (why: string): void => {
    const felt = [worthOf(moneyOf(w.things, "You")), worthOf(potOf(w.things))].join();
    const game = [w.game.view!.seats.You.stacks, w.game.view!.potStacks].join();
    rec.counts.push(`${why}: felt You,pot ${felt}; game ${game}`);
  };
  for (let i = 0; i < 20000 && !w.game.over && !(rec.pushed >= 0 && w.tick > rec.pushed + 140); i++) {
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
        if (m.touch === undefined) { const s = stepsOnMove(w.things.list, t); if (s && !s.alone) { m.touch = s.steps.touch; m.letGo = s.steps.letGo; } }
        if (m.rest === undefined && T > m.sent + 1 && d.path !== true && t.where === "table") { m.rest = T; m.to = at3(t.p); }
        const drawn = t.where === "away" || t.heldBy !== null ? null : drawnOnMove(w, t, T);
        const seen = drawn && !drawn.hidden ? at3(drawn.p) : null;
        if (seen && far(seen, at3(t.p)) > 1e-6) m.drawnLast = T;
        const notThere = drawn !== null && (drawn.hidden === true || (seen !== null && far(seen, at3(t.p)) > 0.001));
        if (offered.has(t.id) && notThere) { m.early = (m.early ?? 0) + 1; m.earlyFirst ??= T; m.earlyLast = T; }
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
      for (const h of w.things.list as Thing[]) {
        if (!h || h.kind !== "stack" || (h.heldBy !== "left" && h.heldBy !== "right")) continue;
        for (const y of lying) {
          if (!(Math.hypot(h.p[0] - y.p[0], h.p[2] - y.p[2]) < radiusOf(h) + radiusOf(y) - 0.0005 && Math.abs(h.p[1] - y.p[1]) < halfOf(h) + halfOf(y) - 0.0005)) continue;
          const d = drawnOnMove(w, y, T);
          const unseen = d !== null && (d.hidden === true || far(at3(d.p), at3(y.p)) > 0.001);
          const k = `${short(h.id)} in ${short(y.id)}`;
          const e = rec.heldIn.get(k) ?? { first: T, last: T, seen: 0, unseen: 0 };
          e.last = T;
          if (unseen) e.unseen++; else e.seen++;
          rec.heldIn.set(k, e);
        }
      }
    }
  }
  for (const t of w.things.list as Thing[]) if (t && t.kind === "stack") rec.last.set(t.id, { p: at3(t.p), where: t.where, held: t.heldBy });
  count("the end");
  offSal();
  seated.leave();
  rec.moves = [...moves.values()];
  return rec;
};

const held = new Map<string, Promise<Rec>>();
const once = (name: string, f: () => Promise<Rec>): Promise<Rec> => { if (!held.has(name)) held.set(name, f()); return held.get(name)!; };
const first = (): Promise<Rec> => once("first", () => play(null));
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

  // THE PORT ITSELF (tablePort.all, what any hand of the player's is offered: the mouse's and a tracked hand's alike;
  // no reach and no hand in it). Read on PASS ONE, every tick. F: the award. G: the men's own pushes. H: what must stay.
  const earlyRows = (list: One[]): string[] => list.filter((m) => (m.early ?? 0) > 0)
    .map((m) => `${m.kind} ${m.man} ${short(m.id)} sent ${m.sent}: offered ${m.early} ticks while not drawn there (+${m.earlyFirst! - m.sent}..+${m.earlyLast! - m.sent}; hand's let go +${(m.letGo ?? NaN) - m.sent})`);
  it("F. THE PORT, THE AWARD: no stack of the award is offered to a hand while it is not drawn where the world has it", async () => {
    const rec = await first();
    const rows = earlyRows(awardOf(rec));
    console.log(`EARLYPICK F: ${rows.length} of ${awardOf(rec).length} stacks of the award offered while not drawn there${rows.length ? ":\n  " + rows.join("\n  ") : ""}`);
    expect(rows, "OFFERED WHERE IT IS NOT DRAWN").toEqual([]);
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
    console.log(`EARLYPICK H: the award is first offered drawn where the world has it +${Math.min(...waits)}..+${Math.max(...waits)} after the push; offered later than drawn there: ${late.length}${late.length ? " (" + late.join("; ") + ")" : ""}; his own lying stacks: ${ownTicks} stack-ticks, not offered: ${notOffered.length}${notOffered.length ? " (" + notOffered.join(", ") + ")" : ""}`);
    expect(late, "OFFERED LATER THAN IT IS DRAWN THERE").toEqual([]);
    expect(ownTicks, "his own lying stacks were read").toBeGreaterThan(0);
    expect(notOffered, "HIS OWN LYING STACK NOT OFFERED").toEqual([]);
  });
});
