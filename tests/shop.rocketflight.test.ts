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
import { makeWorldTake, startNight, worldAt } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import type { Ctx, FrameInfo, Stage, Thing, Vec3, World } from "../src/core/world";
import { headDrawnAt as donnieHeadAt } from "../src/scenes/donnie/built/headdrawn";
import { buildFanRotorGeometry } from "../src/scenes/room/fan";
import { fan, lamp, shell } from "../src/scenes/room/layout";
import { solidById, solids } from "../src/scenes/room/solids";
import { headDrawnAt as salHeadAt } from "../src/scenes/sal/built/headdrawn";
import { KINDS } from "../src/scenes/table/kinds";
import { groundAt } from "../src/scenes/table/things";
import { headDrawnAt as vinceHeadAt } from "../src/scenes/vince/built/headdrawn";
import { buildShopScene } from "../src/shop/draw3d";
import { presetOfGag, SHOP_GAGS, usePress } from "../src/shop/gags";
import type { HouseCardState } from "../src/shop/menu";
import { rocketPoseAt, shopRocketOf } from "../src/shop/rocket";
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
      const thing = world.things.list.find((x: Thing) => x.kind === "bottle_rocket");
      expect(thing, `tick ${t}: the rocket has a row in world.things (from the launch on it is set away: the shop names it gone, B4028 (2))`).toBeTruthy();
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
      const thing = world.things.list.find((x: Thing) => x.kind === "bottle_rocket");
      expect(thing, `tick ${t}: the rocket has a row in world.things (from the launch on it is set away: the shop names it gone, B4028 (2))`).toBeTruthy();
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

