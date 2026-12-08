// THE BOTTLE ROCKET LEAVES THE TABLE (the lead's B3662 (2), Dec 8, 2026). kit/13-SHOP.md, section 5: "A whistle, a
// pop, and it runs around the room knocking into things". On the tree before this file nothing flew: in a take of
// the gag use.bottle_rocket.launch the bought rocket lay asleep where it was served from the launch to the take's
// end, and the shop drew its model there on every tick.
//
// The row is on the picture and not on the way it is made: the take of the gag is made by makeWorldTake, the
// shop's drawer is built on a stage with no browser and handed the take's world tick by tick, and the rocket's
// model is read where the drawer puts it. Both numbers of the bar exist already: the rocket's own length (the
// table's kinds row, 0.28 m) and the length of the bought sound rocket.skitter (public/audio/manifest.json, 3 s).
import { readFileSync } from "node:fs";
import * as THREE from "three";
import { describe, expect, it } from "vitest";
import { makeWorldTake, worldAt } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import type { Ctx, FrameInfo, Stage, Thing, Vec3 } from "../src/core/world";
import { KINDS } from "../src/scenes/table/kinds";
import { buildShopScene } from "../src/shop/draw3d";
import { presetOfGag, SHOP_GAGS } from "../src/shop/gags";
import type { HouseCardState } from "../src/shop/menu";
import { middleOfModel } from "./shop.things-helper";

const GAG = "use.bottle_rocket.launch";
const closed: HouseCardState = { open: false, pickedUpTonight: false, category: "Buy it again", view: "grid", selectedItemId: null, hoveredItemId: null };
const frame = (n = 0): FrameInfo => ({ frame: n, dt: 1 / 60, t: n / 60, diagnostic: "none" }) as unknown as FrameInfo;
const makeStage = (tier: "rough" | "film"): Stage => {
  const scene = new THREE.Scene();
  const root = new THREE.Group();
  scene.add(root);
  return { scene, root, tier, standIn: () => {} } as unknown as Stage;
};
const far = (a: readonly number[], b: readonly number[]): number => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
const skitterSeconds = (): number => {
  const text = readFileSync(new URL("../public/audio/manifest.json", import.meta.url), "utf8");
  const found = text.match(/"file":\s*"sfx\/rocket\.skitter",\s*"seconds":\s*([0-9.]+)/);
  if (!found) throw new Error("public/audio/manifest.json names no piece of rocket.skitter with its seconds");
  return Number(found[1]);
};

// THE POP (the lead's B3725 (4)). MEASURED by the sound's owner, Dec 8, 2026, 8:00 AM MT, on rocket.launch as it
// ships on his 8f1fa9b8 (public/audio/opus/sfx/rocket.launch.1.ogg, decoded by ffmpeg, the peak of each 1 ms):
// a burst, 32 dB in 4 ms, its loudest sample at 1.7769 s, which is 106.6 ticks at 60 a second: launch + 107. By
// the lead's word the top of the drawn arc goes on that tick. The number is the sound's; if the cut is taken
// back, this time goes with it.
const POP_SECONDS = 1.777;

