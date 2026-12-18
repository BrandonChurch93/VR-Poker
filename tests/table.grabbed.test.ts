// A MAN'S OWN THING (the lead's B2817 (4), Dec 7, 2026: "A row in world.things.happened when the player's
// hand closes on a man's own thing (his glass, his cards, his chips), naming the man and the thing. Today:
// held 0 ticks and no row."; B2860 (5): "the hands' builder refuses the hold on any thing whose owner is a
// man ..., and the closing is still told. Write your row against that"; the word is "grabbed", B2860 (3)).
//
// The table's own step in Node. The hands are set as a test sets them (a wrist, a pinch, what is held): no
// hands unit is stepped but in one row, which steps the hands' unit as it is on this branch (src/hands,
// read, not changed; its refusal of a man's thing, 64e26756, came with the merge of the join's b9939e9f:
// the closing is told and the hand holds the glass 0 ticks).
// MEASURED in Node; Headset: UNKNOWN.
import { describe, expect, it } from "vitest";
import { clockNumbers, config } from "../src/core/config";
import { createRandom } from "../src/core/random";
import { emptyWorld, stillInputs, type Ctx, type Thing, type Vec3, type World } from "../src/core/world";
import { handsSystem } from "../src/hands";
import { tablePort } from "../src/hands/table-port";
import { startNight } from "../src/capture/worldtake";
import { HAND, TABLE, system } from "../src/scenes/table";
import { spotOf } from "../src/scenes/table/cards";
import { sayGrabbed } from "../src/scenes/table/queries";
import { halfOf, makeThing } from "../src/scenes/table/things";

const clock = clockNumbers();
const MEN = ["Sal", "Vince", "Donnie"] as const;
const far = (a: Vec3, b: Vec3) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
const night = () => {
  const world: World = emptyWorld(config, config.seed);
  const ctx: Ctx = { config, random: createRandom(config.seed), clock };
  system.init(world, ctx);
  let tick = 0;
  const rows: { tick: number; h: World["things"]["happened"][number] }[] = [];
  return {
    world,
    rows,
    tick: () => tick,
    step: (ticks = 1) => {
      for (let i = 0; i < ticks; i++, tick++) {
        world.tick = tick;
        system.step(world, stillInputs(tick, config), tick, ctx);
        for (const h of world.things.happened) rows.push({ tick, h });
      }
    },
  };
};
type Night = ReturnType<typeof night>;
const thing = (n: Night, id: string): Thing => {
  const t = n.world.things.list.find((x) => x.id === id);
  if (!t) throw new Error(`no thing ${id}`);
  return t;
};
type Side = "left" | "right";
const handAt = (n: Night, at: Vec3, side: Side = "right"): void => {
  const o = HAND.gripOffset;
  n.world.hands[side].wrist = { p: [at[0] - o[0], at[1] - o[1], at[2] - o[2]], q: [0, 0, 0, 1] };
};
const close = (n: Night, side: Side = "right", fist = false): void => {
  if (fist) n.world.hands[side].curl = [0, 1, 1, 1, 1];
  else n.world.hands[side].pinch = 1;
};
const open = (n: Night, side: Side = "right"): void => {
  n.world.hands[side].pinch = 0;
  n.world.hands[side].curl = [0, 0, 0, 0, 0];
};
const grabbed = (n: Night) => n.rows.filter((r) => (r.h.what as string) === "grabbed");
/**
 * The open hand comes down on `at` from 0.1 m over it in 30 ticks (0.2 m/s: no knock, and the flat of the hand
 * sweeps nothing aside), waits two ticks, closes; the rows of what "grabbed" written from the closing tick on, 10 ticks.
 */
