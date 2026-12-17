// A POT HE HAS WON AND THE LEAVE (the lead's B9450, Dec 16, 2026). The rule is the game's (src/game/game.ts,
// playerLeaves; tests/game.rules.test.ts, "leaving"): leaving before the pot has a result folds his cards, even with
// the best hand shown; from pot_ended on the pot is his and is pushed to him before he goes. HERE: that boundary at
// the table, by the mouse and the wrist only (mouseHands; W, H and a held L; no injected move, no made world).
// Seeds 9 and 12 of night.later: hand 1 goes to a showdown that he wins when he knocks, calls and lays his cards
// face up. Four nights a seed: no Leave; L down as soon as the wrist is up after his own show (his winning cards lie
// face up, the pot has no result yet: the Leave lands before pot_ended); L down on the tick of pot_ended; L down on
// the tick of pot_pushed. The triggers are happenings, not ticks; L is taken about 112 ticks after it goes down.
// COUNTED each night: every happening at most once, the game's stacks whole on every tick, the table's money against
// the game's at the end, all $800 on the table, the night's end settled once (things.terminal.settled), and in the
// pot_ended night a grip closed on a stack in the farewell and kept down: open in the dark, no new grip after it.
// THE TICK ITSELF (the lead's B9467), seed 9: the night with L down on pot_ended gives the tick of pot_ended and how
// long the wrist takes; three more nights put L down so that the Leave lands one tick before, on, and one tick after.
// NO SHOWDOWN, seed 268: he bets one stack before the draw and the three men fold. A SPLIT, seed 299101: he and
// Donnie hold the same hand; the pot of 7 is 3 and 3 and one stack stays in the middle. The seeds were found with the
// game alone (hand 1 of 1,000,000 seeds, the same moves) and are played whole here.
// NOT HERE: the headset, anything seen or heard. MEASURED in Node, with the sound's list read (readTheList).
import { beforeAll, describe, expect, it } from "vitest";
import { readyForLobby } from "../src/capture/remember";
import { eyesFovDegrees, gameViews } from "../src/capture/views";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import type { Vec3 } from "../src/core/world";
import type { GameEvent, SeatName } from "../src/game/events";
import { mouseHands } from "../src/hands/sources/mouse";
import { tablePort } from "../src/hands/table-port";
import { moneyOf, potOf, worthOf } from "../src/scenes/table/money";
import { FAN_ID } from "../src/scenes/table/queries";
import { readTheList } from "../src/sound/testing/listread";

beforeAll(async () => { await readTheList(); });

const SEATS: SeatName[] = ["Donnie", "You", "Vince", "Sal"];
/** "ready": L down as soon as the wrist is up. "aimed": L down on the tick `aim`. */
type When = "never" | "ready" | "won" | "pushed" | "aimed";

