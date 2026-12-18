// The real reader consumes a stamped desktop key once, after it has seen this tick's
// table. No timers, browser events or renderer needed on this bench.
import { describe, expect, it } from "vitest";
import { config } from "../src/core/config";
import { createEngine } from "../src/core/engine";
import { stillInputs } from "../src/core/world";
import { gameSystem } from "../src/game/system";
import { movesSystem } from "../src/hands/moves";
import { pokerKeys, readShortcut } from "../src/hands/shortcuts";
import { tablePort } from "../src/hands/table-port";
import { makeThing } from "../src/scenes/table/things";

const seat = (ante = config.game.anteStacks) => {
  const c = { ...config, game: { ...config.game, anteStacks: ante } };
  const game = gameSystem();
  const engine = createEngine({ seed: 5, config: c, mode: "live", autoplay: false, systems: [movesSystem(tablePort), game] });
  const w = engine.world;
  w.ui.screen = "seated";
  const next = () => {
    for (let i = 0; i < 12000 && w.game.pending?.actor !== "You" && !w.game.over; i++) engine.step();
    expect(w.game.pending?.actor).toBe("You");
    return w.game.pending!.what;
  };
  expect(next()).toBe("ante");
  const keys = pokerKeys();
  const pack = (key: string) => keys.press(w, key);
  const read = (key: string) => readShortcut(w, pack(key) ?? "", ante);
  const issue = (presses: (string | null)[], headset = false) => {
    const at = w.tick;
    engine.setSource({ name: "keys", at: tick => {
      const inputs = stillInputs(tick, c);
      if (tick === at) {
        for (const press of presses) if (press) inputs.presses.push(press);
        if (headset) inputs.headsetField = { fovXDegrees: 92, fovYDegrees: 84, minDepthM: .05 };
      }
      return inputs;
    } });
    engine.step(1);
    return w.hands.moves;
  };
  const stack = () => makeThing(w.things, "stack", [-.25, .743, -.12], { owner: "You", data: { spot: "pile" } });
  const wait = () => engine.step(Math.ceil(c.game.commitSeconds * c.clock.tickHz) + 4);
  return { w, engine, game, keys, pack, read, issue, stack, wait, next };
};

/** A dealer-returned stack in the reader bench. The full game makes its own in table.change-call. */
const duringChange = (turn = false) => {
  const s = seat();
  const { w, issue, pack } = s;
  if (turn) {
    issue([pack("a")]);
    expect(s.next()).toBe("turn");
  }
  const change = makeThing(w.things, "stack", [-.25, .743, .31], {
    owner: "You", where: "man",
    data: { spot: "pile", path: true, mvKind: "change_out", mvSeat: config.game.dealer, brokeAt: w.tick, mvFromHand: true },
  });
  const land = () => {
    change.where = "table";
    change.asleep = true;
    change.data.path = false;
  };
  const pay = pack(turn ? "b" : "a")!;
  expect(pay).toBeTruthy();
  return { ...s, land, change, pay };
};

const duringBreak = () => {
  const s = duringChange(true);
  const roll = makeThing(s.w.things, "roll", [-.165, .767, .292], {
    owner: "You", where: "table",
    data: { spot: "gone", path: true, pathThen: "away", mvKind: "roll_in", mvSeat: config.game.dealer, brokeAt: s.w.tick },
  });
  const away = () => {
    roll.data.path = false;
    roll.where = "away";
  };
  return { ...s, roll, away };
};

