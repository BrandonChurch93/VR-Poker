// B8.01 and B9.07 (Vince): THE PLAYER'S HAND CLOSES ON VINCE'S CARDS, AND ON HIS MONEY (the lead's B8146, B8244).
// Played on the real engine and the real systems: night.later, seed 1987, the hands' own scripted take on Vince's
// middle card and on the top stack of his pile. Read: the shop's event, the line, his cards and his money through
// the run, and the arm of src/scenes/men/guardplay.ts (where his right index pad is while the line is spoken).
// Every reading is in ticks.
import { describe, expect, test } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { clockNumbers, config } from "../src/core/config";
import type { Inputs, InputSource, Thing, World } from "../src/core/world";
import { scriptedHands } from "../src/hands/sources/scripted";
import { tablePort } from "../src/hands/table-port";
import { isCard, spotOf } from "../src/scenes/table/cards";
import { isPastTheLine, moneyOf, potOf, stacksWorth } from "../src/scenes/table/money";
import { halfOf } from "../src/scenes/table/things";
import { GUARD_ARM, cardsTopOf, guardPoseAt, moneyTopOf } from "../src/scenes/men/guardplay";

const clock = clockNumbers(config);
const K = Math.round(clock.tickHz / clock.puppetStepHz);
const SEATS = ["You", "Sal", "Vince", "Donnie"] as const;
const PLAYED = 420;

// His cards as the shop's own row reads them (tests/shop.by-hands.test.ts, cardsGrabbed): by owner, on the table.
const rowOf = (world: World): Thing[] => world.things.list.filter((t) => isCard(t) && t.owner === "Vince" && t.where === "table" && spotOf(t) === "row").sort((a, b) => Number(a.data.slot) - Number(b.data.slot));
const topStackOf = (world: World): Thing => moneyOf(world.things, "Vince").filter((t) => t.kind === "stack" && !isPastTheLine([t.p[0], t.p[2]])).sort((a, b) => b.p[1] - a.p[1] || (a.id < b.id ? -1 : 1))[0];
const sum = (list: Thing[]) => list.reduce((a, t) => a + stacksWorth(t), 0);
const moneyNow = (world: World) => ({ table: [...SEATS.map((s) => sum(moneyOf(world.things, s))), sum(potOf(world.things))], game: [...SEATS.map((s) => world.game.view!.seats[s].stacks), world.game.view!.potStacks] });

/** The most ticks waited for the first deal to lie at rest, the night playing the player's part itself (B8.01 only). */
const DEAL_WAIT = 3000;
const play = (pick: (world: World) => Thing | undefined, lineId: string, dealt = false) => {
  const n = startNight({ preset: "night.later", seed: 1987 });
  const world = n.engine.world as World;
  const hands = scriptedHands(config, tablePort, n.engine.ctx.random, []);
  n.setSource({ name: "scripted", gripBlend: 1, at: (tick: number, w: Readonly<World>): Inputs => (hands as unknown as { at(tick: number, w: Readonly<World>): Inputs }).at(tick, w) } as unknown as InputSource);
  n.engine.step(30);
  // B8.01: the night plays the player's part itself until the first deal lies at rest (as tests/shop.by-hands, nightDealt).
  let waited = 0;
  if (dealt) {
    world.hands.autoplay = true;
    for (;;) {
      const cards = world.things.list.filter((x) => x.kind === "card" && x.owner !== null && x.where !== "away");
      if (cards.length >= 20 && cards.every((c) => c.where === "table" && c.asleep)) break;
      if (waited >= DEAL_WAIT) throw new Error(`the first deal did not lie at rest in ${waited} ticks`);
      n.engine.step(1);
      waited += 1;
    }
    world.hands.autoplay = false;
  }
  const thing = pick(world)!;
  const id = thing.id;
  const cardsWere = rowOf(world).map((t) => ({ id: t.id, p: [...t.p], faceUp: t.data.faceUp === true }));
  const before = moneyNow(world);
  hands.add([{ do: "take", hand: "left", thing: id }, { do: "rest", hand: "left" }]);
  const from = world.tick;
  const eventsBefore = n.set.shop.dispatchedEvents().length;
  const lines: { at: number; id: string; speaker: string; end: number }[] = [];
  const rows: { at: number; what: string; on: unknown; id: string }[] = [];
  const moves: { at: number; action: string; why: unknown }[] = [];
  const arm: { at: number; share: number; pad: number[]; want: number[] | null; id: string }[] = [];
  let cardsMoved = 0;
  let heldByPlayer = 0;
  let last = "";
  for (let i = 0; i < PLAYED; i++) {
    n.engine.step(1);
    const at = world.tick - from;
    for (const l of world.talk.started) lines.push({ at, id: l.lineId, speaker: l.speaker, end: l.endTick - from });
    for (const h of world.things.happened) if (h.what === "grabbed" || h.id === id) rows.push({ at, what: h.what, on: h.on, id: h.id });
    const v = world.men.Vince;
    const now = `${v.action}@${v.actionSince}`;
    if (now !== last) {
      moves.push({ at, action: String(v.action), why: v.args?.[0] });
      last = now;
    }
    const row = rowOf(world);
    for (const c of cardsWere) {
      const t = row.find((x) => x.id === c.id);
      if (!t || Math.hypot(t.p[0] - c.p[0], t.p[1] - c.p[1], t.p[2] - c.p[2]) > 1e-6 || (t.data.faceUp === true) !== c.faceUp) cardsMoved += 1;
    }
    const t = world.things.list.find((x) => x.id === id)!;
    if (t.heldBy !== null) heldByPlayer += 1;
    const pose = guardPoseAt(world, "Vince", world.tick, K);
    // The place the test reads for itself: the middle of his row at its top, or the top of his top stack.
    const want = lineId === "B8.01" ? (() => { const r = rowOf(world); return r.length ? [r.reduce((a, c) => a + c.p[0], 0) / r.length, Math.max(...r.map((c) => c.p[1] + halfOf(c))), r.reduce((a, c) => a + c.p[2], 0) / r.length] : null; })() : (() => { const s = topStackOf(world); return s ? [s.p[0], s.p[1] + halfOf(s), s.p[2]] : null; })();
    if (pose) arm.push({ at, share: pose.R.share, pad: [...pose.R.at], want, id: pose.id });
  }
  const events = n.set.shop.dispatchedEvents().slice(eventsBefore).map((e) => e.event);
  return { world, id, waited, before, after: moneyNow(world), events, lines, rows, moves, arm, cardsMoved, heldByPlayer, cardsWere, line: lines.find((l) => l.id === lineId) };
};