/** One night played by the mouse to the end of hand 1, the Leave pressed at `when`. With `bet` he bets when nothing is owed. */
const play = (seed: number, when: When, o: { bet?: boolean; aim?: number } = {}) => {
  const n = startNight({ preset: "night.later", seed, byHands: true, autoplay: false });
  const w = n.engine.world;
  const game = n.set.game.night()!.game;
  const { aim, from } = gameViews["room.v1"];
  const mouse = mouseHands(config, tablePort, { fovDegrees: eyesFovDegrees(config, 16 / 9), aspect: 16 / 9, ahead: [aim[0] - from[0], aim[1] - from[1], aim[2] - from[2]] });
  n.setSource(mouse);
  const events: GameEvent[] = [];
  const presses: string[] = [];
  const settledOn = new Set<number>();
  let notWhole = 0;
  const step = (ticks: number) => {
    for (let i = 0; i < ticks; i++) {
      n.engine.step(1);
      events.push(...w.game.happenings);
      presses.push(...w.hands.presses);
      if (game.totalStacks() !== game.expectedTotalStacks()) notWhole++;
      const settled = w.things.terminal?.settled;
      if (settled) settledOn.add(settled.tick);
    }
  };
  const seen = <K extends GameEvent["kind"]>(kind: K) => events.filter((e): e is Extract<GameEvent, { kind: K }> => e.kind === kind);
  const asked = (what: string, actor = "You") => w.game.pending?.actor === actor && w.game.pending.what === what;
  const until = (done: () => boolean, cap: number) => { for (let i = 0; i < cap && !done(); i++) step(1); return done(); };
  const key = (code: string, down: boolean) => mouse.push(w.tick, { type: "key", code, down, focused: false });
  const tap = (code: string) => { key(code, true); step(1); key(code, false); step(1); };
  let [x, y] = [0, -0.2];
  const move = (toX: number, toY: number) => {
    const [x0, y0] = [x, y];
    for (let i = 1; i <= 28; i++) {
      [x, y] = [x0 + ((toX - x0) * i) / 28, y0 + ((toY - y0) * i) / 28];
      mouse.push(w.tick, { type: "move", x, y });
      step(1);
    }
    step(18);
  };
  const point = (p: Vec3) => { const s = mouse.screenOf(p)!; move(s[0], s[1]); };
  const down = () => mouse.push(w.tick, { type: "down" });
  const up = () => mouse.push(w.tick, { type: "up" });
  const take = (id: string) => { point(tablePort.shape(w, id)!.p); down(); step(90); return w.hands[mouse.active()].holds; };
  const feltY = () => tablePort.layout(w).feltY;
  /** His highest stack on his own side of the line. */
  const mine = () => moneyOf(w.things, "You").filter((t) => t.kind === "stack" && t.heldBy === null && t.p[2] > 0.2).sort((a, b) => b.p[1] - a.p[1])[0]!;
  const pay = (stacks: number) => { for (let i = 0; i < stacks; i++) { take(mine().id); point([-0.04, feltY(), 0.09]); up(); step(60); } };
  /** L held down until the wrist takes the press. */
  const leave = () => { key("KeyL", true); const pressed = until(() => presses.includes("watch.leave"), 400); key("KeyL", false); step(1); return pressed; };
  const table = () => ({ seats: SEATS.map((s) => worthOf(moneyOf(w.things, s))), pot: worthOf(potOf(w.things)) });

  // The ante, and the head down to the table.
  expect(until(() => asked("ante"), 4800)).toBe(true);
  step(120);
  pay(1);
  expect(until(() => asked("turn"), 4800)).toBe(true);
  step(120);
  move(-0.1, 0.95); down(); step(2); move(-0.1, 0.74); up(); step(15);

  // Hand 1: he knocks when nothing is owed, calls what is, and lays his cards face up when his show is asked.
  let laid = false, wrist = false, left = false, stacksAtResult = -1, downOn = -1;
  for (let i = 0; i < 12000 && !left && w.game.view!.handNumber === 1 && !w.game.view!.nightOver; i++) {
    const owed = w.game.view!.toCallStacks;
    if (asked("turn") || asked("draw")) {
      step(120);
      if (asked("turn") && owed === 0 && o.bet) pay(w.game.view!.betStacks);
      else if (asked("draw") || owed === 0) { point([0.1, feltY(), 0.3]); tap("KeyK"); } else pay(owed);
      step(60);
    } else if (asked("show") && !laid) {
      laid = true;
      take(FAN_ID);
      for (const wait of [12, 12, 40]) { tap("KeyF"); step(wait); }
      point([0.05, feltY(), 0.32]);
      up();
    } else if (!wrist && when !== "never" && (o.bet ? seen("move").some((e) => e.seat === "You" && e.move === "bet") : laid && seen("hand_shown").some((e) => e.seat === "You"))) {
      // The wrist: W, then H, with both hands empty (his cards laid and shown, or his bet in).
      wrist = true;
      for (let tries = 0; tries < 40 && !w.ui.watchUp; tries++) { tap("KeyW"); until(() => w.ui.watchUp, 12); }
      tap("KeyH");
      expect(until(() => w.ui.watchUp && w.ui.helpOpen, 200)).toBe(true);
    } else if ((when === "ready" && wrist) || (when === "won" && seen("pot_ended").length > 0) || (when === "pushed" && seen("pot_pushed").length > 0) || (when === "aimed" && w.tick >= o.aim!)) {
      stacksAtResult = w.game.view!.seats.You.stacks;
      downOn = w.tick;
      expect(wrist).toBe(true);
      expect(leave()).toBe(true);
      left = true;
    } else step(1);
    if (stacksAtResult < 0 && when === "never" && seen("pot_ended").length > 0) stacksAtResult = w.game.view!.seats.You.stacks;
  }

  let grip: { held: string | null; atEnd: string | null; inDark: (string | null)[]; again: string | null } | null = null;
  if (when === "never") {
    // On into hand 2, to his own ante.
    expect(until(() => w.game.view!.handNumber === 2 && asked("ante"), 3000)).toBe(true);
  } else {
    expect(left).toBe(true);
    if (when === "won") {
      // A grip closed in the farewell and kept down into the dark.
      const held = take(mine().id);
      until(() => seen("night_ended").length > 0, 3000);
      const atEnd = w.hands.right.holds;
      until(() => readyForLobby(w, false), 900);
      step(60);
      const inDark = [w.hands.left.holds, w.hands.right.holds];
      up();
      step(10);
      grip = { held, atEnd, inDark, again: take(mine().id) };
      up();
    }
    until(() => seen("night_ended").length > 0, 3000);
    expect(until(() => readyForLobby(w, false), 900)).toBe(true);
    step(120);
  }
  const count = (kind: GameEvent["kind"]) => seen(kind).length;
  return {
    w, game, events, seen, stacksAtResult, downOn, grip, notWhole, table: table(),
    counts: { pot_ended: count("pot_ended"), pot_pushed: count("pot_pushed"), hand_ended: count("hand_ended"), player_left: count("player_left"), night_ended: count("night_ended"), hand_started: count("hand_started") },
    settledOn: [...settledOn],
    holds: [w.hands.left.holds, w.hands.right.holds],
  };
};

