// A GLASS THROWN ON PURPOSE (the lead's B8064, Dec 15, 2026: "keep glass gentle set-down but supersede B3359
// for a deliberate fast throw, so a thrown drink can hit a man, splash, break ... guard against accidental
// tracking loss and maintain ordinary mouse set-down ... check loaded/empty"). src/scenes/table/letgo.ts
// (GLASS_THROW), things.ts (splashOn), index.ts (a lost hand lets go with no speed).
// The hand is the table's stand-in grip (a wrist set by hand); the hands unit's own grab is not read here.
// Asserted by ticks, rows and millimetres. Headset: UNKNOWN.
import { describe, expect, it } from "vitest";
import { clockNumbers, config } from "../src/core/config";
import { createRandom } from "../src/core/random";
import { emptyWorld, stillInputs, type Ctx, type HandSide, type ThingHappening, type Vec3, type World } from "../src/core/world";
import { GLASS_THROW, HAND, SPLASH, TABLE, kindOf, system, thingById } from "../src/scenes/table";

const clock = clockNumbers();
const night = () => {
  const world = emptyWorld(config, config.seed);
  const ctx: Ctx = { config, random: createRandom(config.seed), clock };
  system.init(world, ctx);
  let tick = 0;
  const rows: (ThingHappening & { tick: number })[] = [];
  const step = (ticks = 1) => {
    for (let i = 0; i < ticks; i++, tick++) {
      world.tick = tick;
      system.step(world, stillInputs(tick, config), tick, ctx);
      for (const h of world.things.happened) rows.push({ ...h, tick });
    }
  };
  return { world, things: world.things, step, rows, tick: () => tick };
};
const setHand = (world: World, side: HandSide, grip: Vec3, holds: string | null) => {
  const o = HAND.gripOffset;
  world.hands[side].wrist = { p: [grip[0] - o[0], grip[1] - o[1], grip[2] - o[2]], q: [0, 0, 0, 1] };
  world.hands[side].holds = holds;
};
/**
 * The right hand takes glass.You where it stands, carries it to 0.25 m over the felt on the player's side, waits,
 * then moves toward Vince's seat at `mps` and lets go on the move (or, `lose`, the source loses the hand there).
 * Returns the tick of the let-go.
 */
const swingAtVince = (n: ReturnType<typeof night>, mps: number, lose = false): number => {
  const id = "glass.You";
  const t = thingById(n.things, id)!;
  const at: Vec3 = [t.p[0], t.p[1], t.p[2]];
  setHand(n.world, "right", at, null);
  n.step(2);
  setHand(n.world, "right", at, id);
  n.step(2);
  const from: Vec3 = [0.3, TABLE.feltY + 0.25, 0.45];
  for (let i = 1; i <= 30; i++) {
    setHand(n.world, "right", [at[0] + ((from[0] - at[0]) * i) / 30, at[1] + ((from[1] - at[1]) * i) / 30, at[2] + ((from[2] - at[2]) * i) / 30], id);
    n.step(1);
  }
  n.step(12);
  const to: Vec3 = [-0.859, TABLE.feltY + 0.3, 0];
  const far = Math.hypot(to[0] - from[0], to[1] - from[1], to[2] - from[2]);
  const dir: Vec3 = [(to[0] - from[0]) / far, (to[1] - from[1]) / far, (to[2] - from[2]) / far];
  let p: Vec3 = from;
  // Six ticks moving with it, and on the seventh, still moving, the hand lets go (so the mean of its last ticks is `mps`).
  for (let i = 0; i < 7; i++) {
    p = [p[0] + (dir[0] * mps) / clock.tickHz, p[1] + (dir[1] * mps) / clock.tickHz, p[2] + (dir[2] * mps) / clock.tickHz];
    if (i === 6 && lose) n.world.hands.right.tracked = false;
    setHand(n.world, "right", p, i < 6 ? id : null);
    n.step(1);
  }
  return n.tick() - 1;
};

