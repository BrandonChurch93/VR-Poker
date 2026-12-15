// The sounds of the shop's things that no use asks for (src/shop/hears.ts, noisesHeard; the sound builder's list
// of Dec 15, 2026): the hairspray can shaken or dropped (spray.shake), the can or the tonic bottle on the floor
// (drop.can_floor), the extinguisher set down or dropped (ext.down). Counted in ticks.
import { describe, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import { emptyWorld, type Thing, type Vec3, type World } from "../src/core/world";
import { TABLE } from "../src/scenes/table/layout";
import { makeThing } from "../src/scenes/table/things";
import { presetOfGag } from "../src/shop/gags";
import { newNoiseMemory, NOISE, noisesHeard } from "../src/shop/hears";
import sounds from "../src/sound/ranked.json";

const HZ = config.clock.tickHz;
const newWorld = (): World => emptyWorld(config, config.seed, "capture", "hand.before-draw");
const happened = (world: World, what: "landed" | "hit", t: Thing, on: string, speed: number): void => {
  world.things.happened = [{ what, id: t.id, at: t.p, speed, on }];
};

describe("what the table says happened to a can, a bottle or the extinguisher", () => {
  it("the can or the tonic bottle on the floor is drop.can_floor; the extinguisher landed on anything is ext.down; the can come down hard on anything else is spray.shake", () => {
    const world = newWorld();
    const mem = newNoiseMemory();
    const can = makeThing(world.things, "hairspray", [0.2, TABLE.feltY + 0.09, 0.2], { id: "t.can" });
    const tonic = makeThing(world.things, "tonic", [0.3, TABLE.feltY + 0.08, 0.2], { id: "t.tonic" });
    const ext = makeThing(world.things, "extinguisher", [-0.3, TABLE.feltY + 0.19, 0.2], { id: "t.ext" });
    const glass = makeThing(world.things, "glass", [0, TABLE.feltY + 0.05, 0], { id: "t.glass" });
    const heard = (): string[] => noisesHeard(world, 10, HZ, mem).map((n) => `${n.id} from ${n.source}`);
    for (const what of ["landed", "hit"] as const) {
      happened(world, what, can, "floor", 2);
      expect(heard()).toEqual(["drop.can_floor from hairspray"]);
      happened(world, what, tonic, "floor", 0.1);
      expect(heard()).toEqual(["drop.can_floor from tonic"]);
    }
    happened(world, "landed", ext, "felt", 0.02);
    expect(heard()).toEqual(["ext.down from extinguisher"]);
    happened(world, "landed", ext, "floor", 3);
    expect(heard()).toEqual(["ext.down from extinguisher"]);
    happened(world, "hit", ext, "wall", 3);
    expect(heard()).toEqual([]);
    happened(world, "landed", can, "felt", NOISE.dropSpeedMps);
    expect(heard()).toEqual(["spray.shake from hairspray"]);
    // set down softly: no rattle; on a man: his own answer's, none of these; another thing: nothing
    happened(world, "landed", can, "felt", NOISE.dropSpeedMps - 0.01);
    expect(heard()).toEqual([]);
    happened(world, "hit", can, "Sal", 4);
    expect(heard()).toEqual([]);
    happened(world, "landed", tonic, "felt", 4);
    expect(heard()).toEqual([]);
    happened(world, "landed", glass, "floor", 4);
    expect(heard()).toEqual([]);
    world.things.happened = [{ what: "landed", id: "nothing", at: [0, 0, 0], speed: 1, on: "floor" }];
    expect(heard()).toEqual([]);
    expect(() => noisesHeard({} as World, 1, HZ, mem)).not.toThrow();
  });

  it("each of the three is a sound the sound's own list holds", () => {
    const ranked = (sounds as unknown as { ranked?: Record<string, unknown> }).ranked ?? (sounds as unknown as Record<string, Record<string, unknown>>);
    const text = JSON.stringify(ranked);
    for (const id of ["drop.can_floor", "ext.down", "spray.shake"]) expect(text.includes(`"${id}"`), id).toBe(true);
  });
});

describe("the can shaken in the hand", () => {
  /** The can held and led along x by `xOf(tick)`; what was heard, by tick. */
  const lead = (ticks: number, xOf: (i: number) => number, heldBy: "left" | "right" | null = "right"): number[] => {
    const world = newWorld();
    const mem = newNoiseMemory();
    const can = makeThing(world.things, "hairspray", [xOf(0), 1.1, 0.3], { id: "t.can" });
    can.heldBy = heldBy as never;
    const at: number[] = [];
    for (let i = 0; i <= ticks; i++) {
      can.p = [xOf(i), 1.1, 0.3] as Vec3;
      for (const n of noisesHeard(world, i, HZ, mem)) {
        expect(n).toEqual({ id: "spray.shake", source: "hairspray", thing: "t.can" });
        at.push(i);
      }
    }
    return at;
  };
  /** Back and forth `halfM` each way, a whole turn of the wrist every `periodTicks`. */
  const shake = (halfM: number, periodTicks: number) => (i: number) => halfM * Math.sin((i / periodTicks) * 2 * Math.PI);

  it("shaken back and forth fast it rattles, no more often than once in shakeRestSeconds; carried in one sweep, moved slowly, or not held, it does not", () => {
    // 8 cm each way, six times a second: 3 m/s at its fastest
    const fast = lead(2 * HZ, shake(0.08, 10));
    expect(fast.length).toBeGreaterThanOrEqual(2);
    for (let i = 1; i < fast.length; i++) expect(fast[i] - fast[i - 1]).toBeGreaterThanOrEqual(NOISE.shakeRestSeconds * HZ);
    // the first rattle comes with the third turn, within the window
    expect(fast[0]).toBeLessThanOrEqual(NOISE.shakeWindowSeconds * HZ);
    // one sweep across the table at 2 m/s: it never turns
    expect(lead(HZ, (i) => (i / HZ) * 2 - 1)).toEqual([]);
    // the same back and forth slowly (under shakeSpeedMps at its fastest)
    expect(lead(4 * HZ, shake(0.08, 60))).toEqual([]);
    // turned twice only
    expect(lead(HZ, (i) => shake(0.08, 10)(Math.min(i, 9)))).toEqual([]);
    // lying loose and pushed about the same way: not in a hand, no shake
    expect(lead(2 * HZ, shake(0.08, 10), null)).toEqual([]);
  });

  it("the same leading gives the same ticks twice", () => {
    expect(lead(3 * HZ, shake(0.06, 8))).toEqual(lead(3 * HZ, shake(0.06, 8)));
  });
});

describe("through the game: the table drops the thing, the shop asks for its sound in the night's sound rows", () => {
  /** A gag's night with its thing in the room; the thing lifted to `to` and let fall; the rows of `id` since. */
  const drop = (gag: string, kind: string, to: Vec3, ticks: number): { rows: { id: string; tick: number; at: Vec3 | null }[]; said: string[]; thing: Thing } => {
    const night = startNight({ preset: presetOfGag(gag) });
    const world = night.engine.world;
    let thing: Thing | undefined;
    // the gag's thing is served first: played until it stands still on the table, and the gag's use is over
    for (let i = 0; i < 1200 && !(thing && thing.asleep && i > 700); i++) {
      night.engine.step(1);
      thing = world.things.list.find((t) => t.kind === kind && t.where !== "away");
    }
    if (!thing) throw new Error(`no ${kind} in the room in ${gag}`);
    const from = world.sound.events.length;
    thing.p = to;
    thing.v = [0, 0, 0];
    thing.asleep = false;
    const said: string[] = [];
    for (let i = 0; i < ticks; i++) {
      night.engine.step(1);
      for (const h of world.things.happened) if (h.id === thing.id) said.push(`${h.what} on ${h.on}`);
    }
    return { rows: world.sound.events.slice(from).map((r) => ({ id: r.id, tick: r.tick, at: r.at })), said, thing };
  };

  it("the extinguisher let fall on the felt: the table says it landed and ext.down is asked for from where it is", () => {
    const got = drop("use.extinguisher.blast.sal", "extinguisher", [0.1, TABLE.feltY + 0.19 + 0.12, 0.15], 120);
    expect(got.said.some((s) => s.startsWith("landed on "))).toBe(true);
    const rows = got.rows.filter((r) => r.id === "ext.down");
    expect(rows.length).toBeGreaterThanOrEqual(1);
    expect(Math.hypot((rows[0].at as Vec3)[0] - got.thing.p[0], (rows[0].at as Vec3)[2] - got.thing.p[2])).toBeLessThan(0.3);
  });

  it("the hairspray let fall beside the table: the table says it came to the floor and drop.can_floor is asked for", () => {
    const got = drop("use.hairspray.spray.sal", "hairspray", [1.15, 1.0, 0.9], 240);
    expect(got.said.some((s) => s.endsWith(" on floor")), got.said.join(", ")).toBe(true);
    expect(got.rows.filter((r) => r.id === "drop.can_floor").length).toBeGreaterThanOrEqual(1);
  });

  it("the hairspray let fall on the felt from a hand's height: spray.shake is asked for", () => {
    const got = drop("use.hairspray.spray.sal", "hairspray", [0.1, TABLE.feltY + 0.0875 + 0.25, 0.15], 120);
    expect(got.said.some((s) => s.startsWith("landed on ") || s.startsWith("hit on ")), got.said.join(", ")).toBe(true);
    expect(got.rows.filter((r) => r.id === "spray.shake").length).toBeGreaterThanOrEqual(1);
  });
});
