// THE PAGE'S OWN BET (the lead's B1382, 6 and B1401, 1 and 2, Dec 6, 2026).
// The page's player bets by a CARRY: the hand takes a stack (or his roll) from where it lies, carries it over the
// felt and lays it past the line; the move reader reads what lies there once it has lain game.commitSeconds. On the
// real engine and the real table, seed 2, by the mouse, the bound's flag as the page has it (off):
//   1. a bet made that way from each of his three money places (his two piles and his roll) comes to rest past the
//      line, and no other thing moves more than 5 mm, but for what the game's own play moves, named in the row:
//      the roll past the line is read as 5 stacks, the ante is 1 stack, the game says ante_paid with 1 stack, and
//      the table pays it from his pile by its own way to the pot (src/scenes/table/index.ts, show ante_paid;
//      money.ts, toPot): MEASURED stack.You.14 from (-0.324, 0.298) to (0.011, 0.029), 430.5 mm, in 31 ticks
//      from the tick after the game's word;
//   2. the same for a bet of two stacks laid one after the other inside game.commitSeconds, and for a bet at his
//      next turn of the round;
//   3. while a hand holds a thing its wrist goes no farther in one tick than the reach's own top speed allows
//      (2.2 m/s: 36.67 mm at 60 ticks a second).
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

const hz = config.clock.tickHz;
const OTHERS_MM = 5;
const HELD_STEP_MM = (2.2 / hz) * 1000;
const BET_AT: [number, number] = [0, 0.09];
/** Ticks from his turn's start to the measure's start: the men's own antes are still landing when his turn comes (MEASURED: stack.Vince.14 ends its way at tick 3425, his turn is at 3424). */
const SETTLE_TICKS = 30;

