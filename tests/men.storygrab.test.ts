// Close the player's hand on each neighbour's cards, money or glass. Track both
// the real table and the right hand independently of the delayed or absent line.
// Every reading is in ticks.
import { describe, expect, test } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { clockNumbers, config } from "../src/core/config";
import type { Inputs, InputSource, Thing, World } from "../src/core/world";
import { knownNextTick } from "../src/scenes/men/known";
import { gestureAt } from "../src/scenes/men/gesture";
import { directionFor } from "../src/scenes/men/physicals";
import { qTurn } from "../src/scenes/table/kinds";
import { scriptedHands } from "../src/hands/sources/scripted";
import { tablePort } from "../src/hands/table-port";
import { isCard, spotOf } from "../src/scenes/table/cards";
import { fanAimIn } from "../src/scenes/table/fanhold";
import { isPastTheLine, moneyOf, potOf, stacksWorth } from "../src/scenes/table/money";
import { halfOf } from "../src/scenes/table/things";
import { cardsTopOf, guardPoseAt, moneyTopOf } from "../src/scenes/men/guardplay";
import { gestureFree, stepGesture } from "../src/scenes/men/gesture";
import { guardBones } from "./helpers/guardbones";

const clock = clockNumbers(config);
const K = Math.round(clock.tickHz / clock.puppetStepHz);
const SEATS = ["You", "Sal", "Vince", "Donnie"] as const;
const PLAYED = 420;

// His cards as the shop's own row reads them (tests/shop.by-hands.test.ts, cardsGrabbed): by owner, on the table.
type Neighbour = "Vince" | "Donnie";
const rowOf = (world: World, man: Neighbour): Thing[] => world.things.list.filter((t) => isCard(t) && t.owner === man && t.where === "table" && spotOf(t) === "row").sort((a, b) => Number(a.data.slot) - Number(b.data.slot));
const topStackOf = (world: World, man: Neighbour = "Vince"): Thing => moneyOf(world.things, man).filter((t) => t.kind === "stack" && !isPastTheLine([t.p[0], t.p[2]])).sort((a, b) => b.p[1] - a.p[1] || (a.id < b.id ? -1 : 1))[0];
const sum = (list: Thing[]) => list.reduce((a, t) => a + stacksWorth(t), 0);
const moneyNow = (world: World) => ({ table: [...SEATS.map((s) => sum(moneyOf(world.things, s))), sum(potOf(world.things))], game: [...SEATS.map((s) => world.game.view!.seats[s].stacks), world.game.view!.potStacks] });

