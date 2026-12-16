// THE ROLL TOSSED AT A MAN IS HIS (the lead's B8263, Dec 16, 2026: "Money thrown to a man is explicitly his under
// kit/13 line 110 ... allow an intentional roll toss to a man; preserve on-felt speed cap and return on all other
// releases, never cross the wager line as a side effect ... Prove 5 stacks or actual roll value, reserves, pot
// exclusion, miss and all-in with real hands"). Played on the real engine and the real systems, night.later, seed
// 1987, by the hands' own take and toss. Every reading is in ticks or in counts.
// BEFORE (MEASURED at f867351766b1, tests/men.storylast.test.ts): the roll was never set flying, went home, hit no
// one, and the game took no spend.
import { beforeAll, describe, expect, test } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import type { Inputs, InputSource, Thing, Vec3, World } from "../src/core/world";
import type { GameEvent } from "../src/game/events";
import { Game } from "../src/game/game";
import { gameNumbers } from "../src/game/numbers";
import { Referee } from "../src/game/referee";
import { playerHands } from "../src/hands/player-script";
import { scriptedHands } from "../src/hands/sources/scripted";
import { tablePort } from "../src/hands/table-port";
import { LINE, SEATS as SEAT_AT, TABLE } from "../src/scenes/table/layout";
import { letGo } from "../src/scenes/table/letgo";
import { isPastLineOf, moneyOf, potOf, stacksWorth } from "../src/scenes/table/money";
import { homeOf } from "../src/scenes/table/queries";
import { ROLL_TOSS, rollTossedAt } from "../src/scenes/table/rolltoss";
import { SIM, radiusOf } from "../src/scenes/table/things";

const SEATS = ["You", "Sal", "Vince", "Donnie"] as const;
const MEN = ["Vince", "Donnie", "Sal"] as const;
type Of<K extends GameEvent["kind"]> = Extract<GameEvent, { kind: K }>;
const sum = (list: Thing[]) => list.reduce((a, t) => a + stacksWorth(t), 0);
const tableOf = (world: World) => [...SEATS.map((s) => sum(moneyOf(world.things, s))), sum(potOf(world.things))];
const gameOf = (world: World) => [...SEATS.map((s) => world.game.view!.seats[s].stacks), world.game.view!.potStacks];
const ROLL_STACKS = config.game.rollValue / config.game.stackValue;

const scripted = () => {
  const n = startNight({ preset: "night.later", seed: 1987 });
  const world = n.engine.world as World;
  const hands = scriptedHands(config, tablePort, n.engine.ctx.random, []);
  n.setSource({ name: "scripted", gripBlend: 1, at: (tick: number, w: Readonly<World>): Inputs => (hands as unknown as { at(tick: number, w: Readonly<World>): Inputs }).at(tick, w) } as unknown as InputSource);
  n.engine.step(30);
  return { n, world, hands, roll: world.things.list.find((t) => t.kind === "roll" && t.owner === "You")! };
};

