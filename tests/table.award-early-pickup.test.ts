// THE WINNER'S HAND AND THE AWARD BEFORE IT IS SEEN TO ARRIVE (the lead's B10123, Dec 17, 2026: "whether, as a player
// who won, you can grab any stack while the visible cash is still in the pot, or miss it while your hand is on it. If
// yes, capture red reproduction first"). A REPRODUCTION, test only: no product line is changed with this file.
//
// What is known before it (tests/table.release-crossing, THE AWARD'S WORLD): the world has the stacks of a pushed pot
// off their places and at rest at the winner's long before the dealer's hand is drawn letting them go. Here the
// winner is the player and his hand is the hands unit's own, by the mouse (src/hands/sources/mouse.ts, tablePort).
// CONSTRUCTED: the deck (the player is dealt the winning hand), the pressed moves, the mouse's events. The night is
// played twice the same to the push (PASS ONE reads the places and ticks; the other passes aim by them).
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

type One = { id: string; nth: number; from: V3; to?: V3; touch?: number; letGo?: number; rest?: number; drawnLast?: number };
type Rec = {
  pushed: number;
  to: string[];
  /** the felt against the game on the push and at the end */
  counts: string[];
  award: One[];
  /** by tick from the push: [id, where it is drawn (null: where the world has it), where the world has it, part, heldBy] */
  rows: Map<number, { id: string; drawn: V3 | null; lies: V3; part: string; held: string | null; path: boolean }[]>;
  /** the player's hands by tick from the push: what each holds */
  holds: Map<number, [string | null, string | null]>;
  aimedAt: V3 | null;
  screen: [number, number] | null;
};
type Aim = { at: V3; moveAt: number; downAt: number; upAt: number } | null;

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
  const rec: Rec = { pushed: -1, to: [], counts: [], award: [], rows: new Map(), holds: new Map(), aimedAt: aim ? aim.at : null, screen: null };
  const award = new Map<string, One>();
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
    if (aim && rec.pushed >= 0) {
      const k = w.tick - rec.pushed;
      if (k === aim.moveAt) { rec.screen = mouse.screenOf(aim.at); if (rec.screen) mouse.push(w.tick, { type: "move", x: rec.screen[0], y: rec.screen[1] }); }
      if (k === aim.downAt) mouse.push(w.tick, { type: "down" });
      if (k === aim.upAt) mouse.push(w.tick, { type: "up" });
    }
    engine.step(1);
    const T = w.tick;
    for (const e of w.game.happenings) {
      const x = e as unknown as Record<string, unknown>;
      if (x.kind === "pot_pushed" && rec.pushed < 0) { rec.pushed = T; rec.to = (x.to as string[]).slice(); count("pot_pushed"); }
    }
    const row: NonNullable<ReturnType<Rec["rows"]["get"]>> = [];
    for (const t of w.things.list as Thing[]) {
      if (!t || t.kind !== "stack") continue;
      const d = t.data as Record<string, unknown>;
      if (rec.pushed >= 0 && d.mvKind === "pot" && typeof d.mvFirst === "number" && !award.has(t.id)) {
        award.set(t.id, { id: t.id, nth: Number(d.mvNth), from: was.get(t.id) ?? at3(t.p) });
      }
      const m = award.get(t.id);
      if (m) {
        if (m.touch === undefined && d.mvKind === "pot") { const s = stepsOnMove(w.things.list, t); if (s && !s.alone) { m.touch = s.steps.touch; m.letGo = s.steps.letGo; } }
        if (m.rest === undefined && T > rec.pushed + 1 && d.path !== true && t.where === "table") { m.rest = T; m.to = at3(t.p); }
        const drawn = t.where === "away" || t.heldBy !== null ? null : drawnOnMove(w, t, T);
        const seen = drawn && !drawn.hidden ? at3(drawn.p) : null;
        if (seen && far(seen, at3(t.p)) > 1e-6) m.drawnLast = T;
        row.push({ id: t.id, drawn: seen, lies: at3(t.p), part: drawn ? String(drawn.part) : "", held: t.heldBy, path: d.path === true });
      }
      was.set(t.id, at3(t.p));
    }
    if (rec.pushed >= 0) { rec.rows.set(T - rec.pushed, row); rec.holds.set(T - rec.pushed, [w.hands.left.holds, w.hands.right.holds]); }
  }
  count("the end");
  offSal();
  seated.leave();
  rec.award = [...award.values()].sort((a, b) => a.nth - b.nth);
  return rec;
};

const held = new Map<string, Promise<Rec>>();
const once = (name: string, f: () => Promise<Rec>): Promise<Rec> => { if (!held.has(name)) held.set(name, f()); return held.get(name)!; };
const first = (): Promise<Rec> => once("first", () => play(null));
/** The stack the world has at rest soonest, and the tick (from the push) to press on: two ticks after that rest. */
const targetOf = (rec: Rec) => {
  const t = rec.award.filter((m) => m.rest !== undefined && m.to !== undefined).sort((a, b) => a.rest! - b.rest!)[0]!;
  const k = t.rest! - rec.pushed + 2;
  const row = rec.rows.get(k)!.find((r) => r.id === t.id)!;
  return { t, k, row };
};
/** The first tick (from the push) either hand holds anything, and what. */
const firstHold = (rec: Rec): { k: number; id: string } | null => {
  for (const [k, [l, r]] of rec.holds) { const id = l ?? r; if (id) return { k, id }; }
  return null;
};

