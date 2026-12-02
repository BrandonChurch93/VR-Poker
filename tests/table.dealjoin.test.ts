// THE DEAL, JOINED (rulings B112, B133, B159): the game names the cards at `deal_done`; the table keeps the
// deal waiting in the world; Sal's "deal" starts there, and each card leaves at his own mark from the place
// of his right hand as the page draws him; a man looks at his cards when he has them; the night opens the
// round only after Sal's deal has ended. Whole nights of the engine, stepped tick by tick. Nothing waits.
import { describe, expect, it } from "vitest";
import { clockNumbers, config } from "../src/core/config";
import { createEngine } from "../src/core/engine";
import { makeSystems } from "../src/core/systems";
import type { ManState, Thing, Vec3, World } from "../src/core/world";
import type { GameEvent, ManName, SeatName } from "../src/game/events";
import { indexOf } from "../src/game/cards";
import { paceSeconds } from "../src/game/gaps";
import { startNight } from "../src/capture/worldtake";
import { CHARACTERS, marksOf, type ActionMark } from "../src/scenes/sal/puppet/api";
import { poseOf } from "../src/scenes/sal/puppet/pose";
import { DEAL_GAP_SECONDS, cardsOf, handOf, placeOf, spotOf } from "../src/scenes/table";

const clock = clockNumbers();
const K = clock.tickHz / clock.puppetStepHz;
const deckAt = placeOf("deck").at;
const MEN: ManName[] = ["Sal", "Vince", "Donnie"];
const inDeck = (t: Thing) => t.p[0] === deckAt[0] && t.p[2] === deckAt[1];
const far = (a: Vec3, b: Vec3) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);

interface Deal {
  started: number;
  done: number;
  seatsDealt: SeatName[];
  /** Sal's "deal": the ticks it starts and ends on, and its marks. */
  deal: { since: number; until: number; marks: ActionMark[] } | null;
  /** Each man's "look at his cards" after the deal. */
  looks: Partial<Record<ManName, { since: number; until: number }>>;
  /** For each card dealt, in the order it left: its seat and slot, the world's tick it was first away from the deck, how far it was then from his hand at its mark, one tick's way, and the tick it lay still. */
  cards: { seat: SeatName; slot: number; left: number; fromHand: number; flat: number; up: number; oneTick: number; landed: number | null }[];
  /** The world's tick of every card found away from the deck with no name of the game's, and of every card away from it before `deal_done`. */
  noName: number[];
  early: number[];
  waiting: { from: number | null; to: number | null };
  roundOpened: number | null;
  firstTurn: { tick: number; seat: SeatName } | null;
}