const bench = () => {
  const { systems } = makeSystems({ playerByHands: true });
  const engine = createEngine({ seed: 2, systems });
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
        if (
          e.kind === "ante_paid" ||
          e.kind === "move" ||
          e.kind === "move_refused"
        )
          if (e.kind !== "move" || e.seat === "You")
            said.push(
              `tick ${e.tick} the game: ${e.kind}${e.kind === "move" ? ` ${e.move}` : ""}${e.stacks !== undefined ? ` ${e.stacks} stack(s)` : ""}${e.stacksSlidBack ? `, ${e.stacksSlidBack} slid back` : ""}${e.reason !== undefined ? ` (${e.reason})` : ""}`,
            );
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

const past = (t: Thing) => isPastLineOf("You", [t.p[0], t.p[2]]);
const at = (t: Thing) =>
  `(${t.p[0].toFixed(3)}, ${t.p[1].toFixed(3)}, ${t.p[2].toFixed(3)})`;

describe("the page's own bet, by a carry, on the real table", () => {
  it("the ante from each of his three money places: the thing rests past the line; no other thing moves over 5 mm but the stack the game's own play pays; the holding wrist's step stays inside the reach's speed", () => {
    HOVER.onArm = true;
    BOUND.on = false;
    const first = bench();
    expect(first.until("ante", 120)).toBe(true);
    const ids = first.places();
    expect(ids.length, `his money's places: ${ids.join(", ")}`).toBe(3);
    for (const id of ids) {
      const b = bench();
      expect(b.until("ante", 120)).toBe(true);
      b.step(SETTLE_TICKS);
      const was = b.snap();
      const t0 = b.world.tick;
      const by = b.bet(id);
      // to the tick the move reader reads the bet: the hand's own work ends there, and what moves after it is
      // the game's play (the pot is gathered, the next man is served)
      const readAt = b.readWithin(
        Math.round(config.game.commitSeconds * hz) + 60,
      );
      const t = { ...b.thing(id), p: [...b.thing(id).p] as Vec3 };
      const m = b.moved(was, [id], t0);
      const held = b.heldStep();
      b.step(120);
      m.paid = b.moved(was, [id], t0).paid;
      console.log(
        `the ante by a carry, MEASURED (seed 2, mouse, ${id} from (${was.get(id)![0].toFixed(3)}, ${was.get(id)![2].toFixed(3)}) by the ${by} hand): rests at ${at(t)}, past the line ${past(t)}; ${b.said.filter((s) => Number(s.split(" ")[1]) >= t0).join("; ")}; the game's own play: ${m.paid.join("; ") || "none of his"}${m.mens.length ? `, and by the table's own ways ${m.mens.join(", ")}` : ""}; every other thing moved at most ${m.others.mm.toFixed(2)} mm (${m.others.id}) to the tick the bet was read (${readAt}); the holding wrist's largest step ${held.mm.toFixed(2)} mm`,
      );
      expect(by, `${id}: taken`).not.toBeNull();
      expect(readAt, `${id}: the bet is read`).toBeGreaterThan(0);
      expect(past(t), `${id}: rests past the line at ${at(t)}`).toBe(true);
      expect(
        m.others.mm,
        `${id}: ${m.others.id} moved, mm`,
      ).toBeLessThanOrEqual(OTHERS_MM);
      expect(
        held.mm,
        `${id}: the holding wrist's largest step in one tick, mm`,
      ).toBeLessThanOrEqual(HELD_STEP_MM + 0.01);
      // a stack past the line pays the ante itself; the roll is read as 5 stacks, the ante is 1, and the game's
      // own play pays that 1 from his pile (the lead's B1401, 1): one stack, by the table's way to the pot
      expect(
        b.said.some((s) => s.includes("the game: ante_paid 1 stack(s)")),
        `${id}: the game says the ante is paid with 1 stack`,
      ).toBe(true);
      expect(
        m.paid.length,
        `${id}: stacks the table paid from his pile: ${m.paid.join("; ")}`,
      ).toBe(id.startsWith("roll.") ? 1 : 0);
    }
  }, 120_000);

  it("a bet at his next turn of the round, of two stacks laid one after the other before the first is read: both rest past the line, the two are read as one move, no other thing moves over 5 mm", () => {
    HOVER.onArm = true;
    BOUND.on = false;
    const b = bench();
    expect(b.until("ante", 120)).toBe(true);
    b.step(SETTLE_TICKS);
    const first = b.places()[0]!;
    b.bet(first);
    expect(
      b.readWithin(Math.round(config.game.commitSeconds * hz) + 60),
      "the ante is read",
    ).toBeGreaterThan(0);
    b.step(2);
    // his next turn that is not the ante
    let turn = false;
    for (let i = 0; i < hz * 240 && !turn; i++) {
      const p = b.world.game.pending;
      turn = p?.actor === "You" && p.what !== "ante";
      if (!turn) b.step(1);
    }
    expect(turn, "his next turn of the round comes").toBe(true);
    const pending = JSON.stringify(b.world.game.pending);
    b.step(SETTLE_TICKS);
    const was = b.snap();
    const t0 = b.world.tick;
    const saidWas = b.said.length;
    b.mark();
    const one = b.places()[0]!;
    const byOne = b.bet(one, [-0.04, 0.09]);
    const letGo = b.world.tick;
    const two = b.places()[0]!;
    const byTwo = b.betQuick(two, [0.04, 0.09]);
    const gap = b.world.tick - letGo;
    const readAt = b.readWithin(
      Math.round(config.game.commitSeconds * hz) + 60,
    );
    const a = { ...b.thing(one), p: [...b.thing(one).p] as Vec3 };
    const c = { ...b.thing(two), p: [...b.thing(two).p] as Vec3 };
    const m = b.moved(was, [one, two], t0);
    const held = b.heldStep();
    // what the game's own play does with the two after the read (the round's bet is 1 stack)
    b.step(120);
    const after = [one, two].map((id) => {
      const t = b.thing(id);
      return `${id} ${(dist(t.p, id === one ? a.p : c.p) * 1000).toFixed(1)} mm to (${t.p[0].toFixed(3)}, ${t.p[2].toFixed(3)}), spot ${t.data.spot}, by the table's way from tick ${t.data.pathT0}`;
    });
    const reads = b.said
      .slice(saidWas)
      .filter((s) => s.includes(" read ") || s.includes("the game:"));
    console.log(
      `a later bet of two stacks, MEASURED (seed 2, mouse, his turn ${pending.slice(0, 200)}): ${one} by the ${byOne} hand rests at ${at(a)}, past the line ${past(a)}; ${two} by the ${byTwo} hand rests at ${at(c)}, past the line ${past(c)}; ${gap} ticks from the first let go to the second let go; ${reads.join("; ")}; in the 120 ticks after: ${after.join("; ")}; by the table's own ways ${m.mens.join(", ") || "none"}; of his paid by the table ${m.paid.join("; ") || "none"}; every other thing moved at most ${m.others.mm.toFixed(2)} mm (${m.others.id}) to tick ${readAt}; the holding wrist's largest step ${held.mm.toFixed(2)} mm (tick ${held.tick}, ${held.holds})`,
    );
    expect(byOne, "the first stack is taken").not.toBeNull();
    expect(byTwo, "the second stack is taken").not.toBeNull();
    expect(
      past(a) && past(c),
      `both rest past the line: ${at(a)}, ${at(c)}`,
    ).toBe(true);
    expect(readAt, "the bet is read").toBeGreaterThan(0);
    expect(
      reads.filter((s) => s.includes(" read ")).length,
      `read as one move: ${reads.join("; ")}`,
    ).toBe(1);
    expect(
      reads.some((s) => s.includes('"stacks":2')),
      `read as 2 stacks: ${reads.join("; ")}`,
    ).toBe(true);
    // the round's bet is 1 stack: the game takes 1 and says 1 slid back, the table's own play (the lead's B1401, 1)
    expect(
      reads.some((s) =>
        s.includes("the game: move bet 1 stack(s), 1 slid back"),
      ),
      `the game bets 1 and slides 1 back: ${reads.join("; ")}`,
    ).toBe(true);
    expect(m.others.mm, `${m.others.id} moved, mm`).toBeLessThanOrEqual(
      OTHERS_MM,
    );
    expect(
      held.mm,
      "the holding wrist's largest step in one tick, mm",
    ).toBeLessThanOrEqual(HELD_STEP_MM + 0.01);
  }, 120_000);
});
