// THE GUARD ON A LAUNCH FROM THE HAND, ASKED BY A SHOP WHOSE CLOCK IS NOT THE DEFAULT'S (the lead's B6063 (5):
// "say by files whether any caller gives the engine a config other than the default. If one does, the guard is
// NOT MET by name for that caller").
//
// The rule (B6040 (2), tests/shop.rocketlow.test.ts): a rocket held in the lit lighter's flame is not heard as a
// launch unless the flight it would start stays over the table's top. The flight's length in ticks is the
// engine's: three seconds of the engine's own config (src/shop/engine.ts). Found Dec 11, 2026 by a scratch
// search (kit/notes/shop/LENS-FRAMES-WAYS.md, section 70): the guard reckoned the length by the default config
// (180 ticks), and from seven of the map's 8,881 starts inside the arm a flight of another length is let
// differently: the same path read at other ticks. A shop with a clock of 120 ticks a second heard a launch from
// where its own flight of 360 ticks goes under the top; one of 30 ticks a second heard none from where its
// flight of 90 ticks stays over it.
//
// WHAT THESE ROWS ARE NOT. No caller in the tree gives a config of another tick rate today (section 68), and
// whether a whole night runs at another rate is not asked here. The world is made by hand (emptyWorld): a
// lighter in the left hand, a rocket in the right, the lighter said lit before each step (this system's own
// engine has had no flick and says it unlit after each). The shop's system is the tree's own, made and begun
// with the changed config, and what it heard is its own word (heardByHands). The starts and the two clocks are
// the rows' staging, not bars. The places are made up: whether a seated player's hands come there is the
// headset's.
//
// The measure and the bar are those of tests/shop.rocketflight.test.ts and tests/shop.rocketlow.test.ts: the
// table's top is the table's own word (groundAt), the rocket's solid is the rod along its middle line at 281
// places less its half thickness, and 1e-6 m is given for the sums alone. The rows measure the flights
// themselves and do not ask the guard. No new number is in a bar.
//
// Both are fault's rows, written to be seen failing first (the standing ruling). Each says both halves (B6040
// (3)): where the flight of the shop's own length goes under the top the rocket is not launched on any step of
// a second; moved, still in the flame, to where it stays over the top, it launches on that step.
import { describe, expect, it } from "vitest";
import { config } from "../src/core/config";
import { emptyWorld, type Ctx, type Inputs, type Thing, type Vec3, type World } from "../src/core/world";
import { KINDS } from "../src/scenes/table/kinds";
import { groundAt } from "../src/scenes/table/things";
import { secondsToTicks } from "../src/shop/catalog";
import { FLAME_REACH_M } from "../src/shop/hears";
import { ROCKET_FLIGHT, rocketPoseAt } from "../src/shop/rocket";
import { shopSystem } from "../src/shop/system";

type Q4 = [number, number, number, number];
/** How the rocket is turned in the hand on the three rows' night: level, its nose away from the seat (the map's turn, section 67). */
const HELD: Q4 = [0, 0.7071067311865435, 0, 0.707106831186548];
/** The lighter beside the rocket, within the flame's reach. The script's, not a bar. */
const LIGHTER_BESIDE_M = 0.02;
const ROCKET = "bought.1";

const xyz = (p: readonly number[]): string => `(${p.map((v) => v.toFixed(2)).join(", ")})`;
const turned = (q: Q4, v: Vec3): Vec3 => {
  const [x, y, z, w] = q;
  const cx = y * v[2] - z * v[1];
  const cy = z * v[0] - x * v[2];
  const cz = x * v[1] - y * v[0];
  return [v[0] + 2 * (w * cx + y * cz - z * cy), v[1] + 2 * (w * cy + z * cx - x * cz), v[2] + 2 * (w * cz + x * cy - y * cx)];
};

/** THE ROWS' MEASURE: the ticks of a flight of `span` ticks from `at` on which a point of the rocket's solid over the felt or the rail is under that top. */
const ticksUnder = (at: Vec3, span: number): number => {
  const half = Math.max(...KINDS.bottle_rocket.size) / 2;
  const thick = Math.min(...KINDS.bottle_rocket.size) / 2;
  const r = { thing: ROCKET, since: 0, until: span, from: { p: at, q: HELD } };
  let under = 0;
  for (let tick = 1; tick <= span; tick++) {
    const pose = rocketPoseAt(r, tick);
    const axis = turned(pose.q as Q4, [1, 0, 0]);
    let low = Infinity;
    for (let i = 0; i <= 280; i++) {
      const s = -half + (2 * half * i) / 280;
      const ground = groundAt(pose.p[0] + axis[0] * s, pose.p[2] + axis[2] * s);
      if (ground.name !== "felt" && ground.name !== "rail") continue;
      low = Math.min(low, pose.p[1] + axis[1] * s - thick - ground.y);
    }
    if (low < -1e-6) under++;
  }
  return under;
};

interface Asked {
  /** The shop's own flight in ticks, and the default's. */
  span: number;
  spanDefault: number;
  /** The rows' measure: ticks under the top of the shop's own flight from the first start and from the second; and of the default's flight from each. */
  underFirst: number;
  underSecond: number;
  underFirstDefault: number;
  underSecondDefault: number;
  /** The steps of the second at the first start on which the shop heard a launch. */
  heardAtFirst: number[];
  /** What the shop heard of the hands' work on the one step at the second start. */
  heardAtSecond: string[];
  /** In the flame on every step, as the shop reads it. */
  reach: number;
}

