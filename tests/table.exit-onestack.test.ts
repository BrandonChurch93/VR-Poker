// A LEAVE AFTER EXACTLY ONE STACK OF A LARGER PRICE IS TAKEN: THAT ONE STACK COMES BACK, ONCE (the lead's B9728, Dec 16,
// 2026, 10:13 PM MT: "The early Leave after one vs two stacks matters: preserve coverage of a single-stack partial
// refund elsewhere"; B9740: "Add separate single-stack and split/new milestones").
// Tests only: no source is changed for it. Its night is its own; no other test's night is used or changed.
//
// WHY HERE: the one case of tests/table.exit-refund.test.ts that leaves after a single stack of four ("first of
// four": paid 17, back 1) depends on how a roll broken for an earlier price leaves the piles. This fixture has the
// same milestone with NO roll in it: the player pays from his loose piles only, so the one-stack take does not move
// with any change to how a roll is broken. THE NO-ROLL CLAIM IS OF THIS FIXTURE ONLY (the lead's B9702).
//
// THE NIGHT: the engine's own night (preset night.first, seed 1987, the game's autoplay, the dealer's built hand
// registered as the film has it), stepped to the first quiet tick of the first hand's draw (t0). Pressed 30, 40 and
// 50 ticks on: a boombox (5 stacks), a lighter (1) and a camera (4). CONSTRUCTED: the presses are scripted (no
// finger path), the hands are the still hands, and the Leave is pressed at a STATE of the night: the first tick the
// camera's row is read with one of its four stacks taken.
//
// THE MILESTONES, each pinned to its tick as MEASURED on 88d5283055 (ticks are the tick stepped):
//   debited        boombox 5 at 4439, lighter 1 at 5391, camera 4 at 6208, each to the house, once
//   taken          boombox: 5 stacks at 4564; lighter: stack.You.2 at 5516; camera: stack.You.0 ALONE at 6332
//                  (the player's first pile had 7; five went for the boombox and one for the lighter)
//   left           6333, the camera's row read with 3 left; the game gives 40 dollars back (the camera's 4 stacks:
//                  three never taken, one taken)
//   said back      once, on 6376 (43 ticks on: the Leave follows the take by one tick), by the dealer's hand:
//                  stack.You.0 and no other
//   at the end     stack.You.0 lies in the player's pile, his own; the camera is not handed over; nothing is spent
//                  and nothing handed over after the Leave; no row is left; no stack or roll was made; the felt's
//                  count of every seat and of the pot is the game's (the player 12)
//   the books      on every tick from t0 the felt, less what is owed, plus the stacks on their way back, is the
//                  game's, but on the three debits' ticks and the Leave's own
// A headset: nothing here is about one.
import { afterEach, describe, expect, it, vi } from "vitest";
import { config } from "../src/core/config";
import { createEngine } from "../src/core/engine";
import { makeSystems } from "../src/core/systems";
import { stillInputs, type World } from "../src/core/world";
import { forgetNoSteps } from "../src/scenes/table/handsteps";
import { moneyOf, potOf, worthOf } from "../src/scenes/table/money";
import { owedStacksOf } from "../src/scenes/table/owed";
import { owedBackOf } from "../src/scenes/table/owedback";
import { seatThree } from "../src/scenes/men/nightwrists.tool";
import { registerSalHandSteps } from "../src/scenes/sal/built/handsteps";
import { readTheList } from "../src/sound/testing/listread";

vi.setConfig({ testTimeout: 600_000 });
const takeAway: (() => void)[] = [];
afterEach(() => { while (takeAway.length) takeAway.pop()!(); forgetNoSteps(); });

const SEATS = ["You", "Sal", "Vince", "Donnie"] as const;
const quiet = (w: World): boolean =>
  w.men.Sal.action === "idle" && w.things.waitingDeal === null && !w.things.list.some((t) => t && (t.kind === "card" || t.kind === "stack") && t.data.path === true);