const closeOn = (n: Night, at: Vec3, side: Side = "right", fist = false) => {
  open(n, side);
  for (let i = 0; i <= 30; i++) {
    handAt(n, [at[0], at[1] + 0.1 * (1 - i / 30), at[2]], side);
    n.step(1);
  }
  n.step(2);
  const before = grabbed(n).length;
  const closingTick = n.tick();
  close(n, side, fist);
  n.step(10);
  return { closingTick, rows: grabbed(n).slice(before) };
};
/** One of the man's cards is laid on the felt before him, as his row lies after a deal: his, on the table, at rest. */
const layHisCard = (n: Night, man: (typeof MEN)[number]): Thing => {
  const glass = thing(n, `glass.${man}`);
  const card = n.world.things.list.find((t) => t.kind === "card" && t.where !== "away" && t.owner !== man && t.data.seat !== "You")!;
  // between his glass and the table's middle, 0.12 m from the glass
  const d = Math.hypot(glass.p[0], glass.p[2]);
  card.p = [glass.p[0] - (glass.p[0] / d) * 0.12, TABLE.feltY + 0.0005, glass.p[2] - (glass.p[2] / d) * 0.12];
  card.q = [0, 0, 0, 1];
  card.v = [0, 0, 0];
  card.w = [0, 0, 0];
  card.owner = man;
  card.where = "table";
  card.heldBy = null;
  card.asleep = true;
  card.data.seat = man;
  card.data.spot = "row";
  card.data.slot = 0;
  card.data.faceUp = false;
  card.data.path = false;
  return card;
};