const armRows = (name: string, run: ReturnType<typeof play>, lineId: string) => {
  test(`${name}: the arm comes with the line's start, the pad is on the place within the in steps, stays on it, goes back before the line's end, and no pose is given outside the line`, () => {
    const line = run.line!;
    const first = run.arm[0];
    const last = run.arm[run.arm.length - 1];
    const full = run.arm.filter((a) => a.share === 1);
    const off = Math.max(...run.arm.map((a) => (a.want ? Math.hypot(a.pad[0] - a.want[0], a.pad[1] - a.want[1], a.pad[2] - a.want[2]) : Infinity)));
    console.log(`MEASURED ${lineId} arm: the line +${line.at} to +${line.end}; poses +${first?.at} to +${last?.at}; share 1 from +${full[0]?.at} to +${full[full.length - 1]?.at}; the pad's greatest distance from the place the test reads: ${(off * 1000).toFixed(2)} mm; the pad at ${first?.pad.map((v) => v.toFixed(3)).join("/")}`);
    expect(first, "a pose").toBeDefined();
    expect(first.id).toBe(lineId);
    // The world's tick is one past the line's start on the step the talk starts it.
    expect(first.at - line.at).toBeGreaterThanOrEqual(0);
    expect(first.at - line.at).toBeLessThanOrEqual(1);
    expect(full[0].at - line.at).toBeLessThanOrEqual(GUARD_ARM.inSteps * K);
    expect(off).toBeLessThan(0.001);
    expect(last.at).toBeLessThan(line.end + 1);
    expect(run.arm.length).toBe(last.at - first.at + 1);
    let fell = false;
    for (let i = 1; i < run.arm.length; i++) {
      const d = run.arm[i].share - run.arm[i - 1].share;
      if (d < 0) fell = true;
      if (fell) expect(d, `+${run.arm[i].at}`).toBeLessThanOrEqual(0);
    }
    expect(last.share).toBeLessThan(0.2);
  });
};