describe("the roll tossed at a man by the hands: it flies, hits him, and is his by ONE spend of its worth", () => {
  for (const man of MEN) {
    test(`at ${man}: one hit, one spend of the roll's worth as a whole roll, no roll broken, his loose stacks as they were, the pot as it was, the roll the man's on his side of the felt`, () => {
      const { n, world, hands, roll } = scripted();
      const was = { table: tableOf(world), game: gameOf(world), player: { ...world.game.view!.player } };
      const eyes = tablePort.layout(world).menEyes[man];
      hands.add([{ do: "take", hand: "left", thing: roll.id }, { do: "toss", hand: "left", toward: [eyes[0], eyes[2]] }, { do: "rest", hand: "left" }]);
      const from = world.tick;
      const events0 = n.set.shop.dispatchedEvents().length;
      const spends: { at: number; e: Of<"money_spent">; potBefore: number; potAfter: number; otherPay: boolean; before: number[]; after: number[] }[] = [];
      const hits: { at: number; on: string; speed: number }[] = [];
      let broken = 0, refused = 0, letGoAt = -1, inHand = -1, fastest = 0, lies = -1, whole = true, pastLine = 0, shown = -1;
      let potBefore = world.game.view!.potStacks;
      let before = gameOf(world);
      for (let i = 0; i < 500; i++) {
        n.engine.step(1);
        const at = world.tick - from;
        const said = world.game.happenings as GameEvent[];
        for (const e of said) {
          if (e.kind === "money_spent") spends.push({ at, e, potBefore, potAfter: world.game.view!.potStacks, otherPay: said.some((o) => o.kind === "ante_paid" || o.kind === "move" || o.kind === "pot_pushed"), before, after: gameOf(world) });
          if (e.kind === "roll_broken") broken += 1;
          if (e.kind === "move_refused") refused += 1;
        }
        potBefore = world.game.view!.potStacks;
        before = gameOf(world);
        for (const h of world.things.happened) if (h.id === roll.id && h.what === "hit") hits.push({ at, on: String(h.on), speed: h.speed });
        if (String(roll.where) === "hand" && inHand < 0) inHand = at;
        if (inHand >= 0 && letGoAt < 0 && String(roll.where) !== "hand") letGoAt = at;
        if (letGoAt >= 0 && roll.data.path !== true) fastest = Math.max(fastest, Math.hypot(roll.v[0], roll.v[1], roll.v[2]));
        if (tableOf(world).reduce((a, b) => a + b, 0) !== was.table.reduce((a, b) => a + b, 0)) whole = false;
        if (roll.owner === "You" && String(roll.where) === "table" && roll.asleep && roll.data.path !== true && isPastLineOf("You", [roll.p[0], roll.p[2]])) pastLine += 1;
        if (spends.length > 0 && shown < 0 && tableOf(world).join() === gameOf(world).join()) shown = at;
        if (spends.length > 0 && lies < 0 && String(roll.where) === "table" && roll.asleep && roll.data.path !== true) lies = at;
      }
      const shop = n.set.shop.dispatchedEvents().slice(events0).map((e) => e.event);
      const mid = Math.hypot(roll.p[0], roll.p[2]);
      const r = radiusOf(roll);
      const gaps = world.things.list.filter((t) => t !== roll && t.where === "table" && t.heldBy === null).map((t) => ({ id: t.id, gap: Math.hypot(t.p[0] - roll.p[0], t.p[2] - roll.p[2]) - r - radiusOf(t) })).sort((a, b) => a.gap - b.gap);
      const seatOf = [...SEATS].sort((a, b) => Math.hypot(roll.p[0] - SEAT_AT[a].at[0], roll.p[2] - SEAT_AT[a].at[1]) - Math.hypot(roll.p[0] - SEAT_AT[b].at[0], roll.p[2] - SEAT_AT[b].at[1]))[0];
      console.log(`MEASURED the roll at ${man}: in the hand +${inHand}, let go +${letGoAt}, hits ${hits.map((h) => `+${h.at} on ${h.on} at ${h.speed.toFixed(2)} m/s`).join(", ")}, fastest in flight ${fastest.toFixed(2)} m/s; spends ${spends.map((s) => `+${s.at} ${s.e.stacks} to ${s.e.to} "${s.e.what}" pot ${s.potBefore} to ${s.potAfter}`).join(", ")}; roll_broken ${broken}, refused ${refused}; the table shows the game's count +${shown}; it lies +${lies} at (${roll.p[0].toFixed(3)}, ${roll.p[2].toFixed(3)}), ${(mid * 1000).toFixed(0)} mm from the middle, nearest seat ${seatOf}, nearest thing ${gaps[0].id} ${(gaps[0].gap * 1000).toFixed(1)} mm; player rolls ${was.player.rolls} to ${world.game.view!.player.rolls}, loose ${was.player.looseStacks} to ${world.game.view!.player.looseStacks}; game ${was.game.join("/")} to ${gameOf(world).join("/")}, table ${tableOf(world).join("/")}; the shop: ${shop.join(", ")}`);
      // It flew and hit him, once.
      expect(hits.length).toBe(1);
      expect(hits[0].on).toBe(man);
      expect(fastest).toBeLessThanOrEqual(SIM.letGoSpeed + 1e-9);
      // ONE spend, the roll's worth, to him, named for the roll; no roll is broken for it and none refused.
      expect(spends.length).toBe(1);
      expect(spends[0].e).toMatchObject({ to: man, stacks: ROLL_STACKS, dollars: config.game.rollValue, what: `hands.cash:${roll.id}` });
      expect(spends[0].at - hits[0].at).toBe(1);
      expect(broken).toBe(0);
      expect(refused).toBe(0);
      // His reserves: the rolls one fewer, the loose stacks as they were.
      expect(was.player.rolls).toBe(1);
      expect(world.game.view!.player.rolls).toBe(0);
      expect(world.game.view!.player.looseStacks).toBe(was.player.looseStacks);
      // The pot is not in it: the spend's tick left the game's pot as it was, and the money on the table is whole on every tick.
      expect(spends[0].otherPay).toBe(false);
      expect(spends[0].potAfter).toBe(spends[0].potBefore);
      expect(whole).toBe(true);
      // The game's count on the spend's tick: the roll's worth from the player to the man, and nothing else; the table shows it.
      const want = [...spends[0].before];
      want[0] -= ROLL_STACKS;
      want[SEATS.indexOf(man)] += ROLL_STACKS;
      expect(spends[0].after).toEqual(want);
      expect(tableOf(world)).toEqual(gameOf(world));
      expect(shown - spends[0].at).toBeLessThanOrEqual(1);
      // The roll itself is the man's: at rest, wholly on the felt, outside the middle's ring, on his side, on no other thing.
      expect(roll.owner).toBe(man);
      expect(roll.data.spot).toBe("pile");
      expect(lies).toBeGreaterThan(0);
      expect(mid + r).toBeLessThanOrEqual(TABLE.feltRadius);
      expect(mid - r).toBeGreaterThanOrEqual(LINE.radius);
      expect(seatOf).toBe(man);
      expect(gaps[0].gap).toBeGreaterThan(0);
      expect(roll.data.letGo).toBeUndefined();
      // Never the player's bet: at no tick did it lie past his line as his.
      expect(pastLine).toBe(0);
      expect(shop.filter((e) => e === `hands.cash.${man.toLowerCase()}`).length).toBe(1);
    });
  }
});