// THE PATH KEEPS CLEAR OF EVERY MAN'S HEAD (the lead's B3774 (3), Dec 8, 2026: "the least clear distance from the
// rocket to each man's head solids over ticks 350 to 530 ... a row keeps that least distance at or over 0.15 m").
// The rocket's solid: a rod as long and as thick as the table's kinds row has it (0.28 m, 0.04 m), on the pose the
// path's pure function gives. A man's head solid: the ellipsoid the table's flight takes for it
// (src/scenes/table/things.ts: world.men.<man>.headDrawn's p, q and halfM), summed for the take's world by each
// man's own headDrawnAt. The first print, MEASURED 8:47 AM MT on a8547ce4 (the heading straight away from the
// seat along the rocket's own long side): Sal 0.0 mm on tick 412, Vince 818 mm on tick 404, Donnie 677 mm on 363.
describe("the bottle rocket's path keeps clear of every man's head (B3774 (3))", () => {
  type Q4 = readonly [number, number, number, number];
  const LEAST_CLEAR_M = 0.15;
  const turned = (q: Q4, v: Vec3): Vec3 => {
    const [x, y, z, w] = q;
    const cx = y * v[2] - z * v[1];
    const cy = z * v[0] - x * v[2];
    const cz = x * v[1] - y * v[0];
    return [v[0] + 2 * (w * cx + y * cz - z * cy), v[1] + 2 * (w * cy + z * cx - x * cz), v[2] + 2 * (w * cz + x * cy - y * cx)];
  };
  /** From a place in the ellipsoid's own axes to its skin, metres; under nothing when the place is inside it. */
  const toEllipsoid = (p: Vec3, h: Vec3): number => {
    const inside = (p[0] / h[0]) ** 2 + (p[1] / h[1]) ** 2 + (p[2] / h[2]) ** 2 < 1;
    // The nearest place of the skin is x_i = h_i² p_i / (t + h_i²), where the sum of (h_i p_i / (t + h_i²))² is 1.
    const f = (t: number) => ((h[0] * p[0]) / (t + h[0] ** 2)) ** 2 + ((h[1] * p[1]) / (t + h[1] ** 2)) ** 2 + ((h[2] * p[2]) / (t + h[2] ** 2)) ** 2 - 1;
    let lo = inside ? -(Math.min(...h) ** 2) + 1e-12 : 0;
    let hi = inside ? 0 : Math.hypot(...p) * Math.max(...h) + 1;
    for (let i = 0; i < 100; i++) {
      const m = (lo + hi) / 2;
      if (f(m) > 0) lo = m;
      else hi = m;
    }
    const t = (lo + hi) / 2;
    const d = Math.hypot(p[0] - (h[0] ** 2 * p[0]) / (t + h[0] ** 2), p[1] - (h[1] ** 2 * p[1]) / (t + h[1] ** 2), p[2] - (h[2] ** 2 * p[2]) / (t + h[2] ** 2));
    return inside ? -d : d;
  };
  it("in a take of the gag use.bottle_rocket.launch, from the launch to the flight's end, the rocket's solid is never nearer than 0.15 m to the head of Sal, of Vince or of Donnie as drawn", () => {
    const ticks = SHOP_GAGS[GAG]!.seconds * config.clock.tickHz;
    const take = makeWorldTake({ preset: presetOfGag(GAG), ticks });
    const since = take.sound.find((row) => row.id === "rocket.launch")!.tick - take.startTick;
    const until = since + Math.round(skitterSeconds() * config.clock.tickHz);
    const half = Math.max(...KINDS.bottle_rocket.size) / 2;
    const thick = Math.min(...KINDS.bottle_rocket.size) / 2;
    const heads = {
      Sal: (w: World, t: number) => salHeadAt(w, t, config, { stepped: false }),
      Vince: (w: World, t: number) => vinceHeadAt(w, t, config),
      Donnie: (w: World, t: number) => donnieHeadAt(w, t, config),
    };
    const least: Record<string, { m: number; tick: number }> = {};
    let flew = 0;
    for (let t = since; t <= until; t++) {
      const world = worldAt(take, t);
      const said = shopRocketOf(world);
      const thing = world.things.list.find((x: Thing) => x.kind === "bottle_rocket")!;
      const pose = said ? rocketPoseAt(said, t) : { p: thing.p, q: thing.q };
      if (said && far(pose.p, thing.p) > 2 * half) flew += 1;
      const axis = turned(pose.q as Q4, [1, 0, 0]);
      for (const [man, headAt] of Object.entries(heads)) {
        const h = headAt(world, world.tick);
        const back: Q4 = [-h.q[0], -h.q[1], -h.q[2], h.q[3]];
        let near = Infinity;
        for (let i = 0; i <= 280; i++) {
          const s = -half + (2 * half * i) / 280;
          near = Math.min(near, toEllipsoid(turned(back, [pose.p[0] + axis[0] * s - h.p[0], pose.p[1] + axis[1] * s - h.p[1], pose.p[2] + axis[2] * s - h.p[2]]), h.halfM as Vec3));
        }
        if (!least[man] || near - thick < least[man].m) least[man] = { m: near - thick, tick: t };
      }
    }
    const told = `launch on tick ${since}, read to tick ${until}; the least clear distance from the rocket's solid to a head as drawn: ${Object.entries(least).map(([man, l]) => `${man} ${(l.m * 1000).toFixed(1)} mm on tick ${l.tick} (launch + ${l.tick - since})`).join("; ")}; the bar ${LEAST_CLEAR_M * 1000} mm`;
    console.log(`MEASURED ${told}`);
    expect(flew, `${told}; the path's own word moved the rocket more than its length on this many ticks`).toBeGreaterThan(0);
    for (const l of Object.values(least)) expect(l.m, told).toBeGreaterThanOrEqual(LEAST_CLEAR_M);
  });
});

