// PEANUTS (the lead's B2817 (3), Dec 7, 2026: "No peanut exists as a thing. A thing of kind peanut when an
// empty hand closes in a bowl; it can be eaten, thrown and dropped in a man's glass, and a landed row says
// whose glass. Rows first.").
//
// The table's own step in Node. In all rows but the last the hands are set as a test sets them (a wrist, a
// pinch, what is held) and no hands unit is stepped. The last row steps the hands' unit (src/hands, read, not
// changed) before the table each tick, with wrists steered by this file: what a closing takes is the hands'.
// MEASURED in Node; Headset: UNKNOWN.
import { describe, expect, it } from "vitest";
import { clockNumbers, config } from "../src/core/config";
import { createRandom } from "../src/core/random";
import { emptyWorld, stillInputs, type Ctx, type Thing, type Vec3, type World } from "../src/core/world";
import { handsSystem } from "../src/hands";
import { tablePort } from "../src/hands/table-port";
import { HAND, gripPointOf, makeThing, system } from "../src/scenes/table";
import { letFly } from "../src/scenes/table/things";
import { PEANUT, mouthOf, peanutsOf } from "../src/scenes/table/peanut";

const clock = clockNumbers();
const far = (a: Vec3, b: Vec3) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
const night = () => {
  const world: World = emptyWorld(config, config.seed);
  const ctx: Ctx = { config, random: createRandom(config.seed), clock };
  system.init(world, ctx);
  let tick = 0;
  const rows: World["things"]["happened"] = [];
  return {
    world,
    rows,
    step: (ticks = 1) => {
      for (let i = 0; i < ticks; i++, tick++) {
        world.tick = tick;
        system.step(world, stillInputs(tick, config), tick, ctx);
        rows.push(...world.things.happened);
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
const bowlOf = (n: Night): Thing => {
  const t = n.world.things.list.find((x) => x.kind === "peanut_bowl");
  if (!t) throw new Error("no bowl of peanuts");
  return t;
};
/** The right hand's grip point is put at `at`. */
const handAt = (n: Night, at: Vec3, side: "left" | "right" = "right"): void => {
  const o = HAND.gripOffset;
  n.world.hands[side].wrist = { p: [at[0] - o[0], at[1] - o[1], at[2] - o[2]], q: [0, 0, 0, 1] };
};
const close = (n: Night, side: "left" | "right" = "right"): void => void (n.world.hands[side].pinch = 1);
const open = (n: Night, side: "left" | "right" = "right"): void => {
  n.world.hands[side].pinch = 0;
  n.world.hands[side].curl = [0, 0, 0, 0, 0];
};
const inBowl = (n: Night): Vec3 => {
  const b = bowlOf(n);
  return [b.p[0], b.p[1] + 0.03, b.p[2]];
};
/** A peanut is taken from the bowl by the right hand and is in it. */
const take = (n: Night): Thing => {
  open(n);
  handAt(n, inBowl(n));
  n.step(2);
  const had = new Set(peanutsOf(n.world.things).map((t) => t.id));
  close(n);
  n.step(1);
  const made = peanutsOf(n.world.things).filter((t) => !had.has(t.id));
  expect(made.length, "peanuts made by one closing in the bowl").toBe(1);
  n.world.hands.right.holds = made[0]!.id;
  n.step(1);
  expect(made[0]!.heldBy, "the peanut is in the hand that took it").toBe("right");
  return made[0]!;
};
/** The hand goes to `to` over `ticks` ticks, a straight line. */
const carryTo = (n: Night, from: Vec3, to: Vec3, ticks: number): void => {
  for (let i = 1; i <= ticks; i++) {
    const u = i / ticks;
    handAt(n, [from[0] + (to[0] - from[0]) * u, from[1] + (to[1] - from[1]) * u, from[2] + (to[2] - from[2]) * u]);
    n.step(1);
  }
};

/** A hand this far under the mouth has not brought the peanut to it. */
const NOT_AT_MOUTH_M = 0.3;

describe("a peanut is a thing (B2817, 3)", () => {
  it("made: on the tick an empty hand closes in the bowl one thing of kind peanut is at its grip point; none while it is open, none while it stays closed, one more when it opens and closes again, one for a fist, none when it closes beside the bowl, none for a hand that holds something", () => {
    const n = night();
    n.step(2);
    const bowl = bowlOf(n);
    const at = inBowl(n);
    expect(peanutsOf(n.world.things).length, "peanuts at the night's start").toBe(0);
    open(n);
    handAt(n, at);
    n.step(5);
    expect(peanutsOf(n.world.things).length, "peanuts with an open hand in the bowl").toBe(0);
    close(n);
    n.step(1);
    const first = peanutsOf(n.world.things);
    expect(first.length, "peanuts on the tick the hand closed in the bowl").toBe(1);
    const p = first[0]!;
    expect(p.kind).toBe("peanut");
    expect(p.data.from, "the bowl it came from").toBe(bowl.id);
    const fromGrip = far(p.p, at);
    expect(fromGrip, "the peanut from the hand's grip point, metres").toBeLessThan(0.005);
    n.step(20);
    expect(n.world.things.made.peanut, "peanuts made while the hand stays closed").toBe(1);
    open(n);
    n.step(2);
    close(n);
    n.step(1);
    expect(n.world.things.made.peanut, "peanuts made after it opened and closed again").toBe(2);
    open(n);
    n.step(2);
    n.world.hands.right.curl = [0.2, 0.9, 0.9, 0.9, 0.9];
    n.step(1);
    expect(n.world.things.made.peanut, "peanuts made after a fist").toBe(3);
    open(n);
    handAt(n, [at[0] - 0.2, at[1], at[2]]);
    n.step(2);
    close(n);
    n.step(3);
    expect(n.world.things.made.peanut, "peanuts made by a hand that closed 0.2 m beside the bowl").toBe(3);
    // a closed hand carried into the bowl has not closed in it
    handAt(n, at);
    n.step(3);
    expect(n.world.things.made.peanut, "peanuts made by a closed hand carried into the bowl").toBe(3);
    // a hand that holds something
    open(n);
    n.step(2);
    n.world.hands.left.holds = "glass.You";
    handAt(n, at, "left");
    n.step(2);
    close(n, "left");
    n.step(3);
    expect(n.world.things.made.peanut, "peanuts made by a hand that holds the player's glass").toBe(3);
    console.log(`MEASURED the bowl ${bowl.id} at (${bowl.p.map((v) => v.toFixed(3)).join(", ")}), ${String(bowl.data.on)}: 3 peanuts made by 3 closings in it (two pinches, a fist), 0 by an open hand, a closed hand that stays, one carried in closed, one closed beside it and one that holds a glass; the first ${(fromGrip * 1000).toFixed(1)} mm from the grip point on its tick.`);
  });

  it("from a bowl in the other hand: the left hand holds the bowl 0.25 m up and leaning 20 degrees, the right closes in its opening, and one peanut is made at the right hand's grip point; the left hand closing again on the bowl it holds makes none", () => {
    const n = night();
    n.step(2);
    const bowl = bowlOf(n);
    const lean = (20 * Math.PI) / 180;
    const o = HAND.gripOffset;
    const held: Vec3 = [0.3, bowl.p[1] + 0.25, 0.6];
    n.world.hands.left.wrist = { p: [held[0], held[1], held[2]], q: [0, 0, Math.sin(lean / 2), Math.cos(lean / 2)] };
    n.world.hands.left.pinch = 1;
    n.world.hands.left.holds = bowl.id;
    n.step(3);
    expect(bowl.heldBy, "the bowl is in the left hand").toBe("left");
    expect(n.world.things.made.peanut ?? 0, "peanuts made by the hand that took the bowl").toBe(0);
    // the right hand's grip point 0.03 m up the bowl's own axis from its middle
    const upAxis: Vec3 = [-Math.sin(lean), Math.cos(lean), 0];
    const at: Vec3 = [bowl.p[0] + upAxis[0] * 0.03, bowl.p[1] + upAxis[1] * 0.03, bowl.p[2] + upAxis[2] * 0.03];
    open(n);
    n.world.hands.right.wrist = { p: [at[0] - o[0], at[1] - o[1], at[2] - o[2]], q: [0, 0, 0, 1] };
    n.step(2);
    close(n);
    n.step(1);
    const made = peanutsOf(n.world.things);
    console.log(`MEASURED the bowl in the left hand at (${bowl.p.map((v) => v.toFixed(3)).join(", ")}), leaning 20 degrees: the right hand closed 30 mm up its axis and ${made.length} peanut was made, ${made[0] ? (far(made[0].p, at) * 1000).toFixed(1) : "-"} mm from its grip point.`);
    expect(made.length, "peanuts made by the right hand closing in the held bowl").toBe(1);
    expect(far(made[0]!.p, at)).toBeLessThan(0.005);
    expect(made[0]!.data.from).toBe(bowl.id);
    n.world.hands.left.pinch = 0;
    n.step(1);
    n.world.hands.left.pinch = 1;
    n.step(2);
    expect(n.world.things.made.peanut, "peanuts made after the holding hand closed again").toBe(1);
  });

  it("held and thrown: it goes where the hand goes; let go with the hand's motion it flies over 0.3 m, and a landed or hit row names it", () => {
    const n = night();
    n.step(2);
    const p = take(n);
    const from = inBowl(n);
    const up: Vec3 = [from[0], from[1] + 0.25, from[2]];
    carryTo(n, from, up, 30);
    expect(far(p.p, up), "the held peanut from the grip point, metres").toBeLessThan(0.02);
    // a throw toward the table's middle: 2 m/s for 12 ticks, then the hand opens
    const step = 2 / clock.tickHz;
    const len = Math.hypot(up[0], up[2]);
    const dir: Vec3 = [-up[0] / len, 0, -up[2] / len];
    let at = up;
    for (let i = 0; i < 12; i++) {
      at = [at[0] + dir[0] * step, at[1], at[2] + dir[2] * step];
      handAt(n, at);
      n.step(1);
    }
    const letGoAt: Vec3 = [p.p[0], p.p[1], p.p[2]];
    n.world.hands.right.holds = null;
    open(n);
    n.rows.length = 0;
    n.step(1);
    expect(p.heldBy).toBe(null);
    const speed = Math.hypot(p.v[0], p.v[1], p.v[2]);
    n.step(Math.round(3 * clock.tickHz));
    const row = n.rows.find((r) => r.id === p.id && (r.what === "landed" || r.what === "hit"));
    console.log(`MEASURED a peanut let go at 2 m/s from 0.25 m over the bowl: left the hand at ${speed.toFixed(2)} m/s, came to (${p.p.map((v) => v.toFixed(3)).join(", ")}) ${far(p.p, letGoAt).toFixed(3)} m from where it was let go, ${p.where}; its first row: ${row ? `${row.what} on ${row.on} at ${row.speed.toFixed(2)} m/s` : "none"}.`);
    expect(speed, "its speed on the tick it was let go, m/s").toBeGreaterThan(1);
    expect(far(p.p, letGoAt), "how far it came, metres").toBeGreaterThan(0.3);
    expect(row, "a landed or hit row that names the peanut").toBeTruthy();
    expect(p.p.every(Number.isFinite)).toBe(true);
  });

  it("dropped in a man's glass: a landed row names the peanut and the glass (glass.Sal, glass.Vince, glass.Donnie), the glass counts it and has not moved, and the peanut is away; dropped 0.1 m beside the glass no row names the glass and the peanut lies there", () => {
    const lines: string[] = [];
    for (const man of ["Sal", "Vince", "Donnie"] as const) {
      for (const beside of [0, 0.1]) {
        const n = night();
        n.step(2);
        const glass = thing(n, `glass.${man}`);
        const was: Vec3 = [glass.p[0], glass.p[1], glass.p[2]];
        const p = take(n);
        const over: Vec3 = [glass.p[0] + beside, glass.p[1] + 0.2, glass.p[2]];
        carryTo(n, inBowl(n), [inBowl(n)[0], over[1] + 0.2, inBowl(n)[2]], 20);
        carryTo(n, [inBowl(n)[0], over[1] + 0.2, inBowl(n)[2]], [over[0], over[1] + 0.2, over[2]], 60);
        carryTo(n, [over[0], over[1] + 0.2, over[2]], over, 30);
        n.step(10);
        n.world.hands.right.holds = null;
        open(n);
        n.rows.length = 0;
        n.step(Math.round(2 * clock.tickHz));
        const inGlass = n.rows.filter((r) => r.id === p.id && r.what === "landed" && r.on === glass.id);
        const any = n.rows.filter((r) => r.id === p.id);
        lines.push(`${man}, ${beside === 0 ? "over the glass" : "0.1 m beside it"}: rows of the peanut ${any.map((r) => `${r.what} on ${r.on}`).join(", ") || "none"}; the peanut ${p.where}; the glass counts ${String(glass.data.peanuts ?? 0)}, moved ${(far(glass.p, was) * 1000).toFixed(1)} mm`);
        if (beside === 0) {
          expect(inGlass.length, `landed rows that name ${glass.id}`).toBe(1);
          expect(p.where, "the peanut that fell in the glass").toBe("away");
          expect(glass.data.peanuts, "peanuts the glass counts").toBe(1);
        } else {
          expect(inGlass.length, `landed rows that name ${glass.id} for a peanut dropped beside it`).toBe(0);
          expect(p.where === "away", "the peanut dropped beside the glass is away").toBe(false);
          expect(glass.data.peanuts ?? 0, "peanuts the glass counts").toBe(0);
        }
        expect(far(glass.p, was), "how far the glass moved, metres").toBeLessThan(0.001);
        expect(glass.data.tip === true, "the glass went over").toBe(false);
      }
    }
    console.log(`MEASURED a peanut let go at rest 0.2 m over the middle of a man's glass, and 0.1 m beside:\n  ${lines.join("\n  ")}`);
  });

  it("a quarter dropped in a man's glass (the lead's B8161, the shop's ask): a landed row names the quarter and the glass, the glass counts it in data.quarters and no peanut, it has not moved, the quarter is away; let fall 0.1 m beside, no row names the glass and the quarter lies there", () => {
    const lines: string[] = [];
    for (const man of ["Sal", "Vince", "Donnie"] as const) {
      for (const beside of [0, 0.1]) {
        const n = night();
        n.step(2);
        const glass = thing(n, `glass.${man}`);
        const was: Vec3 = [glass.p[0], glass.p[1], glass.p[2]];
        const q = makeThing(n.world.things, "quarter", [glass.p[0] + beside, glass.p[1] + 0.2, glass.p[2]], { id: "bought.9.1", owner: "You", where: "air", data: { bought: "bought.9" } });
        letFly(q, [0, 0, 0]);
        n.rows.length = 0;
        n.step(Math.round(2 * clock.tickHz));
        const inGlass = n.rows.filter((r) => r.id === q.id && r.what === "landed" && r.on === glass.id);
        lines.push(`${man}, ${beside === 0 ? "over the glass" : "0.1 m beside it"}: rows of the quarter ${n.rows.filter((r) => r.id === q.id).map((r) => `${r.what} on ${r.on}`).join(", ") || "none"}; the quarter ${q.where}; the glass counts ${String(glass.data.quarters ?? 0)}, moved ${(far(glass.p, was) * 1000).toFixed(1)} mm`);
        expect(inGlass.length, `landed rows that name ${glass.id}`).toBe(beside === 0 ? 1 : 0);
        expect(q.where === "away", "the quarter is away").toBe(beside === 0);
        expect(glass.data.quarters ?? 0, "quarters the glass counts").toBe(beside === 0 ? 1 : 0);
        expect(glass.data.peanuts ?? 0, "peanuts the glass counts").toBe(0);
        expect(far(glass.p, was), "how far the glass moved, metres").toBeLessThan(0.001);
      }
    }
    console.log(`MEASURED a quarter let fall from rest 0.2 m over the middle of a man's glass, and 0.1 m beside:\n  ${lines.join("\n  ")}`);
  });

  it(`eaten: a peanut in the player's hand brought to his mouth is away and counted; one held ${NOT_AT_MOUTH_M} m from his mouth is still in the hand`, () => {
    const n = night();
    n.step(2);
    const p = take(n);
    const mouth = mouthOf(n.world);
    const head = n.world.hands.head.p;
    expect(far(mouth, head), "the mouth from the eyes, metres").toBeCloseTo(PEANUT.mouthUnderEyesM, 6);
    const off: Vec3 = [mouth[0], mouth[1] - NOT_AT_MOUTH_M, mouth[2]];
    carryTo(n, inBowl(n), off, 90);
    n.step(5);
    expect(p.heldBy, `held ${NOT_AT_MOUTH_M} m under the mouth`).toBe("right");
    expect(n.world.things.made["peanut.eaten"] ?? 0).toBe(0);
    carryTo(n, off, mouth, 30);
    n.step(2);
    console.log(`MEASURED the eyes at (${head.map((v) => v.toFixed(3)).join(", ")}), the mouth at (${mouth.map((v) => v.toFixed(3)).join(", ")}): the peanut brought to it is ${p.where}, held by ${String(p.heldBy)}, eaten at tick ${String(p.data.eaten)}; eaten in the night ${String(n.world.things.made["peanut.eaten"] ?? 0)}.`);
    expect(p.where, "the peanut brought to the mouth").toBe("away");
    expect(p.heldBy).toBe(null);
    expect(typeof p.data.eaten, "the tick it was eaten is kept").toBe("number");
    expect(n.world.things.made["peanut.eaten"], "peanuts eaten in the night").toBe(1);
    // the hand that still names it lets go of nothing, and a new one can be taken
    n.world.hands.right.holds = null;
    open(n);
    n.step(2);
    expect(p.where).toBe("away");
    const next = take(n);
    expect(next.id).not.toBe(p.id);
  });

  it("eaten is told: one row in world.things.happened on the tick it is eaten, what \"eaten\", naming the peanut, at the mouth, on \"You\"; no such row on any other tick (the lead's B2860, 3)", () => {
    const n = night();
    n.step(2);
    const p = take(n);
    const mouth = mouthOf(n.world);
    carryTo(n, inBowl(n), mouth, 60);
    n.step(30);
    const eaten = n.rows.filter((h) => (h.what as string) === "eaten");
    console.log(`MEASURED a peanut carried to the mouth: ${eaten.length} rows of what "eaten": ${eaten.map((h) => `${h.id} on ${h.on} at (${h.at.map((v) => v.toFixed(3)).join(", ")}), ${(far(h.at, mouth) * 1000).toFixed(1)} mm from the mouth, speed ${h.speed}`).join("; ")}; eaten at tick ${String(p.data.eaten)}.`);
    expect(eaten.length, "rows of what eaten").toBe(1);
    expect(eaten[0]!.id).toBe(p.id);
    expect(eaten[0]!.on).toBe("You");
    expect(eaten[0]!.speed).toBe(0);
    expect(far(eaten[0]!.at, mouth), "the row's place from the mouth, metres").toBeLessThanOrEqual(PEANUT.mouthM);
  });

  it(`no more than ${PEANUT.most} lie about: ${PEANUT.most + 8} taken and dropped by the bowl, and ${PEANUT.most} are not away`, () => {
    const n = night();
    n.step(2);
    const b = bowlOf(n);
    for (let i = 0; i < PEANUT.most + 8; i++) {
      take(n);
      handAt(n, [b.p[0] - 0.12 - 0.01 * (i % 5), b.p[1] + 0.1, b.p[2]]);
      n.step(3);
      n.world.hands.right.holds = null;
      open(n);
      n.step(20);
    }
    const about = peanutsOf(n.world.things);
    console.log(`MEASURED ${PEANUT.most + 8} peanuts taken and dropped: made ${String(n.world.things.made.peanut)}, not away ${about.length}, things in the list ${n.world.things.list.length}.`);
    expect(n.world.things.made.peanut).toBe(PEANUT.most + 8);
    expect(about.length, "peanuts that are not away").toBe(PEANUT.most);
  });

  it("with the hands' unit stepped: the left hand takes the bowl and carries it up; the right hand closes in it, a pinch and a fist at six turns of the wrist, and each time one peanut is made on that tick and is in the right hand on the next", () => {
    const s2 = Math.SQRT1_2;
    type Q = [number, number, number, number];
    const turns: [string, Q][] = [["no turn", [0, 0, 0, 1]], ["z 180", [0, 0, 1, 0]], ["z +90", [0, 0, s2, s2]], ["z -90", [0, 0, -s2, s2]], ["x +90", [s2, 0, 0, s2]], ["x -90", [-s2, 0, 0, s2]]];
    const idq: Q = [0, 0, 0, 1];
    /** One night: the left hand goes for the bowl if `leftTakes`; the right closes at tick 150 with its clay grip point 0.03 m over the bowl's middle. */
    const run = (mode: "pinch" | "fist", q: Q, leftTakes: boolean) => {
      const world: World = emptyWorld(config, config.seed);
      const ctx: Ctx = { config, random: createRandom(config.seed), clock };
      const hands = handsSystem(tablePort);
      hands.init?.(world, ctx);
      system.init?.(world, ctx);
      const bowl = world.things.list.find((t) => t.kind === "peanut_bowl")!;
      const start: Vec3 = [bowl.p[0], bowl.p[1] + 0.03, bowl.p[2]];
      let wristL: Vec3 = [start[0], start[1] + 0.3, start[2]];
      let wristR: Vec3 = [0.3, 1.1, 0.75];
      let madeAt = -1;
      let heldAt = -1;
      let held = "";
      for (let tick = 0; tick < 170; tick++) {
        world.tick = tick;
        const inputs = stillInputs(tick, config);
        if (leftTakes) {
          if (tick < 28) {
            const gp = gripPointOf({ p: wristL, q: idq });
            const want: Vec3 = [start[0], start[1] + 0.3 * Math.max(0, 1 - tick / 25), start[2]];
            wristL = [wristL[0] + want[0] - gp[0], wristL[1] + want[1] - gp[1], wristL[2] + want[2] - gp[2]];
          } else if (tick >= 35 && tick < 95) wristL = [wristL[0] + (0.3 - start[0]) / 60, wristL[1] + 0.2 / 60, wristL[2] + (0.7 - start[2]) / 60];
          // The left hand takes the bowl BY NAME (a source that names the thing, as a scripted hand does): since
          // the hands' bowl rule (9e9a24b9, the lead's B2860) a hand that names nothing and closes in the standing
          // bowl's opening takes no bowl, it gets a peanut; this row's left hand closed there to take the bowl
          // before the rule and so does not close unnamed any more.
          inputs.hands.left = { tracked: true, wrist: { p: wristL, q: idq }, pinch: tick >= 30 ? 1 : 0, curl: [0, 0, 0, 0, 0], joints: null, ...(tick >= 30 ? { holds: bowl.id } : {}) };
        }
        if (tick >= 100 && tick < 145) {
          const gp = gripPointOf({ p: wristR, q });
          const want: Vec3 = [bowl.p[0], bowl.p[1] + 0.03 + 0.2 * Math.max(0, 1 - (tick - 100) / 35), bowl.p[2]];
          const d: Vec3 = [want[0] - gp[0], want[1] - gp[1], want[2] - gp[2]];
          const k = Math.min(1, 0.03 / Math.max(Math.hypot(d[0], d[1], d[2]), 1e-9));
          wristR = [wristR[0] + d[0] * k, wristR[1] + d[1] * k, wristR[2] + d[2] * k];
        }
        inputs.hands.right = { tracked: true, wrist: { p: wristR, q }, pinch: mode === "pinch" && tick >= 150 ? 1 : 0, curl: mode === "fist" && tick >= 150 ? [0.9, 0.9, 0.9, 0.9, 0.9] : [0, 0, 0, 0, 0], joints: null };
        hands.step(world, inputs, tick, ctx);
        system.step(world, inputs, tick, ctx);
        if (madeAt < 0 && (world.things.made.peanut ?? 0) > 0) madeAt = tick;
        if (heldAt < 0 && world.hands.right.holds !== null) {
          heldAt = tick;
          held = world.hands.right.holds;
        }
      }
      return { left: world.hands.left.holds, made: world.things.made.peanut ?? 0, madeAt, heldAt, held, kind: world.things.list.find((t) => t.id === held)?.kind ?? "nothing" };
    };
    let both = 0;
    let standing = 0;
    const tookStanding: Record<string, number> = {};
    for (const mode of ["pinch", "fist"] as const) {
      for (const [name, q] of turns) {
        const r = run(mode, q, true);
        expect(r.left, `${mode}, ${name}: the left hand holds the bowl`).toBe("peanut_bowl");
        expect(r.made, `${mode}, ${name}: peanuts made`).toBe(1);
        expect(r.madeAt, `${mode}, ${name}: the tick it was made`).toBe(150);
        expect(r.kind, `${mode}, ${name}: what the right hand took`).toBe("peanut");
        expect(r.heldAt, `${mode}, ${name}: the tick the right hand had it`).toBe(151);
        both++;
        // The bowl standing, no other hand on it (the hands' bowl rule 9e9a24b9, the lead's B2860: a hand that
        // closes with its grip point in the standing bowl's opening takes no thing on that tick): the table makes
        // the peanut on the closing tick and the hand has it a tick later; the bowl is in no hand.
        const alone = run(mode, q, false);
        expect(alone.made, `${mode}, ${name}, the bowl standing: peanuts made`).toBe(1);
        expect(alone.madeAt, `${mode}, ${name}, the bowl standing: the tick it was made`).toBe(150);
        expect(alone.kind, `${mode}, ${name}, the bowl standing: what the right hand took`).toBe("peanut");
        expect(alone.heldAt, `${mode}, ${name}, the bowl standing: the tick the right hand had it`).toBe(151);
        tookStanding[`${alone.kind}, ${alone.made} made`] = (tookStanding[`${alone.kind}, ${alone.made} made`] ?? 0) + 1;
        standing++;
      }
    }
    console.log(`MEASURED with the hands' unit stepped: the bowl in the left hand, ${both} of ${both} closings of the right hand in it (a pinch and a fist at six turns) made one peanut on the closing tick and had it in the right hand a tick later. The bowl standing with no hand on it, ${standing} closings, each one peanut made on the closing tick and in the right hand a tick later: ${JSON.stringify(tookStanding)}.`);
  });
});