describe("every other let-go of the roll is the table's as before (letgo.ts): it is not set flying at a man", () => {
  test("a miss: tossed out between Vince and Sal, at no man, it hits no one, the game takes no spend, it is home again and never lay past his line", () => {
    const { n, world, hands, roll } = scripted();
    const home = [...roll.p];
    const was = { game: gameOf(world), player: { ...world.game.view!.player } };
    hands.add([{ do: "take", hand: "left", thing: roll.id }, { do: "toss", hand: "left", toward: [-0.62, -0.62] }, { do: "rest", hand: "left" }]);
    const from = world.tick;
    let spends = 0, hits = 0, pastLine = 0, letGoAt = -1, inHand = -1, home2 = -1, far = 0;
    for (let i = 0; i < 500; i++) {
      n.engine.step(1);
      const at = world.tick - from;
      for (const e of world.game.happenings as GameEvent[]) if (e.kind === "money_spent" || e.kind === "roll_broken") spends += 1;
      for (const h of world.things.happened) if (h.id === roll.id && h.what === "hit") hits += 1;
      if (String(roll.where) === "hand" && inHand < 0) inHand = at;
      if (inHand >= 0 && letGoAt < 0 && String(roll.where) !== "hand") { letGoAt = at; far = Math.hypot(roll.p[0], roll.p[2]); }
      if (letGoAt >= 0 && home2 < 0 && String(roll.where) === "table" && roll.data.path !== true && roll.asleep) home2 = at;
      if (String(roll.where) === "table" && roll.asleep && roll.data.path !== true && isPastLineOf("You", [roll.p[0], roll.p[2]])) pastLine += 1;
    }
    const off = Math.hypot(roll.p[0] - home[0], roll.p[2] - home[2]);
    console.log(`MEASURED the roll tossed at no man: in the hand +${inHand}, let go +${letGoAt} ${(far * 1000).toFixed(0)} mm from the middle, lying again +${home2}, ${(off * 1000).toFixed(2)} mm from where it lay; hits ${hits}, spends or breaks ${spends}, ticks it lay past his line ${pastLine}`);
    expect(letGoAt).toBeGreaterThan(0);
    expect(hits).toBe(0);
    expect(spends).toBe(0);
    expect(pastLine).toBe(0);
    expect(roll.owner).toBe("You");
    expect(off).toBeLessThan(0.001);
    expect(gameOf(world).slice(0, 1)).toEqual(was.game.slice(0, 1));
    expect(world.game.view!.player.rolls).toBe(was.player.rolls);
    expect(world.game.view!.player.looseStacks).toBe(was.player.looseStacks);
  });

  test("the rule's own rows (rolltoss.ts, rollTossedAt): slower than ROLL_TOSS.mps, away from him, short of him, not the player's pile's roll, not a roll: none is a toss at a man", () => {
    const { world, roll } = scripted();
    const vince = SEAT_AT.Vince.at;
    const at: Vec3 = [vince[0] + 0.4, TABLE.feltY + 0.15, vince[1]];
    const held: Thing = { ...roll, p: at, data: { ...roll.data } };
    const stack = world.things.list.find((t) => t.kind === "stack" && t.owner === "You")!;
    const rows = {
      at: rollTossedAt(held, [-1.2, 0, 0]),
      atTheLeast: rollTossedAt(held, [-ROLL_TOSS.mps, 0, 0]),
      slow: rollTossedAt(held, [-(ROLL_TOSS.mps - 0.01), 0, 0]),
      away: rollTossedAt(held, [1.2, 0, 0]),
      by: rollTossedAt(held, [-1.2, 0, 1.2]),
      short: rollTossedAt({ ...held, p: [vince[0] + 0.7, TABLE.feltY + 0.05, vince[1]] }, [-1.2, 0, 0]),
      down: rollTossedAt(held, [0, -2, 0]),
      sals: rollTossedAt({ ...held, owner: "Sal" }, [-1.2, 0, 0]),
      pots: rollTossedAt({ ...held, data: { ...held.data, spot: "pot" } }, [-1.2, 0, 0]),
      stack: rollTossedAt({ ...stack, p: at }, [-1.2, 0, 0]),
      notNumber: rollTossedAt(held, [NaN, 0, 0]),
    };
    console.log(`MEASURED rollTossedAt, the roll ${((at[0] - vince[0]) * 1000).toFixed(0)} mm from Vince's seat, 150 mm over the felt: ${JSON.stringify(rows)}`);
    expect(rows).toEqual({ at: "Vince", atTheLeast: "Vince", slow: null, away: null, by: null, short: null, down: null, sals: null, pots: null, stack: null, notNumber: null });
  });

  test("letGo (letgo.ts): a toss at a man is handed back to the caller to fly, marked let go and not his to leave past the line; any other is kept by the table's own rule", () => {
    const { world, roll } = scripted();
    const vince = SEAT_AT.Vince.at;
    const a: Thing = { ...roll, id: "roll.test.a", p: [vince[0] + 0.4, TABLE.feltY + 0.15, vince[1]], heldBy: "left", where: "hand", data: { ...roll.data } };
    const flies = letGo(world.things, a, [-1.2, 0, 0], [0, 0, 0], homeOf(world.things, roll));
    expect(flies).toBe(false);
    expect(a.data.letGo).toBe(true);
    expect(a.data.letGoRefused).toBe(true);
    const b: Thing = { ...roll, id: "roll.test.b", p: [roll.p[0], roll.p[1] + 0.1, roll.p[2]], data: { ...roll.data } };
    const kept = letGo(world.things, b, [0, 0, 0], [0, 0, 0], homeOf(world.things, roll));
    expect(kept).toBe(true);
    expect(b.data.letGoRefused).toBeUndefined();
  });
});