// THE PATH KEEPS CLEAR OF THE ROOM (the lead's B3785 (2), Dec 8, 2026: "the rocket's solid over its whole flight
// against the lamp's shade and cord, the fan's blades at any turn, the ceiling and the walls. Print the least clear
// distance and its tick for each; the row keeps each at or over 0.10 m"; and his B3812 (2), the same day: "0.10 m to
// the shade, both cords, the fan's ring, the ceiling, the four walls and every big solid of the room's solids.ts on
// every tick of the flight but the landing on the floor ... The flight ends before the bead curtain's plane"). The
// rocket's solid is the rod of the row above. The room's own words are read, none written again: the shade is the
// room's solid lamp.shade (src/scenes/room/solids.ts); the lamp's chain runs from the shade's top to where it is
// fixed to the ceiling and its pull cord from the handle's foot to the rim, both at rest and as lines; the fan's
// ring is what the drawn rotor's irons and blades sweep at any turn (parts 2 and 3 of buildFanRotorGeometry, the
// wider of the two tiers); the ceiling and the four walls are the shell's inner faces (the back wall's is the bead
// curtain's plane too, across the doorway); the big solids are the room's solids of kind "big", each as its box.
// The floor holds no bar: it lands on it.
// SEEN FAILING Dec 8, 2026, 9:38:04 AM MT on af11a26b (the heading into the gap between Sal and Vince), with the
// big solids printed beside the row and not yet held: the left wall -32.8 mm on tick 530; and through
// kegs.back.left.2 from tick 503, crates.back.1.2 on 518 and crates.back.1.1 on 519.
describe("the bottle rocket's path keeps clear of the room (B3785 (2), B3812 (2))", () => {
  type Q4 = readonly [number, number, number, number];
  const LEAST_CLEAR_M = 0.1;
  const turned = (q: Q4, v: Vec3): Vec3 => {
    const [x, y, z, w] = q;
    const cx = y * v[2] - z * v[1];
    const cy = z * v[0] - x * v[2];
    const cz = x * v[1] - y * v[0];
    return [v[0] + 2 * (w * cx + y * cz - z * cy), v[1] + 2 * (w * cy + z * cx - x * cz), v[2] + 2 * (w * cz + x * cy - y * cx)];
  };
  const toLine = (p: Vec3, a: Vec3, b: Vec3): number => {
    const ab: Vec3 = [b[0] - a[0], b[1] - a[1], b[2] - a[2]];
    const t = Math.max(0, Math.min(1, ((p[0] - a[0]) * ab[0] + (p[1] - a[1]) * ab[1] + (p[2] - a[2]) * ab[2]) / (ab[0] ** 2 + ab[1] ** 2 + ab[2] ** 2)));
    return Math.hypot(p[0] - a[0] - ab[0] * t, p[1] - a[1] - ab[1] * t, p[2] - a[2] - ab[2] * t);
  };
  const toBox = (p: Vec3, b: { min: Vec3; max: Vec3 }): number => Math.hypot(Math.max(0, b.min[0] - p[0], p[0] - b.max[0]), Math.max(0, b.min[1] - p[1], p[1] - b.max[1]), Math.max(0, b.min[2] - p[2], p[2] - b.max[2]));
  it("in a take of the gag use.bottle_rocket.launch, from the launch to the flight's end, the rocket's solid is never nearer than 0.10 m to the lamp's shade, its chain, its pull cord, the fan's ring, the ceiling, a wall or a big solid of the room, and it ends before the bead curtain's plane", () => {
    const ring = { r0: Infinity, r1: 0, y0: Infinity, y1: -Infinity };
    for (const tier of ["rough", "film"] as const) {
      const rotor = buildFanRotorGeometry(tier);
      const at = rotor.getAttribute("position");
      const part = rotor.getAttribute("aFanPart");
      for (let i = 0; i < at.count; i++) {
        if (part.getX(i) !== 2 && part.getX(i) !== 3) continue;
        const r = Math.hypot(at.getX(i), at.getZ(i));
        ring.r0 = Math.min(ring.r0, r);
        ring.r1 = Math.max(ring.r1, r);
        ring.y0 = Math.min(ring.y0, at.getY(i));
        ring.y1 = Math.max(ring.y1, at.getY(i));
      }
      rotor.dispose();
    }
    const shade = solidById("lamp.shade")!;
    const shadeTop: Vec3 = [lamp.pivot[0], lamp.drawn.rimY + lamp.drawn.shadeHigh, lamp.pivot[2]];
    const pullFoot: Vec3 = [lamp.pull.x, lamp.rimY - lamp.pull.below - lamp.pull.handleHigh / 2, lamp.pull.z];
    const held: Record<string, (p: Vec3) => number> = {
      "the lamp's shade": (p) => toBox(p, shade),
      "the lamp's chain": (p) => toLine(p, shadeTop, lamp.pivot),
      "the lamp's pull cord": (p) => toLine(p, pullFoot, [lamp.pull.x, lamp.drawn.rimY, lamp.pull.z]),
      "the fan's ring": (p) => {
        const r = Math.hypot(p[0] - fan.hub[0], p[2] - fan.hub[2]);
        const y = p[1] - fan.hub[1];
        return Math.hypot(Math.max(0, ring.r0 - r, r - ring.r1), Math.max(0, ring.y0 - y, y - ring.y1));
      },
      "the ceiling": (p) => shell.ceiling - p[1],
      "the left wall": (p) => p[0] - shell.xLeft,
      "the right wall": (p) => shell.xRight - p[0],
      "the back wall": (p) => p[2] - shell.zBack,
      "the outside wall": (p) => shell.zOutside - p[2],
    };
    const big: Record<string, (p: Vec3) => number> = {};
    for (const solid of solids) if (solid.kind === "big") big[solid.id] = (p) => toBox(p, solid);
    const beads = solidById("beads")!;
    const ticks = SHOP_GAGS[GAG]!.seconds * config.clock.tickHz;
    const take = makeWorldTake({ preset: presetOfGag(GAG), ticks });
    const since = take.sound.find((row) => row.id === "rocket.launch")!.tick - take.startTick;
    const until = since + Math.round(skitterSeconds() * config.clock.tickHz);
    const half = Math.max(...KINDS.bottle_rocket.size) / 2;
    const thick = Math.min(...KINDS.bottle_rocket.size) / 2;
    const least: Record<string, { m: number; tick: number }> = {};
    const leastBig: Record<string, { m: number; tick: number; first: number | null }> = {};
    let flew = 0;
    let beforeBeads = Infinity;
    let lands: Vec3 = [NaN, NaN, NaN];
    for (let t = since; t <= until; t++) {
      const world = worldAt(take, t);
      const said = shopRocketOf(world);
      const thing = world.things.list.find((x: Thing) => x.kind === "bottle_rocket")!;
      const pose = said ? rocketPoseAt(said, t) : { p: thing.p, q: thing.q };
      if (said && far(pose.p, thing.p) > 2 * half) flew += 1;
      const axis = turned(pose.q as Q4, [1, 0, 0]);
      const along: Vec3[] = [];
      for (let i = 0; i <= 280; i++) {
        const s = -half + (2 * half * i) / 280;
        along.push([pose.p[0] + axis[0] * s, pose.p[1] + axis[1] * s, pose.p[2] + axis[2] * s]);
      }
      for (const [name, f] of Object.entries(held)) {
        const near = Math.min(...along.map(f)) - thick;
        if (!least[name] || near < least[name].m) least[name] = { m: near, tick: t };
      }
      for (const [name, f] of Object.entries(big)) {
        const near = Math.min(...along.map(f)) - thick;
        const was = leastBig[name];
        if (!was || near < was.m) leastBig[name] = { m: near, tick: t, first: was?.first ?? (near < LEAST_CLEAR_M ? t : null) };
        else if (was.first === null && near < LEAST_CLEAR_M) was.first = t;
      }
      beforeBeads = Math.min(beforeBeads, Math.min(...along.map((p) => p[2])) - thick - beads.max[2]);
      if (t === until) lands = pose.p;
    }
    const mm = (m: number) => (m * 1000).toFixed(1);
    const bigs = Object.entries(leastBig).sort((a, b) => a[1].m - b[1].m);
    const under = bigs.filter(([, l]) => l.first !== null).sort((a, b) => a[1].first! - b[1].first!);
    const told = `launch on tick ${since}, read to tick ${until}; the least clear distance from the rocket's solid: ${Object.entries(least).sort((a, b) => a[1].m - b[1].m).map(([name, l]) => `${name} ${mm(l.m)} mm on tick ${l.tick} (launch + ${l.tick - since})`).join("; ")}; the nearest three of the room's ${bigs.length} big solids: ${bigs.slice(0, 3).map(([name, l]) => `${name} ${mm(l.m)} mm on tick ${l.tick}`).join("; ")}; the big solids it comes under ${LEAST_CLEAR_M * 1000} mm of: ${under.map(([name, l]) => `${name} from tick ${l.first} (launch + ${l.first! - since}), least ${mm(l.m)} mm on tick ${l.tick}`).join("; ") || "none"}; it lands with its middle at (${lands.map((v) => v.toFixed(3)).join(", ")}), its solid ${mm(beforeBeads)} mm before the bead curtain's plane at the nearest; the bar ${LEAST_CLEAR_M * 1000} mm`;
    console.log(`MEASURED ${told}`);
    expect(flew, `${told}; the path's own word moved the rocket more than its length on this many ticks`).toBeGreaterThan(0);
    for (const l of [...Object.values(least), ...Object.values(leastBig)]) expect(l.m, told).toBeGreaterThanOrEqual(LEAST_CLEAR_M);
    expect(beforeBeads, told).toBeGreaterThan(0);
  });
});

