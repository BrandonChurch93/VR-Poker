// What a used thing shows (kit/13-SHOP.md, section 5; src/shop/uses.ts, src/shop/uses3d.ts): the lighter's flame,
// the hairspray's mist and its ball of fire, the camera's flash, the firecrackers, the extinguisher's blast and
// cloud. Every length here is counted in ticks, the game's own steps; none is a wall second.
import * as THREE from "three";
import { describe, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import { emptyWorld, type Ctx, type FrameInfo, type Quat, type Stage, type Thing, type Vec3, type World } from "../src/core/world";
import { KINDS } from "../src/scenes/table/kinds";
import { TABLE } from "../src/scenes/table/layout";
import { makeThing } from "../src/scenes/table/things";
import { buildShopScene } from "../src/shop/draw3d";
import { BLAST_CLOUD_CLEAR_SECONDS } from "../src/shop/flare";
import { presetOfGag, SHOP_GAGS } from "../src/shop/gags";
import type { HouseCardState } from "../src/shop/menu";
import { pointInThingMesh } from "../src/shop/props3d";
import { WORKING_END, workingEnd } from "../src/shop/things";
import { flameAtOf, stringPopTick, usePieces, USES_LOOK, USES_MOST_PIECES, type UsesShown } from "../src/shop/uses";
import { USES_REST_ROUND_M } from "../src/shop/uses3d";

const HZ = config.clock.tickHz;
const ticksOf = (seconds: number): number => Math.round(seconds * HZ);
/** The last tick after a row's that is still under `seconds` from it. */
const lastTickUnder = (seconds: number): number => Math.ceil(seconds * HZ - 1e-9) - 1;

interface Piece {
  name: string;
  at: Vec3;
  size: number;
  alpha: number;
  adds: boolean;
}
/** Every piece of one tick of one world, and what was counted. */
const piecesAt = (world: Readonly<World>, now = world.tick): { pieces: Piece[]; shown: UsesShown } => {
  const pieces: Piece[] = [];
  const shown = { ...usePieces(world, now, (name, x, y, z, size, alpha, _r, _g, _b, _picture, adds) => pieces.push({ name, at: [x, y, z], size, alpha, adds })) };
  return { pieces, shown };
};
const named = (pieces: Piece[], start: string): Piece[] => pieces.filter((p) => p.name.startsWith(start));
const far = (a: Vec3, b: Vec3): number => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);

/** A gag's night stepped tick by tick; `each` sees the world after every step. */
const play = (gag: string, each: (world: Readonly<World>) => void): Readonly<World> => {
  const night = startNight({ preset: presetOfGag(gag) });
  const ticks = SHOP_GAGS[gag].seconds * HZ;
  for (let i = 0; i < ticks; i++) {
    night.engine.step(1);
    each(night.engine.world);
  }
  return night.engine.world;
};
/** The tick of the first row of a sound in the night's sound rows. */
const rowTick = (world: Readonly<World>, id: string, action = "play"): number => {
  const row = world.sound.events.find((r) => r.id === id && r.action === action);
  if (!row) throw new Error(`no ${action} row of ${id}`);
  return row.tick;
};
const thingOf = (world: Readonly<World>, kind: string): Thing => {
  const t = world.things.list.find((x) => x.kind === kind && x.where !== "away");
  if (!t) throw new Error(`no ${kind} in the room`);
  return t;
};

const makeStage = (): Stage => {
  const scene = new THREE.Scene();
  const root = new THREE.Group();
  scene.add(root);
  return { scene, root, tier: "rough", standIn: () => {} } as unknown as Stage;
};
const ctx = { config } as unknown as Ctx;
const frame = (n = 0): FrameInfo => ({ frame: n, dt: 1 / 60, t: n / 60, diagnostic: "none" }) as unknown as FrameInfo;
const closed: HouseCardState = { open: false, pickedUpTonight: false, category: "Buy it again", view: "grid", selectedItemId: null, hoveredItemId: null };
const newWorld = (): World => emptyWorld(config, config.seed, "capture", "hand.before-draw");
const TURNED: Quat = (() => {
  const q = new THREE.Quaternion().setFromEuler(new THREE.Euler(0.7, -1.9, 0.4));
  return [q.x, q.y, q.z, q.w];
})();

