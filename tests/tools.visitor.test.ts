// The visitor pass's plan (tools/lib/visitor-plan.mjs): what a visitor with mouse hands does next, from the
// page's own state. kit/09-QA-GAUNTLET.md, row 3: "One whole hand by mouse hands".
import { describe, expect, it } from "vitest";
// @ts-expect-error plain JavaScript helper of the tools
import { planOf, takenOf, cuesOf, cueLines, cueThingOf, CUE_THINGS, looseStacks, insideBox, pixelOf, moneyHeld, againFaults, nightsKept, MOVES, SWAP_SLOTS, STACK_SPOTS, KNOCK_SPOT, SHOW_SPOT } from "../tools/lib/visitor-plan.mjs";
import { LINE } from "../src/scenes/table/layout";

const R = LINE.radius;
const thing = (id: string, x: number, z: number) => ({ id, p: [x, 0.74, z] });
const mine = [thing("stack.You.1", -0.1, 0.4), thing("stack.You.2", 0, 0.38), thing("stack.You.3", 0.1, 0.42), thing("roll.You.1", 0.2, 0.45), thing("stack.Sal.1", 0, -0.4), thing("fan.You", 0, 0.5)];
const view = (over: object = {}) => ({ handNumber: 1, nightOver: false, nightEndReason: null, stage: "ante", toCallStacks: 0, showdown: null, ...over });
const ask = (what: string, v: object = {}, things = mine) => planOf({ pending: { actor: "You", what }, view: view(v), things, anteStacks: 1, lineRadius: R, hand: 1 });

describe("the visitor's plan", () => {
  it("waits while the night has not started, while nobody is asked and while a man is asked", () => {
    expect(planOf({ pending: null, view: null, things: [], anteStacks: 1, lineRadius: R }).do).toBe("wait");
    expect(planOf({ pending: null, view: view(), things: mine, anteStacks: 1, lineRadius: R }).do).toBe("wait");
    expect(planOf({ pending: { actor: "Sal", what: "ante" }, view: view(), things: mine, anteStacks: 1, lineRadius: R })).toEqual({ do: "wait", why: "Sal: ante" });
  });
  it("antes with the ante's stacks, the player's own loose stacks nearest the line first, never a man's and never a roll", () => {
    expect(ask("ante")).toEqual({ do: "push", why: "ante", stacks: 1, ids: ["stack.You.2"] });
    expect(looseStacks(mine, R)).toEqual(["stack.You.2", "stack.You.1", "stack.You.3"]);
  });
  it("of stacks in a pile the top one is taken first, then the next one down", () => {
    const pile = [0, 1, 2].map((i) => ({ id: `stack.You.${i}`, p: [-0.3, 0.74 + i * 0.006, 0.3] }));
    expect(looseStacks(pile, R)).toEqual(["stack.You.2", "stack.You.1", "stack.You.0"]);
  });
  it("a stack already past the line is not loose", () => {
    expect(looseStacks([...mine, thing("stack.You.4", 0.03, 0.08)], R)).not.toContain("stack.You.4");
  });
  it("his stacks are the ones the state says he owns: one named after him in a man's pile is not his, one won from a man is", () => {
    const lost = { id: "stack.You.9", p: [0.33, 0.75, 0.08], owner: "Donnie" };
    const won = { id: "stack.Donnie.3", p: [-0.3, 0.75, 0.3], owner: "You" };
    const own = { id: "stack.You.1", p: [-0.27, 0.743, 0.346], owner: "You" };
    expect(looseStacks([lost, won, own], R)).toEqual(["stack.Donnie.3", "stack.You.1"]);
  });
  it("a pixel is inside the picture's box only within its edges: a place under a 720 high picture is no place to press", () => {
    const box = { left: 0, top: 0, width: 1280, height: 720 };
    expect(insideBox([712, 688], box)).toBe(true);
    expect(insideBox([718, 725], box)).toBe(false);
    expect(insideBox([395, 727], box)).toBe(false);
    expect(insideBox([-1, 300], box)).toBe(false);
    expect(insideBox([640, 719], box)).toBe(false);
  });
  it("checks with a knock where nothing is bet, calls with the stacks it costs where something is", () => {
    expect(ask("turn", { stage: "bet", toCallStacks: 0 })).toEqual({ do: "knock", why: "check" });
    expect(ask("turn", { stage: "bet", toCallStacks: 2 })).toEqual({ do: "push", why: "call", stacks: 2, ids: ["stack.You.2", "stack.You.1"] });
  });
  it("stops by name where a call asks more loose stacks than lie on the player's side", () => {
    const got = ask("turn", { toCallStacks: 4 });
    expect(got.do).toBe("stop");
    expect(got.why).toContain("call asks 4 stacks and 3 lie loose");
  });
  it("keeps all five at the draw, shows at the show, and stops by name at a step it does not play", () => {
    expect(ask("draw").do).toBe("keep");
    expect(ask("show").do).toBe("show");
    expect(ask("stake_keys")).toEqual({ do: "stop", why: 'the player is asked for "stake_keys", which this pass does not play' });
  });
  it("is done when the next hand has started; a night that ends inside the hand before a showdown is a stop", () => {
    expect(ask("ante", { handNumber: 2 }).do).toBe("done");
    expect(ask("ante", { nightOver: true, showdown: { endedBy: "showdown" } }).do).toBe("done");
    expect(ask("ante", { nightOver: true, nightEndReason: "left" }).do).toBe("stop");
  });
  it("every spot for stacks is past the line; the knock and the shown cards are on the player's side of it", () => {
    for (const [x, z] of STACK_SPOTS) expect(Math.hypot(x, z)).toBeLessThan(R - 0.03);
    expect(Math.hypot(KNOCK_SPOT[0], KNOCK_SPOT[1])).toBeGreaterThan(R);
    expect(Math.hypot(SHOW_SPOT[0], SHOW_SPOT[1])).toBeGreaterThan(R);
  });
  it("a point of the picture is a point of the window; the money check is the same sum", () => {
    const box = { left: 10, top: 20, width: 1280, height: 720 };
    expect(pixelOf([-1, 1], box)).toEqual([10, 20]);
    expect(pixelOf([1, -1], box)).toEqual([1290, 740]);
    expect(pixelOf([0, 0], box)).toEqual([650, 380]);
    expect(moneyHeld(400, 400)).toBe(true);
    expect(moneyHeld(400, 399)).toBe(false);
    expect(moneyHeld(Number.NaN, Number.NaN)).toBe(false);
  });
});

