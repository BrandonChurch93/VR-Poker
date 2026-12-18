// HIS MONEY SET DOWN ON HIS SIDE OF HIS LINE STAYS ON HIS SIDE AND IS NO BET (the lead's B11361 and B11369, Dec 18,
// 2026; whole_game_joiner; private scratch, not joined). "What matters at the line is whether the real game records a
// bet without a deliberate push." "Aim for nearest legal same-side place for a gentle requested set-down on our side
// rather than suppressing bets, teleporting or zeroing motion." "The line and 1.2s rule do not change."
// THE REAL ENGINE, THE REAL TABLE AND THE MOUSE, by live mouse events only (the bench of tests/hands.bet.test.ts,
// which is not changed: its functions are copied here). Nothing is written into the table, the game or the hand.
// MEASURED before the remedy (96755be839, queries.ts 0262c0f3ee), seed 2, his open turn before the draw, the bound's
// flag off (the page as it is) and on: his stack carried to Vince's roll at (-265.5, 8.0) mm, short of his line, and
// let go at rest came to lie at (-302.5, -51.4), past it; the reader told push_stacks 1 and the game said bet, 1
// stack, 10 dollars (seed 5: call). Out of turn the game refused the push and the table took the stack home.
// THE ROWS (each on a fresh night; "said" is what the move reader read and what the game said of the player):
//   1 to 5  set down over another man's money short of his line, on his turn: flag off, flag on, over the top of a
//           pile of stacks, seeds 5 and 9;
//   6, 7    the same out of turn (while the cards are dealt; after his own bet of the turn);
//   8       set down again after being taken up again from where it came to lie, then carried past his line;
//   9, 10   a deliberate crossing to (0, 90), flag off and on: it is his bet as before;
//   11      set down on bare felt on his side;
//   12, 13  his roll and his car keys set down over another man's money short of his line;
//   14      a real toss: his stack let go on a fast sweep toward the middle goes where its speed takes it.
// Asked of a set-down short of his line (1 to 8 first part, 11, 12, 13): the thing is let go and comes to rest on
// the table; it rests short of his line; the reader reads no push and the game says no move, no refusal and no
// return of his; a stack is still his and of his pile, and his stacks count what they did; on his turn it is still
// his turn; it shares height with no body its outline is in; with the flag off the holding wrist goes no farther
// in a tick than tests/hands.bet.test.ts allows (2.2 m/s). Asked of a crossing (8 second part, 9, 10): it rests past
// his line, one push is read and the game says his move. Asked of the toss: what the reader reads agrees with the
// side it came to rest on. No tick, place or distance of a run is written here but the places aimed at.
// With GRID_OUT set the rows are written to that file.
import { appendFileSync, writeFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { config } from "../src/core/config";
import { createEngine } from "../src/core/engine";
import { makeSystems } from "../src/core/systems";
import type { HandSide, Thing, Vec3 } from "../src/core/world";
import { HAND_SIDES } from "../src/core/world";
import { dist } from "../src/hands/math";
import { BOUND, HOVER, mouseHands } from "../src/hands/sources/mouse";
import { tablePort } from "../src/hands/table-port";
import { isPastLineOf } from "../src/scenes/table";
import { depthBetween, footprintOf } from "../src/scenes/table/landing";
import { OWN_PLACE_M } from "../src/scenes/table/queries";
import { halfOf } from "../src/scenes/table/things";

const hz = config.clock.tickHz;
const OTHERS_MM = 5;
/** The bar of tests/hands.bet.test.ts for the wrist that holds a thing, the bound's flag off. */
const HELD_STEP_MM = (2.2 / hz) * 1000;
const BET_AT: [number, number] = [0, 0.09];
const SETTLE_TICKS = 30;

const bench = (seed: number) => {
  const { systems } = makeSystems({ playerByHands: true });
  const engine = createEngine({ seed, systems });
  const world = engine.world;
  const mouse = mouseHands(config, tablePort);
  engine.setSource(mouse);
  const list = () => world.things.list as Thing[];
  let heldStep = { mm: 0, tick: 0, side: "left" as HandSide, holds: "" };
  const wristWas: Record<HandSide, Vec3 | null> = { left: null, right: null };
  const said: string[] = [];
  let heard = 0;
  const step = (n = 1) => {
    for (let i = 0; i < n; i++) {
      engine.step(1);
      for (const x of HAND_SIDES) {
        const h = world.hands[x];
        const was = wristWas[x];
        if (was && h.holds !== null) {
          const mm = dist(h.wrist.p, was) * 1000;
          if (mm > heldStep.mm)
            heldStep = { mm, tick: world.tick, side: x, holds: h.holds };
        }
        wristWas[x] = [...h.wrist.p] as Vec3;
      }
      for (const m of world.hands.moves)
        said.push(`tick ${world.tick} read ${JSON.stringify(m)}`);
      const all = world.game.happenings;
      if (all.length < heard) heard = 0;
      for (const e of all.slice(heard) as unknown as Record<string, unknown>[])
        if (e.seat === "You" || e.kind === "move_refused" || e.kind === "stacks_returned" || e.kind === "ante_paid")
          said.push(`tick ${e.tick} the game: ${JSON.stringify(e).slice(0, 220)}`);
      heard = all.length;
    }
  };
  let x = 0;
  let y = -0.2;
  const to = (point: Vec3, seconds: number): boolean => {
    const s = mouse.screenOf(point);
    if (!s || Math.abs(s[0]) > 1 || Math.abs(s[1]) > 1) return false;
    const steps = Math.max(1, Math.round(seconds * hz));
    const x0 = x;
    const y0 = y;
    for (let i = 1; i <= steps; i++) {
      const u = i / steps;
      x = x0 + (s[0] - x0) * u;
      y = y0 + (s[1] - y0) * u;
      mouse.push(world.tick, { type: "move", x, y });
      step(1);
    }
    return true;
  };
  const holder = (id: string): HandSide | null =>
    world.hands.left.holds === id
      ? "left"
      : world.hands.right.holds === id
        ? "right"
        : null;
  /** The thing taken where it lies, carried over `at` on the felt and laid there. */
  const bet = (id: string, at: [number, number] = BET_AT): HandSide | null => {
    for (const seconds of [0.3, 0.15, 0.1]) {
      to(tablePort.shape(world, id)!.p, seconds);
      step(12);
    }
    mouse.push(world.tick, { type: "down" });
    for (let i = 0; i < 300 && holder(id) === null; i++) step(1);
    step(30);
    const by = holder(id);
    to([at[0], config.seat.tableHeightM, at[1]], 0.7);
    step(30);
    mouse.push(world.tick, { type: "up" });
    for (
      let i = 0;
      i < 400 &&
      (i < 30 ||
        world.hands.left.holds !== null ||
        world.hands.right.holds !== null);
      i++
    )
      step(1);
    return by;
  };
  /** The same in a hurry, for a second stack laid before the first is read: the pointer goes straight to the thing and presses. */
  const betQuick = (id: string, at: [number, number]): HandSide | null => {
    to(tablePort.shape(world, id)!.p, 0.2);
    mouse.push(world.tick, { type: "down" });
    for (let i = 0; i < 300 && holder(id) === null; i++) step(1);
    const by = holder(id);
    to([at[0], config.seat.tableHeightM, at[1]], 0.5);
    step(12);
    mouse.push(world.tick, { type: "up" });
    for (
      let i = 0;
      i < 400 &&
      (i < 6 ||
        world.hands.left.holds !== null ||
        world.hands.right.holds !== null);
      i++
    )
      step(1);
    return by;
  };
  /** On to the player's turn (`what`), at most `seconds`. */
  const until = (what: string | null, seconds: number): boolean => {
    for (let i = 0; i < hz * seconds; i++) {
      const p = world.game.pending;
      if (p?.actor === "You" && (what === null || p.what === what)) return true;
      step(1);
    }
    return false;
  };
  /** His money's places: stacks that lie over one another are one place, its top stack the one a hand takes; then his roll. */
  const places = (): string[] => {
    const tops: Thing[] = [];
    const mine = list().filter(
      (t) =>
        t.kind === "stack" &&
        t.owner === "You" &&
        t.where === "table" &&
        t.data.spot === "pile",
    );
    for (const t of [...mine].sort((a, b) => b.p[1] - a.p[1]))
      if (
        !tops.some((q) => Math.hypot(q.p[0] - t.p[0], q.p[2] - t.p[2]) < 0.02)
      )
        tops.push(t);
    const roll = list().find((t) => t.kind === "roll" && t.owner === "You");
    return [...tops.map((t) => t.id), ...(roll ? [roll.id] : [])];
  };
  const snap = () => new Map(list().map((t) => [t.id, [...t.p] as Vec3]));
  /** How far every thing but `but` has moved since `was`, mm: the game's own play (a stack the table paid to the pot on its own way since `sinceTick`) apart. */
  const moved = (was: Map<string, Vec3>, but: string[], sinceTick: number) => {
    const paid: string[] = [];
    const mens: string[] = [];
    let others = { id: "", mm: 0 };
    for (const t of list()) {
      const p0 = was.get(t.id);
      // a thing in a man's hand moves with the man (MEASURED: card.37, 342.0 mm while he looks at his cards)
      if (!p0 || but.includes(t.id) || t.where !== "table") continue;
      const mm = dist(t.p, p0) * 1000;
      if (
        t.id.startsWith("stack.You.") &&
        t.data.spot === "pot" &&
        Number(t.data.pathT0) >= sinceTick
      ) {
        if (mm > OTHERS_MM)
          paid.push(
            `${t.id} ${mm.toFixed(1)} mm to (${t.p[0].toFixed(3)}, ${t.p[2].toFixed(3)}) by the table's way from tick ${t.data.pathT0}, ${Number(t.data.pathFly) + Number(t.data.pathSlide)} ticks`,
          );
      } else if (
        Number(t.data.pathT0) +
          Number(t.data.pathFly) +
          Number(t.data.pathSlide) >=
        sinceTick
      ) {
        // a thing on a way of the table's own that ends after then (a man's ante, a card dealt): the game's play
        if (mm > OTHERS_MM) mens.push(t.id);
      } else if (mm > others.mm) others = { id: t.id, mm };
    }
    return { paid, mens, others };
  };
  const thing = (id: string) => list().find((t) => t.id === id)!;
  /** On to the tick the move reader reads a move of his, at most `ticks`; the tick, or -1. */
  const readWithin = (ticks: number): number => {
    const had = said.filter((x) => x.includes(" read ")).length;
    for (let i = 0; i < ticks; i++) {
      if (said.filter((x) => x.includes(" read ")).length > had)
        return world.tick;
      step(1);
    }
    return -1;
  };
  return {
    mouse,
    to,
    holder,
    list,
    world,
    step,
    bet,
    betQuick,
    until,
    places,
    snap,
    moved,
    thing,
    readWithin,
    said,
    heldStep: () => heldStep,
    mark: () =>
      (heldStep = { mm: 0, tick: world.tick, side: "left", holds: "" }),
  };
};


const mm = (p: readonly number[]) => `(${p.map((v) => (v * 1000).toFixed(1)).join(", ")})`;
const pastL = (p: readonly number[]) => isPastLineOf("You", [p[0]!, p[2]!]);
/** The bodies a lying thing shares height with inside its outline (the table's own outlines, landing.ts). */
const inBodies = (list: readonly Thing[], s: Thing): string[] => {
  const foot = footprintOf(s);
  const out: string[] = [];
  for (const g of list) {
    if (!g || g === s || g.where !== "table" || g.heldBy !== null) continue;
    const depth = depthBetween(foot, footprintOf(g));
    if (!(depth > 0)) continue;
    const shares = Math.min(s.p[1] + halfOf(s), g.p[1] + halfOf(g)) - Math.max(s.p[1] - halfOf(s), g.p[1] - halfOf(g));
    if (shares > OWN_PLACE_M) out.push(`${g.id} outline in outline ${(depth * 1000).toFixed(1)} mm, ${(shares * 1000).toFixed(1)} mm of height shared`);
  }
  return out;
};

type When = "turn" | "dealing" | "after his bet";
type Aim = "roll" | "pile top" | "bare" | "bet";
type What = "stack" | "roll" | "keys";

describe("his money set down on his side of his line (B11361, B11369)", () => {
  let wrote = false;
  const say = (l: string) => { const file = process.env.GRID_OUT; if (!file) return; if (!wrote) { writeFileSync(file, ""); wrote = true; } appendFileSync(file, l + "\n"); };
  const horizon = Math.round(config.game.commitSeconds * hz) + 600;

  /** A fresh night on to the moment asked: his ante paid by a carry, then his turn (or the deal, or his own bet read). */
  const night = (seed: number, bound: boolean, when: When) => {
    HOVER.onArm = true; BOUND.on = bound;
    const b = bench(seed);
    expect(b.until("ante", 120), "his ante's turn comes").toBe(true);
    b.step(SETTLE_TICKS);
    b.bet(b.places()[0]!);
    expect(b.readWithin(Math.round(config.game.commitSeconds * hz) + 60), "his ante is read").toBeGreaterThan(0);
    b.step(2);
    if (when !== "dealing") {
      let turn = false;
      for (let i = 0; i < hz * 240 && !turn; i++) { const q = b.world.game.pending; turn = q?.actor === "You" && q.what !== "ante"; if (!turn) b.step(1); }
      expect(turn, "his turn comes").toBe(true);
    }
    b.step(SETTLE_TICKS);
    if (when === "after his bet") {
      b.bet(b.places()[0]!);
      expect(b.readWithin(Math.round(config.game.commitSeconds * hz) + 60), "his own bet of the turn is read").toBeGreaterThan(0);
      b.step(SETTLE_TICKS);
    }
    return b;
  };
  type B = ReturnType<typeof night>;
  const stacksOfHis = (b: B) => b.list().filter((x) => x.kind === "stack" && x.owner === "You").length;
  const placeOf = (b: B, aim: Aim): [number, number] => {
    if (aim === "bet") return BET_AT;
    if (aim === "bare") return [0.2, 0.25];
    const theirs = b.list().filter((t) => (t.kind === "stack" || t.kind === "roll") && t.owner !== "You" && t.owner !== null && t.where === "table" && t.heldBy === null && !pastL(t.p) && Math.hypot(t.p[0], t.p[2]) < 0.75);
    const pick = aim === "roll" ? [...theirs].sort((x, y) => x.p[2] - y.p[2] || y.p[1] - x.p[1])[0] : theirs.filter((t) => t.kind === "stack").sort((x, y) => y.p[1] - x.p[1] || x.p[2] - y.p[2])[0];
    expect(pick, "another man's money lies short of his line").toBeDefined();
    say(`  aimed at ${pick!.id} of ${pick!.owner} at ${mm(pick!.p)}`);
    return [pick!.p[0], pick!.p[2]];
  };
  /** The pointer to the thing, press, carry to `L`, button up at rest (or on a fast sweep on toward `tossTo`); then on to the horizon. */
  const setDown = (b: B, id: string, L: [number, number], tossTo?: [number, number]) => {
    const t = b.thing(id);
    const pendingWas = JSON.stringify(b.world.game.pending);
    const saidWas = b.said.length, hisWas = stacksOfHis(b);
    for (const seconds of [0.3, 0.15, 0.1]) { b.to(tablePort.shape(b.world, id)!.p, seconds); b.step(12); }
    b.mouse.push(b.world.tick, { type: "down" });
    for (let i = 0; i < 300 && b.holder(id) === null; i++) b.step(1);
    b.step(30);
    const by = b.holder(id);
    const reached = b.to([L[0], config.seat.tableHeightM, L[1]], 0.7);
    b.step(30);
    b.mark();
    if (tossTo) { b.mouse.push(b.world.tick + 7, { type: "up" }); b.to([tossTo[0], config.seat.tableHeightM, tossTo[1]], 10 / hz); }
    else b.mouse.push(b.world.tick, { type: "up" });
    const up = b.world.tick;
    say(`  ${id} taken by ${by}; pointer's place ${mm(L)} past his line ${isPastLineOf("You", L)}, reached ${reached}; up t${up}; pending ${pendingWas}`);
    let rel = -1, slept = -1, first: number[] | null = null, heldMm = 0;
    for (let k = 1; k <= horizon; k++) {
      b.step(1);
      if (rel < 0 && t.heldBy === null) { rel = k; heldMm = b.heldStep().mm; say(`  +${k} out of the hand at ${mm(t.p)} ${t.where}; the holding wrist's largest step since the pointer came to rest ${heldMm.toFixed(2)} mm`); }
      if (rel >= 0 && slept < 0 && t.where === "table" && t.asleep) { slept = k; first = [...t.p]; say(`  +${k} FIRST REST ${mm(t.p)} past his line ${pastL(t.p)}; ${(Math.hypot(t.p[0] - L[0], t.p[2] - L[1]) * 1000).toFixed(1)} mm from the pointer's place; shares height with [${inBodies(b.list(), t).join("; ")}]`); }
    }
    const heard = b.said.slice(saidWas);
    const out = {
      by, rel, slept, heldMm, first, firstPast: first ? pastL(first) : null, firstIn: [] as string[],
      endPast: pastL(t.p), owner: t.owner, spot: String(t.data.spot), where: t.heldBy ?? t.where, asleep: t.asleep,
      movedSince: first ? dist(t.p, first as Vec3) : -1,
      reads: heard.filter((x) => x.includes(" read ") && x.includes("push_stacks")), keysReads: heard.filter((x) => x.includes(" read ") && x.includes("stake_keys")),
      moves: heard.filter((x) => x.includes('"kind":"move"') && x.includes('"seat":"You"')),
      refused: heard.filter((x) => x.includes("move_refused") || x.includes("stacks_returned")),
      pendingWas, pendingNow: JSON.stringify(b.world.game.pending), hisWas, hisNow: stacksOfHis(b), heard,
    };
    say(`  ${horizon} ticks after the up: ${id} ${mm(t.p)} ${out.where}${t.asleep ? " asleep" : ""} past his line ${out.endPast}; owner ${t.owner} spot ${t.data.spot}; ${(out.movedSince * 1000).toFixed(1)} mm from its first rest; his stacks ${out.hisWas} to ${out.hisNow}; pending now ${out.pendingNow}`);
    say(`  SAID (${heard.length}): ${heard.map((x) => x.slice(0, 200)).join(" | ") || "nothing"}`);
    return out;
  };
  type R = ReturnType<typeof setDown>;
  /** A set-down short of his line: it stays his, on his side, and nothing is read or said of it. */
  const staysHis = (name: string, r: R, b: B, id: string, flagOff: boolean, onHisTurn: boolean) => {
    expect(r.by, `${name}: taken`).not.toBeNull();
    expect(r.rel, `${name}: it is out of the hand`).toBeGreaterThan(0);
    expect(r.slept, `${name}: it comes to rest on the table`).toBeGreaterThan(0);
    expect(r.firstPast, `${name}: it comes to rest short of his line (first rest ${r.first ? mm(r.first) : "none"})`).toBe(false);
    expect(r.endPast, `${name}: it lies short of his line at the end`).toBe(false);
    expect(r.reads, `${name}: the reader reads no push`).toEqual([]);
    expect(r.moves, `${name}: the game says no move of his`).toEqual([]);
    expect(r.refused, `${name}: the game refuses nothing and returns nothing`).toEqual([]);
    expect(r.hisNow, `${name}: his stacks count what they did`).toBe(r.hisWas);
    const t = b.thing(id);
    expect(t.owner, `${name}: it is still his`).toBe("You");
    if (t.kind === "stack") expect(r.spot, `${name}: it is of his pile`).toBe("pile");
    if (t.where === "table" && t.heldBy === null) expect(inBodies(b.list(), t), `${name}: it shares height with no body its outline is in`).toEqual([]);
    if (onHisTurn) expect(r.pendingNow, `${name}: it is still his turn`).toBe(r.pendingWas);
    if (flagOff) expect(r.heldMm, `${name}: the holding wrist's largest step in one tick, mm`).toBeLessThanOrEqual(HELD_STEP_MM + 0.01);
  };
  /** A crossing: it rests past his line, one push is read and the game says his move. */
  const isHisBet = (name: string, r: R) => {
    expect(r.rel > 0 && r.slept > 0, `${name}: let go and at rest`).toBe(true);
    expect(r.firstPast, `${name}: it comes to rest past his line`).toBe(true);
    expect(r.reads.length, `${name}: one push is read`).toBe(1);
    expect(r.moves.length, `${name}: the game says his move`).toBe(1);
    expect(r.hisNow, `${name}: his stacks are one fewer`).toBe(r.hisWas - 1);
  };
  const flags = { hover: HOVER.onArm, bound: BOUND.on };
  const rows: [string, number, boolean, When, Aim][] = [
    ["1. his turn, flag off, over another man's roll", 2, false, "turn", "roll"],
    ["2. his turn, flag on, over another man's roll", 2, true, "turn", "roll"],
    ["3. his turn, flag off, over the top of another man's pile of stacks", 2, false, "turn", "pile top"],
    ["4. his turn, seed 5, flag off, over another man's roll", 5, false, "turn", "roll"],
    ["5. his turn, seed 9, flag off, over another man's roll", 9, false, "turn", "roll"],
    ["6. out of turn, the cards being dealt, flag off, over another man's roll", 2, false, "dealing", "roll"],
    ["7. out of turn, after his own bet of the turn, flag off, over another man's roll", 2, false, "after his bet", "roll"],
    ["11. his turn, flag off, on bare felt on his side", 2, false, "turn", "bare"],
  ];
  for (const [name, seed, bound, when, aim] of rows) {
    it(`a stack of his set down short of his line stays his and is no bet: ${name}`, { timeout: 300_000 }, () => {
      try {
        say(`=== ${name} ===`);
        const b = night(seed, bound, when);
        const id = b.places()[0]!;
        const r = setDown(b, id, placeOf(b, aim));
        staysHis(name, r, b, id, !bound, when === "turn");
      } finally { HOVER.onArm = flags.hover; BOUND.on = flags.bound; }
    });
  }
  it("8. taken up again from where it came to lie and set down there again it stays his; carried past his line after, it is his bet", { timeout: 300_000 }, () => {
    try {
      say("=== 8. repeat pickup, then a deliberate crossing (his turn, flag off) ===");
      const b = night(2, false, "turn");
      const id = b.places()[0]!;
      const L = placeOf(b, "roll");
      staysHis("8, first set-down", setDown(b, id, L), b, id, true, true);
      staysHis("8, second set-down", setDown(b, id, L), b, id, true, true);
      isHisBet("8, carried past his line", setDown(b, id, BET_AT));
    } finally { HOVER.onArm = flags.hover; BOUND.on = flags.bound; }
  });
  for (const [name, bound] of [["9. flag off", false], ["10. flag on", true]] as const) {
    it(`a deliberate crossing is his bet as before: ${name}`, { timeout: 300_000 }, () => {
      try {
        say(`=== ${name}: a deliberate crossing to (0, 90), his turn ===`);
        const b = night(2, bound, "turn");
        isHisBet(name, setDown(b, b.places()[0]!, BET_AT));
      } finally { HOVER.onArm = flags.hover; BOUND.on = flags.bound; }
    });
  }
  for (const [name, what] of [["12. his roll", "roll"], ["13. his car keys", "keys"]] as const) {
    it(`${name} set down over another man's money short of his line makes no move of his`, { timeout: 300_000 }, () => {
      try {
        say(`=== ${name} set down over another man's roll, his turn, flag off ===`);
        const b = night(2, false, "turn");
        const thing = b.list().find((t) => t.kind === what && (what === "keys" || t.owner === "You"));
        expect(thing, `${name} is on the table`).toBeDefined();
        const r = setDown(b, thing!.id, placeOf(b, "roll"));
        expect(r.by, `${name}: taken`).not.toBeNull();
        expect(r.rel > 0 && r.slept > 0, `${name}: let go and at rest`).toBe(true);
        expect(r.endPast, `${name}: it lies short of his line at the end`).toBe(false);
        expect(r.reads, `${name}: the reader reads no push`).toEqual([]);
        expect(r.keysReads, `${name}: the reader reads no stake of the keys`).toEqual([]);
        expect(r.moves, `${name}: the game says no move of his`).toEqual([]);
        expect(r.refused, `${name}: the game refuses nothing and returns nothing`).toEqual([]);
        expect(r.pendingNow, `${name}: it is still his turn`).toBe(r.pendingWas);
      } finally { HOVER.onArm = flags.hover; BOUND.on = flags.bound; }
    });
  }
  it("14. a real toss: a stack let go on a fast sweep toward the middle is read by the side it comes to rest on", { timeout: 300_000 }, () => {
    try {
      say("=== 14. a real toss from (-200, 250) toward (-60, -160), the button up on the way (his turn, flag off) ===");
      const b = night(2, false, "turn");
      const r = setDown(b, b.places()[0]!, [-0.2, 0.25], [-0.06, -0.16]);
      expect(r.rel > 0 && r.slept > 0, "14: let go and at rest").toBe(true);
      expect(r.reads.length > 0, "14: a push is read exactly when it came to rest past his line").toBe(r.firstPast === true);
    } finally { HOVER.onArm = flags.hover; BOUND.on = flags.bound; }
  });
});