/**
 * Where each thing does what it does, in the units of its own model as src/shop/props3d.ts builds it standing
 * (read off the model's parts, Dec 15, 2026): the top of the lighter's wick, the front of the hairspray's nozzle,
 * the front of the camera's flash window, the middle of the extinguisher's horn.
 */
const ON_THE_MODEL: Record<string, { item: string; at: [number, number, number] }> = {
  lighter: { item: "lighter", at: [0.004, 0.0605, 0] },
  hairspray: { item: "hairspray", at: [0, 0.116, 0.0145] },
  camera: { item: "camera", at: [0.02, 0.052, 0.022] },
  extinguisher: { item: "extinguisher", at: [-0.0145, 0.058, 0.0092] },
};

describe("where a thing does what it does (src/shop/things.ts, WORKING_END)", () => {
  it("each working end is the same point of the thing whether read from its kind's box or from the model as drawn, standing or turned, within 2 mm", () => {
    for (const kind of Object.keys(ON_THE_MODEL)) {
      const stage = makeStage();
      const drawer = buildShopScene(stage, ctx);
      const world = newWorld();
      const t = makeThing(world.things, kind, [0.1, TABLE.feltY + KINDS[kind].size[1] / 2, 0.2], { id: "bought.3", owner: "You", data: { bought: "bought.3" } });
      // The exposed wick belongs to the open pose. The shut cap is checked separately in shop.lighter-wick.
      if (kind === "lighter") t.data.open = true;
      for (const pose of [{ p: t.p, q: t.q }, { p: [0.25, 1.1, 0.05] as Vec3, q: TURNED }]) {
        t.p = pose.p;
        t.q = pose.q;
        drawer.draw(world, frame(1), closed, 500);
        const model = drawer.activePropsGroup.children[0];
        model.updateMatrixWorld(true);
        const onModel = new THREE.Vector3(...pointInThingMesh(ON_THE_MODEL[kind].item as never, ON_THE_MODEL[kind].at)).applyMatrix4(model.matrixWorld);
        const end = workingEnd(t);
        expect(end, kind).not.toBeNull();
        expect(onModel.distanceTo(new THREE.Vector3(...(end as { at: Vec3 }).at)), kind).toBeLessThan(0.002);
        // and the point is on the model: inside the box of what is drawn, by half a millimetre at the most
        const box = new THREE.Box3().setFromObject(model).expandByScalar(0.0005);
        expect(box.containsPoint(onModel), kind).toBe(true);
      }
      drawer.dispose();
    }
  });

  it("every way a thing sends what it does is a unit vector along one of its own axes", () => {
    for (const [kind, end] of Object.entries(WORKING_END)) {
      expect(Math.hypot(...end.toward), kind).toBeCloseTo(1, 9);
      expect(end.toward.filter((v) => v !== 0), kind).toHaveLength(1);
    }
  });
});

