// SAL'S NUDGE AND HIS ANSWER TO A THING DONE TO HIM (the lead's B12221, Dec 18, 2026: "A nudge gesture is a
// reaction, not a move in the game. It must not interrupt a physical answer. Poker must never wait; do not alter
// the timing or words of the nudge line itself ... discard a nudge gesture during an answer, keep a pending
// physical response arriving during the gesture until free, avoid replay ... plus positive control for an
// ordinary nudge").
//
// The night: night.later, seed 1987, and the player never antes, so the game's own `nudge_due` comes (the
// reminder to ante) and Sal, the dealer, nudges. NOT BY HANDS: the thing is done by the game's own move
// {"do":"thing"} so that it lands on a step chosen from what Sal is doing. No tick is written here: the steps
// are read from the same night with no thing done (played once, kept), or from what Sal is doing on the step.
// The thing is a cracker, which Sal has no words for, so every line of the night and every happening of the game
// can be held tick for tick against the night with no thing done.
import { describe, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import type { Inputs, InputSource, World } from "../src/core/world";
import { scriptedHands } from "../src/hands/sources/scripted";
import { tablePort } from "../src/hands/table-port";
import { safeActionOf } from "../src/scenes/sal/puppet/actions";

type Act = { action: string; kind: string; since: number; until: number; of: string | null };
type Played = { acts: Act[]; dues: number[]; game: string[]; lines: string[]; done: number[]; last: number };
type Seen = { world: World; acts: Act[]; dues: number[]; done: number[] };

const k = config.clock.tickHz / config.clock.puppetStepHz;
const THING = "use.firecrackers.single.sal";
const PRESS = `move:${JSON.stringify({ do: "thing", name: THING, man: "Sal" })}`;
/** Ticks played after the second nudge_due of the night. */
const AFTER = 5 * config.clock.tickHz;

const play = (ask: (s: Seen) => boolean): Played => {
  const night = startNight({ preset: "night.later", seed: 1987 });
  const world = night.engine.world as World;
  const extra: string[] = [];
  // The hands lie still (the scripted hands with no step asked); the only press of the night is the thing's.
  const hands = scriptedHands(config, tablePort, night.engine.ctx.random, []);
  night.setSource({
    name: "scripted",
    gripBlend: 1,
    at(tick: number, w: Readonly<World>): Inputs {
      const inputs = (hands as unknown as { at(tick: number, w: Readonly<World>): Inputs }).at(tick, w);
      if (extra.length > 0) inputs.presses.push(...extra.splice(0, extra.length));
      return inputs;
    },
  } as unknown as InputSource);
  const out: Played = { acts: [], dues: [], game: [], lines: [], done: [], last: 0 };
  const seen: Seen = { world, acts: out.acts, dues: out.dues, done: out.done };
  const lines = new Map<string, string>();
  let going = "";
  for (let i = 0; i < 20_000 && !(out.dues.length >= 2 && world.tick > out.dues[1]! + AFTER); i++) {
    if (out.done.length === 0 && ask(seen)) { extra.push(PRESS); out.done.push(world.tick); }
    night.engine.step(1);
    for (const h of world.game.happenings as unknown as { kind: string; tick: number; seat?: string; move?: string }[]) {
      if (h.kind === "nudge_due") out.dues.push(h.tick);
      if (h.kind !== "thing_done" && h.kind !== "line_said") out.game.push(`${h.tick} ${h.kind}${h.seat ? " " + h.seat : ""}${h.move ? " " + h.move : ""}`);
    }
    for (const l of world.talk.speaking as unknown as { speaker: string; lineId: string; startTick: number; endTick: number; cutTick: number | null }[]) lines.set(`${l.speaker} ${l.lineId}@${l.startTick}`, `${l.speaker} ${l.lineId}@${l.startTick}:${l.endTick}${l.cutTick === null ? "" : " cut " + l.cutTick}`);
    const m = world.men.Sal as unknown as { action: string; actionSince: number; actionUntil: number; args?: (string | number)[] };
    const id = `${m.action}@${m.actionSince}`;
    if (going !== id) out.acts.push({ action: m.action, kind: safeActionOf(m.action).kind, since: m.actionSince, until: m.actionUntil, of: typeof m.args?.[0] === "string" && m.args[0].includes(".") ? m.args[0] : null });
    going = id;
    out.last = world.tick;
  }
  out.lines = [...lines.values()];
  return out;
};

let QUIET: Played | null = null;
const quiet = (): Played => (QUIET ??= play(() => false));
const nudges = (p: Played): Act[] => p.acts.filter(a => a.action === "nudge");
const answers = (p: Played): Act[] => p.acts.filter(a => a.of === THING);
/** What of his begins inside the action, before its end. */
const cutBy = (p: Played, a: Act): Act | null => p.acts.find(x => x.since > a.since && x.since < a.until) ?? null;
const show = (title: string, p: Played): void => {
  const from = (p.dues[0] ?? 0) - 40 * k;
  console.log(`MEASURED ${title}: nudge_due ${p.dues.join(", ")}; thing asked ${p.done.join(", ") || "never"}; Sal from ${from}: ${p.acts.filter(a => a.since >= from).map(a => `${a.action}${a.of ? "(" + a.of + ")" : ""} ${a.since}-${a.until} ${a.kind}`).join(", ")}; his lines: ${p.lines.filter(l => l.startsWith("Sal ")).join(", ")}; played to ${p.last}`);
};
/** Poker never waits, and no line is moved: every happening of the game and every line of the night is the
 *  quiet night's, on its tick, with its length. */
const gameAndLinesAsQuiet = (p: Played): void => {
  const q = quiet();
  expect(p.dues, "the game's nudge_due come on the quiet night's ticks").toEqual(q.dues);
  expect(p.game, "every happening of the game is the quiet night's, on its tick: nothing of the poker waits").toEqual(q.game);
  expect(p.lines, "every line of the night, the reminders among them, is the quiet night's: its row, its first tick, its last").toEqual(q.lines);
  expect(p.acts.filter(a => a.kind === "game").map(a => `${a.since} ${a.action}`), "his actions of the game are the quiet night's, each on its tick").toEqual(q.acts.filter(a => a.kind === "game").map(a => `${a.since} ${a.action}`));
};

describe("Sal's nudge and his answer to a thing done to him (the game's own thing move; the player never antes)", () => {
  it("CONTROL, an ordinary nudge: with no thing done, each nudge_due of the game begins one nudge of his on his next puppet step, played whole", () => {
    const q = quiet();
    show("CONTROL", q);
    expect(q.dues.length, "the game's nudge_due came at least twice").toBeGreaterThanOrEqual(2);
    expect(nudges(q).length, "one nudge of his for each").toBe(q.dues.length);
    q.dues.forEach((due, i) => {
      const n = nudges(q)[i]!;
      expect(n.since - due, `nudge ${i + 1} begins on the puppet step after the game's word (${due})`).toBeGreaterThan(0);
      expect(n.since - due).toBeLessThanOrEqual(k);
      expect(n.kind, "it is a reaction").toBe("react");
      expect(cutBy(q, n), `nothing of his begins inside nudge ${i + 1}`).toBeNull();
    });
    expect(q.lines.filter(l => l.startsWith("Sal A1.1")).length, "and the reminder is said (the talk's line)").toBeGreaterThanOrEqual(1);
  }, 120_000);

  it("A NUDGE DUE IN AN ANSWER: the thing done shortly before the first nudge_due, so his answer is going when it comes: the answer is whole, that nudge is never begun, the next nudge comes on its own tick; the poker and every line are the quiet night's", () => {
    const q = quiet();
    // Asked two puppet steps before the game's first nudge_due of the quiet night (read from it, not written).
    const p = play(s => s.world.tick >= q.dues[0]! - 2 * k);
    show("A NUDGE DUE IN AN ANSWER", p);
    expect(p.done.length).toBe(1);
    const his = answers(p);
    expect(his.length, "one answer to the thing").toBe(1);
    const a = his[0]!;
    expect([a.since <= p.dues[0]!, a.until > p.dues[0]! + k], "the answer was going when the nudge came due, and on the step after").toEqual([true, true]);
    expect(cutBy(p, a), "nothing of his begins inside the answer").toBeNull();
    expect(nudges(p).filter(n => n.since < q.dues[1]!).map(n => n.since), "no nudge of his before the game's second nudge_due: the first is not begun late").toEqual([]);
    expect(nudges(p).map(n => n.since), "the later nudges are the quiet night's, each on its tick").toEqual(nudges(q).slice(1).map(n => n.since));
    gameAndLinesAsQuiet(p);
  }, 120_000);

  it("A THING IN THE NUDGE: the thing done in the middle of his first nudge: the nudge is whole, his answer begins on the step it ends, once, and is whole; the poker and every line are the quiet night's", () => {
    const q = quiet();
    const p = play(s => {
      const m = s.world.men.Sal as unknown as { action: string; actionSince: number; actionUntil: number };
      return m.action === "nudge" && s.world.tick >= Math.floor((m.actionSince + m.actionUntil) / 2) && s.world.tick < m.actionUntil;
    });
    show("A THING IN THE NUDGE", p);
    expect(p.done.length).toBe(1);
    const n = nudges(p)[0]!;
    expect([p.done[0]! > n.since, p.done[0]! < n.until], "the thing was done inside his first nudge").toEqual([true, true]);
    expect(cutBy(p, n), "nothing of his begins inside the nudge").toBeNull();
    expect(nudges(p).map(x => `${x.since}-${x.until}`), "his nudges are the quiet night's, each on its tick, each of its length").toEqual(nudges(q).map(x => `${x.since}-${x.until}`));
    const his = answers(p);
    expect(his.length, "one answer to the thing").toBe(1);
    expect(his[0]!.since, "it begins on the step the nudge ends").toBe(n.until);
    expect(cutBy(p, his[0]!), "nothing of his begins inside the answer").toBeNull();
    gameAndLinesAsQuiet(p);
  }, 120_000);
});