describe("desktop poker keys", () => {
  it("remembers B through this spent roll and its change, not the roll alone", () => {
    const { w, issue, pay, read, roll, away, land } = duringBreak();
    const bet = read("b");
    expect(bet?.do).toBe("push_stacks");
    expect(issue([pay])).toEqual([]);
    expect(w.hands.more.reader.afterChange?.press).toBe(pay);
    roll.where = "air";
    expect(issue([])).toEqual([]);
    away();
    expect(issue([])).toEqual([]);
    land();
    expect(issue([])).toEqual([bet]);
    expect(issue([])).toEqual([]);
    expect(w.hands.more.reader.afterChange).toBeUndefined();
  });

  it.each(["held", "missed", "pending handoff", "restamped", "unlinked", "diverted", "not spent", "another dealer",
           "held change", "diverted change", "roll alone", "price", "physical bet"])(
    "drops the bet during the dealer's exchange on %s, even if the money settles next", cause => {
      const { w, issue, pay, roll, away, change, land, stack } = duringBreak();
      expect(issue([pay])).toEqual([]);
      expect(w.hands.more.reader.afterChange?.press).toBe(pay);
      const v = w.game.view!;
      if (cause === "held") roll.heldBy = "right";
      if (cause === "missed") roll.data.handOffMissed = w.tick;
      if (cause === "pending handoff") roll.data.handOff = w.tick;
      if (cause === "restamped") roll.data.mvAgain = true;
      if (cause === "unlinked") roll.data.brokeAt = w.tick;
      if (cause === "diverted") roll.data.pathThen = "";
      if (cause === "not spent") roll.data.spot = "pile";
      if (cause === "another dealer") roll.data.mvSeat = "Vince";
      if (cause === "held change") change.data.mvHold = w.tick;
      if (cause === "diverted change") change.data.pathThen = "away";
      if (cause === "roll alone") land();
      if (cause === "price") w.game.view = { ...v, toCallStacks: v.toCallStacks + 1 };
      if (cause === "physical bet") stack();
      expect(issue([]).some(m => m.do === "push_stacks")).toBe(false);
      expect(w.hands.more.reader.afterChange).toBeUndefined();
      roll.heldBy = null;
      away();
      land();
      w.things.list = [change];
      w.game.view = v;
      expect(issue([])).toEqual([]);
      expect(w.hands.more.reader.shortcutPaymentTick).toBeUndefined();
    },
  );

  it("holds one priced payment through the dealer's flight, not one per repeated press", () => {
    const { w, issue, land, change, pay, game } = duringChange();
    expect(issue([pay, pay])).toEqual([]);
    change.where = "air";
    expect(issue([])).toEqual([]);
    expect(w.hands.more.reader.afterChange?.press).toBe(pay);
    expect(w.hands.more.reader.shortcutPaymentTick).toBeUndefined();
    land();
    const at = w.tick;
    expect(issue([])).toEqual([{ do: "push_stacks", stacks: config.game.anteStacks }]);
    expect(w.hands.more.reader.shortcutPaymentTick).toBe(at);
    expect(issue([])).toEqual([]);
    expect(w.hands.more.reader.afterChange).toBeUndefined();
    expect(game.night()!.events.filter(e => e.kind === "ante_paid" && e.seat === "You")).toHaveLength(1);
  });

  it.each(["headset", "leave", "hold leave", "page", "autoplay", "another key", "prompt", "price", "bank", "short",
           "stack over line", "take cash", "throw cash", "another path", "change diverted", "physical move"])(
    "forgets a pending payment on %s, even if the stack lands the next tick", cause => {
      const { w, issue, land, change, pay, stack } = duringChange();
      expect(issue([pay])).toEqual([]);
      expect(w.hands.more.reader.afterChange?.press).toBe(pay);
      const v = w.game.view!, step = w.game.stepNumber;
      const presses: string[] = [];
      if (cause === "leave") presses.push("watch.leave");
      if (cause === "hold leave") w.ui.hold = { item: "leave", fromTick: w.tick };
      if (cause === "page") w.ui.screen = "page";
      if (cause === "autoplay") w.hands.autoplay = true;
      if (cause === "another key") presses.push("watch.help");
      if (cause === "prompt") w.game.stepNumber++;
      if (cause === "price") w.game.view = { ...v, toCallStacks: v.toCallStacks + 1 };
      if (cause === "bank") w.game.view = { ...v, seats: { ...v.seats, You: { ...v.seats.You, stacks: v.seats.You.stacks - 1 } } };
      if (cause === "short") w.game.view = { ...v, player: { ...v.player, stacksPastTheLine: 1 } };
      if (cause === "stack over line") stack();
      if (cause === "take cash") stack().heldBy = "right";
      if (cause === "throw cash") stack().where = "air";
      if (cause === "another path") change.data.homeN = 0;
      if (cause === "change diverted") change.data.mvKind = "take_back";
      if (cause === "physical move") w.hands.more.knockMoves.push({ side: "left", struckAt: w.tick });
      const moves = issue(presses, cause === "headset");
      expect(moves.some(m => m.do === "push_stacks")).toBe(false);
      expect(w.hands.more.reader.afterChange).toBeUndefined();
      w.hands.more.knockMoves.length = 0;
      w.ui.hold = null;
      w.ui.screen = "seated";
      w.hands.autoplay = false;
      w.game.stepNumber = step;
      w.game.view = v;
      w.things.list = [change];
      land();
      expect(issue([])).toEqual([]);
      expect(w.hands.more.reader.shortcutPaymentTick).toBeUndefined();
    },
  );

  it("a fresh fold supersedes a bet while change is coming", () => {
    const { w, issue, pack, pay, land } = duringChange(true);
    expect(issue([pay])).toEqual([]);
    expect(w.hands.more.reader.afterChange?.press).toBe(pay);
    expect(issue([pack("x")])).toEqual([{ do: "cards_past_line", cards: [0, 1, 2, 3, 4] }]);
    expect(w.hands.more.reader.afterChange).toBeUndefined();
    land();
    expect(issue([])).toEqual([]);
    expect(w.hands.more.reader.shortcutPaymentTick).toBeUndefined();
  });

  it("never saves a payment for non-dealer motion, stale marks or a mixed key batch", () => {
    const { w, issue, pay, land, change } = duringChange();
    change.data.mvSeat = "Vince";
    expect(issue([pay])).toEqual([]);
    expect(w.hands.more.reader.afterChange).toBeUndefined();
    change.data.mvSeat = config.game.dealer;
    delete change.data.brokeAt;
    expect(issue([pay])).toEqual([]);
    expect(w.hands.more.reader.afterChange).toBeUndefined();
    change.data.brokeAt = w.tick;
    delete change.data.mvFromHand;
    expect(issue([pay])).toEqual([]);
    expect(w.hands.more.reader.afterChange).toBeUndefined();
    change.data.mvFromHand = true;
    expect(issue([pay, "watch.help"])).toEqual([]);
    expect(w.hands.more.reader.afterChange).toBeUndefined();
    land();
    expect(issue([])).toEqual([]);
  });

  it("consumes at most one decision, never a stale key, a page key, autoplay or a headset input", () => {
    const { w, pack, issue, wait } = seat();
    const pay = pack("A")!;
    expect(pay).toBeTruthy();
    expect(issue([pay], true)).toEqual([]);
    w.ui.screen = "page";
    expect(pack("a")).toBeNull();
    expect(issue([pay])).toEqual([]);
    w.ui.screen = "seated";
    w.hands.autoplay = true;
    expect(pack("a")).toBeNull();
    expect(issue([pay])).toEqual([]);
    w.hands.autoplay = false;
    expect([pack("b"), pack("d"), pack("y"), pack("s")]).toEqual([null, null, null, null]);
    expect(issue([pay, pay])).toEqual([{ do: "push_stacks", stacks: config.game.anteStacks }]);
    expect(w.game.happenings.filter(e => e.kind === "ante_paid" && e.seat === "You")).toHaveLength(1);
    expect(issue([pay])).toEqual([]);
    wait();
    expect(w.hands.moves).toEqual([]);
  });

  it("a physical bet owns the waiting tick and its commit tick, even with two keys queued", () => {
    const { w, pack, engine, issue, stack, wait, game } = seat();
    const pay = pack("a");
    stack();
    expect(issue([pay])).toEqual([]);
    const commit = w.hands.reading[0]!.commitTick;
    engine.step(commit - w.tick);
    expect(w.tick).toBe(commit);
    expect(issue([pay, pay])).toEqual([{ do: "push_stacks", stacks: 1 }]);
    expect(w.hands.more.reader.toldStacks).toBe(1); // the physical reader, not a named payment
    wait();
    const events = game.night()!.events;
    expect(events.filter(e => e.kind === "ante_paid" && e.seat === "You")).toHaveLength(1);
    expect(events.filter(e => e.kind === "move_refused")).toHaveLength(0);
  });

  it("a key adds only the unpaid share, never a withdrawn or still-moving stack", () => {
    const { w, pack, issue, stack, wait } = seat(4);
    const one = stack();
    stack();
    wait();
    expect(w.game.view!.player.stacksPastTheLine).toBe(2);
    one.heldBy = "left";
    expect(issue([pack("a")])).toEqual([]);
    one.heldBy = null;
    one.p[2] = .31;
    expect(issue([pack("a")])).toEqual([]);
    expect(w.game.view!.player.stacksPastTheLine).toBe(1);
    expect(issue([pack("a")])).toEqual([{ do: "push_stacks", stacks: 3 }]);
    expect(w.game.happenings).toContainEqual(expect.objectContaining({ kind: "ante_paid", seat: "You", stacks: 4 }));
    expect(w.game.view!.player.stacksPastTheLine).toBe(0);
  });

  it("bets, raises, calls at the cap and never spends more than the player's last stacks", () => {
    const { w, read } = seat();
    w.game.pending = { actor: "You", what: "turn" };
    const v = w.game.view!;
    w.game.view = { ...v, stage: "after_draw", toCallStacks: 0, betStacks: 2, raisesLeftThisRound: 2 };
    expect(read("a")).toBeNull(); // check is a knock, not a cash push
    expect(read("b")).toEqual({ do: "push_stacks", stacks: 2 });
    w.game.view = { ...w.game.view, toCallStacks: 4, player: { ...v.player, stacksPastTheLine: 1 } };
    expect(read("a")).toEqual({ do: "push_stacks", stacks: 3 });
    expect(read("B")).toEqual({ do: "push_stacks", stacks: 5 });
    w.game.view = { ...w.game.view, raisesLeftThisRound: 0 };
    expect(read("b")).toEqual({ do: "push_stacks", stacks: 3 });
    w.game.view = { ...w.game.view, seats: { ...v.seats, You: { ...v.seats.You, stacks: 2 } } };
    expect(read("a")).toEqual({ do: "push_stacks", stacks: 1 });
    expect(read("b")).toEqual({ do: "push_stacks", stacks: 1 });
  });

  it("X surrenders one hand on a betting turn, never at the ante, draw or showdown", () => {
    const { w, pack, issue, next, game } = seat();
    expect(pack("x")).toBeNull();
    issue([pack("a")]);
    expect(next()).toBe("turn");
    const fold = pack("X");
    const tick = w.tick;
    expect(issue([fold, fold, pack("b")])).toEqual([{ do: "cards_past_line", cards: [0, 1, 2, 3, 4] }]);
    expect(w.hands.more.reader.shortcutFoldTick).toBe(tick);
    expect(w.game.happenings).toContainEqual(expect.objectContaining({ kind: "move", move: "fold", tick, seat: "You" }));
    expect(issue([fold])).toEqual([]);
    expect(game.night()!.events.filter(e => e.kind === "move" && e.seat === "You")).toHaveLength(1);
    for (const what of ["draw", "show", "stake_keys"] as const) {
      w.game.pending = { actor: "You", what };
      expect(pack("x")).toBeNull();
    }
  });

  it("toggles marks only on the draw; a rejected fourth card can be taken back and the next draw starts clear", () => {
    const { w, pack, issue, keys, next } = seat();
    pack("1");
    expect(keys.marks(w)).toEqual([]);
    issue([pack("a")]);
    while (next() === "turn") issue([w.game.view!.toCallStacks ? pack("a") : 'move:{"do":"knock"}']);
    expect(w.game.pending!.what).toBe("draw");
    for (const k of "4152") pack(k);
    expect(keys.marks(w)).toEqual([0, 1, 3, 4]);
    const four = pack("d");
    issue([four]);
    expect(w.game.happenings).toContainEqual(expect.objectContaining({ kind: "move_refused", reason: "too_many_cards" }));
    expect(w.hands.more.reader.shortcutFoldTick).toBeUndefined();
    pack("4");
    expect(issue([pack("D")])).toEqual([{ do: "cards_past_line", cards: [0, 1, 4] }]);
    expect(keys.marks(w)).toEqual([]);
    expect(issue([four])).toEqual([]);
  });

  it("expires marked positions and stamped moves even if the next prompt has the same name", () => {
    const { w, keys, pack, read } = seat();
    w.game.pending = { actor: "You", what: "draw" };
    for (const change of [
      () => w.game.stepNumber++,
      () => { w.game.view = { ...w.game.view!, handNumber: w.game.view!.handNumber + 1 }; },
      () => { w.game.view = { ...w.game.view!, nightNumber: w.game.view!.nightNumber + 1 }; },
      () => w.seed++,
    ]) {
      pack("3");
      const stale = pack("d")!;
      expect(keys.marks(w)).toEqual([2]);
      change();
      expect(readShortcut(w, stale, 1)).toBeNull();
      expect(read("d")).toEqual({ do: "knock" });
    }
  });

  it("only lets the uncontested winner turn the cards up once, on either side of the push", () => {
    const { w, read, pack } = seat();
    const win = { endedBy: "everyone_folded" as const, winners: ["You" as const], potStacks: 5, tie: null, shown: [] };
    w.game.view = { ...w.game.view!, stage: "pot", showdown: win };
    for (const what of ["push_pot", "end_hand"] as const) {
      w.game.pending = { actor: "Sal", what };
      expect(read("S")).toEqual({ do: "show" });
      expect(pack("a")).toBeNull();
    }
    w.game.view = { ...w.game.view, showdown: { ...win, winners: ["Vince"] } };
    expect(pack("s")).toBeNull();
    w.game.view = { ...w.game.view, showdown: { ...win, endedBy: "showdown" } };
    expect(pack("s")).toBeNull();
    w.game.view = { ...w.game.view, showdown: win, player: { ...w.game.view.player, showedAfterWin: true } };
    expect(pack("s")).toBeNull();
  });
});