/** The most ticks waited for the first deal to lie at rest, the night playing the player's part itself (B8.01 only). */
const DEAL_WAIT = 3000;
const play = (pick: (world: World) => Thing | undefined, lineId: string, dealt = false, man: Neighbour = "Vince", mute = false, control?: "no grab" | "no guard") => {
  const n = startNight({ preset: "night.later", seed: 1987 });
  const world = n.engine.world as World;
  const bones = guardBones(lineId, K, man);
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
  const cardsWere = rowOf(world, man).map((t) => ({ id: t.id, p: [...t.p], faceUp: t.data.faceUp === true }));
  const before = moneyNow(world);
  if (control !== "no grab") hands.add([{ do: "take", hand: "left", thing: id }, { do: "rest", hand: "left" }]);
  const from = world.tick;
  const eventsBefore = n.set.shop.dispatchedEvents().length;
  const lines: { at: number; id: string; speaker: string; end: number }[] = [];
  const rows: { at: number; what: string; on: unknown; id: string }[] = [];
  const moves: { at: number; action: string; why: unknown }[] = [];
  const paid: { tick: number; seat: string; stacks: number; dollars: number; allIn: boolean }[] = [];
  const arm: { at: number; share: number; pad: number[]; want: number[] | null; id: string }[] = [];
  let cardsMoved = 0;
  let heldByPlayer = 0;
  let freeAt: number | undefined;
  let stamp: number | undefined;
  let heard = 0;
  const starts = new Set<number>();
  let last = "";
  for (let i = 0; i < PLAYED; i++) {
    if (control === "no guard") {
      // Keep the receipt, the look, the talk and the poker untouched.
      // Remove only the physical reply, including its pending start.
      const s = world.men[man];
      if (s.gesture?.id === lineId) delete s.gesture;
      if (s.replies) s.replies.waiting = s.replies.waiting.filter(g => g.id !== lineId);
    }
    if (mute) {
      world.talk.coming = world.talk.coming.filter(l => l.lineId !== lineId);
      world.talk.speaking = world.talk.speaking.filter(l => l.lineId !== lineId);
    }
    n.engine.step(1);
    const at = world.tick - from;
    for (const e of world.game.happenings) if (e.kind === "ante_paid") {
      const { tick, seat, stacks, dollars, allIn } = e;
      paid.push({ tick, seat, stacks, dollars, allIn });
    }
    for (const l of world.talk.started) lines.push({ at, id: l.lineId, speaker: l.speaker, end: l.endTick - from });
    for (const h of world.things.happened) if (h.what === "grabbed" || h.id === id) rows.push({ at, what: h.what, on: h.on, id: h.id });
    const v = world.men[man];
    if (v.lineId === lineId) ++heard;
    for (const e of world.game.happenings) if (e.kind === "thing_done" && e.man === man && directionFor(e.name) === lineId) stamp = e.happenedTick;
    const played = gestureAt(v, world.tick, K);
    if (played?.id === lineId) starts.add(v.gesture!.since!);
    // The puppet steps at the END of a tick. Reading tick - 1 can
    // mistake a wager already in the inbox for a free wrist.
    const T = world.tick;
    if (stamp != null && freeAt == null && T % K === 0 && gestureFree(v, T) &&
        !v.counter && !v.catchMotion && !v.homing && !v.dip && !v.inbox.some(r => r.must) &&
        !world.things.peanutActs?.some(a => a.man === man) && !world.shop.dartHeld?.some(d => d.man === man)) {
      const span = gestureAt({ ...v, gesture: { id: lineId, cue: stamp, since: T, until: T + 96 * K } }, T, K)!;
      if (T + K * (span.rise + span.hold + span.fall) <= knownNextTick(world, man, v, T, clock.tickHz, false, true)) freeAt = T - from;
    }
    const now = `${v.action}@${v.actionSince}`;
    if (now !== last) {
      moves.push({ at, action: String(v.action), why: v.args?.[0] });
      last = now;
    }
    const row = rowOf(world, man);
    for (const c of cardsWere) {
      const t = row.find((x) => x.id === c.id);
      if (!t || Math.hypot(t.p[0] - c.p[0], t.p[1] - c.p[1], t.p[2] - c.p[2]) > 1e-6 || (t.data.faceUp === true) !== c.faceUp) cardsMoved += 1;
    }
    const t = world.things.list.find((x) => x.id === id)!;
    if (t.heldBy !== null) heldByPlayer += 1;
    const pose = guardPoseAt(world, man, world.tick, K);
    if (!mute && !control) bones.step(world, pose);
    // Measure against the hand's actual visible place, including a
    // five-card fan raised after the player's fingers closed on the row.
    const want = (() => {
      if (dealt) {
        const fan = world.things.list.filter(c => isCard(c) && c.owner === man && c.where === "man" &&
          spotOf(c) === "fan" && !c.heldBy && !c.data.path).sort((a, b) => Number(a.data.slot) - Number(b.data.slot));
        if (fan.length) {
          const middle = fanAimIn(world, world.tick)(fan[Math.floor(fan.length / 2)]!);
          if (!middle) return null;
          return [middle[0] + (man === "Donnie" ? -0.022 : 0.022), middle[1] + 0.015, middle[2]];
        }
      }
      if (dealt) return row.length ? [row.reduce((a, c) => a + c.p[0], 0) / row.length, Math.max(...row.map(c => c.p[1] + halfOf(c))), row.reduce((a, c) => a + c.p[2], 0) / row.length] : null;
      if (t.kind === "glass") {
        const rim = qTurn(t.q, [man === "Vince" ? -0.029 : 0.029, 0.046, 0]);
        return t.p.map((v, i) => v + rim[i]!);
      }
      const stack = topStackOf(world, man);
      return stack ? [stack.p[0], stack.p[1] + halfOf(stack), stack.p[2]] : null;
    })();
    if (pose) arm.push({ at, share: pose.R.share, pad: [...pose.R.at], want, id: pose.id });
  }
  const events = n.set.shop.dispatchedEvents().slice(eventsBefore).map((e) => e.event);
  return { world, id, waited, before, after: moneyNow(world), events, lines, rows, moves, paid, arm, cardsMoved, heldByPlayer, cardsWere, line: lines.find((l) => l.id === lineId), bones, freeAt, starts, stamp, from, heard };
};

const anteRows = (man: Neighbour, id: string, run: ReturnType<typeof play>) => {
  test(man + ": the grab changes no ante or pile, and the guard adds no wait beyond the talk", () => {
    const pick = (w: World) => topStackOf(w, man);
    const alone = play(pick, id, false, man, false, "no grab");
    const words = play(pick, id, false, man, false, "no guard");
    const receipts = (r: typeof run) => r.paid.map(({ tick: _, ...payment }) => payment);
    console.log("MEASURED ante", man, JSON.stringify({ alone: alone.paid, words: words.paid, guarded: run.paid, after: run.after }));
    expect(alone.events.some(e => e.startsWith("hands.grab."))).toBe(false);
    expect(alone.paid.map(e => e.seat).sort()).toEqual(["Donnie", "Sal", "Vince"]);
    expect(alone.after.table).toEqual([20, 19, 19, 19, 3]);
    expect(run.before).toEqual(alone.before);
    expect(receipts(run)).toEqual(receipts(alone));
    expect(run.after).toEqual(alone.after);
    expect(words.events).toEqual(run.events);
    expect(words.line).toEqual(run.line);
    expect(words.arm).toHaveLength(0);
    expect(run.paid).toEqual(words.paid);
    expect(run.after).toEqual(words.after);
    expect(run.arm.at(-1)!.at + run.from).toBeLessThan(run.paid.find(e => e.seat === man)!.tick);
  }, 60_000);
};