describe("the visitor's other moves (--moves)", () => {
  const withMoves = (pending: object | null, v: object, moves: string[], extra: object = {}) => planOf({ pending, view: view(v), things: mine, anteStacks: 1, lineRadius: R, hand: 1, moves, ...extra });
  const you = (what: string) => ({ actor: "You", what });
  const bet = { stage: "before_draw", round: "before_draw", betStacks: 1, raisesLeftThisRound: 3 };

  it("with no move named the plan is the plain hand, as before", () => {
    expect(withMoves(you("ante"), {}, [])).toEqual({ do: "push", why: "ante", stacks: 1, ids: ["stack.You.2"] });
    expect(withMoves(you("turn"), { ...bet, toCallStacks: 0 }, [])).toEqual({ do: "knock", why: "check" });
    expect(withMoves(you("draw"), {}, [])).toEqual({ do: "keep", why: "keep all five" });
    expect(withMoves({ actor: "Sal", what: "turn" }, bet, [])).toEqual({ do: "wait", why: "Sal: turn" });
  });
  it("two-at-ante carries one stack more than the ante", () => {
    expect(withMoves(you("ante"), {}, ["two-at-ante"])).toMatchObject({ do: "push", stacks: 2, uses: "two-at-ante" });
  });
  it("early knocks while a man is asked in a betting round, and at no other wait", () => {
    expect(withMoves({ actor: "Vince", what: "turn" }, bet, ["early"])).toMatchObject({ do: "early", uses: "early" });
    expect(withMoves({ actor: "Vince", what: "turn" }, { stage: "draw", round: null }, ["early"]).do).toBe("wait");
    expect(withMoves({ actor: "Sal", what: "ante" }, { round: null }, ["early"]).do).toBe("wait");
    expect(withMoves(null, bet, ["early"]).do).toBe("wait");
  });
  it("short pushes one stack only where two or more are asked, and the rest of the call follows", () => {
    expect(withMoves(you("turn"), { ...bet, toCallStacks: 2 }, ["short"])).toMatchObject({ do: "push", stacks: 1, uses: "short" });
    expect(withMoves(you("turn"), { ...bet, toCallStacks: 1 }, ["short"])).toEqual({ do: "push", why: "call", stacks: 1, ids: ["stack.You.2"] });
    expect(withMoves(you("turn"), { ...bet, toCallStacks: 2 }, [], { lying: 1 })).toMatchObject({ do: "push", stacks: 1, why: "call, the rest of it" });
  });
  it("raise is the call and the bet on top: a bet where nothing is to call; never where the round allows no raise", () => {
    expect(withMoves(you("turn"), { ...bet, toCallStacks: 0 }, ["raise"])).toMatchObject({ do: "push", why: "bet", stacks: 1, uses: "raise" });
    expect(withMoves(you("turn"), { ...bet, toCallStacks: 1 }, ["raise"])).toMatchObject({ do: "push", why: "raise", stacks: 2, uses: "raise" });
    expect(withMoves(you("turn"), { ...bet, toCallStacks: 1, raisesLeftThisRound: 0 }, ["raise"])).toMatchObject({ do: "push", why: "call" });
  });
  it("fold waits for the last hand asked for, and comes after a raise still to try", () => {
    expect(withMoves(you("turn"), { ...bet, toCallStacks: 1 }, ["fold"])).toEqual({ do: "fold", why: "fold", uses: "fold" });
    expect(planOf({ pending: you("turn"), view: view({ ...bet, toCallStacks: 1 }), things: mine, anteStacks: 1, lineRadius: R, hand: 2, moves: ["fold"] })).toMatchObject({ do: "push", why: "call" });
    expect(withMoves(you("turn"), { ...bet, toCallStacks: 1 }, ["raise", "fold"])).toMatchObject({ uses: "raise" });
  });
  it("swap gives up two cards at the draw", () => {
    expect(withMoves(you("draw"), {}, ["swap"])).toMatchObject({ do: "swap", slots: SWAP_SLOTS, uses: "swap" });
    expect(SWAP_SLOTS).toHaveLength(2);
  });
  it("each move is judged from the game's own rows", () => {
    const row = (kind: string, more: object = {}) => ({ tick: 1, kind, seat: "You", ...more });
    expect(takenOf("two-at-ante", [row("ante_paid", { stacks: 1 })], { anteStacks: 1 }).taken).toBe(true);
    expect(takenOf("two-at-ante", [row("ante_paid", { stacks: 2 })], { anteStacks: 1 }).taken).toBe(false);
    expect(takenOf("two-at-ante", [], { anteStacks: 1 })).toEqual({ taken: false, said: "no ante_paid of the player's" });
    expect(takenOf("early", [{ tick: 1, kind: "move_refused", tried: "knock", reason: "out_of_turn" }]).taken).toBe(true);
    expect(takenOf("early", [row("move", { move: "check", stacks: 0 })]).taken).toBe(false);
    expect(takenOf("early", []).taken).toBe(false);
    expect(takenOf("short", [{ tick: 1, kind: "move_refused", tried: "push_stacks", reason: "too_few" }]).taken).toBe(true);
    expect(takenOf("short", [row("move", { move: "call", stacks: 1 })]).taken).toBe(false);
    expect(takenOf("raise", [row("move", { move: "raise", stacks: 2 })])).toEqual({ taken: true, said: "raise of 2 stacks" });
    expect(takenOf("raise", [row("move", { move: "call", stacks: 1 })]).taken).toBe(false);
    expect(takenOf("raise", [{ tick: 1, kind: "move", seat: "Sal", move: "raise", stacks: 2 }]).taken).toBe(false);
    expect(takenOf("fold", [row("move", { move: "fold", stacks: 0 })]).taken).toBe(true);
    expect(takenOf("swap", [row("cards_swapped", { count: 2 })]).taken).toBe(true);
    expect(takenOf("swap", [row("cards_swapped", { count: 0 })]).taken).toBe(false);
    expect(() => takenOf("dance", [])).toThrow();
    expect(MOVES).toEqual(["two-at-ante", "early", "short", "raise", "swap", "fold"]);
  });
});