describe("a Leave after exactly one stack of a four-stack price is taken (no roll in this fixture)", () => {
  it("seed 1987: the camera's first stack alone is taken, the player leaves, and that one stack comes back once", async () => {
    await readTheList();
    const seated = await seatThree("rough");
    takeAway.push(registerSalHandSteps(seated.men.Sal as never, config));
    const set = makeSystems();
    const engine = createEngine({ seed: 1987, mode: "capture", preset: "night.first", config, systems: set.systems, autoplay: true });
    const w = engine.world as World;
    for (let i = 0; i < 15000 && w.game.view?.stage !== "before_draw"; i++) engine.step(1);
    for (let i = 0; i < 3000 && !quiet(w); i++) engine.step(1);
    const t0 = w.tick;
    expect(t0).toBe(4408);
    const money0 = w.things.list.filter((t) => t && (t.kind === "stack" || t.kind === "roll")).map((t) => t.id).sort();
    expect(money0.filter((id) => id.startsWith("roll.You"))).toEqual(["roll.You.0"]);
    const due = new Map<number, string[]>([[t0 + 30, ["shop.buy:boombox"]], [t0 + 40, ["shop.buy:lighter"]], [t0 + 50, ["shop.buy:camera"]]]);
    let leaveNow = false;
    let pressed = -1;
    engine.setSource({
      name: "scripted",
      at: (tick) => ({ ...stillInputs(tick, config), presses: [...(due.get(tick) ?? []), ...(leaveNow && pressed < 0 ? ((pressed = tick), ['move:{"do":"leave"}']) : [])] }),
    });

    const spends: [what: string, stacks: number, to: string, tick: number][] = [];
    const takes: [tick: number, row: number, things: string[]][] = [];
    const backs: [tick: number, stacks: number, things: string[]][] = [];
    const left: [tick: number, givenBack: number, dollars: number][] = [];
    const ended: [tick: number, givenBack: number][] = [];
    const handed: [uid: string, tick: number][] = [];
    const off: number[] = [];
    const rollBroken: number[] = [];
    for (let i = 0; i < 4000 && !w.game.over; i++) {
      // The Leave at a state, read before the step: the camera's row with one of its four stacks taken.
      if (!leaveNow) leaveNow = (w.things.owed ?? []).some((r) => r.kind === "purchase" && r.what === "camera" && r.stacks === 3);
      engine.step(1);
      const T = w.tick - 1;
      for (const e of w.game.happenings) {
        const x = e as unknown as { kind: string; what?: string; stacks?: number; to?: string; givenBack?: number; dollars?: number };
        if (x.kind === "money_spent") spends.push([String(x.what), Number(x.stacks), String(x.to), T]);
        if (x.kind === "roll_broken") rollBroken.push(T);
        if (x.kind === "player_left") left.push([T, Number(x.givenBack), Number(x.dollars)]);
        if (x.kind === "night_ended") ended.push([T, Number(x.givenBack)]);
      }
      const taken = w.things.owedTaken;
      if (taken?.tick === T) for (const r of w.things.owedTakes ?? []) takes.push([T, r.n, [...r.things]]);
      const back = w.things.owedBack;
      if (back && back.tick !== backs[backs.length - 1]?.[0]) backs.push([back.tick, back.stacks, [...back.things]]);
      while (handed.length < w.shop.bought.length) handed.push([String(w.shop.bought[handed.length]!.uid), T]);
      const v = w.game.view!;
      const felt = [...SEATS.map((s) => worthOf(moneyOf(w.things, s))), worthOf(potOf(w.things))];
      const game = [...SEATS.map((s) => v.seats[s].stacks), v.potStacks];
      if ([felt[0]! - owedStacksOf(w.things) + owedBackOf(w).length, ...felt.slice(1)].join() !== game.join()) off.push(T);
    }

    // debited
    expect(spends).toEqual([["boombox", 5, "house", 4439], ["lighter", 1, "house", 5391], ["camera", 4, "house", 6208]]);
    expect(rollBroken, "no roll is broken in this fixture").toEqual([]);
    // taken: the camera's first stack alone
    expect(takes).toEqual([
      [4564, 1, ["stack.You.12", "stack.You.10", "stack.You.8", "stack.You.6", "stack.You.4"]],
      [5516, 2, ["stack.You.2"]],
      [6332, 3, ["stack.You.0"]],
    ]);
    // left
    expect(pressed).toBe(6333);
    expect(left).toEqual([[6333, 40, 120]]);
    expect(ended.map((e) => e[1])).toEqual([40]);
    // said back, once, that one stack
    expect(backs).toEqual([[6376, 1, ["stack.You.0"]]]);
    // at the end
    expect(w.game.over).toBe(true);
    const back = w.things.list.find((t) => t && t.id === "stack.You.0")!;
    expect([back.owner, back.data.spot, back.where, back.heldBy]).toEqual(["You", "pile", "table", null]);
    expect(handed).toEqual([["bought.1", 4971], ["bought.2", 6147]]);
    expect(w.shop.orders).toEqual([]);
    expect(w.shop.held).toEqual([]);
    expect(w.shop.serve ?? null).toBeNull();
    expect(w.things.owed ?? []).toEqual([]);
    expect(owedBackOf(w)).toEqual([]);
    expect(w.things.list.filter((t) => t && (t.kind === "stack" || t.kind === "roll")).map((t) => t.id).sort(), "no stack or roll was made").toEqual(money0);
    const v = w.game.view!;
    expect([...SEATS.map((s) => worthOf(moneyOf(w.things, s))), worthOf(potOf(w.things))]).toEqual([...SEATS.map((s) => v.seats[s].stacks), v.potStacks]);
    expect(v.seats.You.stacks).toBe(12);
    expect(moneyOf(w.things, "You").filter((t) => t.kind === "roll").map((t) => t.id)).toEqual(["roll.You.0"]);
    // the books
    expect(off, "ticks on which the felt, less what is owed, plus what is on its way back, is not the game's").toEqual([4439, 5391, 6208, 6333]);
  });
});