// IT NEVER GOES UNDER THE TABLE'S TOP (the lead's B3834 (2), Dec 8, 2026: "a row red first (no point of the
// rocket's solid under the felt's top while it is over the table), then the mend in the shop's file (the rod leaves
// the felt tail-last)"). The fault was found by a print of what hides the rocket from the seat: at the end of its
// run along the felt the rod turned nose-up about its middle while the middle was still 20 mm over the felt, so its
// tail went down through the table. The table's top is the table's own word (groundAt of src/scenes/table/things.ts:
// the felt's top inside the felt's radius, the rail's top from there to the table's edge); the rocket's solid is the
// rod of the rows above, and its lowest point under any place of its middle line is taken as that place less the
// rod's half thickness (never higher than the true skin). 1e-6 m is given for the sums alone: at rest the rod lies
// with its skin on the felt.
describe("the bottle rocket never goes under the table's top (B3834 (2))", () => {
  type Q4 = readonly [number, number, number, number];
  const turned = (q: Q4, v: Vec3): Vec3 => {
    const [x, y, z, w] = q;
    const cx = y * v[2] - z * v[1];
    const cy = z * v[0] - x * v[2];
    const cz = x * v[1] - y * v[0];
    return [v[0] + 2 * (w * cx + y * cz - z * cy), v[1] + 2 * (w * cy + z * cx - x * cz), v[2] + 2 * (w * cz + x * cy - y * cx)];
  };
  it("in a take of the gag use.bottle_rocket.launch, from the launch to the flight's end, no point of the rocket's solid that is over the felt or the rail is under that top", () => {
    const ticks = SHOP_GAGS[GAG]!.seconds * config.clock.tickHz;
    const take = makeWorldTake({ preset: presetOfGag(GAG), ticks });
    const since = take.sound.find((row) => row.id === "rocket.launch")!.tick - take.startTick;
    const until = since + Math.round(skitterSeconds() * config.clock.tickHz);
    const half = Math.max(...KINDS.bottle_rocket.size) / 2;
    const thick = Math.min(...KINDS.bottle_rocket.size) / 2;
    let least = { m: Infinity, tick: -1, on: "" };
    const under: number[] = [];
    let last = -1;
    for (let t = since; t <= until; t++) {
      const world = worldAt(take, t);
      const said = shopRocketOf(world);
      const thing = world.things.list.find((x: Thing) => x.kind === "bottle_rocket")!;
      const pose = said ? rocketPoseAt(said, t) : { p: thing.p, q: thing.q };
      const axis = turned(pose.q as Q4, [1, 0, 0]);
      let low = Infinity;
      let on = "";
      for (let i = 0; i <= 280; i++) {
        const s = -half + (2 * half * i) / 280;
        const at: Vec3 = [pose.p[0] + axis[0] * s, pose.p[1] + axis[1] * s, pose.p[2] + axis[2] * s];
        const ground = groundAt(at[0], at[2]);
        if (ground.name !== "felt" && ground.name !== "rail") continue;
        last = t;
        if (at[1] - thick - ground.y < low) {
          low = at[1] - thick - ground.y;
          on = ground.name;
        }
      }
      if (low < least.m) least = { m: low, tick: t, on };
      if (low < -1e-6) under.push(t);
    }
    const told = `launch on tick ${since}, read to tick ${until}; the rocket is over the table to tick ${last}; its solid's lowest point over the table's top: ${(least.m * 1000).toFixed(1)} mm on tick ${least.tick} (launch + ${least.tick - since}), over the ${least.on}; ticks on which a point of it is under the top: ${under.length}${under.length ? ` (${under[0]} to ${under[under.length - 1]})` : ""}`;
    console.log(`MEASURED ${told}`);
    expect(last, told).toBeGreaterThan(since);
    expect(under, told).toEqual([]);
  });
});