type Night = ReturnType<typeof play>;
const VALUE = config.game.stackValue;

/** What every night here holds to: nothing twice, the game whole on every tick, the table's money the game's, all $800 on the table. */
const whole = (r: Night) => {
  const v = r.w.game.view!;
  expect(r.notWhole).toBe(0);
  expect(r.game.totalStacks()).toBe(r.game.expectedTotalStacks());
  expect(r.table.seats).toEqual(SEATS.map((s) => v.seats[s].stacks));
  expect(r.table.pot).toBe(v.potStacks);
  expect((r.table.seats.reduce((a, b) => a + b, 0) + r.table.pot) * VALUE).toBe(800);
  expect(r.seen("ante_paid").filter((e) => e.seat === "You").length).toBe(1);
};

// MEASURED on 4b9e17d140 (and the same on 2a3208c0d6): [seed, the pot of hand 1 in stacks, his stacks beside it].
describe.each([[9, 10, 17], [12, 13, 16]])("a pot he has won and the Leave, by the mouse and the wrist: seed %i, a pot of %i stacks, %i of his own", (seed, pot, own) => {
  it("no Leave: the pot is named his once, pushed once, and hand 2 asks his ante", () => {
    const r = play(seed, "never");
    const won = r.seen("pot_ended")[0]!;
    expect([won.winners, won.potStacks, r.stacksAtResult]).toEqual([["You"], pot, own]);
    expect(r.counts).toEqual({ pot_ended: 1, pot_pushed: 1, hand_ended: 1, player_left: 0, night_ended: 0, hand_started: 2 });
    // Hand 2 has begun and his ante is asked, not paid: the pot of hand 1 is his, once.
    expect(r.w.game.view!.seats.You.stacks).toBe(own + pot);
    expect(r.settledOn).toEqual([]);
    whole(r);
  }, 120_000);

  it("L down with his winning cards shown and no result yet: he folds, the pot stays in the middle, nothing is named or pushed", () => {
    const r = play(seed, "ready");
    expect(r.counts).toEqual({ pot_ended: 0, pot_pushed: 0, hand_ended: 0, player_left: 1, night_ended: 1, hand_started: 1 });
    expect(r.stacksAtResult).toBe(own);
    expect(r.seen("player_left")[0]).toMatchObject({ midHand: true, dollars: own * VALUE });
    expect(r.seen("night_ended")[0]).toMatchObject({ reason: "left", playerDollars: own * VALUE });
    expect(r.w.game.view!.seats.You.inHand).toBe(false);
    expect(r.seen("hand_shown").some((e) => e.seat === "You")).toBe(true);
    expect(r.table.pot).toBe(pot);
    expect([r.settledOn.length, r.holds]).toEqual([1, [null, null]]);
    whole(r);
  }, 120_000);

  it("L down on the tick of pot_ended: the pot is pushed to him once, on the way out, and he leaves with it; a grip closed in the farewell is open in the dark", () => {
    const r = play(seed, "won");
    const won = r.seen("pot_ended")[0]!;
    const dollars = (own + pot) * VALUE;
    expect([won.winners, won.potStacks, r.stacksAtResult]).toEqual([["You"], pot, own]);
    expect(r.counts).toEqual({ pot_ended: 1, pot_pushed: 1, hand_ended: 0, player_left: 1, night_ended: 1, hand_started: 1 });
    expect(r.seen("pot_pushed")[0]!.tick).toBe(r.seen("player_left")[0]!.tick);
    expect(r.seen("player_left")[0]).toMatchObject({ midHand: false, dollars });
    expect(r.seen("night_ended")[0]).toMatchObject({ reason: "left", playerDollars: dollars });
    expect(r.table.pot).toBe(0);
    expect(r.grip!.held).not.toBeNull();
    expect(r.grip!.atEnd).toBe(r.grip!.held);
    expect([r.grip!.inDark, r.grip!.again]).toEqual([[null, null], null]);
    expect([r.settledOn.length, r.holds]).toEqual([1, [null, null]]);
    whole(r);
  }, 120_000);

  it("L down on the tick of pot_pushed: the one push stands, and he leaves with the same money", () => {
    const r = play(seed, "pushed");
    const won = r.seen("pot_ended")[0]!;
    expect(r.counts).toEqual({ pot_ended: 1, pot_pushed: 1, hand_ended: 0, player_left: 1, night_ended: 1, hand_started: 1 });
    expect(r.seen("pot_pushed")[0]!.tick).toBeLessThan(r.seen("player_left")[0]!.tick);
    // His stacks are read on the tick of the push here: the pot is already in them.
    expect([won.winners, won.potStacks, r.stacksAtResult]).toEqual([["You"], pot, own + pot]);
    expect(r.seen("player_left")[0]).toMatchObject({ midHand: false, dollars: (own + pot) * VALUE });
    expect(r.seen("night_ended")[0]).toMatchObject({ reason: "left", playerDollars: (own + pot) * VALUE });
    expect(r.table.pot).toBe(0);
    expect([r.settledOn.length, r.holds]).toEqual([1, [null, null]]);
    whole(r);
  }, 120_000);
});