describe("the player's glass: set down gently it stands on the felt; thrown fast it flies (B8064)", () => {
  it("let go from a hand moving at 0.3 m/s, at 1.2 m/s (the scripted hand's toss) and at 2.6 m/s (the fastest let-go of the lead's bar), loaded: it is stood on the felt, hits no man, spills nothing and keeps its drink", () => {
    for (const mps of [0.3, 1.2, 2.6]) {
      expect(mps).toBeLessThan(GLASS_THROW.mps);
      const n = night();
      n.step(5);
      const glass = thingById(n.things, "glass.You")!;
      const fill = Number(glass.data.fill);
      expect(fill).toBeGreaterThan(0);
      const let_ = swingAtVince(n, mps);
      n.step(240);
      const mine = n.rows.filter((r) => r.id === "glass.You" && r.tick >= let_);
      console.log(`[glassthrow] let go at ${mps} m/s, loaded: ended where "${glass.where}", ${glass.asleep ? "at rest" : "not at rest"}, ${(Math.hypot(glass.p[0], glass.p[2]) * 1000).toFixed(0)} mm from the middle, underside ${((glass.p[1] - kindOf("glass").size[1] / 2 - TABLE.feltY) * 1000).toFixed(1)} mm over the felt, fill ${glass.data.fill}; rows: ${mine.map((r) => `${r.what}${r.on ? ` on ${r.on}` : ""}`).join(", ") || "none"}`);
      expect(glass.where).toBe("table");
      expect(glass.asleep).toBe(true);
      expect(Math.hypot(glass.p[0], glass.p[2])).toBeLessThan(TABLE.feltRadius);
      expect(Math.abs(glass.p[1] - kindOf("glass").size[1] / 2 - TABLE.feltY) * 1000).toBeLessThan(1);
      expect(mine.filter((r) => r.what === "hit" && ["Vince", "Sal", "Donnie"].includes(String(r.on)))).toEqual([]);
      expect(mine.filter((r) => r.what === "spill")).toEqual([]);
      expect(glass.data.fill).toBe(fill);
      expect(glass.data.broken).toBeUndefined();
    }
  });

  it("thrown at Vince at 5 m/s, loaded: one hit row on Vince, and on that tick one spill row on Vince worth all it held; the glass is empty", () => {
    const n = night();
    n.step(5);
    const glass = thingById(n.things, "glass.You")!;
    const fill = Number(glass.data.fill);
    expect(fill).toBeGreaterThan(0);
    const let_ = swingAtVince(n, 5);
    expect(glass.where, "on the tick it is let go it is in the air").toBe("air");
    n.step(180);
    const mine = n.rows.filter((r) => r.id === "glass.You" && r.tick >= let_);
    const hit = mine.find((r) => r.what === "hit" && r.on === "Vince");
    const spills = mine.filter((r) => r.what === "spill");
    console.log(`[glassthrow] thrown at 5 m/s, loaded (fill ${fill}): ${hit ? `hit on Vince at ${hit.speed.toFixed(2)} m/s, ${hit.tick - let_} ticks after the let-go` : "no hit on Vince"}; spill rows: ${spills.map((r) => `${r.speed} on ${r.on} at tick ${r.tick}`).join("; ") || "none"}; fill after ${glass.data.fill}; rows: ${mine.map((r) => `${r.what}${r.cue ? ` ${r.cue}` : ""}${r.on ? ` on ${r.on}` : ""}`).join(", ")}`);
    expect(hit, "a hit on Vince").toBeDefined();
    expect(hit!.speed).toBeGreaterThanOrEqual(SPLASH.mps);
    expect(spills.length).toBe(1);
    expect(spills[0]!.tick).toBe(hit!.tick);
    expect(spills[0]!.on).toBe("Vince");
    expect(spills[0]!.speed).toBe(fill);
    expect(spills[0]!.at).toEqual(hit!.at);
    expect(glass.data.fill).toBe(0);
  });

  it("thrown at Vince at 5 m/s, empty: the hit row on Vince, and no spill row", () => {
    const n = night();
    n.step(5);
    const glass = thingById(n.things, "glass.You")!;
    glass.data.fill = 0;
    const let_ = swingAtVince(n, 5);
    n.step(180);
    const mine = n.rows.filter((r) => r.id === "glass.You" && r.tick >= let_);
    console.log(`[glassthrow] thrown at 5 m/s, empty: rows: ${mine.map((r) => `${r.what}${r.cue ? ` ${r.cue}` : ""}${r.on ? ` on ${r.on}` : ""}`).join(", ")}`);
    expect(mine.some((r) => r.what === "hit" && r.on === "Vince")).toBe(true);
    expect(mine.filter((r) => r.what === "spill")).toEqual([]);
  });

  it("the source loses the hand while it moves at 5 m/s with the loaded glass in it: the glass is not thrown; it is stood on the felt with its drink", () => {
    const n = night();
    n.step(5);
    const glass = thingById(n.things, "glass.You")!;
    const fill = Number(glass.data.fill);
    const let_ = swingAtVince(n, 5, true);
    n.step(240);
    const mine = n.rows.filter((r) => r.id === "glass.You" && r.tick >= let_);
    console.log(`[glassthrow] the hand lost at 5 m/s, loaded: ended where "${glass.where}", fill ${glass.data.fill}; rows: ${mine.map((r) => `${r.what}${r.on ? ` on ${r.on}` : ""}`).join(", ") || "none"}`);
    expect(glass.where).toBe("table");
    expect(glass.asleep).toBe(true);
    expect(mine.filter((r) => r.what === "hit" && ["Vince", "Sal", "Donnie"].includes(String(r.on)))).toEqual([]);
    expect(mine.filter((r) => r.what === "spill")).toEqual([]);
    expect(glass.data.fill).toBe(fill);
  });
});