describe("B8.01: the player's hand closes on Vince's middle card", () => {
  // The middle one as the shop's own row picks it (the list's order, not the slot's).
  const run = play((w) => {
    const cards = w.things.list.filter((x) => x.kind === "card" && x.owner === "Vince" && x.where === "table");
    return cards[Math.floor(cards.length / 2)];
  }, "B8.01", true);
  test("the shop says hands.grab.cards.vince once, Vince says B8.01 once; his five cards lay face down before the reach and the card is never in the player's hand", () => {
    console.log(`MEASURED B8.01: card ${run.id}, taken ${run.waited} ticks after the night's 30th; the shop's events ${run.events.join(", ")}; lines ${run.lines.map((l) => `+${l.at} ${l.id} ${l.speaker}`).join(", ")}; Vince's moves ${run.moves.map((m) => `+${m.at} ${m.action}${m.why ? ` [${m.why}]` : ""}`).join(", ")}; ticks a card of his was moved or turned: ${run.cardsMoved}; ticks in the player's hand: ${run.heldByPlayer}`);
    expect(run.cardsWere.length).toBe(5);
    expect(run.cardsWere.every((c) => !c.faceUp)).toBe(true);
    expect(run.events.filter((e) => e === "hands.grab.cards.vince").length).toBe(1);
    expect(run.lines.filter((l) => l.id === "B8.01").map((l) => l.speaker)).toEqual(["Vince"]);
    // The night goes on after the reach (his own moves take his cards up): how often a card of his was not where it lay is printed, not asked.
    expect(run.heldByPlayer).toBe(0);
    expect(run.after.table).toEqual(run.after.game);
  });
  armRows("B8.01", run, "B8.01");
  test.todo("B8.01 \"turns them face down\": with his cards in his row they are face down before the reach (MEASURED above); the case where he holds his fan and the player leans to it is not played here: no row of the table turns a held fan down for it");
  test.todo("B8.01 on Vince's bones: guardPoseAt is not called by the men's drawing in this tree (the call is the lead's, in lineplay.ts)");
});

describe("B9.07: the player's hand closes on the top stack of Vince's pile", () => {
  const run = play((w) => topStackOf(w), "B9.07");
  test("the table writes the grab on Vince, the shop says hands.grab.money.vince once, Vince says B9.07 once, and no money changes seats: the table is the game's count before and after", () => {
    console.log(`MEASURED B9.07: stack ${run.id}; rows ${run.rows.map((r) => `+${r.at} ${r.what} on ${r.on}`).join(", ")}; the shop's events ${run.events.join(", ")}; lines ${run.lines.map((l) => `+${l.at} ${l.id} ${l.speaker}`).join(", ")}; Vince's moves ${run.moves.map((m) => `+${m.at} ${m.action}${m.why ? ` [${m.why}]` : ""}`).join(", ")}; money You/Sal/Vince/Donnie/pot before ${run.before.table} after ${run.after.table}, the game ${run.after.game}; ticks in the player's hand: ${run.heldByPlayer}`);
    expect(run.rows.some((r) => r.what === "grabbed" && r.on === "Vince")).toBe(true);
    expect(run.events.filter((e) => e === "hands.grab.money.vince").length).toBe(1);
    expect(run.lines.filter((l) => l.id === "B9.07").map((l) => l.speaker)).toEqual(["Vince"]);
    expect(run.before.table).toEqual(run.before.game);
    expect(run.after.table).toEqual(run.after.game);
    expect(run.heldByPlayer).toBe(0);
    const stack = run.world.things.list.find((t) => t.id === run.id)!;
    expect(stack.owner === "Vince" || stack.owner === null).toBe(true);
  });
  armRows("B9.07", run, "B9.07");
  test.todo("B9.07 on Vince's bones: guardPoseAt is not called by the men's drawing in this tree (the call is the lead's, in lineplay.ts)");
});

describe("the two places alone", () => {
  test("no pose for Sal or Donnie, none with no line spoken, none with no things; the places are null where nothing lies", () => {
    const n = startNight({ preset: "night.later", seed: 1987 });
    const world = n.engine.world as World;
    n.engine.step(30);
    expect(guardPoseAt(world, "Vince", world.tick, K)).toBeNull();
    const said = { ...world, talk: { ...world.talk, speaking: [{ lineId: "B9.07", speaker: "Vince", what: "line", startTick: world.tick - K, endTick: world.tick + 40 * K, cutTick: null, momentId: null }] } } as unknown as World;
    expect(guardPoseAt(said, "Vince", world.tick, K)).not.toBeNull();
    expect(guardPoseAt(said, "Sal", world.tick, K)).toBeNull();
    expect(guardPoseAt(said, "Donnie", world.tick, K)).toBeNull();
    expect(guardPoseAt({ talk: said.talk }, "Vince", world.tick, K)).toBeNull();
    // A cut line ends at its cut.
    const cut = { ...said, talk: { ...said.talk, speaking: [{ ...said.talk.speaking[0], cutTick: world.tick }] } } as unknown as World;
    expect(guardPoseAt(cut, "Vince", world.tick, K)).toBeNull();
    const none = { list: [], happened: [] } as unknown as World["things"];
    expect(moneyTopOf(none, "Vince")).toBeNull();
    expect(cardsTopOf(none, "Vince")).toBeNull();
  });
});