describe("what a used thing shows, played through the game by its gag", () => {
  it("the lighter: no flame before it is lit; from the tick world.shop.lighterLit is true a flame stands on the wick of the lighter, and it goes with the lighter", () => {
    let before = 0;
    let lit = 0;
    const world = play("use.lighter.flame.sal", (w) => {
      const { pieces, shown } = piecesAt(w);
      const flame = named(pieces, "shop.lighter.");
      if (!w.shop.lighterLit) {
        before += 1;
        expect(flame).toHaveLength(0);
        expect(shown.flame).toBe(false);
        return;
      }
      lit += 1;
      expect(shown.flame).toBe(true);
      expect(flame.map((p) => p.name).sort()).toEqual(["shop.lighter.flame.inner", "shop.lighter.flame.outer", "shop.lighter.flame.root", "shop.lighter.flame.tip", "shop.lighter.glow"]);
      const wick = (workingEnd(thingOf(w, "lighter")) as { at: Vec3 }).at;
      for (const p of flame) {
        // on the wick and above it, no higher than the flame stands at its highest
        expect(Math.hypot(p.at[0] - wick[0], p.at[2] - wick[2]), p.name).toBeLessThan(0.005);
        expect(p.at[1], p.name).toBeGreaterThanOrEqual(wick[1]);
        expect(p.at[1] - wick[1], p.name).toBeLessThan(USES_LOOK.flameHighM * (1 + USES_LOOK.flameWaver));
        expect(p.adds, p.name).toBe(true);
      }
    });
    expect(before).toBeGreaterThan(0);
    expect(lit).toBeGreaterThan(0);
    // carried: the flame is where the lighter is
    const carried = structuredClone(world) as World;
    const t = thingOf(carried, "lighter");
    t.p = [0.3, 1.2, 0.1];
    t.q = TURNED;
    expect(far(flameAtOf(carried) as Vec3, (workingEnd(t) as { at: Vec3 }).at)).toBe(0);
    // put out (the extinguisher's rule in src/shop/items.ts sets lighterLit false): no flame
    carried.shop.lighterLit = false;
    expect(named(piecesAt(carried).pieces, "shop.lighter.")).toHaveLength(0);
  });

  it("the hairspray: a burst's mist leaves the nozzle on the tick after its sound row and is gone within burstSeconds, counted in ticks", () => {
    const seen: number[] = [];
    const world = play("use.hairspray.spray.sal", (w) => {
      const { pieces, shown } = piecesAt(w);
      const mist = named(pieces, "shop.hairspray.mist.");
      expect(shown.spray).toBe(mist.length > 0);
      if (mist.length === 0) return;
      seen.push(w.tick);
      const nozzle = (workingEnd(thingOf(w, "hairspray")) as { at: Vec3 }).at;
      for (const p of mist) {
        expect(far(p.at, nozzle), p.name).toBeLessThan(USES_LOOK.sprayReachM * 1.2);
        expect(p.size, p.name).toBeLessThanOrEqual(USES_LOOK.sprayWideM);
        expect(p.adds, p.name).toBe(false);
      }
    });
    const row = rowTick(world, "spray.burst");
    expect(seen[0]).toBe(row + 1);
    expect(seen[seen.length - 1]).toBeLessThan(row + ticksOf(USES_LOOK.burstSeconds));
    expect(seen.length).toBeGreaterThan(ticksOf(USES_LOOK.burstSeconds) / 2);
  });

  it("the ball of fire: it starts at the lit lighter's flame on the tick after its row, burns fireSeconds, leaves smoke until fireSmokeSeconds, and nothing after", () => {
    const fire: number[] = [];
    const smoke: number[] = [];
    let widest = 0;
    const world = play("use.hairspray.fire.sal", (w) => {
      const { pieces, shown } = piecesAt(w);
      const ball = named(pieces, "shop.hairspray.fire.");
      const burning = ball.filter((p) => !p.name.endsWith(".smoke"));
      expect(shown.fire > 0).toBe(burning.length > 0);
      if (burning.length > 0) {
        fire.push(w.tick);
        expect(w.shop.lighterLit).toBe(true);
        const core = burning.find((p) => p.name === "shop.hairspray.fire.core") as Piece;
        expect(far(core.at, flameAtOf(w) as Vec3)).toBeLessThan(USES_LOOK.fireReachM + 0.11);
        widest = Math.max(widest, core.size);
        for (const p of burning) expect(p.adds, p.name).toBe(true);
      }
      if (ball.some((p) => p.name.endsWith(".smoke"))) smoke.push(w.tick);
    });
    const row = rowTick(world, "fire.ball");
    expect(fire[0]).toBe(row + 1);
    expect(fire[fire.length - 1]).toBe(row + lastTickUnder(USES_LOOK.fireSeconds));
    expect(fire).toHaveLength(lastTickUnder(USES_LOOK.fireSeconds));
    expect(smoke[0]).toBeGreaterThan(fire[0]);
    expect(smoke[smoke.length - 1]).toBe(row + lastTickUnder(USES_LOOK.fireSmokeSeconds));
    // "a short soft ball": under half a metre across, under a second long
    expect(widest).toBeLessThan(0.5);
    expect(USES_LOOK.fireSeconds).toBeLessThan(1);
  });

  it("the camera: the flash is at the camera's window from world.shop.flashTick, whole for flashSeconds, then falls and is gone", () => {
    const seen: { tick: number; level: number }[] = [];
    const world = play("use.camera.shot.sal", (w) => {
      const { pieces, shown } = piecesAt(w);
      const flash = named(pieces, "shop.camera.flash.");
      expect(shown.flash > 0).toBe(flash.length > 0);
      if (flash.length === 0) return;
      seen.push({ tick: w.tick, level: shown.flash });
      const window = (workingEnd(thingOf(w, "camera")) as { at: Vec3 }).at;
      expect(far((flash.find((p) => p.name === "shop.camera.flash.window") as Piece).at, window)).toBe(0);
    });
    const at = world.shop.flashTick as number;
    expect(at).toBe(rowTick(world, "camera.shot"));
    expect(seen[0].tick).toBe(at + 1);
    expect(seen[seen.length - 1].tick).toBe(at + lastTickUnder(USES_LOOK.flashSeconds + USES_LOOK.flashAfterSeconds));
    for (const s of seen) {
      if (s.tick - at < ticksOf(USES_LOOK.flashSeconds)) expect(s.level).toBe(1);
      else expect(s.level).toBeLessThan(0.36);
    }
    for (let i = 1; i < seen.length; i++) expect(seen[i].level).toBeLessThanOrEqual(seen[i - 1].level);
  });

  it("the string of firecrackers: stringPops crackers go off where the string lies, each on its own tick after the row, unevenly, and their smoke clears", () => {
    const first = new Map<string, number>();
    let last = 0;
    const world = play("use.firecrackers.string", (w) => {
      const { pieces } = piecesAt(w);
      const pops = named(pieces, "shop.firecrackers.pop.");
      if (pops.length === 0) return;
      last = w.tick;
      const lies = thingOf(w, "firecrackers").p;
      for (const p of pops) {
        expect(Math.hypot(p.at[0] - lies[0], p.at[2] - lies[2]), p.name).toBeLessThan(0.12);
        if (p.name.endsWith(".light") && !first.has(p.name)) first.set(p.name, w.tick);
      }
    });
    const row = rowTick(world, "crackers.string");
    expect(first.size).toBe(USES_LOOK.stringPops);
    const ticks: number[] = [];
    for (let i = 0; i < USES_LOOK.stringPops; i++) {
      const t = first.get(`shop.firecrackers.pop.${i}.light`) as number;
      expect(t, `cracker ${i}`).toBe(Math.max(row + 1, stringPopTick(row, i, HZ)));
      expect(t).toBeGreaterThan(row);
      ticks.push(t);
    }
    // within the string's time (and the quarter second its fuse burns), not all at once and not evenly
    expect(Math.max(...ticks) - row).toBeLessThanOrEqual(ticksOf(USES_LOOK.stringSeconds + 0.25 + 0.1));
    const gaps = ticks.slice().sort((a, b) => a - b).map((t, i, all) => (i === 0 ? 0 : t - all[i - 1])).slice(1);
    expect(new Set(gaps).size).toBeGreaterThan(2);
    expect(last).toBeLessThanOrEqual(Math.max(...ticks) + ticksOf(USES_LOOK.popPuffSeconds));
  });

  it("one firecracker: one pop on the tick after its row, its light popSeconds long, its puff gone by popPuffSeconds", () => {
    const light: number[] = [];
    const puff: number[] = [];
    const world = play("use.firecrackers.single.sal", (w) => {
      const pops = named(piecesAt(w).pieces, "shop.firecracker.pop.");
      if (pops.some((p) => p.name.endsWith(".light"))) light.push(w.tick);
      if (pops.some((p) => p.name.endsWith(".puff"))) puff.push(w.tick);
    });
    const row = rowTick(world, "crackers.single");
    expect(light[0]).toBe(row + 1);
    expect(light[light.length - 1]).toBe(row + lastTickUnder(USES_LOOK.popSeconds));
    expect(puff[puff.length - 1]).toBe(row + lastTickUnder(USES_LOOK.popPuffSeconds));
  });

  it("the extinguisher: white puffs leave the horn while the handle is held; none leaves after; the cloud hangs and is clear BLAST_CLOUD_CLEAR_SECONDS after, with the world's own blast row", () => {
    const blastTicks: number[] = [];
    const cloud: { tick: number; level: number }[] = [];
    let until = -1;
    let since = -1;
    play("use.extinguisher.blast.sal", (w) => {
      const { pieces, shown } = piecesAt(w);
      const ext = named(pieces, "shop.extinguisher.");
      if (!w.shop.blast) {
        expect(ext).toHaveLength(0);
        expect(shown.cloud).toBe(0);
        return;
      }
      since = w.shop.blast.since;
      if (w.shop.blast.until !== null) until = w.shop.blast.until;
      expect(shown.blast).toBe(w.shop.blast.until === null);
      const horn = (workingEnd(thingOf(w, "extinguisher")) as { at: Vec3 }).at;
      const puffs = named(ext, "shop.extinguisher.blast.");
      if (puffs.length > 0) blastTicks.push(w.tick);
      for (const p of puffs) {
        expect(far(p.at, horn), p.name).toBeLessThan(USES_LOOK.blastReachM * 1.25);
        expect(p.adds, p.name).toBe(false);
      }
      cloud.push({ tick: w.tick, level: shown.cloud });
      expect(named(ext, "shop.extinguisher.cloud.").length).toBe(shown.cloud > 0 ? USES_LOOK.cloudSheets : 0);
    });
    expect(since).toBeGreaterThan(0);
    expect(until).toBeGreaterThan(since);
    expect(blastTicks[0]).toBe(since);
    // the last puff that left while the handle was held is gone one puff's life after it was let go
    expect(blastTicks[blastTicks.length - 1]).toBeLessThanOrEqual(until + ticksOf(USES_LOOK.blastPuffSeconds));
    expect(blastTicks[blastTicks.length - 1]).toBeGreaterThan(until);
    // the cloud gathers while held, thins after, and the world drops the blast when it is clear
    const held = cloud.filter((c) => c.tick < until);
    const after = cloud.filter((c) => c.tick >= until);
    for (let i = 1; i < held.length; i++) expect(held[i].level).toBeGreaterThanOrEqual(held[i - 1].level);
    for (let i = 1; i < after.length; i++) expect(after[i].level).toBeLessThanOrEqual(after[i - 1].level);
    expect(held[held.length - 1].level).toBe(1);
    expect(after[after.length - 1].tick).toBe(until + lastTickUnder(BLAST_CLOUD_CLEAR_SECONDS));
    expect(after[after.length - 1].level).toBeLessThan(0.001);
  });
});