describe("the bottle rocket's axis turns no more than 10 degrees in a tick as it leaves the felt (B3935 (1))", () => {
  type Q4 = readonly [number, number, number, number];
  /** The lead's bar (B3935 (1), Dec 8, 2026): the axis's turn in one tick, degrees. "The tail-last rule lets about 9.0 to 9.1 a tick at the corner, so 10 is the least round bar that can be met; it is no claim about how it reads in motion." */
  const MOST_TURN_DEG = 10;
  /** The lead's ticks 352 to 386 of the gag's take, whose launch is on tick 350: launch + 2 to launch + 36. */
  const FROM = 2;
  const TO = 36;
  const turned = (q: Q4, v: Vec3): Vec3 => {
    const [x, y, z, w] = q;
    const cx = y * v[2] - z * v[1];
    const cy = z * v[0] - x * v[2];
    const cz = x * v[1] - y * v[0];
    return [v[0] + 2 * (w * cx + y * cz - z * cy), v[1] + 2 * (w * cy + z * cx - x * cz), v[2] + 2 * (w * cz + x * cy - y * cx)];
  };
  it("in a take of the gag use.bottle_rocket.launch, from launch + 2 to launch + 36 (ticks 352 to 386), the rocket's axis turns no more than 10.0 degrees from one tick to the next", () => {
    const ticks = SHOP_GAGS[GAG]!.seconds * config.clock.tickHz;
    const take = makeWorldTake({ preset: presetOfGag(GAG), ticks });
    const since = take.sound.find((row) => row.id === "rocket.launch")!.tick - take.startTick;
    const axisAt = (t: number): Vec3 => {
      const world = worldAt(take, t);
      const said = shopRocketOf(world);
      const thing = world.things.list.find((x: Thing) => x.kind === "bottle_rocket")!;
      const pose = said ? rocketPoseAt(said, t) : { p: thing.p, q: thing.q };
      return turned(pose.q as Q4, [1, 0, 0]);
    };
    const turns: { tick: number; deg: number }[] = [];
    let was = axisAt(since + FROM - 1);
    for (let t = since + FROM; t <= since + TO; t++) {
      const now = axisAt(t);
      const dot = Math.max(-1, Math.min(1, was[0] * now[0] + was[1] * now[1] + was[2] * now[2]));
      turns.push({ tick: t, deg: (Math.acos(dot) * 180) / Math.PI });
      was = now;
    }
    const most = turns.reduce((a, b) => (b.deg > a.deg ? b : a));
    const over = turns.filter((x) => x.deg > MOST_TURN_DEG);
    const told = `launch on tick ${since}; the axis's turn from one tick to the next, ticks ${since + FROM} to ${since + TO}: the most ${most.deg.toFixed(1)} degrees on tick ${most.tick} (launch + ${most.tick - since}); over ${MOST_TURN_DEG.toFixed(1)} degrees on ${over.length} ticks: ${over.map((x) => `${x.deg.toFixed(1)} on tick ${x.tick}`).join(", ") || "none"}; from launch + 24 on: ${turns.filter((x) => x.tick >= since + 24).map((x) => x.deg.toFixed(1)).join(", ")}`;
    expect(turns).toHaveLength(TO - FROM + 1);
    expect(over.map((x) => x.tick), told).toEqual([]);
  });
});