describe("the tick of pot_ended itself, by the mouse and the wrist: seed 9", () => {
  it("a Leave that lands one tick before pot_ended, or on the tick it would have been named, folds; one tick after it the pot is his, pushed once", () => {
    const [pot, own] = [10, 17];
    // The measure: L down on the tick pot_ended is read gives the tick of pot_ended and how long the wrist takes.
    const first = play(9, "won");
    const ended = first.seen("pot_ended")[0]!.tick;
    const takes = first.seen("player_left")[0]!.tick - first.downOn;
    expect(takes).toBeGreaterThan(60);
    const landed = [-1, 0, 1].map((d) => {
      const r = play(9, "aimed", { aim: ended + d - takes });
      whole(r);
      expect([r.counts.player_left, r.counts.night_ended, r.counts.hand_ended, r.settledOn.length, r.holds]).toEqual([1, 1, 0, 1, [null, null]]);
      const left = r.seen("player_left")[0]!;
      expect(r.seen("night_ended")[0]).toMatchObject({ reason: "left", playerDollars: left.dollars });
      return { on: left.tick - ended, midHand: left.midHand, dollars: left.dollars, named: r.counts.pot_ended, pushed: r.counts.pot_pushed, pot: r.table.pot };
    });
    expect(landed).toEqual([
      { on: -1, midHand: true, dollars: own * VALUE, named: 0, pushed: 0, pot },
      // MEASURED: the Leave is taken before the game's step of the same tick, so the result is never named in that night.
      { on: 0, midHand: true, dollars: own * VALUE, named: 0, pushed: 0, pot },
      { on: 1, midHand: false, dollars: (own + pot) * VALUE, named: 1, pushed: 1, pot: 0 },
    ]);
  }, 300_000);
});