describe("the pieces come from the world and the tick alone", () => {
  /** A world with every use going at once. */
  const everything = (): World => {
    const world = newWorld();
    world.tick = 1000;
    const y = TABLE.feltY;
    makeThing(world.things, "lighter", [0.1, y + 0.035, 0.2], { id: "t.lighter" });
    makeThing(world.things, "hairspray", [0.2, y + 0.0875, 0.2], { id: "t.spray" });
    makeThing(world.things, "camera", [-0.1, y + 0.0475, 0.2], { id: "t.camera" });
    makeThing(world.things, "extinguisher", [-0.3, y + 0.19, 0.2], { id: "t.ext" });
    makeThing(world.things, "firecrackers", [0, y + 0.007, -0.1], { id: "t.crackers" });
    world.shop.lighterLit = true;
    world.shop.flashTick = 999;
    world.shop.blast = { since: 900, until: null };
    const row = (tick: number, id: string, at: Vec3, action: "play" | "stop" = "play"): void => {
      world.sound.events.push({ tick, id, action, at, source: "shop" } as never);
    };
    row(940, "crackers.string", [0, y, -0.1]);
    row(980, "spray.stream", [0.2, y, 0.2]);
    row(990, "fire.ball", [0.2, y, 0.2]);
    row(998, "crackers.single", [0, 1.1, -0.9]);
    return world;
  };

  it("with every use going at once there are never more pieces than the drawn shape holds, and each kind of piece is there", () => {
    const world = everything();
    let most = 0;
    const kinds = new Set<string>();
    for (let now = 1000; now < 1000 + 4 * HZ; now++) {
      const { pieces } = piecesAt(world, now);
      most = Math.max(most, pieces.length);
      for (const p of pieces) {
        kinds.add(p.name.split(".").slice(0, 3).join("."));
        expect(Number.isFinite(p.at[0] + p.at[1] + p.at[2] + p.size + p.alpha), p.name).toBe(true);
        expect(p.alpha, p.name).toBeGreaterThanOrEqual(0);
        expect(p.alpha, p.name).toBeLessThanOrEqual(1);
        expect(p.size, p.name).toBeGreaterThan(0);
      }
    }
    expect(most).toBeLessThanOrEqual(USES_MOST_PIECES);
    expect(most).toBeGreaterThan(USES_MOST_PIECES / 2);
    expect([...kinds].sort()).toEqual(["shop.camera.flash", "shop.extinguisher.blast", "shop.extinguisher.cloud", "shop.firecracker.pop", "shop.firecrackers.pop", "shop.hairspray.fire", "shop.hairspray.mist", "shop.lighter.flame", "shop.lighter.glow"]);
  });

  it("the same world and tick give the same pieces twice, and so does a copy of the world (a take played back by another night)", () => {
    const world = everything();
    for (const now of [1000, 1007, 1033.5, 1100]) {
      const a = piecesAt(world, now);
      const b = piecesAt(world, now);
      const c = piecesAt(structuredClone(world) as World, now);
      expect(b).toEqual(a);
      expect(c).toEqual(a);
    }
  });

  it("a stream of spray shows from its play row until its stop row; a row later than now shows nothing; a thing away shows nothing", () => {
    const world = everything();
    expect(named(piecesAt(world, 1030).pieces, "shop.hairspray.mist.").length).toBeGreaterThan(0);
    world.sound.events.push({ tick: 1040, id: "spray.stream", action: "stop", at: [0, 0, 0], source: "shop" } as never);
    expect(named(piecesAt(world, 1030).pieces, "shop.hairspray.mist.").length).toBeGreaterThan(0);
    expect(named(piecesAt(world, 1041).pieces, "shop.hairspray.mist.")).toHaveLength(0);
    // nothing of a row that is not yet
    expect(named(piecesAt(world, 985).pieces, "shop.hairspray.fire.")).toHaveLength(0);
    // nothing when the world's things are gone (and no throw)
    for (const t of world.things.list) t.where = "away";
    expect(named(piecesAt(world, 1010).pieces, "shop.lighter.")).toHaveLength(0);
    expect(named(piecesAt(world, 1010).pieces, "shop.extinguisher.")).toHaveLength(0);
    expect(named(piecesAt(world, 1010).pieces, "shop.camera.")).toHaveLength(0);
    expect(() => piecesAt({} as World, 5)).not.toThrow();
    expect(piecesAt({} as World, 5).pieces).toHaveLength(0);
  });
});