describe("the cues a visitor was given", () => {
  const rows: Record<string, { block: string; text: string }> = { "E2.01": { block: "E2", text: "Push one stack past it." }, "A1.02": { block: "A1", text: "Ante up." } };
  const rowOf = (id: string) => rows[id] ?? null;
  const asking = (over: object) => ({ tick: 100, hand: 1, stage: "ante", actor: "You", what: "ante", toCallStacks: 0, does: "ante", say: "Hand 1, ante", lines: [], ...over });
  it("names a turn by whether there is a bet to call", () => {
    expect(cueThingOf({ what: "turn", toCallStacks: 0 })).toBe("turn, nothing to call");
    expect(cueThingOf({ what: "turn", toCallStacks: 1 })).toBe("turn, a bet to call");
    expect(cueThingOf({ what: "draw", toCallStacks: 0 })).toBe("draw");
    expect(CUE_THINGS).toHaveLength(5);
  });
  it("keeps the first asking of each thing, with the lines begun before it and the teaching lines of block E2", () => {
    const cues = cuesOf(
      [
        asking({ lines: [{ lineId: "A1.02", moment: "A1.m01", speaker: "Sal", tick: 80 }, { lineId: "E2.01", moment: "E2.m01", speaker: "Sal", tick: 90 }, { lineId: null, speaker: "Sal", tick: 95 }] }),
        asking({ tick: 900, lines: [{ lineId: "A1.02", moment: "A1.m01", speaker: "Sal", tick: 880 }] }),
        asking({ tick: 300, actor: "Sal", what: "turn", does: "early" }),
        asking({ tick: 400, what: "turn", toCallStacks: 1, stage: "before_draw", does: "call" }),
      ],
      rowOf,
    );
    expect(cues.map((c: { thing: string }) => c.thing)).toEqual(CUE_THINGS);
    expect(cues[0]).toMatchObject({ asked: true, tick: 100, did: "ante", teaching: ["E2.01"], say: "Hand 1, ante" });
    expect(cues[0].lines.map((l: { lineId: string }) => l.lineId)).toEqual(["A1.02", "E2.01"]);
    expect(cues[0].lines[1]).toMatchObject({ block: "E2", text: "Push one stack past it." });
    // a man's turn the visitor moved in is not an asking of the visitor
    expect(cues[1]).toEqual({ thing: "turn, nothing to call", asked: false });
    expect(cues[2]).toMatchObject({ asked: true, tick: 400, teaching: [] });
    expect(cues[3].asked).toBe(false);
  });
  it("prints what nobody measured as NOT MEASURED, and a first asking with no teaching line as such", () => {
    const lines = cueLines(cuesOf([asking({ lines: [{ lineId: "A1.02", moment: "A1.m01", speaker: "Sal", tick: 80 }] })], rowOf));
    expect(lines[0]).toContain("no line of block E2 began before it");
    expect(lines[0]).toContain('A1.02 Sal "Ante up."');
    expect(lines[3]).toBe("draw: NOT MEASURED, the game did not ask for it in this visit");
  });
});

