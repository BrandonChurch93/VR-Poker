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

describe("desktop poker keys", () => {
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