describe("drawn in the room (src/shop/uses3d.ts)", () => {
  it("the shop's scene holds one shape for all of it, drawn only when a piece is there, with every piece of the world's tick, and gone at dispose", () => {
    const stage = makeStage();
    const drawer = buildShopScene(stage, ctx);
    const group = drawer.group.getObjectByName("shop.uses") as THREE.Group;
    expect(group).toBeTruthy();
    const meshes: THREE.Mesh[] = [];
    group.traverse((o) => {
      if ((o as THREE.Mesh).isMesh) meshes.push(o as THREE.Mesh);
    });
    expect(meshes).toHaveLength(1);
    const world = newWorld();
    world.tick = 100;
    drawer.draw(world, frame(1), closed, 500);
    // what the shape hands to the draw: the corners of its pieces (the shape itself stays in the draw: src/shop/uses3d.ts)
    const drawn = (): number => (meshes[0].visible && group.visible ? meshes[0].geometry.drawRange.count : 0);
    expect(drawn()).toBe(0);
    makeThing(world.things, "lighter", [0.1, TABLE.feltY + 0.035, 0.2], { id: "t.lighter" });
    world.shop.lighterLit = true;
    drawer.draw(world, frame(2), closed, 500);
    expect(drawn()).toBeGreaterThan(0);
    expect(meshes[0].castShadow).toBe(false);
    // its round holds every piece, each with its width, so the lens leaves it out only when it sees none of it
    const round = meshes[0].geometry.boundingSphere as THREE.Sphere;
    expect(meshes[0].frustumCulled).toBe(true);
    const lit = meshes[0].geometry.getAttribute("position");
    let widest = 0;
    for (let v = 0; v < lit.count; v++) widest = Math.max(widest, Math.hypot(lit.getX(v), lit.getY(v), lit.getZ(v)));
    expect(widest).toBeGreaterThan(0);
    expect(widest).toBeLessThanOrEqual(round.radius + 1e-6);
    world.shop.lighterLit = false;
    drawer.draw(world, frame(3), closed, 500);
    expect(drawn()).toBe(0);
    // at rest: the small round again, and no corner of an old piece outside it
    expect(round.radius).toBe(USES_REST_ROUND_M);
    const points = meshes[0].geometry.getAttribute("position");
    for (let v = 0; v < points.count; v++) expect(Math.hypot(points.getX(v), points.getY(v), points.getZ(v))).toBeLessThanOrEqual(USES_REST_ROUND_M);
    drawer.dispose();
    expect(drawer.group.getObjectByName("shop.uses")).toBeUndefined();
  });
});