describe("the bottle rocket's flight as the shop draws it (B3662 (2))", () => {
  const read = (tier: "rough" | "film") => {
    const ticks = SHOP_GAGS[GAG]!.seconds * config.clock.tickHz;
    const take = makeWorldTake({ preset: presetOfGag(GAG), ticks });
    const launch = take.sound.find((row) => row.id === "rocket.launch");
    expect(launch, "the take plays rocket.launch").toBeTruthy();
    const since = launch!.tick - take.startTick;
    const until = since + Math.round(skitterSeconds() * config.clock.tickHz);
    const drawer = buildShopScene(makeStage(tier), { config } as unknown as Ctx, { createCanvas: () => null });
    const heights: { tick: number; y: number }[] = [];
    for (let t = since; t <= until; t++) {
      const world = worldAt(take, t);
      const thing = world.things.list.find((x: Thing) => x.kind === "bottle_rocket" && x.where !== "away");
      expect(thing, `tick ${t}: a bottle rocket is in the room`).toBeTruthy();
      drawer.draw(world, frame(t), closed, 500);
      const model = drawer.activePropsGroup.children.find((c) => c.visible && c.userData.thingId === thing!.id);
      if (model) heights.push({ tick: t, y: middleOfModel(model)[1] });
    }
    return { since, until, heights };
  };
  it.each(["rough", "film"] as const)("%s tier: the drawn rocket is at its highest on the tick of the pop in rocket.launch, launch + 107 (1.777 s, the sound's owner's measure), and nowhere else as high", (tier) => {
    const r = read(tier);
    const pop = r.since + Math.round(POP_SECONDS * config.clock.tickHz);
    expect(pop - r.since).toBe(107);
    const top = r.heights.reduce((a, b) => (b.y > a.y ? b : a), { tick: -1, y: -Infinity });
    const asHigh = r.heights.filter((h) => h.y >= top.y).map((h) => h.tick);
    const told = `${tier}: launch on tick ${r.since}, the pop on tick ${pop}; the model is drawn on ${r.heights.length} of ${r.until - r.since + 1} ticks; its middle is highest, ${top.y.toFixed(3)} m, on tick ${top.tick} (launch + ${top.tick - r.since}); ticks as high as that: ${asHigh.length}`;
    console.log(`MEASURED ${told}`);
    expect(asHigh, told).toEqual([pop]);
  });
  it.each(["rough", "film"] as const)("%s tier: in a take of the gag use.bottle_rocket.launch, between the launch and the end of rocket.skitter's 3 s, the rocket's model is drawn farther from where the thing lies than the rocket's own length", (tier) => {
    const ticks = SHOP_GAGS[GAG]!.seconds * config.clock.tickHz;
    const take = makeWorldTake({ preset: presetOfGag(GAG), ticks });
    const launch = take.sound.find((row) => row.id === "rocket.launch");
    expect(launch, "the take plays rocket.launch").toBeTruthy();
    const since = launch!.tick - take.startTick;
    const until = since + Math.round(skitterSeconds() * config.clock.tickHz);
    const length = Math.max(...KINDS.bottle_rocket.size);
    const drawer = buildShopScene(makeStage(tier), { config } as unknown as Ctx, { createCanvas: () => null });
    let most = { m: 0, tick: since, at: [0, 0, 0] as Vec3, lies: [0, 0, 0] as Vec3 };
    let drawnOn = 0;
    for (let t = since; t <= until; t++) {
      const world = worldAt(take, t);
      const thing = world.things.list.find((x: Thing) => x.kind === "bottle_rocket" && x.where !== "away");
      expect(thing, `tick ${t}: a bottle rocket is in the room`).toBeTruthy();
      drawer.draw(world, frame(t), closed, 500);
      const model = drawer.activePropsGroup.children.find((c) => c.visible && c.userData.thingId === thing!.id);
      if (!model) continue;
      drawnOn++;
      const at = middleOfModel(model);
      const m = far(at, thing!.p);
      if (m > most.m) most = { m, tick: t, at, lies: [thing!.p[0], thing!.p[1], thing!.p[2]] };
    }
    const told = `${tier}: launch on tick ${since}, read to tick ${until}; the model is drawn on ${drawnOn} of ${until - since + 1} ticks; farthest from where the thing lies: ${most.m.toFixed(3)} m on tick ${most.tick}, drawn at (${most.at.map((v) => v.toFixed(3)).join(", ")}), the thing at (${most.lies.map((v) => v.toFixed(3)).join(", ")}); the rocket's length ${length} m`;
    console.log(`MEASURED ${told}`);
    expect(drawnOn, told).toBe(until - since + 1);
    expect(most.m, told).toBeGreaterThan(length);
  });
});