describe("a row when the player's hand closes on a man's own thing (B2817, 4)", () => {
  it("a fine protects only its stack on its receipt tick; the other hand, another stack and a new close still count", () => {
    for (const side of ["left", "right"] as const) {
      const n = night(), { things, hands } = n.world;
      const other = side === "left" ? "right" : "left";
      const paid = makeThing(things, "stack", [0, 1.25, 0], { owner: "Sal", where: "table" });
      const next = makeThing(things, "stack", [0, 1.29, 0], { owner: "Sal", where: "table" });
      handAt(n, paid.p, side);
      handAt(n, next.p, other);
      const receipt: NonNullable<typeof things.owedTaken> = { tick: 76, n: 1, kind: "fine", hand: "Sal", to: "Sal",
        what: "fine", spent: 60, at: [...paid.p], things: [paid.id], left: 0 };
      const rows = (which: Side, tick: number) => {
        const start = things.happened.length;
        sayGrabbed(things, hands[which], null, tick);
        return things.happened.slice(start).map(r => r.id);
      };
      expect(rows(side, 75)).toEqual([paid.id]);
      things.owedTakes = [receipt];
      expect(rows(side, 76)).toEqual([paid.id]); // no matching mark on this stack
      paid.data.owedTick = 75;
      paid.data.owedRow = receipt.n;
      expect(rows(side, 76)).toEqual([paid.id]);
      paid.data.owedTick = 76;
      expect(rows(side, 76)).toEqual([]); // no fallback to the other stack 40 mm away
      expect(rows(other, 76)).toEqual([next.id]);
      expect(rows(side, 77)).toEqual([paid.id]);
      things.owedTakes = [{ ...receipt, to: "Vince", hand: "Vince" }];
      expect(rows(side, 76)).toEqual([paid.id]);
      things.owedTakes = [{ ...receipt, kind: "purchase", to: "house" }];
      expect(rows(side, 76)).toEqual([paid.id]);
      things.owedTakes = [receipt];
      hands[side].holds = paid.id;
      expect(rows(side, 76)).toEqual([paid.id]);
    }
  });
  it("his glass, his chips, his roll and his card, each of the three men, a pinch and a fist, either hand: one row of what \"grabbed\" on the closing tick, naming the thing and the man, at the thing's place; none while the hand stays closed; the thing has not moved and is in no hand", () => {
    const lines: string[] = [];
    let closings = 0;
    for (const man of MEN) {
      const n = night();
      n.step(3);
      const card = layHisCard(n, man);
      n.step(3);
      const stacks = n.world.things.list.filter((t) => t.kind === "stack" && t.owner === man && t.where === "table");
      const topStack = stacks.reduce((a, b) => (b.p[1] > a.p[1] ? b : a));
      const roll = n.world.things.list.find((t) => t.kind === "roll" && t.owner === man)!;
      const targets: Thing[] = [thing(n, `glass.${man}`), topStack, roll, card];
      for (const t of targets) {
        for (const side of ["right", "left"] as const) {
          for (const fist of [false, true]) {
            const was: Vec3 = [t.p[0], t.p[1], t.p[2]];
            // from above: the grip point 30 mm over the thing's top, the flat of the hand (25 mm under it) clear of the thing
            const at: Vec3 = [t.p[0], t.p[1] + halfOf(t) + 0.03, t.p[2]];
            const got = closeOn(n, at, side, fist);
            closings++;
            expect(got.rows.length, `rows of what grabbed for one closing on ${t.id} (${side}, ${fist ? "fist" : "pinch"})`).toBe(1);
            const r = got.rows[0]!;
            expect(r.tick, "the row's tick is the closing tick").toBe(got.closingTick);
            expect(r.h.on, `the man named for ${t.id}`).toBe(man);
            if (t.kind === "stack") expect(thing(n, r.h.id).owner, "a stack of his pile is named").toBe(man);
            else expect(r.h.id).toBe(t.id);
            expect(r.h.speed).toBe(0);
            expect(far(r.h.at, thing(n, r.h.id).p), "the row's place from the thing, metres").toBeLessThan(1e-9);
            expect(far(t.p, was), `${t.id} moved, metres`).toBeLessThan(1e-9);
            expect(t.heldBy).toBe(null);
            expect(t.owner).toBe(man);
            open(n, side);
            n.step(2);
          }
        }
        lines.push(`${man} ${t.kind} ${t.id}: 4 closings (two hands, a pinch and a fist), 4 rows, each on its closing tick, moved 0.0 mm`);
      }
    }
    console.log(`MEASURED ${closings} closings on a man's own thing, the hands set by the test:\n  ${lines.join("\n  ")}`);
  });

  it("no row: an open hand at his glass; a closing 0.3 m over it; a hand carried in closed; a closing on the player's own glass, on the whiskey bottle and on the bowl of peanuts; a closing by a hand that holds the player's glass beside a man's", () => {
    const n = night();
    n.step(3);
    const glass = thing(n, "glass.Vince");
    const counts: Record<string, number> = {};
    // an open hand at his glass
    open(n);
    handAt(n, glass.p);
    n.step(12);
    counts["an open hand at his glass"] = grabbed(n).length;
    // a closing 0.3 m over it
    let had = grabbed(n).length;
    counts["a closing 0.3 m over it"] = closeOn(n, [glass.p[0], glass.p[1] + 0.3, glass.p[2]]).rows.length;
    // carried in closed
    had = grabbed(n).length;
    for (let i = 0; i <= 20; i++) {
      handAt(n, [glass.p[0], glass.p[1] + 0.3 * (1 - i / 20), glass.p[2]]);
      n.step(1);
    }
    n.step(5);
    counts["a hand carried in closed"] = grabbed(n).length - had;
    open(n);
    n.step(2);
    for (const id of ["glass.You", "whiskey_bottle"]) counts[`a closing on ${id}`] = closeOn(n, thing(n, id).p).rows.length;
    const bowl = n.world.things.list.find((t) => t.kind === "peanut_bowl")!;
    counts["a closing in the bowl of peanuts"] = closeOn(n, [bowl.p[0], bowl.p[1] + 0.03, bowl.p[2]]).rows.length;
    // a hand that holds the player's glass, closing (again) beside a man's glass
    open(n);
    n.world.hands.right.holds = null;
    n.step(2);
    n.world.hands.right.holds = "glass.You";
    handAt(n, [glass.p[0] + 0.02, glass.p[1], glass.p[2]]);
    n.step(2);
    had = grabbed(n).length;
    close(n);
    n.step(10);
    counts["a hand that holds the player's glass, closing beside his"] = grabbed(n).length - had;
    console.log(`MEASURED rows of what "grabbed": ${Object.entries(counts).map(([k, v]) => `${k} ${v}`).join("; ")}.`);
    for (const [k, v] of Object.entries(counts)) expect(v, k).toBe(0);
  });

  it("of two things in reach the nearer is the one: a thing of the player's (a peanut) lies on the felt 60 mm from the wall of a man's glass; a closing nearer the glass names the glass and the man, a closing nearer the peanut writes no row", () => {
    const lines: string[] = [];
    for (const man of MEN) {
      const n = night();
      n.step(3);
      const his = thing(n, `glass.${man}`);
      const d = Math.hypot(his.p[0], his.p[2]);
      const out: Vec3 = [-his.p[0] / d, 0, -his.p[2] / d]; // toward the table's middle
      const wall = 0.0395;
      const nut = makeThing(n.world.things, "peanut", [his.p[0] + out[0] * (wall + 0.06), TABLE.feltY + 0.006, his.p[2] + out[2] * (wall + 0.06)], { owner: "You", where: "table", data: {} });
      n.step(20);
      // 15 mm outside the glass's wall, at the glass's middle height; and 30 mm over the peanut
      const nearHis = closeOn(n, [his.p[0] + out[0] * (wall + 0.015), his.p[1], his.p[2] + out[2] * (wall + 0.015)]);
      open(n);
      n.step(2);
      const nearNut = closeOn(n, [nut.p[0], nut.p[1] + 0.03, nut.p[2]]);
      lines.push(`${man}: the peanut ${(Math.hypot(nut.p[0] - his.p[0], nut.p[2] - his.p[2]) * 1000).toFixed(1)} mm from the glass's axis; closing 15 mm from the glass's wall: ${nearHis.rows.map((r) => `${r.h.id} on ${r.h.on}`).join(", ") || "no row"}; closing 30 mm over the peanut: ${nearNut.rows.map((r) => `${r.h.id} on ${r.h.on}`).join(", ") || "no row"}`);
      expect(nearHis.rows.map((r) => `${r.h.id} on ${r.h.on}`)).toEqual([`glass.${man} on ${man}`]);
      expect(nearNut.rows.length, "rows for a closing nearer the player's own thing").toBe(0);
    }
    console.log(`MEASURED of two things in reach:\n  ${lines.join("\n  ")}`);
  });

  it("with the hands' unit stepped as it is on this branch: the right hand closes on each man's glass; one row on the closing tick names the glass and the man, the hand holds it on no tick and the glass has not moved (B2860 (5))", () => {
    const lines: string[] = [];
    for (const man of MEN) {
      const world: World = emptyWorld(config, config.seed);
      const ctx: Ctx = { config, random: createRandom(config.seed), clock };
      const hands = handsSystem(tablePort);
      hands.init(world, ctx);
      system.init(world, ctx);
      const rows: { tick: number; id: string; on: string }[] = [];
      const glass = world.things.list.find((t) => t.id === `glass.${man}`)!;
      const was: Vec3 = [glass.p[0], glass.p[1], glass.p[2]];
      const o = HAND.gripOffset;
      let heldTicks = 0;
      let closingTick = -1;
      for (let tick = 0; tick < 120; tick++) {
        world.tick = tick;
        const inputs = stillInputs(tick, config);
        const closedNow = tick >= 60 && tick < 100;
        if (closedNow && closingTick < 0) closingTick = tick;
        inputs.hands.right = { tracked: true, wrist: { p: [was[0] - o[0], was[1] - o[1], was[2] - o[2]], q: [0, 0, 0, 1] }, pinch: closedNow ? 1 : 0, curl: [0, 0, 0, 0, 0], joints: null };
        hands.step(world, inputs, tick, ctx);
        system.step(world, inputs, tick, ctx);
        if (world.hands.right.holds === glass.id) heldTicks++;
        for (const h of world.things.happened) if ((h.what as string) === "grabbed") rows.push({ tick, id: h.id, on: h.on });
      }
      lines.push(`${man}: closing tick ${closingTick}; rows ${rows.map((r) => `${r.id} on ${r.on} at tick ${r.tick}`).join(", ") || "none"}; the hands held the glass ${heldTicks} ticks; it ended ${(far(glass.p, was) * 1000).toFixed(1)} mm from where it stood`);
      expect(rows.length, `rows of what grabbed for one closing on glass.${man}`).toBe(1);
      expect(rows[0]).toEqual({ tick: closingTick, id: `glass.${man}`, on: man });
      expect(heldTicks, `${man}: ticks the hands held his glass`).toBe(0);
      expect(far(glass.p, was), `${man}: how far his glass went`).toBeLessThan(0.001);
    }
    console.log(`MEASURED with the hands' unit of this branch stepped before the table (it refuses the hold of a man's thing):\n  ${lines.join("\n  ")}`);
  });
  it("in a night (night.first, seed 2): a closing at the place the world has a card of a man's fan writes one row naming the card and the man, each of the three men; and at a man's glass on a tick he sips the row is written at the glass's place in the world, on the table", () => {
    const n = startNight({ preset: "night.first", seed: 2, mode: "capture", autoplay: true });
    const world: World = n.engine.world;
    const o = HAND.gripOffset;
    /** What a closing of an empty right hand with its grip point at `at` writes, as the table's step calls it; the rows are taken off again. */
    const closingAt = (at: Vec3) => {
      const before = world.things.happened.length;
      sayGrabbed(world.things, { ...world.hands.right, wrist: { p: [at[0] - o[0], at[1] - o[1], at[2] - o[2]], q: [0, 0, 0, 1] }, holds: null });
      return world.things.happened.splice(before).map((h) => ({ what: h.what as string, id: h.id, on: h.on, at: h.at }));
    };
    const fan = new Map<string, string>();
    const sip = new Map<string, string>();
    for (let i = 0; i < 40000 && (fan.size < 3 || sip.size < 3); i++) {
      n.engine.step(1);
      for (const man of MEN) {
        if (!fan.has(man)) {
          const c = world.things.list.find((t) => t.kind === "card" && t.data.seat === man && spotOf(t) === "fan" && !t.data.path);
          if (c) {
            const rows = closingAt([c.p[0], c.p[1], c.p[2]]);
            fan.set(man, `tick ${world.tick}, ${c.id} at (${c.p.map((v) => v.toFixed(3)).join(", ")}), where ${c.where}, heldBy ${String(c.heldBy)}: ${rows.map((r) => `${r.what} ${r.id} on ${r.on}`).join("; ") || "no row"}`);
            expect(rows.length, `${man}: rows for a closing at his fan's card`).toBe(1);
            expect(rows[0].what).toBe("grabbed");
            expect(rows[0].on).toBe(man);
            expect(world.things.list.find((t) => t.id === rows[0].id)?.data.seat, `${man}: the row names a card of his`).toBe(man);
          }
        }
        const state = world.men[man];
        if (!sip.has(man) && state.action === "sip" && world.tick - state.actionSince === 40) {
          const g = world.things.list.find((t) => t.id === `glass.${man}`)!;
          const rows = closingAt([g.p[0], g.p[1], g.p[2]]);
          sip.set(man, `tick ${world.tick}, 40 ticks into his sip, glass.${man} in the world at (${g.p.map((v) => v.toFixed(3)).join(", ")}), where ${g.where}, heldBy ${String(g.heldBy)}: ${rows.map((r) => `${r.what} ${r.id} on ${r.on}`).join("; ") || "no row"}`);
          expect(g.where, `${man}: where the world has his glass while he sips`).toBe("table");
          expect(rows.length, `${man}: rows for a closing at his glass's place in the world while he sips`).toBe(1);
          expect(rows[0]).toMatchObject({ what: "grabbed", id: `glass.${man}`, on: man });
        }
      }
    }
    console.log(`MEASURED in a night, the hand's closing asked of the table at a place (no hands' unit, no drawing):\n  ${MEN.map((man) => `${man}: ${fan.get(man) ?? "no fan seen"}`).join("\n  ")}\n  ${MEN.map((man) => `${man}: ${sip.get(man) ?? "no sip seen"}`).join("\n  ")}\n  The world has no place of a man's hand: the row is written where the world has the thing. Where the drawing has it (his hand, at a sip; his left hold, for a fan) is not read by the table's step.`);
    expect(fan.size, "men seen with a fan").toBe(3);
    expect(sip.size, "men seen at a sip").toBe(3);
  });
});