// AND NOT FROM THE FLOOR EITHER (found by the shop on Dec 8, 2026, while counting the worst case of the lead's B4000
// (2c); "a fault becomes a row, seen failing first"). Every row above reads the gag's take, where the rocket lies on
// the felt. In a night where the flare lies on the felt already, Sal serves the rocket to the floor by the seat, and
// the launch press is taken there. The path starts where the rocket lay, so it runs under the table and comes up
// through the table's top. The measure is that of the row "never under the table's top" (B3834 (2)): the table's
// top is the table's own word (groundAt), the rocket's solid is the rod, and no point of it that is over the felt or
// the rail may be under that top, from the launch to the flight's end.
//
// THE NIGHT, CHANGED Dec 10, 2026 (the lead's B6008 (4)). Since the table's lists of places the flare alone no
// longer sends the rocket by the floor: the rocket has eight places (src/scenes/table/serve-places.json) and with
// the flare alone the first is clear, so this row and the one below stopped on their own first line ("expected
// 'table' to be 'floor'", seen on the merge 37dcd6a3). The night now buys three darts first (tick 40) and the
// rocket after them (tick 100): with the flare and the darts on the felt the table's choice looks at all eight
// places and takes the floor (MEASURED: the rocket sleeps on the floor from tick 774, at 0.352, 0.020, 0.860). The
// press is on tick 900. The rows' names, measures and bars are as they were.
//
// THE PRESS, MOVED Dec 16, 2026 (the lead's B9232). Since one price is taken before the next thing is sold (B8470,
// src/shop/buying.ts) the same night serves later: the darts are begun on tick 701, the rocket on tick 1296, and
// the rocket sleeps on the floor from tick 1526 at the same 0.352, 0.020, 0.860 (MEASURED on 1e7038e8 and on
// ad36203b5). On tick 899 no rocket was in the room, so both rows stopped on their first line. The press is now
// on tick 1700 in both rows; the night, the floor delivery and every line that is asserted are as they were.
// On Q37 the flare is delivered on 827 and the rocket settles on 2022. Find the first
// settled tick without a use press, then replay the same purchases with a press after it.
const floorOrders = [{ tick: 40, presses: ["shop.buy:darts"] }, { tick: 100, presses: ["shop.buy:bottle_rocket"] }];
const floorPress = (): number => {
  const night = startNight({ preset: "shop.flare", script: floorOrders });
  const w = night.engine.world;
  // Bound setup and the wait behind the flare separately. Never wait for a particular
  // placement: a delivery to the table must fail the floor assertion in both rows.
  const wait = 1700;
  for (let i = 0; i < wait && !w.shop.bought.some((b) => b.item === "flare"); i++) night.engine.step(1);
  expect(w.shop.bought.some((b) => b.item === "flare"), "the flare is served").toBe(true);
  for (let i = 0; i < wait; i++) {
    night.engine.step(1);
    const bought = w.shop.bought.find((b) => b.item === "bottle_rocket");
    if (bought && w.things.list.some((t) => t.id === bought.uid && t.asleep)) return w.tick - night.startTick + 1;
  }
  throw new Error("the rocket did not settle within 1700 ticks of the flare's delivery");
};
const floorTake = (press: number) => makeWorldTake({ preset: "shop.flare", ticks: press + 260, script: [...floorOrders, { tick: press, presses: [usePress({ item: "bottle_rocket", kind: "launch" })] }] });