describe("a visitor who comes back (tools/visitor.mjs --again)", () => {
  const kept = JSON.stringify({ version: 1, nightsPlayed: 1, lastNightBust: false, heard: [] });
  const line = { lineId: "E3.01", moment: "E3.m01", speaker: "Sal", tick: 40 };
  const good = { sitShown: true, seated: true, night: 2, firstLine: line };

  it("reads the count of nights from what the page kept", () => {
    expect(nightsKept(kept)).toBe(1);
    expect(nightsKept("{not a memory")).toBeNull();
    expect(nightsKept(null)).toBeNull();
  });

  it("has no fault when the night sat at is the one after the nights kept, in the same page and on the page loaded anew", () => {
    expect(againFaults({ kept, sat: good, keptAtReload: kept, reloaded: good })).toEqual([]);
  });

  it("names each thing that is wrong", () => {
    expect(againFaults({ kept: null, sat: good, keptAtReload: null, reloaded: good })[0]).toContain("kept no count of nights");
    expect(againFaults({ kept, sat: { ...good, night: 1 }, keptAtReload: kept, reloaded: good })).toEqual(["in the same page: night 1, where 1 nights were kept and the next is 2"]);
    expect(againFaults({ kept, sat: { ...good, sitShown: false }, keptAtReload: kept, reloaded: good })).toEqual(['in the same page: no "Sit down" to press']);
    expect(againFaults({ kept, sat: good, keptAtReload: kept, reloaded: { ...good, seated: false } })).toEqual(['on the page loaded anew: "Sit down" was pressed and nobody was seated']);
    expect(againFaults({ kept, sat: { ...good, firstLine: null }, keptAtReload: kept, reloaded: good })).toEqual(["in the same page: seated, and no line began"]);
    expect(againFaults({ kept, sat: good, keptAtReload: null, reloaded: { ...good, night: 1 } })).toEqual(["loaded anew, the page held no nights where 1 were kept"]);
  });

  it("asks one write of the memory by the night's end, when the writes were counted", () => {
    expect(againFaults({ kept, sat: good, keptAtReload: kept, reloaded: good, writes: 1 })).toEqual([]);
    expect(againFaults({ kept, sat: good, keptAtReload: kept, reloaded: good, writes: 2 })).toEqual(["the page wrote its memory 2 times by the night's end, where once is asked"]);
    expect(againFaults({ kept, sat: good, keptAtReload: kept, reloaded: good, writes: 0 })).toEqual(["the page wrote its memory 0 times by the night's end, where once is asked"]);
  });

  it("with storage refused: nothing kept, night 2 in the same page, night 1 on the page loaded anew", () => {
    const first = { ...good, night: 1 };
    expect(againFaults({ kept: null, sat: good, keptAtReload: null, reloaded: first, writes: 1, refused: true })).toEqual([]);
    expect(againFaults({ kept: null, sat: first, keptAtReload: null, reloaded: first, refused: true })).toEqual(["in the same page, storage refused: night 1, where night 2 is asked"]);
    expect(againFaults({ kept: null, sat: good, keptAtReload: null, reloaded: good, refused: true })).toEqual(["on the page loaded anew, storage refused: night 2, where night 1 is asked"]);
    expect(againFaults({ kept, sat: good, keptAtReload: null, reloaded: first, refused: true })[0]).toContain("storage was refused and something was kept");
    expect(againFaults({ kept: null, sat: { ...good, seated: false }, keptAtReload: null, reloaded: first, refused: true })).toEqual(['in the same page: "Sit down" was pressed and nobody was seated']);
  });
});