/** Plays a night of the engine to the end of its first whole deal and round opening, and reads the deal. */
const readDeal = (world: World, step: () => void): Deal => {
  const d: Deal = { started: -1, done: -1, seatsDealt: [], deal: null, looks: {}, cards: [], noName: [], early: [], waiting: { from: null, to: null }, roundOpened: null, firstTurn: null };
  const seen = new Map<string, Deal["cards"][number]>();
  const was: Partial<Record<ManName, string>> = {};
  for (let n = 0; n < 60000 && d.firstTurn === null; n++) {
    step();
    for (const e of world.game.happenings as GameEvent[]) {
      if (e.kind === "deal_started" && d.started < 0) d.started = e.tick;
      if (e.kind === "deal_done" && d.done < 0) { d.done = e.tick; d.seatsDealt = [...e.seatsDealt]; }
      if (e.kind === "betting_round_started" && d.done >= 0 && d.roundOpened === null) d.roundOpened = e.tick;
      if (e.kind === "turn_started" && d.done >= 0 && d.firstTurn === null) d.firstTurn = { tick: e.tick, seat: e.seat };
    }
    // The table shows a happening one tick after the game says it: the gather of the hand before is done from then.
    if (d.started < 0 || world.tick < d.started + 2) continue;
    if (world.things.waitingDeal) { d.waiting.from ??= world.tick; d.waiting.to = world.tick; }
    for (const m of MEN) {
      const s: ManState = world.men[m];
      const key = `${s.action}@${s.actionSince}`;
      if (was[m] === key) continue;
      was[m] = key;
      if (d.done < 0) continue;
      if (m === "Sal" && s.action === "deal") d.deal = { since: s.actionSince, until: s.actionUntil, marks: marksOf(s, "Sal").filter((x) => x.mark.startsWith("card:")) };
      if (s.action === "look at his cards") d.looks[m] ??= { since: s.actionSince, until: s.actionUntil };
    }
    const view = world.game.view!;
    for (const t of cardsOf(world.things)) {
      const seat = String(t.data.seat ?? "") as SeatName | "";
      if (spotOf(t) === "deck" && seat === "") continue;
      if (seat === "") continue;
      // A card that is dealt to a seat: before `deal_done` there is none, and it is the card the game named.
      if (d.done < 0) { d.early.push(world.tick); continue; }
      const named = view.seats[seat].cards[Number(t.data.slot)];
      if (!named || indexOf(named) !== Number(t.data.index)) d.noName.push(world.tick);
      const id = `${seat}#${t.data.slot}`;
      let row = seen.get(id);
      if (!row && !inDeck(t)) {
        const mark = d.deal?.marks[seen.size];
        const hand = mark ? poseOf(world.men.Sal, mark.tick, world.seed, CHARACTERS.Sal, config).handR : null;
        const way = hand ? Math.hypot(Number(t.data.landX) - hand[0], Number(t.data.landZ) - hand[2]) / Number(t.data.pathFly) : NaN;
        row = { seat, slot: Number(t.data.slot), left: world.tick, fromHand: hand ? far(t.p, hand) : NaN, flat: hand ? Math.hypot(t.p[0] - hand[0], t.p[2] - hand[2]) : NaN, up: hand ? Math.abs(t.p[1] - hand[1]) : NaN, oneTick: way, landed: null };
        seen.set(id, row);
        d.cards.push(row);
      }
      if (row && row.landed === null && !t.data.path) row.landed = world.tick;
    }
  }
  // On to the tick every card lies still (Sal's own fifth lands after his deal has ended).
  for (let n = 0; n < 600 && d.cards.some((c) => c.landed === null); n++) {
    step();
    for (const t of cardsOf(world.things)) {
      const row = seen.get(`${t.data.seat}#${t.data.slot}`);
      if (row && row.landed === null && !t.data.path) row.landed = world.tick;
    }
  }
  return d;
};

const nightOf = (preset: string, seed?: number) => {
  const n = startNight({ preset, seed, mode: "capture", autoplay: true });
  return { world: n.engine.world, step: () => n.engine.step(1) };
};