describe("the bottle rocket launched from the floor never goes under the table's top", () => {
  type Q4 = readonly [number, number, number, number];
  const turned = (q: Q4, v: Vec3): Vec3 => {
    const [x, y, z, w] = q;
    const cx = y * v[2] - z * v[1];
    const cy = z * v[0] - x * v[2];
    const cz = x * v[1] - y * v[0];
    return [v[0] + 2 * (w * cx + y * cz - z * cy), v[1] + 2 * (w * cy + z * cx - x * cz), v[2] + 2 * (w * cz + x * cy - y * cx)];
  };
  it("in a night that has the flare on the felt, a rocket bought, served to the floor and the launch pressed there: from the press to a flight's length after it no point of the rocket's solid that is over the felt or the rail is under that top", () => {
    const PRESS = floorPress();
    const take = floorTake(PRESS);
    const lay = worldAt(take, PRESS - 1).things.list.find((x: Thing) => x.kind === "bottle_rocket" && x.where !== "away");
    expect(lay, "the rocket is in the room before the press").toBeTruthy();
    // Since the guard (B4028 (1)) the press is not taken there; the row reads the rocket as it is drawn either way:
    // by the shop's word when it says a launched rocket, else where the table has it. The measure is as it was.
    const FLIGHT = Math.round(skitterSeconds() * config.clock.tickHz);
    expect(lay!.where, "this row is for a rocket that lies by the floor").toBe("floor");
    const half = Math.max(...KINDS.bottle_rocket.size) / 2;
    const thick = Math.min(...KINDS.bottle_rocket.size) / 2;
    let least = { m: Infinity, tick: -1, on: "" };
    const under: number[] = [];
    let launched = 0;
    for (let t = PRESS; t <= PRESS + FLIGHT; t++) {
      const world = worldAt(take, t);
      const said = shopRocketOf(world);
      if (said) launched++;
      const thing = world.things.list.find((x: Thing) => x.kind === "bottle_rocket" && x.where !== "away")!;
      const pose = said ? rocketPoseAt(said, t) : { p: thing.p, q: thing.q };
      const axis = turned(pose.q as Q4, [1, 0, 0]);
      let low = Infinity;
      let on = "";
      for (let i = 0; i <= 280; i++) {
        const s = -half + (2 * half * i) / 280;
        const at: Vec3 = [pose.p[0] + axis[0] * s, pose.p[1] + axis[1] * s, pose.p[2] + axis[2] * s];
        const ground = groundAt(at[0], at[2]);
        if (ground.name !== "felt" && ground.name !== "rail") continue;
        if (at[1] - thick - ground.y < low) {
          low = at[1] - thick - ground.y;
          on = ground.name;
        }
      }
      if (low < least.m) least = { m: low, tick: t, on };
      if (low < -1e-6) under.push(t);
    }
    const told = `the rocket lay ${lay!.where} at ${lay!.p.map((v) => v.toFixed(3)).join(", ")}; the launch pressed on tick ${PRESS}, read to tick ${PRESS + FLIGHT}; ticks on which the shop says a launched rocket: ${launched}; ticks with a point of its solid under the table's top while over the table: ${under.length}${under.length ? ` (press + ${under[0] - PRESS} to press + ${under[under.length - 1] - PRESS})` : ""}; ${least.tick < 0 ? "no point of it is over the table on any tick" : `the lowest ${(least.m * 1000).toFixed(1)} mm against the top of the ${least.on} on tick ${least.tick} (press + ${least.tick - PRESS})`}`;
    console.log(`MEASURED ${told}`);
    expect(under, told).toEqual([]);
  });
});