describe("the game alone (src/game/game.ts, playerSpends): a spend that hands whole rolls over", () => {
  const alone = () => {
    const referee = new Referee(gameNumbers(config));
    const events: GameEvent[] = [];
    const game = new Game({ seed: 7, onEvent: (e) => { events.push(e); referee.see(e); } });
    game.startNight();
    return { game, referee, events };
  };
  const whole = (g: ReturnType<typeof alone>) => ({ game: g.game.totalStacks() - g.game.expectedTotalStacks(), referee: g.referee.total() - g.referee.expectedTotal(), referees: g.referee.stacksOf("You") - g.game.view().seats.You.stacks, problems: g.referee.problems });
  const SOUND = { game: 0, referee: 0, referees: 0, problems: [] };

  test("one roll, its worth: taken; the rolls one fewer, the loose stacks as they were, no roll_broken, the count whole by the game and by the referee", () => {
    const g = alone();
    const was = { ...g.game.view().player, you: g.game.view().seats.You.stacks, vince: g.game.view().seats.Vince.stacks, pot: g.game.view().potStacks };
    expect(g.game.player({ do: "spend", stacks: ROLL_STACKS, to: "Vince", what: "hands.cash:roll.You.0", rolls: 1 })).toBe(true);
    const v = g.game.view();
    console.log(`MEASURED the game alone: rolls ${was.rolls} to ${v.player.rolls}, loose ${was.looseStacks} to ${v.player.looseStacks}, You ${was.you} to ${v.seats.You.stacks}, Vince ${was.vince} to ${v.seats.Vince.stacks}, pot ${was.pot} to ${v.potStacks}; events ${g.events.filter((e) => e.kind === "money_spent" || e.kind === "roll_broken" || e.kind === "move_refused").map((e) => e.kind).join(", ")}`);
    expect(v.player.rolls).toBe(was.rolls - 1);
    expect(v.player.looseStacks).toBe(was.looseStacks);
    expect(v.seats.You.stacks).toBe(was.you - ROLL_STACKS);
    expect(v.seats.Vince.stacks).toBe(was.vince + ROLL_STACKS);
    expect(v.potStacks).toBe(was.pot);
    expect(g.events.filter((e) => e.kind === "money_spent").length).toBe(1);
    expect(g.events.filter((e) => e.kind === "roll_broken").length).toBe(0);
    expect(whole(g)).toEqual(SOUND);
    // A second roll he has not: refused, nothing moves.
    expect(g.game.player({ do: "spend", stacks: ROLL_STACKS, to: "Vince", what: "hands.cash:roll.You.0", rolls: 1 })).toBe(false);
    expect(g.events.filter((e) => e.kind === "move_refused" && e.tried === "spend").length).toBe(1);
    expect(g.game.view().seats.You.stacks).toBe(was.you - ROLL_STACKS);
    expect(whole(g)).toEqual(SOUND);
  });

  test("refused, nothing moves: a worth that is not the rolls', more rolls than he has, a count that is no whole number; a spend with no rolls is as before", () => {
    const g = alone();
    const was = JSON.stringify(g.game.view().seats);
    for (const input of [{ stacks: ROLL_STACKS - 1, rolls: 1 }, { stacks: ROLL_STACKS + 1, rolls: 1 }, { stacks: 2 * ROLL_STACKS, rolls: 2 }, { stacks: ROLL_STACKS, rolls: 0.5 }, { stacks: ROLL_STACKS, rolls: -1 }]) {
      expect(g.game.player({ do: "spend", to: "Vince", what: "hands.cash:roll.You.0", ...input })).toBe(false);
      expect(JSON.stringify(g.game.view().seats)).toBe(was);
    }
    expect(g.game.view().player.rolls).toBe(1);
    expect(g.game.player({ do: "spend", stacks: 1, to: "Vince", what: "hands.cash:stack.You.14" })).toBe(true);
    expect(g.game.view().player.rolls).toBe(1);
    expect(g.events.filter((e) => e.kind === "roll_broken").length).toBe(0);
    expect(whole(g)).toEqual(SOUND);
  });
});