describe("the winner's hand and the award before it is seen to arrive (B10123)", () => {
  it("PASS ONE, no hand: the pot is pushed to the player; where the world has each stack and where it is drawn", async () => {
    const rec = await first();
    expect(rec.pushed, "the pot is pushed").toBeGreaterThan(0);
    expect(rec.to, "to the player").toEqual(["You"]);
    expect(rec.award.length, "stacks of the award").toBeGreaterThan(0);
    const { t, k, row } = targetOf(rec);
    const off = (x?: number): string => (x === undefined ? "never" : `+${x - rec.pushed}`);
    console.log(`EARLYPICK ONE: pushed ${rec.pushed} to ${rec.to.join()}; ${rec.award.length} stacks; ${rec.counts.join(" | ")}`);
    for (const m of rec.award) console.log(`EARLYPICK ONE ${short(m.id)} nth ${m.nth}: from ${mm(m.from)} to ${m.to ? mm(m.to) : "?"}; world at rest ${off(m.rest)}; hand at it ${off(m.touch)}, lets go ${off(m.letGo)}; last drawn off the world's place ${off(m.drawnLast)}`);
    console.log(`EARLYPICK ONE target ${short(t.id)} at +${k}: the world has it ${mm(row.lies)} (on a way: ${row.path}), drawn ${row.drawn ? mm(row.drawn) : "where the world has it"} (${row.part}), ${row.drawn ? (far(row.drawn, row.lies) * 1000).toFixed(1) : "0.0"} mm apart`);
    expect(row.path, "the world has it at rest").toBe(false);
    expect(row.drawn, "it is drawn off the world's place").not.toBeNull();
    expect(Object.fromEntries([...rec.holds].filter(([, h]) => h[0] || h[1])), "no hand holds anything").toEqual({});
  });

  it("A. HIS HAND AT THE EMPTY-LOOKING PLACE: he takes no stack of the award from where none is drawn", async () => {
    const one = await first();
    const { t, k, row } = targetOf(one);
    const rec = await once("world", () => play({ at: row.lies, moveAt: 2, downAt: k, upAt: 135 }));
    expect(rec.pushed, "the same night").toBe(one.pushed);
    const got = firstHold(rec);
    const then = got ? rec.rows.get(Math.max(1, got.k - 1))?.find((r) => r.id === got.id) : undefined;
    const ofAward = got ? rec.award.some((m) => m.id === got.id) : false;
    console.log(`EARLYPICK A: mouse to the world's place of ${short(t.id)} ${mm(row.lies)} (screen ${rec.screen ? rec.screen.map((x) => x.toFixed(3)).join() : "none"}), down at +${k}; ` +
      (got ? `his hand holds ${short(got.id)} from +${got.k} (of the award: ${ofAward}); the tick before it was drawn ${then?.drawn ? mm(then.drawn) : "where the world has it"} (${then?.part ?? ""}), the world had it ${then ? mm(then.lies) : "?"}, ${then?.drawn ? (far(then.drawn, then.lies) * 1000).toFixed(1) : "0.0"} mm apart; dealer's let go +${(one.award.find((m) => m.id === got.id)?.letGo ?? NaN) - one.pushed}` : "his hand holds nothing to +140") +
      `; ${rec.counts.join(" | ")}`);
    expect(rec.screen, "the place is on his screen").not.toBeNull();
    const early = got && ofAward && then?.drawn && far(then.drawn, then.lies) > 0.01 ? [`${short(got.id)} taken at +${got.k}, drawn ${(far(then.drawn, then.lies) * 1000).toFixed(1)} mm from his hand's place`] : [];
    expect(early, "TAKEN FROM WHERE IT IS NOT DRAWN").toEqual([]);
  });

  it("B. HIS HAND ON THE STACK AS DRAWN IN THE POT: what his hand finds there", async () => {
    const one = await first();
    const { t, k, row } = targetOf(one);
    const rec = await once("drawn", () => play({ at: row.drawn!, moveAt: 2, downAt: k, upAt: 135 }));
    expect(rec.pushed, "the same night").toBe(one.pushed);
    const got = firstHold(rec);
    console.log(`EARLYPICK B: mouse to where ${short(t.id)} is drawn ${mm(row.drawn!)} (screen ${rec.screen ? rec.screen.map((x) => x.toFixed(3)).join() : "none"}), down at +${k}; ` +
      (got ? `his hand holds ${short(got.id)} from +${got.k}` : "his hand holds nothing to +140") + `; ${rec.counts.join(" | ")}`);
    expect(rec.screen, "the place is on his screen").not.toBeNull();
    // READ, not asked: whether a stack still drawn in the pot under the dealer's push should be his to take is the lead's to say.
  });
});