// A ROCKET THAT DOES NOT LIE ON THE FELT IS NOT LAUNCHED BY A PRESS (the lead's B4028 (1), Dec 8, 2026: "a press is
// not taken unless the rocket lies on the felt. It is a guard, with a second row beside the red one (a press on a
// rocket not on the felt raises no launch and no sound)"). The night is that of the row above: the flare and three
// darts have the felt, Sal serves the rocket to the floor by the seat, and the launch is pressed there.
describe("a launch pressed on a bottle rocket that does not lie on the felt (B4028 (1))", () => {
  it("in a night that has the flare on the felt, a rocket bought and served to the floor: the press raises no launch and no sound, and the rocket stays where it lay", () => {
    const PRESS = floorPress();
    const TICKS = PRESS + 260;
    const take = floorTake(PRESS);
    const rocketOf = (t: number): Thing | undefined => worldAt(take, t).things.list.find((x: Thing) => x.kind === "bottle_rocket" && x.where !== "away");
    const lay = rocketOf(PRESS - 1);
    expect(lay, "the rocket is in the room before the press").toBeTruthy();
    expect(lay!.where, "this row is for a rocket that lies by the floor").toBe("floor");
    const launches: number[] = [];
    for (let t = PRESS; t <= TICKS; t++) if (shopRocketOf(worldAt(take, t)) !== null) launches.push(t);
    const sounds = take.sound.filter((row) => row.id.startsWith("rocket.")).map((row) => `${row.id} on tick ${row.tick - take.startTick}`);
    const end = rocketOf(TICKS);
    const moved = end ? far(end.p, lay!.p) : Infinity;
    const told = `the rocket lay ${lay!.where} at ${lay!.p.map((v) => v.toFixed(3)).join(", ")}; the launch pressed on tick ${PRESS}; ticks on which the shop says a launched rocket: ${launches.length}${launches.length ? ` (from tick ${launches[0]})` : ""}; the rocket's sounds: ${sounds.join(", ") || "none"}; at tick ${TICKS} the rocket ${end ? `${end.where}, ${(moved * 1000).toFixed(1)} mm from where it lay` : "is not in the room"}`;
    console.log(`MEASURED ${told}`);
    expect(launches, told).toEqual([]);
    expect(sounds, told).toEqual([]);
    expect(moved, told).toBeLessThanOrEqual(0.001);
  });
});