/** The longest night read for the roll as his last money. */
const LONGEST = 12_000;
const AFTER = 400;
const lastRoll = {
  throws: 0, rollToss: -1, looseAtToss: -1, stageAtToss: "", hit: -1, spend: null as { tick: number; e: Of<"money_spent">; potBefore: number; potAfter: number; otherPay: boolean } | null,
  broken: [] as number[], allIn: [] as { tick: number; by: string }[], keys: [] as { tick: number; kind: string }[], zeroAt: -1, whole: [] as number[], shownBy: -1, end: { table: [] as number[], game: [] as number[] }, owner: "", refused: 0,
};

beforeAll(() => {
  const n = startNight({ preset: "night.later", seed: 1987 });
  const world = n.engine.world as World;
  const hands = playerHands(config, tablePort, n.engine.ctx.random, {});
  n.setSource(hands as unknown as InputSource);
  n.engine.step(30);
  const eyes = tablePort.layout(world).menEyes.Vince;
  let stop = -1;
  let potBefore = world.game.view!.potStacks;
  let rollId = "";
  for (let i = 0; i < LONGEST; i++) {
    const waitsOnHim = (world.game as unknown as { pending?: { actor?: string } }).pending?.actor === "You";
    const p = world.game.view!.player;
    if (hands.idle() && !waitsOnHim && world.game.view!.seats.You.stacks > 0 && !world.game.view!.nightOver && lastRoll.rollToss < 0) {
      const mine = world.things.list.filter((t) => t.owner === "You" && t.where === "table" && t.data.spot === "pile" && t.data.path !== true);
      const stacks = mine.filter((t) => t.kind === "stack");
      const roll = mine.find((t) => t.kind === "roll");
      // His loose stacks first, one by one; the roll when the game counts no loose stack of his.
      const t = p.looseStacks === 0 && p.rolls === 1 && roll ? roll : stacks[stacks.length - 1];
      if (t) {
        hands.add([{ do: "take", hand: "left", thing: t.id }, { do: "toss", hand: "left", toward: [eyes[0], eyes[2]] }, { do: "rest", hand: "left" }]);
        if (t.kind === "roll") { lastRoll.rollToss = world.tick; lastRoll.looseAtToss = p.looseStacks; lastRoll.stageAtToss = String(world.game.view!.stage); rollId = t.id; }
        else lastRoll.throws += 1;
      }
    }
    n.engine.step(1);
    const said = world.game.happenings as GameEvent[];
    for (const e of said) {
      if (e.kind === "money_spent" && e.what === `hands.cash:${rollId}`) lastRoll.spend = { tick: world.tick, e, potBefore, potAfter: world.game.view!.potStacks, otherPay: said.some((o) => o.kind === "ante_paid" || o.kind === "move" || o.kind === "pot_pushed") };
      if (e.kind === "roll_broken") lastRoll.broken.push(world.tick);
      if (e.kind === "player_all_in") lastRoll.allIn.push({ tick: world.tick, by: e.by });
      if (e.kind === "move_refused" && e.tried === "spend") lastRoll.refused += 1;
      if (e.kind.includes("keys")) lastRoll.keys.push({ tick: world.tick, kind: e.kind });
    }
    potBefore = world.game.view!.potStacks;
    for (const h of world.things.happened) if (h.what === "hit" && h.id === rollId && lastRoll.hit < 0) lastRoll.hit = world.tick;
    const t = tableOf(world);
    lastRoll.whole.push(t.reduce((a, b) => a + b, 0));
    if (stop < 0 && world.game.view!.seats.You.stacks === 0) { stop = world.tick + AFTER; lastRoll.zeroAt = world.tick; }
    if (stop >= 0 && lastRoll.shownBy < 0 && t.join() === gameOf(world).join()) lastRoll.shownBy = world.tick;
    if (stop >= 0 && world.tick >= stop) break;
  }
  lastRoll.end = { table: tableOf(world), game: gameOf(world) };
  lastRoll.owner = String(world.things.list.find((t) => t.id === rollId)?.owner);
}, 200_000);

