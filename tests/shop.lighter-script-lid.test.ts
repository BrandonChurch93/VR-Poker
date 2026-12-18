// A FLAME A SCRIPT RAISED STANDS ON AN OPEN LIGHTER (the lead's B11782, Dec 18, 2026: "the scripted lit lighter
// must visually open and must close when the flame ends"). Before: `data.open`, the one key both drawers read
// (src/scenes/table/lighterdraw.ts for the room's own; src/shop/draw3d.ts for a bought one), was written only on a
// lighter in the player's hand (src/scenes/table/bought.ts), so a flame raised by a press with no hand on a
// lighter (the gag use.lighter.flame.sal; tests/shop.lightershut.test.ts, row 2) was drawn over a closed cap:
// MEASURED on 644929cbe, 823 of the gag's 823 flame ticks with every lid shut.
//   (1) THE GAG, every tick: the flame's pieces are drawn exactly while the lid of the lighter the flame is shown
//       at (src/shop/uses.ts, litLighterOf) is open, on the same tick; no other lighter's lid is open.
//   (2) A PRESS LIGHTS IT AND THE SHOP'S RULE SHUTS IT, no hand on any lighter: the same every tick; the lid is
//       open on the first tick of the flame and shut on the first tick without it; the key is gone after.
//   (3) AS DRAWN, a bought lighter on the table: lit by the script, the open model is drawn and the wick's top on
//       it is where the flame stands, within 2 mm and inside the drawn box by half a millimetre at the most (the
//       bars of tests/shop.uses.test.ts); the flame ended, the closed model is drawn again.
//   (4) A HAND'S FLAME IS AS IT WAS: the lighter the shop names (world.shop.lighterThing) in a hand is the open
//       one and the room's own stays shut; that one let go of while still named, no lid is open (the hand's flame
//       shuts when the hand lets go: tests/shop.lightershut.test.ts).
// Asserted by ticks and metres; no wall time.
import * as THREE from "three";
import { describe, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import { emptyWorld, type Ctx, type FrameInfo, type Inputs, type InputSource, type Stage, type Thing, type Vec3, type World } from "../src/core/world";
import { scriptedHands } from "../src/hands/sources/scripted";
import { tablePort } from "../src/hands/table-port";
import { syncLighterLids } from "../src/scenes/table/bought";
import { KINDS } from "../src/scenes/table/kinds";
import { TABLE } from "../src/scenes/table/layout";
import { makeThing } from "../src/scenes/table/things";
import { buildShopScene } from "../src/shop/draw3d";
import { presetOfGag, SHOP_GAGS, usePress } from "../src/shop/gags";
import type { HouseCardState } from "../src/shop/menu";
import { pointInThingMesh } from "../src/shop/props3d";
import { flameAtOf, litLighterOf, usePieces } from "../src/shop/uses";
import { litLighter } from "../src/sound/things";

const HZ = config.clock.tickHz;
/** What one tick shows of the flame and of the lids. */
const seenOf = () => ({ flame: 0, none: 0, shutUnderFlame: [] as number[], otherOpen: [] as number[], openNoFlame: [] as number[], firstFlame: null as number | null, lastFlame: null as number | null, on: new Set<string>() });
const read = (world: Readonly<World>, seen: ReturnType<typeof seenOf>): void => {
  const names: string[] = [];
  const shown = usePieces(world, world.tick, (name) => { names.push(name); });
  const flame = shown.flame && names.some((x) => x.startsWith("shop.lighter."));
  const open = world.things.list.filter((t) => t.kind === "lighter" && t.data.open === true).map((t) => t.id);
  if (!flame) {
    seen.none += 1;
    if (open.length > 0) seen.openNoFlame.push(world.tick);
    return;
  }
  seen.flame += 1;
  seen.firstFlame ??= world.tick;
  seen.lastFlame = world.tick;
  const at = litLighterOf(world);
  if (at) seen.on.add(at.id);
  if (!at || at.data.open !== true) seen.shutUnderFlame.push(world.tick);
  if (open.some((id) => id !== at?.id)) seen.otherOpen.push(world.tick);
};
const few = (ticks: number[]): string => `${ticks.length} ticks${ticks.length ? `, the first ${ticks[0]}, the last ${ticks[ticks.length - 1]}` : ""}`;

describe("a flame a script raised, no hand on a lighter: its lid is open while the flame is, and shut when it ends", () => {
  it("(1) the gag use.lighter.flame.sal: on every tick the flame is drawn exactly while the lid of the lighter it stands on is open; no other lid is open", () => {
    const night = startNight({ preset: presetOfGag("use.lighter.flame.sal") });
    const world = night.engine.world as World;
    const seen = seenOf();
    const ticks = SHOP_GAGS["use.lighter.flame.sal"].seconds * HZ;
    for (let i = 0; i < ticks; i++) {
      night.engine.step(1);
      read(world, seen);
      expect(world.things.list.some((t) => t.kind === "lighter" && (t.heldBy === "left" || t.heldBy === "right")), `no hand holds a lighter, tick ${world.tick}`).toBe(false);
    }
    console.log(`MEASURED the gag, ${ticks} ticks: flame drawn on ${seen.flame} (ticks ${seen.firstFlame} to ${seen.lastFlame}), on ${JSON.stringify([...seen.on])}; its lid shut under it on ${few(seen.shutUnderFlame)}; another lid open on ${few(seen.otherOpen)}; a lid open with no flame on ${few(seen.openNoFlame)}`);
    expect(seen.flame, "the gag raises a flame").toBeGreaterThan(0);
    expect(seen.none, "and there are ticks before it").toBeGreaterThan(0);
    expect(seen.shutUnderFlame, "ticks with the flame over a shut lid").toEqual([]);
    expect(seen.otherOpen, "ticks with another lighter's lid open").toEqual([]);
    expect(seen.openNoFlame, "ticks with a lid open and no flame").toEqual([]);
  });

  it("(2) a press lights it and the shop's rule shuts it: the lid is open from the first tick of the flame and shut on the first tick without it", () => {
    const night = startNight({ preset: "night.later", seed: 1987 });
    const world = night.engine.world as World;
    const hands = scriptedHands(config, tablePort, night.engine.ctx.random, []);
    // Lit by a press on tick 30; put out before tick 331 by the shop's own rule "shut" (src/shop/items.ts), which no
    // press names (src/shop/gags.ts, USE_KINDS), asked of the night's own engine.
    const presses = new Map<number, string>([[30, usePress({ item: "lighter", kind: "flick" })]]);
    const shop = (night as unknown as { set: { shop: { engine(): { useItem(a: { item: "lighter"; kind: "shut" }): unknown } } } }).set.shop.engine();
    let n = 0;
    night.setSource({
      name: "scripted",
      gripBlend: 1,
      at(tick: number, w: Readonly<World>): Inputs {
        const inputs = (hands as unknown as { at(tick: number, w: Readonly<World>): Inputs }).at(tick, w);
        const press = presses.get(n);
        if (press !== undefined) inputs.presses.push(press);
        n++;
        return inputs;
      },
    } as unknown as InputSource);
    const seen = seenOf();
    let held = 0;
    for (let i = 0; i < 600; i++) {
      if (i === 330) shop.useItem({ item: "lighter", kind: "shut" });
      night.engine.step(1);
      read(world, seen);
      if (world.things.list.some((t) => t.kind === "lighter" && (t.heldBy === "left" || t.heldBy === "right"))) held += 1;
    }
    console.log(`MEASURED by presses, 600 ticks: flame drawn on ${seen.flame} (ticks ${seen.firstFlame} to ${seen.lastFlame}), on ${JSON.stringify([...seen.on])}; its lid shut under it on ${few(seen.shutUnderFlame)}; another lid open on ${few(seen.otherOpen)}; a lid open with no flame on ${few(seen.openNoFlame)}`);
    expect(held, "no hand held a lighter").toBe(0);
    expect(seen.flame, "lit from the press to the press").toBeGreaterThanOrEqual(300 - 32);
    expect(seen.flame).toBeLessThanOrEqual(300 + 32);
    expect(world.shop.lighterLit === true, "out at the end").toBe(false);
    expect(world.things.list.filter((t) => t.kind === "lighter" && "open" in t.data).map((t) => t.id), "the lid's key is gone").toEqual([]);
    expect(seen.shutUnderFlame, "ticks with the flame over a shut lid").toEqual([]);
    expect(seen.otherOpen, "ticks with another lighter's lid open").toEqual([]);
    expect(seen.openNoFlame, "ticks with a lid open and no flame").toEqual([]);
  });

  it("(3) as drawn, a bought lighter lit by a script: the open model is drawn and the wick's top on it is where the flame stands, within 2 mm and inside the drawn box by half a millimetre at the most; the flame ended, the closed model is drawn", () => {
    const scene = new THREE.Scene();
    const root = new THREE.Group();
    scene.add(root);
    const drawer = buildShopScene({ scene, root, tier: "rough", standIn: () => {} } as unknown as Stage, { config } as unknown as Ctx);
    const closed: HouseCardState = { open: false, pickedUpTonight: false, category: "Buy it again", view: "grid", selectedItemId: null, hoveredItemId: null };
    const world = emptyWorld(config, config.seed, "capture", "hand.before-draw");
    const t = makeThing(world.things, "lighter", [0.1, TABLE.feltY + KINDS.lighter.size[1] / 2, 0.2], { id: "bought.3", owner: "You", data: { bought: "bought.3" } });
    let n = 0;
    const look = () => {
      n += 1;
      drawer.draw(world, { frame: n, dt: 1 / 60, t: n / 60, diagnostic: "none" } as unknown as FrameInfo, closed, 500);
      const model = drawer.activePropsGroup.children[0]!;
      model.updateMatrixWorld(true);
      const wick = new THREE.Vector3(...pointInThingMesh("lighter" as never, [0.004, 0.0605, 0])).applyMatrix4(model.matrixWorld);
      return { wick, grown: new THREE.Box3().setFromObject(model).expandByScalar(0.0005) };
    };
    syncLighterLids(world);
    const before = look();
    expect("open" in t.data, "not lit: no key").toBe(false);
    expect(flameAtOf(world)).toBeNull();
    expect(before.grown.containsPoint(before.wick), "not lit: the closed model").toBe(false);
    world.shop.lighterLit = true;
    syncLighterLids(world);
    const lit = look();
    const flame = flameAtOf(world);
    expect(t.data.open, "lit by the script: the lid's key").toBe(true);
    expect(flame).not.toBeNull();
    expect(lit.wick.distanceTo(new THREE.Vector3(...(flame as Vec3))), "the flame on the drawn wick").toBeLessThan(0.002);
    expect(lit.grown.containsPoint(lit.wick), "the wick on the drawn model").toBe(true);
    world.shop.lighterLit = false;
    syncLighterLids(world);
    const after = look();
    expect("open" in t.data, "the flame ended: no key").toBe(false);
    expect(flameAtOf(world)).toBeNull();
    expect(after.grown.equals(before.grown), "the closed model again").toBe(true);
    drawer.dispose();
  });

  it("(4) a hand's flame is as it was: the named lighter in the hand is the open one and the room's own stays shut; let go of while still named, no lid is open", () => {
    const world = emptyWorld(config, config.seed, "capture", "hand.before-draw");
    const y = TABLE.feltY + KINDS.lighter.size[1] / 2;
    const own = makeThing(world.things, "lighter", [0.4, y, 0.26], { id: "lighter", owner: "You", data: {} });
    const bought = makeThing(world.things, "lighter", [0.1, y, 0.2], { id: "bought.3", owner: "You", data: { bought: "bought.3" } });
    const opens = (): string[] => world.things.list.filter((t: Thing) => t.data.open === true).map((t: Thing) => t.id);
    world.shop.lighterLit = true;
    world.shop.lighterThing = bought.id;
    bought.heldBy = "left";
    bought.where = "hand";
    world.hands.left.holds = bought.id;
    own.heldBy = "right";
    own.where = "hand";
    world.hands.right.holds = own.id;
    syncLighterLids(world);
    expect(opens(), "the hand's own, held").toEqual([bought.id]);
    expect(litLighter(world)).toBe(bought);
    expect(flameAtOf(world)).not.toBeNull();
    world.hands.left.holds = null;
    syncLighterLids(world);
    expect(opens(), "release before the table caught up").toEqual([]);
    expect(litLighter(world)).toBeNull();
    expect(flameAtOf(world)).toBeNull();
    bought.heldBy = null;
    bought.where = "table";
    syncLighterLids(world);
    expect(opens(), "the hand's own, let go of while named").toEqual([]);
    expect(litLighter(world)).toBeNull();
    expect(flameAtOf(world)).toBeNull();
    own.heldBy = null;
    own.where = "table";
    // and a script's, with a lighter in a hand: the held one, as before (the first held)
    delete world.shop.lighterThing;
    bought.heldBy = "right";
    bought.where = "hand";
    world.hands.right.holds = bought.id;
    syncLighterLids(world);
    expect(opens(), "a script's flame with a lighter in a hand").toEqual([bought.id]);
    expect(litLighterOf(world)?.id).toBe(bought.id);
    // and with none held: the one the flame is shown at, the first in the room, and no other
    world.hands.right.holds = null;
    bought.heldBy = null;
    bought.where = "table";
    syncLighterLids(world);
    expect(opens(), "a script's flame with no hand on a lighter").toEqual([litLighterOf(world)!.id]);
    expect(litLighterOf(world)!.id).toBe(own.id);
  });
});