describe("the deal, joined: the game's names, Sal's hands, the table's cards", () => {
  for (const [preset, seed] of [["night.first", 2], ["review.hand", undefined]] as const) {
    it(`${preset}${seed === undefined ? "" : `, seed ${seed}`}: no card flies before deal_done; each waits in the deck until its mark and leaves his hand; the round opens after his deal`, () => {
      const { world, step } = nightOf(preset, seed);
      const d = readDeal(world, step);
      console.log(
        `The deal, MEASURED (${preset}, seed ${world.seed}, ticks at ${clock.tickHz} a second): deal_started ${d.started}, deal_done ${d.done}, the deal waits in the world from tick ${d.waiting.from} to ${d.waiting.to}, ` +
          `Sal's deal ${d.deal?.since} to ${d.deal?.until}, first card leaves ${d.cards[0]?.left}, last card lands ${Math.max(...d.cards.map((c) => c.landed ?? 0))}, ` +
          `looks ${MEN.map((m) => `${m} ${d.looks[m]?.since} to ${d.looks[m]?.until}`).join(", ")}, fifth cards land ${d.seatsDealt.map((s) => `${s} ${d.cards.find((c) => c.seat === s && c.slot === 4)?.landed}`).join(", ")}, ` +
          `round opened ${d.roundOpened}, first turn ${d.firstTurn?.seat} ${d.firstTurn?.tick}; farthest a card was from his hand on its first tick away ${Math.max(...d.cards.map((c) => c.fromHand)).toFixed(4)} m.`,
      );
      // Nothing is invented between deal_started and deal_done: no card is dealt, and Sal does not deal.
      expect(d.started).toBeGreaterThanOrEqual(0);
      expect(d.done).toBeGreaterThan(d.started);
      expect(d.early).toEqual([]);
      // A card on the table always has its name.
      expect(d.noName).toEqual([]);
      // The deal waits in the world, and only until his hands begin: one puppet step at most.
      // When his hands begin on the very tick the table is told, no tick ends with a deal waiting.
      if (d.waiting.from === null) expect(d.deal!.since).toBe(d.done + 1);
      else {
        expect(d.waiting.from).toBe(d.done + 2);
        expect(d.waiting.to! - d.waiting.from).toBeLessThan(K);
      }
      expect(world.things.waitingDeal).toBeNull();
      // His deal starts on the first puppet step after deal_done, with the seats in the game's order.
      expect(d.deal).not.toBeNull();
      const deal = d.deal!;
      expect(deal.since).toBeGreaterThan(d.done);
      expect(deal.since - d.done).toBeLessThanOrEqual(K);
      expect(deal.marks.length).toBe(d.seatsDealt.length * 5);
      expect(deal.marks.map((m) => m.mark)).toEqual([0, 1, 2, 3, 4].flatMap(() => d.seatsDealt.map((s) => `card:${s}`)));
      // Each card: in the deck until its mark's tick, then one tick's way from his right hand as the page draws him.
      expect(d.cards.length).toBe(d.seatsDealt.length * 5);
      d.cards.forEach((c, n) => {
        const mark = deal.marks[n];
        expect(`card:${c.seat}`, `card ${n + 1}`).toBe(mark.mark);
        expect(c.slot).toBe(Math.floor(n / d.seatsDealt.length));
        expect(c.left, `card ${n + 1} left the deck`).toBe(mark.tick + 1);
        // As tests/table.dealfrom.test.ts measures it: along the felt no more than one tick of its flight, and under 0.05 m in height.
        expect(c.flat, `card ${n + 1} from his hand, along the felt`).toBeLessThanOrEqual(c.oneTick + 1e-9);
        expect(c.up, `card ${n + 1} from his hand, in height`).toBeLessThan(0.05);
        expect(c.landed).not.toBeNull();
        expect(c.left).toBeGreaterThan(d.done);
      });
      // A man looks at his cards when he has them (B159, B161): not before his own fifth card lies still,
      // and Sal not before his deal has ended; then on the first puppet step.
      for (const m of MEN) {
        if (!d.seatsDealt.includes(m)) continue;
        const look = d.looks[m];
        expect(look, `${m}'s look`).toBeDefined();
        const fifth = d.cards.find((c) => c.seat === m && c.slot === 4)!;
        const from = m === "Sal" ? Math.max(deal.until, fifth.landed!) : fifth.landed!;
        expect(look!.since, `${m}'s look`).toBeGreaterThanOrEqual(from);
        expect(look!.since - from, `${m}'s look`).toBeLessThanOrEqual(K);
      }
      // The night opens the round only after his deal has ended, and no man's turn comes before his look has ended.
      expect(d.roundOpened).not.toBeNull();
      expect(d.roundOpened!).toBeGreaterThanOrEqual(deal.until);
      expect(d.roundOpened!).toBeGreaterThanOrEqual(d.looks.Sal?.until ?? deal.until);
      // The game's own pace gives the deal its time after deal_done (src/game/night.ts), so the night did not
      // have to wait on a man: the round opens on the tick the pace says.
      // (Less the one tick from deal_started to deal_done: the round opens on the tick it opened on before B162.)
      expect(d.roundOpened! - d.done).toBe(Math.round((paceSeconds.deal + paceSeconds.beforeBetting) * clock.tickHz) - 1);
      expect(d.roundOpened! - d.started).toBe(Math.round((paceSeconds.deal + paceSeconds.beforeBetting) * clock.tickHz));
      const first = d.firstTurn!;
      if (first.seat !== "You") expect(first.tick).toBeGreaterThanOrEqual(d.looks[first.seat as ManName]!.until);
    }, 120000);
  }

  it("no man's look at his cards ends after the round opens, in every hand of the three kept nights (B161)", () => {
    // The seeds the men's tests walk (tests/men.test.ts): the config's, 2 and 3. Whole nights, tick by tick.
    for (const seed of [config.seed, 2, 3]) {
      const { world, step } = nightOf("night.first", seed);
      const lookUntil: Partial<Record<ManName, number>> = {};
      let dealt = false;
      let deals = 0;
      let thinnest = Infinity;
      let who = "";
      for (let n = 0; n < 400000 && !world.game.over; n++) {
        step();
        for (const m of MEN) {
          const s: ManState = world.men[m];
          if (s.action === "look at his cards") lookUntil[m] = s.actionUntil;
        }
        for (const e of world.game.happenings as GameEvent[]) {
          if (e.kind === "deal_done") { dealt = true; deals++; for (const m of MEN) delete lookUntil[m]; }
          if (e.kind !== "betting_round_started") continue;
          for (const m of MEN) {
            const until = lookUntil[m];
            if (until === undefined) continue;
            expect(until, `night ${seed}: ${m}'s look against the round that opens at tick ${e.tick}`).toBeLessThanOrEqual(e.tick);
            if (dealt && e.tick - until < thinnest) { thinnest = e.tick - until; who = `${m} at tick ${e.tick}`; }
          }
          dealt = false;
        }
      }
      expect(world.game.over, `night ${seed}`).toBe(true);
      expect(deals, `night ${seed}`).toBeGreaterThan(0);
      console.log(`The looks, MEASURED (night.first, seed ${seed}): ${deals} deals; the thinnest time from a man's look's end to the round's opening after a deal is ${thinnest} ticks (${who}).`);
    }
  }, 300000);

  it("the same night twice gives the same deal, tick for tick", () => {
    const read = () => {
      const { world, step } = nightOf("night.first", 2);
      const d = readDeal(world, step);
      return JSON.stringify([d, cardsOf(world.things).map((t) => [t.id, t.p, t.q, spotOf(t), t.data.seat, t.data.slot])]);
    };
    expect(read()).toBe(read());
  }, 120000);

  it("with no puppet at the dealer's seat (a stand-in man with no body) the cards are dealt on the tick the table is told, from the deck, as before", () => {
    const set = makeSystems();
    const engine = createEngine({ seed: 2, mode: "capture", preset: "night.first", config, systems: set.systems.filter((s) => s.slot !== "men"), autoplay: true });
    const world = engine.world;
    let done = -1;
    for (let n = 0; n < 60000 && done < 0; n++) {
      engine.step(1);
      for (const e of world.game.happenings) if (e.kind === "deal_done") done = e.tick;
      expect(cardsOf(world.things).every((t) => String(t.data.seat ?? "") === "")).toBe(true);
    }
    expect(done).toBeGreaterThan(0);
    expect(world.men.Sal.from.length).toBe(0);
    engine.step(1);
    // The table saw deal_done on this tick: nothing waits, and every card has its path from the deck's place, one gap after the last.
    expect(world.things.waitingDeal).toBeNull();
    const view = world.game.view!;
    const order = view.order.filter((s) => view.seats[s].cards.length > 0);
    const gap = Math.round(DEAL_GAP_SECONDS * clock.tickHz);
    let n = 0;
    for (let slot = 0; slot < 5; slot++) for (const seat of order) {
      const t = handOf(world.things, seat).find((x) => Number(x.data.slot) === slot)!;
      expect(Number(t.data.index)).toBe(indexOf(view.seats[seat].cards[slot]));
      expect(Number(t.data.pathT0)).toBe(done + 1 + n * gap);
      expect([Number(t.data.fromX), Number(t.data.fromZ)]).toEqual([deckAt[0], deckAt[1]]);
      expect("waitX" in t.data).toBe(false);
      n++;
    }
    expect(n).toBe(order.length * 5);
  }, 120000);
});