describe("the roll as his last money: his loose stacks thrown at Vince one by one while the cards are played, then the roll", () => {
  test("the roll is tossed whole when the game counts no loose stack of his; it hits Vince and is ONE spend of its worth; no roll is broken", () => {
    console.log(`MEASURED the last roll: ${lastRoll.throws} stacks thrown first; the roll planned at tick ${lastRoll.rollToss} (loose ${lastRoll.looseAtToss}, stage ${lastRoll.stageAtToss}), hit ${lastRoll.hit}, spend ${lastRoll.spend ? `${lastRoll.spend.tick} ${lastRoll.spend.e.stacks} to ${lastRoll.spend.e.to}, pot ${lastRoll.spend.potBefore} to ${lastRoll.spend.potAfter}, other payment on the tick ${lastRoll.spend.otherPay}` : "none"}; roll_broken at ${lastRoll.broken.join(",") || "none"}; refused ${lastRoll.refused}; his money 0 at ${lastRoll.zeroAt}; player_all_in ${lastRoll.allIn.map((a) => `${a.tick} by ${a.by}`).join(", ") || "none"}; keys ${lastRoll.keys.map((k) => `${k.tick} ${k.kind}`).join(", ") || "none"}; table = game from ${lastRoll.shownBy}; end game ${lastRoll.end.game.join("/")} table ${lastRoll.end.table.join("/")}; the roll's owner ${lastRoll.owner}; money on the table ${Math.min(...lastRoll.whole)} to ${Math.max(...lastRoll.whole)}`);
    expect(lastRoll.rollToss).toBeGreaterThan(0);
    expect(lastRoll.looseAtToss).toBe(0);
    expect(lastRoll.hit).toBeGreaterThan(lastRoll.rollToss);
    expect(lastRoll.spend).not.toBeNull();
    expect(lastRoll.spend!.e).toMatchObject({ to: "Vince", stacks: ROLL_STACKS });
    expect(lastRoll.spend!.tick - lastRoll.hit).toBe(1);
    expect(lastRoll.broken.length).toBe(0);
    expect(lastRoll.refused).toBe(0);
    expect(lastRoll.owner).toBe("Vince");
  });

  test("his money is 0 on the spend's tick and the game says so the same tick: all in by spending, or the keys offered; the pot is not changed by the spend", () => {
    expect(lastRoll.zeroAt).toBe(lastRoll.spend!.tick);
    expect(lastRoll.allIn.filter((a) => a.tick === lastRoll.zeroAt && a.by === "spending").length + lastRoll.keys.filter((k) => k.tick === lastRoll.zeroAt).length).toBe(1);
    if (!lastRoll.spend!.otherPay) expect(lastRoll.spend!.potAfter).toBe(lastRoll.spend!.potBefore);
  });

  test("the table shows the game's count within 2 ticks of it, the player's money 0 on both, and the money on the table is whole on every tick", () => {
    expect(lastRoll.shownBy - lastRoll.zeroAt).toBeLessThanOrEqual(2);
    expect(lastRoll.end.table).toEqual(lastRoll.end.game);
    expect(lastRoll.end.game[0]).toBe(0);
    expect(new Set(lastRoll.whole).size).toBe(1);
  });
});
