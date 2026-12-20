// kit/02:181. Look at physical cards, not a new flag, a picture preset or a manufactured deal.
import { beforeAll, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { nightKeeper } from "../src/capture/remember";
import { config } from "../src/core/config";
import { createRandom } from "../src/core/random";
import { stillInputs, type Thing, type Vec3 } from "../src/core/world";
import { cardOf, indexOf, shuffledDeck } from "../src/game/cards";
import { tablePort } from "../src/hands/table-port";
import { cardId, cardsOf, handOf } from "../src/scenes/table/cards";
import { kindOf, qTurn } from "../src/scenes/table/kinds";
import { placeOf, ROWS, TABLE } from "../src/scenes/table/layout";
import { potOf } from "../src/scenes/table/money";
import { grabbable, hold, pushWith } from "../src/scenes/table/queries";
import { readTheList } from "../src/sound/testing/listread";

const seed = 1987;
const men = ["Sal", "Vince", "Donnie"] as const;
const [width, thickness, length] = kindOf("card").size;
const atDeck = placeOf("deck").at;
const distance = (t: Thing, [x, z]: readonly number[]) => Math.hypot(t.p[0] - x, t.p[2] - z);
const inPile = (t: Thing) => t.where === "table" && distance(t, atDeck) < thickness;
const down = (t: Thing) => t.data.faceUp === false && qTurn(t.q, [0, 1, 0])[1] < -0.99;
const start = (nightsPlayed = 0, lastNightBust = false) => startNight({
  preset: "night.first", mode: "live", seed, byHands: true, autoplay: false,
  ...(nightsPlayed ? { memory: { nightsPlayed, lastNightBust, heard: [] } } : {}),
});

const observe = () => {
  const night = start();
  const { engine } = night;
  const w = engine.world;
  const presses: string[] = [];
  night.setSource({ name: "keys", at: tick => ({ ...stillInputs(tick, config), presses: presses.splice(0) }) });
  const initial = cardsOf(w.things);
  const staged = initial.filter(t => !inPile(t));
  const rows = men.map(m => staged.filter(t => distance(t, ROWS[m].at) < length));
  const ids = new Set(initial.map(t => t.id));
  const opening = {
    deck: initial.filter(inPile).length, rows: rows.map(row => row.length),
    distinct: new Set(rows.flat().map(t => t.id)).size,
    separated: rows.every(row => row.every((t, i) => row.slice(i + 1).every(u => distance(t, [u.p[0], u.p[2]]) > thickness))),
    onFelt: staged.every(t => t.where === "table" && down(t) && t.p[1] >= TABLE.feltY && t.p[1] <= TABLE.feltY + 5 * thickness),
    // Try both the grip and the palm against snapshots only. No test writes to the playing world.
    removable: staged.filter(t => {
      const [x, y, z] = t.p;
      return grabbable(w.things, t.p).some(g => g.id === t.id) ||
        hold(structuredClone(w.things), t.id, "right", { p: [...t.p], q: [...t.q] }) ||
        pushWith(structuredClone(w.things), [x, y, z + width / 2], [x, y, z + width / 4], null, config.clock.tickHz).includes(t.id);
    }).map(t => t.id),
  };
  const previous = new Map<string, Vec3>();
  const stagedIds = new Set(staged.map(t => t.id));
  const moving = new Set<string>();
  const lines = new Map<string, number>();
  const antes: string[] = [];
  const view = () => w.game.view!;
  let gather = -1, home = -1, hand = -1, requested = -1, shuffle = -1, deal = -1, open = -1;
  let maxStep = 0;
  // The loop limit only catches stalls; every boundary below comes from the night itself.
  for (let guard = 0; guard < 15000; guard++) {
    const cards = cardsOf(w.things);
    if (cards.length !== 52 || ids.size !== 52 || new Set(cards.map(t => t.id)).size !== 52 ||
        cards.some(t => !ids.has(t.id) || t.id !== cardId(Number(t.data.index)) ||
          cardOf(Number(t.data.index)).rank !== t.data.rank || cardOf(Number(t.data.index)).suit !== t.data.suit))
      throw Error("Missing, duplicated or renamed card at " + w.tick);
    if (shuffle < 0) {
      if (tablePort.all(w).some(s => ids.has(s.id)) || cards.some(t => t.heldBy !== null || t.where === "away"))
        throw Error("Available, taken or missing card at " + w.tick);
      for (const t of cards) {
        const p = previous.get(t.id);
        if (p) {
          const step = Math.hypot(t.p[0] - p[0], t.p[1] - p[1], t.p[2] - p[2]);
          maxStep = Math.max(maxStep, step);
          if (stagedIds.has(t.id) && Math.hypot(t.p[0] - p[0], t.p[2] - p[2]) > 1e-7) {
            if (gather < 0) gather = w.tick;
            moving.add(t.id);
          }
        }
        previous.set(t.id, [...t.p]);
      }
      if (gather < 0 && (cards.filter(inPile).length !== opening.deck || cards.some(t => !down(t)))) throw Error("Opening lost before gather");
      if (gather >= 0 && home < 0 && cards.every(t => inPile(t) && down(t))) home = w.tick;
    }
    if (deal < 0 && (view().order.some(s => view().seats[s].cards.length) || handOf(w.things, "You").length))
      throw Error("An early poker hand at " + w.tick);
    if (!antes.length && (view().potDollars !== 0 || potOf(w.things).length || view().seats.You.dollars !== config.game.startMoney))
      throw Error("Opening money changed at " + w.tick);
    if (open >= 0) break;
    if (requested < 0 && w.game.pending?.actor === "You" && w.game.pending.what === "ante") {
      requested = w.tick;
      presses.push("move:" + JSON.stringify({ do: "push_stacks", stacks: config.game.anteStacks }));
    }
    engine.step(1);
    for (const l of w.talk.started) if (l.what === "line" && !lines.has(l.lineId)) lines.set(l.lineId, w.tick);
    for (const e of w.game.happenings) {
      if (e.kind === "hand_started") hand = w.tick;
      if (e.kind === "ante_paid") antes.push(e.seat);
      if (e.kind === "shuffle_started") shuffle = w.tick;
      if (e.kind === "deal_done") deal = w.tick;
      if (e.kind === "betting_round_started") open = w.tick;
      if (e.kind === "move" || e.kind === "move_refused") throw Error("Unexpected " + e.kind + " at " + w.tick);
    }
  }
  const v = view();
  const dealt = Array.from({ length: 5 }, (_, slot) => v.order.map(s => v.seats[s].cards[slot])).flat().map(indexOf);
  const trace = { opening, first: lines.get("E1.01"), name: lines.get("E1.13"), hand, rules: lines.get("E1.14"),
    call: lines.get("E1.23"), requested, antes, shuffle, deal, open, gather, home, moved: moving.size, maxStep, dealt };
  console.log("arrival", JSON.stringify(trace));
  return { ...trace, v };
};
let seen: ReturnType<typeof observe>;
beforeAll(async () => {
  await readTheList();
  seen = observe();
}, 90000);

it("arrives during a three-man hand: 37 in the pile and five distinct protected backs in front of each man", () => {
  expect(seen.opening).toEqual({ deck: 37, rows: [5, 5, 5], distinct: 15, separated: true, onFelt: true, removable: [] });
});

it("the same fifteen travel back on the table, not a jump to a new deck", () => {
  expect(seen.gather).toBeGreaterThan(seen.first!);
  expect(seen.moved).toBe(15);
  expect(seen.maxStep).toBeLessThan(width);
  expect(seen.home).toBeGreaterThan(seen.gather);
  expect(seen.home).toBeLessThan(seen.shuffle);
});

it("the introduction still leads to one legal first ante per seat and the original seeded deal", () => {
  const { first, name, hand, rules, call, requested, antes, shuffle, deal, open, dealt, v } = seen;
  expect(first).toBeGreaterThanOrEqual(0);
  expect(name).toBeGreaterThan(first!);
  expect(hand).toBeGreaterThan(name!);
  expect(rules).toBeGreaterThanOrEqual(hand);
  expect(call).toBeGreaterThan(rules!);
  expect(requested).toBeGreaterThan(call!);
  expect(shuffle).toBeGreaterThan(requested);
  expect(deal).toBeGreaterThan(shuffle);
  expect(open).toBeGreaterThan(deal);
  expect(v.handNumber).toBe(1);
  expect([...antes].sort()).toEqual([...v.order].sort());
  expect(v.potDollars).toBe(v.order.length * config.game.anteStacks * config.game.stackValue);
  expect(dealt).toEqual(shuffledDeck(createRandom(seed).stream("deal")).slice(0, 20).map(indexOf));
});

it.each([false, true])("the same live preset with saved play skips arrival (last bust %s)", bust => {
  const { engine } = start(1, bust);
  const w = engine.world;
  for (let i = 0; i < 1000; i++) {
    const cards = cardsOf(w.things);
    if (cards.length !== 52 || !cards.every(c => inPile(c) && down(c))) throw Error("Unexpected arrival on return at " + w.tick);
    engine.step(1);
    const line = w.talk.started.find(l => l.what === "line");
    if (!line) continue;
    console.log("return", bust, line.lineId, w.tick);
    expect(line.lineId).toMatch(bust ? /^B12\.22$/ : /^E3\./);
    return;
  }
  throw Error("No welcome back");
});

it("Leave during Donnie's welcome settles without an ante; the next seat has only the deck and E3", () => {
  const keeper = nightKeeper("live", () => null);
  const sit = () => startNight({ mode: "live", preset: "night.first", seed, byHands: true, autoplay: false, memory: keeper.start() });
  const n = sit();
  const w = n.engine.world;
  let leave = false;
  n.setSource({ name: "keys", at: tick => ({ ...stillInputs(tick, config), presses: leave ? ["watch.leave"] : [] }) });
  let requested = -1, left = 0;
  for (let i = 0; i < 5000 && !w.game.over; i++) {
    n.engine.step(1);
    leave = requested < 0 && w.talk.started.some(l => l.lineId === "E1.01");
    if (leave) requested = w.tick;
    for (const e of w.game.happenings) {
      if (e.kind === "player_left") left++;
      if (e.kind === "ante_paid" || e.kind === "deal_done" || e.kind === "move") throw Error(e.kind + " during exit");
    }
    const cards = cardsOf(w.things);
    if (cards.length !== 52 || new Set(cards.map(t => t.id)).size !== 52 || cards.some(t => t.heldBy !== null))
      throw Error("A card missing, duplicated or held on departure at " + w.tick);
  }
  expect(requested).toBeGreaterThanOrEqual(0);
  expect(left).toBe(1);
  expect(w.game.over).toBe(true);
  expect(w.game.view?.seats.You.dollars).toBe(config.game.startMoney);
  expect(keeper.keep(w)).toBe(true);
  const next = sit().engine;
  const cards = cardsOf(next.world.things);
  expect(cards).toHaveLength(52);
  expect(cards.every(c => inPile(c) && down(c))).toBe(true);
  for (let i = 0; i < 1000 && !next.world.talk.started.some(l => l.what === "line"); i++) next.step(1);
  const welcome = next.world.talk.started.find(l => l.what === "line")?.lineId;
  console.log("early leave", { requested, left, over: w.tick, welcome });
  expect(welcome).toMatch(/^E3\./);
});