const armRows = (name: string, run: ReturnType<typeof play>, lineId: string) => {
  test(`${name}: start from rest on the first free body step, touch and recover exactly once regardless of speech`, () => {
    const line = run.line;
    const first = run.arm[0];
    const last = run.arm[run.arm.length - 1];
    const full = run.arm.filter((a) => a.share === 1);
    const off = Math.max(...run.arm.map((a) => (a.want ? Math.hypot(a.pad[0] - a.want[0], a.pad[1] - a.want[1], a.pad[2] - a.want[2]) : Infinity)));
    console.log(`MEASURED ${lineId}: words ${line?.at ?? "none"}; first free +${run.freeAt}; poses +${first?.at} to +${last?.at}; full +${full[0]?.at} to +${full.at(-1)?.at}; error ${(off * 1000).toFixed(2)} mm`);
    expect(first, "a pose").toBeDefined();
    expect(first.id).toBe(lineId);
    expect(run.freeAt).toBeDefined();
    expect(run.stamp).toBeDefined();
    expect(first.at + run.from).toBeGreaterThan(run.stamp!);
    expect([...run.starts]).toEqual([run.from + run.freeAt!]);
    expect(first.at - run.freeAt!).toBe(K);
    expect(first.share).toBeLessThan(0.1);
    if (line) expect(full[0].at).toBeLessThan(line.end);
    expect(full.length).toBeGreaterThanOrEqual(3 * K);
    expect(off).toBeLessThan(0.001);
    expect(last.at - full[full.length - 1].at).toBeLessThanOrEqual((lineId === "B8.06" ? 14 : lineId === "B8.01" || lineId === "B9.07" ? 11 : 12) * K);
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
  // A grip on the actual held fan and the way it goes down are in table.private.
  test("a muted line does not change his physical reply", () => {
    const silent = play(w => w.things.list.find(t => t.id === run.id), "B8.01", true, "Vince", true);
    expect(silent.heard).toBe(0);
    expect(silent.arm).toEqual(run.arm);
    expect(silent.heldByPlayer).toBe(0);
  }, 60_000);
  run.bones.check();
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
  anteRows("Vince", "B9.07", run);
  run.bones.check();
});

for (const [man, kind, id] of [
  ["Donnie", "cards", "B8.06"], ["Donnie", "money", "B9.11"],
  ["Vince", "glass", "glass.vince"], ["Donnie", "glass", "glass.donnie"],
] as const) describe(man + " protects his " + kind, () => {
  const pick = (w: World) => kind === "cards" ? rowOf(w, man)[2] :
    kind === "money" ? topStackOf(w, man) : w.things.list.find(t => t.id === "glass." + man);
  const run = play(pick, id, kind === "cards", man);
  test("one touch, no theft, no change to the bet or invented speech", () => {
    expect(run.events.filter(e => e === "hands.grab." + kind + "." + man.toLowerCase())).toHaveLength(1);
    expect(run.heldByPlayer).toBe(0);
    expect(run.lines.filter(l => l.id === id).map(l => l.speaker)).toEqual(kind === "glass" ? [] : [man]);
    expect(run.before.table).toEqual(run.before.game);
    expect(run.after.table).toEqual(run.after.game);
    if (kind === "cards") expect(run.cardsWere).toHaveLength(5);
  });
  if (kind !== "glass") test("delayed or muted speech still gives a single identical reach", () => {
    const silent = play(pick, id, kind === "cards", man, true);
    expect(silent.heard).toBe(0);
    expect(silent.arm).toEqual(run.arm);
    expect(silent.heldByPlayer).toBe(0);
  }, 60_000);
  armRows(man + " " + kind, run, id);
  if (kind === "money") anteRows(man, id, run);
  run.bones.check();
});

describe("the two places alone", () => {
  test("no pose for Sal or Donnie, none with no line spoken, none with no things; the places are null where nothing lies", () => {
    const n = startNight({ preset: "night.later", seed: 1987 });
    const world = n.engine.world as World;
    n.engine.step(30);
    expect(guardPoseAt(world, "Vince", world.tick, K)).toBeNull();
    const said = structuredClone(world);
    const s = said.men.Vince;
    s.lineId = "B9.07";
    s.lineSince = world.tick - K;
    s.lineUntil = world.tick + 40 * K;
    stepGesture(said, "Vince", s.lineSince, K);
    expect(guardPoseAt(said, "Vince", world.tick, K)).not.toBeNull();
    expect(guardPoseAt(said, "Sal", world.tick, K)).toBeNull();
    expect(guardPoseAt(said, "Donnie", world.tick, K)).toBeNull();
    expect(guardPoseAt({ men: said.men }, "Vince", world.tick, K)).toBeNull();
    // A cut line ends at its cut.
    s.lineId = null;
    stepGesture(said, "Vince", world.tick, K);
    expect(guardPoseAt(said, "Vince", world.tick, K)).toBeNull();
    const none = { list: [], happened: [] } as unknown as World["things"];
    expect(moneyTopOf(none, "Vince")).toBeNull();
    expect(cardsTopOf(none, "Vince")).toBeNull();
  });
});
