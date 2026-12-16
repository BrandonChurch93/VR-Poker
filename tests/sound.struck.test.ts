// A GLASS OR A BOTTLE IN THE HAND BROUGHT DOWN ON THE RAIL (the table's row "struck", src/scenes/table/queries.ts,
// readStruck; the sound's three lines of THING_SOUNDS, src/sound/things.ts; the lead's B8246 and B8249, Dec 15, 2026:
// "the contact gaps").
//
// WHAT IS ASKED: the table's own step and the sound's own step, tick by tick, the hand set as the table's own test
// sets it (tests/table.struck.test.ts). A held glass, whiskey bottle or beer bottle brought down on the rail faster
// than the table's STRUCK.minSpeed: the table says ONE "struck" row and the sound writes ONE play on that tick, at the
// row's place, of the sound that thing makes set down on the rail (glass.down_wood, bottle.down, beer.down). Held
// there: nothing more. Laid there slower: no row and no sound. A roll of quarters struck there: the table's row and
// no sound of these (it is the shop's own).
//
// WHAT THIS DOES NOT SHOW: the page, a speaker, how it sounds, a real hand. MEASURED in Node; Headset: UNKNOWN.
import { describe, expect, it } from "vitest";
import { clockNumbers, config } from "../src/core/config";
import { createRandom } from "../src/core/random";
import { emptyWorld, stillInputs, type Ctx, type Quat, type Thing, type Vec3, type World } from "../src/core/world";
import { HAND, STRUCK, TABLE, kindOf, makeThing, system as tableSystem } from "../src/scenes/table";
import { createSoundSystem } from "../src/sound/system";
import { THING_SOUNDS } from "../src/sound/things";

const clock = clockNumbers();
const hz = clock.tickHz;
const railTop = TABLE.feltY + TABLE.railRise;
const RAIL_Z = (TABLE.feltRadius + TABLE.radius) / 2;
const NO_TURN: Quat = [0, 0, 0, 1];
const IDS = ["glass.down_wood", "glass.down_felt", "bottle.down", "beer.down", "glass.tip", "glass.bounce"];

const night = () => {
  const world: World = emptyWorld(config, config.seed);
  const ctx: Ctx = { config, random: createRandom(config.seed), clock };
  const sound = createSoundSystem({ gameSounds: false });
  tableSystem.init(world, ctx);
  sound.init?.(world, ctx);
  const n = {
    world,
    tick: 0,
    struck: [] as { tick: number; id: string; at: Vec3; speed: number }[],
    step: (ticks = 1) => {
      for (let i = 0; i < ticks; i++, n.tick++) {
        world.tick = n.tick;
        const inputs = stillInputs(n.tick, config);
        tableSystem.step(world, inputs, n.tick, ctx);
        for (const h of world.things.happened) if ((h.what as string) === "struck") n.struck.push({ tick: n.tick, id: h.id, at: [h.at[0], h.at[1], h.at[2]], speed: h.speed });
        sound.step(world, inputs, n.tick, ctx);
        world.shop.gone = [];
        world.shop.made = [];
      }
    },
  };
  return n;
};
type Night = ReturnType<typeof night>;
const handAt = (n: Night, at: Vec3): void => {
  const o = HAND.gripOffset;
  n.world.hands.right.wrist = { p: [at[0] - o[0], at[1] - o[1], at[2] - o[2]], q: NO_TURN };
};
/** A thing of `kind` in the right hand, upright, its underside `over` metres over the rail's top on the player's side. */
const heldOverRail = (kind: string, over: number) => {
  const n = night();
  n.step(3);
  const half = kindOf(kind).size[1] / 2;
  const t: Thing = makeThing(n.world.things, kind, [0.2, TABLE.feltY + half, 0.1], { id: "bought.1", owner: "You", data: { bought: "bought.1", item: kind, fill: 0.4 } });
  n.step(10);
  const from: Vec3 = [0, railTop + half + over, RAIL_Z];
  handAt(n, from);
  n.world.hands.right.pinch = 1;
  n.world.hands.right.holds = t.id;
  n.step(2);
  const before = n.world.sound.events.length;
  /** Straight down at `speed` m/s until its underside is on the rail's top, then held there `wait` ticks. */
  const down = (speed: number, wait: number): void => {
    const ticks = Math.max(1, Math.round((over / speed) * hz));
    for (let i = 1; i <= ticks; i++) {
      handAt(n, [from[0], from[1] - (over * i) / ticks, from[2]]);
      n.step(1);
    }
    n.step(wait);
  };
  const plays = () => n.world.sound.events.slice(before).filter((e) => e.action === "play" && IDS.includes(e.id));
  return { n, t, down, plays };
};

describe("a held thing brought down on the rail", () => {
  it("the three lines name sounds each thing already makes set down on the rail", () => {
    const lines = THING_SOUNDS.filter((l) => (l.what as string) === "struck");
    expect(lines.map((l) => `${l.kinds.join("+")} ${l.id}`)).toEqual(["glass glass.down_wood", "whiskey_bottle bottle.down", "beer_bottle beer.down"]);
    for (const l of lines) {
      expect(l.on).toEqual(["rail"]);
      expect(THING_SOUNDS.some((o) => o.what === "landed" && o.id === l.id && o.kinds.includes(l.kinds[0]!) && (o.on ?? []).includes("rail")), l.id).toBe(true);
    }
  });

  it.each([
    ["glass", "glass.down_wood"],
    ["whiskey_bottle", "bottle.down"],
    ["beer_bottle", "beer.down"],
  ])("a %s struck on the rail at 0.6 m/s: one row of the table, one play of %s on its tick at its place; held there, no more", (kind, id) => {
    const { n, t, down, plays } = heldOverRail(kind, 0.12);
    down(0.6, 120);
    expect(n.struck.map((r) => r.id)).toEqual([t.id]);
    const row = n.struck[0]!;
    expect(row.speed).toBeGreaterThanOrEqual(STRUCK.minSpeed);
    const got = plays();
    console.log(`MEASURED ${kind}: struck on tick ${row.tick} at ${row.speed.toFixed(2)} m/s; plays: ${got.map((e) => `${e.tick} ${e.id}`).join("; ") || "none"}`);
    expect(got.map((e) => `${e.tick} ${e.id}`)).toEqual([`${row.tick} ${id}`]);
    expect(got[0]!.at).toEqual(row.at);
  });

  it("a glass laid on the rail slower than the table's least speed: no row, no sound", () => {
    const { n, down, plays } = heldOverRail("glass", 0.12);
    down(STRUCK.minSpeed / 3, 60);
    expect(n.struck).toEqual([]);
    expect(plays()).toEqual([]);
  });

  it("a roll of quarters struck there: the table's row, and none of these sounds", () => {
    const { n, t, down, plays } = heldOverRail("quarters", 0.12);
    down(0.6, 60);
    expect(n.struck.map((r) => r.id)).toEqual([t.id]);
    expect(plays()).toEqual([]);
  });
});