describe("a pot won with no showdown and the Leave, by the mouse and the wrist: seed 268, a pot of 5 stacks, 18 of his own", () => {
  const [seed, pot, own] = [268, 5, 18];
  const bet = { bet: true };

  it("no Leave: his bet of one stack, the three men fold, the pot is his once and hand 2 asks his ante", () => {
    const r = play(seed, "never", bet);
    const won = r.seen("pot_ended")[0]!;
    expect([won.winners, won.endedBy, won.potStacks, r.stacksAtResult]).toEqual([["You"], "everyone_folded", pot, own]);
    expect(r.counts).toEqual({ pot_ended: 1, pot_pushed: 1, hand_ended: 1, player_left: 0, night_ended: 0, hand_started: 2 });
    expect(r.w.game.view!.seats.You.stacks).toBe(own + pot);
    expect(r.settledOn).toEqual([]);
    whole(r);
  }, 120_000);

  it("L down with his bet in and the men still to answer: he folds, his bet stays in the pot, nothing is named or pushed", () => {
    const r = play(seed, "ready", bet);
    expect(r.counts).toEqual({ pot_ended: 0, pot_pushed: 0, hand_ended: 0, player_left: 1, night_ended: 1, hand_started: 1 });
    expect(r.seen("player_left")[0]).toMatchObject({ midHand: true, dollars: own * VALUE });
    expect(r.seen("night_ended")[0]).toMatchObject({ reason: "left", playerDollars: own * VALUE });
    expect(r.table.pot).toBeGreaterThanOrEqual(pot);
    expect([r.settledOn.length, r.holds]).toEqual([1, [null, null]]);
    whole(r);
  }, 120_000);

  it("L down on the tick of pot_ended, and on the tick of pot_pushed: one push, and he leaves with the pot", () => {
    for (const when of ["won", "pushed"] as const) {
      const r = play(seed, when, bet);
      const won = r.seen("pot_ended")[0]!;
      expect([won.winners, won.endedBy, won.potStacks]).toEqual([["You"], "everyone_folded", pot]);
      expect(r.counts).toEqual({ pot_ended: 1, pot_pushed: 1, hand_ended: 0, player_left: 1, night_ended: 1, hand_started: 1 });
      expect(r.seen("player_left")[0]).toMatchObject({ midHand: false, dollars: (own + pot) * VALUE });
      expect(r.seen("night_ended")[0]).toMatchObject({ reason: "left", playerDollars: (own + pot) * VALUE });
      expect(r.table.pot).toBe(0);
      if (when === "won") expect([r.grip!.held !== null, r.grip!.atEnd === r.grip!.held, r.grip!.inDark, r.grip!.again]).toEqual([true, true, [null, null], null]);
      expect([r.settledOn.length, r.holds]).toEqual([1, [null, null]]);
      whole(r);
    }
  }, 240_000);
});

describe("a split pot and the Leave, by the mouse and the wrist: seed 299101, a pot of 7 stacks, 18 of his own", () => {
  const [seed, pot, own, share, odd] = [299101, 7, 18, 3, 1];

  it("no Leave: he and Donnie are named, one push gives each 3, and the odd stack is carried into hand 2", () => {
    const r = play(seed, "never");
    const won = r.seen("pot_ended")[0]!;
    expect([won.winners, won.endedBy, won.potStacks, won.shares, won.oddStacksLeft, r.stacksAtResult]).toEqual([["Donnie", "You"], "showdown", pot, { Donnie: share, You: share }, odd, own]);
    expect(r.counts).toEqual({ pot_ended: 1, pot_pushed: 1, hand_ended: 1, player_left: 0, night_ended: 0, hand_started: 2 });
    expect(r.seen("pot_pushed")[0]!.to).toEqual(["Donnie", "You"]);
    expect(r.seen("hand_started")[1]).toMatchObject({ carriedStacks: odd });
    expect(r.w.game.view!.seats.You.stacks).toBe(own + share);
    whole(r);
  }, 120_000);

  it("L down with his cards shown and no result yet: he folds, the whole pot stays in the middle", () => {
    const r = play(seed, "ready");
    expect(r.counts).toEqual({ pot_ended: 0, pot_pushed: 0, hand_ended: 0, player_left: 1, night_ended: 1, hand_started: 1 });
    expect(r.seen("player_left")[0]).toMatchObject({ midHand: true, dollars: own * VALUE });
    expect(r.seen("night_ended")[0]).toMatchObject({ reason: "left", playerDollars: own * VALUE });
    expect(r.table.pot).toBe(pot);
    expect([r.settledOn.length, r.holds]).toEqual([1, [null, null]]);
    whole(r);
  }, 120_000);

  it("L down on the tick of pot_ended, and on the tick of pot_pushed: one push to the two of them, he leaves with his share, the odd stack stays", () => {
    for (const when of ["won", "pushed"] as const) {
      const r = play(seed, when);
      const v = r.w.game.view!;
      expect(r.counts).toEqual({ pot_ended: 1, pot_pushed: 1, hand_ended: 0, player_left: 1, night_ended: 1, hand_started: 1 });
      expect(r.seen("pot_pushed")[0]!.to).toEqual(["Donnie", "You"]);
      expect(r.seen("player_left")[0]).toMatchObject({ midHand: false, dollars: (own + share) * VALUE });
      expect(r.seen("night_ended")[0]).toMatchObject({ reason: "left", playerDollars: (own + share) * VALUE });
      expect([v.seats.You.stacks, v.potStacks, r.table.pot]).toEqual([own + share, odd, odd]);
      if (when === "won") expect([r.grip!.held !== null, r.grip!.atEnd === r.grip!.held, r.grip!.inDark, r.grip!.again]).toEqual([true, true, [null, null], null]);
      expect([r.settledOn.length, r.holds]).toEqual([1, [null, null]]);
      whole(r);
    }
  }, 240_000);
});