const ask = (tickHz: number, first: Vec3, second: Vec3): Asked => {
  const c = { ...config, clock: { ...config.clock, tickHz } };
  const world: World = emptyWorld(c, 19, "autopilot", "rocketconfig");
  const sys = shopSystem({ config: c });
  const ctx = { config: c } as unknown as Ctx;
  sys.init(world, ctx);
  const made = (id: string, kind: string, heldBy: string): Thing => ({ id, kind, where: "hand", heldBy, p: [0, 0, 0], q: [...HELD], v: [0, 0, 0], w: [0, 0, 0], asleep: false, owner: null }) as unknown as Thing;
  const lighter = made("lighter", "lighter", "left");
  const rocket = made(ROCKET, "bottle_rocket", "right");
  world.things.list.push(lighter, rocket);
  (world.hands.left as { holds: string | null }).holds = lighter.id;
  (world.hands.right as { holds: string | null }).holds = rocket.id;
  const put = (at: Vec3): void => {
    rocket.p = [at[0], at[1], at[2]];
    lighter.p = [at[0], at[1], at[2] + LIGHTER_BESIDE_M];
  };
  const step = (): string[] => {
    world.tick += 1;
    // The lighter said lit, by hand: this system's engine has had no flick.
    world.shop.lighterLit = true;
    sys.step(world, { presses: [] } as unknown as Inputs, world.tick, ctx);
    return sys.heardByHands().filter((h) => h.tick === world.tick && h.by === "work").map((h) => h.what);
  };
  const span = secondsToTicks(ROCKET_FLIGHT.seconds, c);
  const spanDefault = secondsToTicks(ROCKET_FLIGHT.seconds);
  const got: Asked = {
    span,
    spanDefault,
    underFirst: ticksUnder(first, span),
    underSecond: ticksUnder(second, span),
    underFirstDefault: ticksUnder(first, spanDefault),
    underSecondDefault: ticksUnder(second, spanDefault),
    heardAtFirst: [],
    heardAtSecond: [],
    reach: LIGHTER_BESIDE_M,
  };
  // THE STAY at the first start: one second of this shop's clock.
  put(first);
  for (let k = 1; k <= tickHz; k++) if (step().includes("bottle_rocket.launch")) got.heardAtFirst.push(k);
  // Moved, still in the flame, to the second start: one step.
  put(second);
  got.heardAtSecond = step();
  return got;
};

/** `differs`: the start from which the default's flight (180 ticks) is let otherwise than the shop's own. */
const asked = (tickHz: number, first: Vec3, second: Vec3, differs: "first" | "second"): void => {
  const g = ask(tickHz, first, second);
  const told = `the shop's clock ${tickHz} ticks a second, its flight ${g.span} ticks (the default's ${g.spanDefault}); the first start ${xyz(first)}: ticks under the top ${g.underFirst} of ${g.span} (of the default's ${g.spanDefault}: ${g.underFirstDefault}), launches heard there on ${g.heardAtFirst.length} of ${tickHz} steps${g.heardAtFirst.length ? ` (the first on step ${g.heardAtFirst[0]})` : ""}; the second start ${xyz(second)}: ticks under the top ${g.underSecond} of ${g.span} (of the default's ${g.spanDefault}: ${g.underSecondDefault}), heard there on the one step: [${g.heardAtSecond.join(", ")}]`;
  console.log(`MEASURED ${told}`);
  // The staging is what the row says it is: in the flame, and by the rows' measure the shop's own flight goes
  // under the top from the first start and stays over it from the second.
  expect(g.reach, told).toBeLessThanOrEqual(FLAME_REACH_M);
  expect(g.span, told).not.toBe(g.spanDefault);
  expect(g.underFirst, told).toBeGreaterThan(0);
  expect(g.underSecond, told).toBe(0);
  // And the default's length says otherwise of the start named: that is what makes the config matter here.
  if (differs === "first") expect(g.underFirstDefault, told).toBe(0);
  else expect(g.underSecondDefault, told).toBeGreaterThan(0);
  // THE FIRST HALF. Where its own flight goes under the top, the rocket is not launched on any step of a second.
  expect(g.heardAtFirst, told).toEqual([]);
  // THE SECOND HALF. Moved, still in the flame, to where its own flight stays over the top, it launches on that step.
  expect(g.heardAtSecond, told).toEqual(["bottle_rocket.launch"]);
};

describe("the guard on a launch from the hand, in a shop whose clock is not the default's (B6063 (5))", () => {
  it("the shop's system with a clock of 120 ticks a second: a rocket held in the lit lighter's flame where the flight of that clock's length (360 ticks) goes under the table's top is not heard as a launch on any step of a second; moved, still in the flame, to where the flight of 360 ticks stays over the top, it is heard on that step", () => {
    asked(120, [0.05, 0.75, 1.05], [0.05, 0.9, 1.05], "first");
  });

  it("the shop's system with a clock of 30 ticks a second: a rocket held in the lit lighter's flame where the flight of that clock's length (90 ticks) goes under the table's top is not heard as a launch on any step of a second; moved, still in the flame, to where the flight of 90 ticks stays over the top, it is heard on that step", () => {
    asked(30, [0.4, 0.3, 0.9], [-0.25, 0.7, 1.05], "second");
  });
});
