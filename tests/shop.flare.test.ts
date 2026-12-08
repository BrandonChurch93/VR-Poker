// The struck flare as the world holds it and as it is worked out (kit/13-SHOP.md, section 5: "Strike the cap. Red
// light and smoke fill the room ... It burns out after shop.flareBurnSeconds. Nothing catches fire").
// world.shop.flare says since when it burns, until when, and which bought thing it is; src/shop/flare.ts gives the
// light, the smoke and the plume from that and the tick alone.
import { describe, expect, it } from "vitest";
import { gamePresets } from "../src/capture/presets";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import { emptyWorld, type ShopFlare } from "../src/core/world";
import { TABLE } from "../src/scenes/table/layout";
import { createShopEngine } from "../src/shop/engine";
import { FLARE_SMOKE_CLEAR_SECONDS, FLARE_SMOKE_FILL_SECONDS, flareLight, flarePuffs, flareSeconds, flareSmoke, PLUME } from "../src/shop/flare";
import * as THREE from "three";
import { KINDS } from "../src/scenes/table/kinds";
import { makeThing } from "../src/scenes/table/things";
import { buildFlareFx, flareTipOf } from "../src/shop/flare3d";

const HZ = config.clock.tickHz;
const BURN = Math.round(config.shop.flareBurnSeconds * HZ);
const CLEAR = Math.round(FLARE_SMOKE_CLEAR_SECONDS * HZ);
const flare: ShopFlare = { since: 1000, until: 1000 + BURN, thing: "bought.1" };

describe("the flare", () => {
  it("gives no light, no smoke and no plume with no flare or before it is struck", () => {
    for (const f of [null, undefined, flare]) {
      expect(flareSeconds(f, 999)).toBeNull();
      expect(flareLight(f, 999)).toBe(0);
      expect(flareSmoke(f, 999)).toBe(0);
      expect(flarePuffs(f, 999, 0.75)).toEqual([]);
    }
    expect(flareLight(flare, Number.NaN)).toBe(0);
  });

  it("the light comes up inside half a second, holds near its level while it burns, and is out from the tick the flare is", () => {
    expect(flareLight(flare, flare.since)).toBe(0);
    let low = Infinity;
    let high = 0;
    for (let t = flare.since + 0.5 * HZ; t <= flare.until - 2 * HZ; t += 0.25) {
      const v = flareLight(flare, t);
      low = Math.min(low, v);
      high = Math.max(high, v);
    }
    expect(low).toBeGreaterThan(0.8);
    expect(high).toBeLessThan(1.5);
    // it wavers: two frames one after the other are not the same
    expect(flareLight(flare, flare.since + 300)).not.toBe(flareLight(flare, flare.since + 302));
    expect(flareLight(flare, flare.until)).toBe(0);
    expect(flareLight(flare, flare.until + 1)).toBe(0);
    // the same tick gives the same light whatever was asked before it
    const a = flareLight(flare, flare.since + 417.5);
    flareLight(flare, flare.since + 3);
    expect(flareLight(flare, flare.since + 417.5)).toBe(a);
  });

  it("the smoke gathers while it burns and never thins, is all there after the fill time, thins once it is out and is gone when the clear time is up", () => {
    let last = 0;
    for (let t = flare.since; t <= flare.until; t++) {
      const v = flareSmoke(flare, t);
      expect(v).toBeGreaterThanOrEqual(last);
      last = v;
    }
    expect(flareSmoke(flare, flare.since + FLARE_SMOKE_FILL_SECONDS * HZ)).toBe(1);
    expect(flareSmoke(flare, flare.until)).toBe(1);
    for (let t = flare.until + 1; t <= flare.until + CLEAR; t++) {
      const v = flareSmoke(flare, t);
      expect(v).toBeLessThanOrEqual(last);
      last = v;
    }
    expect(flareSmoke(flare, flare.until + CLEAR)).toBe(0);
    // put out after two seconds, only two seconds' smoke was made
    const short: ShopFlare = { since: 1000, until: 1000 + 2 * HZ, thing: "bought.1" };
    expect(flareSmoke(short, short.until)).toBeLessThan(0.2);
    expect(flareSmoke(short, short.until + 1)).toBeLessThanOrEqual(flareSmoke(short, short.until));
  });

  it("the plume starts at the burning end, rises and widens with age, stays under the ceiling, and no puff is let go once the flare is out", () => {
    const tipY = TABLE.feltY + 0.0112;
    const mid = flarePuffs(flare, flare.since + 10 * HZ, tipY);
    expect(mid.length).toBe(PLUME.puffs);
    const byAge = [...mid].sort((p, q) => p.ageSeconds - q.ageSeconds);
    expect(byAge[0].ageSeconds).toBeLessThan(PLUME.lifeSeconds / PLUME.puffs + 1e-9);
    expect(byAge[0].y).toBeLessThan(0.15);
    for (let i = 1; i < byAge.length; i++) expect(byAge[i].y).toBeGreaterThanOrEqual(byAge[i - 1].y);
    for (const p of mid) {
      expect(p.y).toBeGreaterThanOrEqual(0);
      expect(tipY + p.y).toBeLessThanOrEqual(PLUME.topY + 1e-9);
      expect(PLUME.topY).toBeLessThan(2.6); // the room's ceiling (pipeline/blender/build_room.py)
      expect(p.alpha).toBeGreaterThanOrEqual(0);
      expect(p.alpha).toBeLessThanOrEqual(1);
      expect(p.lit).toBeGreaterThanOrEqual(0);
      expect(p.lit).toBeLessThanOrEqual(1);
      expect(Math.hypot(p.x, p.z)).toBeLessThan(0.3);
      expect(p.sizeM).toBeGreaterThan(0);
    }
    expect(byAge[byAge.length - 1].sizeM).toBeGreaterThan(byAge[0].sizeM * 4);
    // one second after it went out, no puff is younger than a second
    const after = flarePuffs(flare, flare.until + HZ, tipY);
    expect(after.length).toBeGreaterThan(0);
    for (const p of after) expect(p.ageSeconds).toBeGreaterThanOrEqual(1 - 1e-9);
    // a puff's life after it went out, the plume is gone
    expect(flarePuffs(flare, flare.until + (PLUME.lifeSeconds + 0.01) * HZ, tipY).filter((p) => p.alpha > 0)).toEqual([]);
    // the same tick gives the same plume
    expect(flarePuffs(flare, flare.since + 10 * HZ, tipY)).toEqual(mid);
  });

  it("the burning end is at the flare's own end wherever its thing lies or is carried, and nowhere when the thing is not in the room", () => {
    const w = emptyWorld(config, 1);
    const half = KINDS.flare.size[0] / 2;
    const t = makeThing(w.things, "flare", [0.1, TABLE.feltY + KINDS.flare.size[1] / 2, 0.2], { id: "bought.1", owner: "You", data: { bought: "bought.1" } });
    // no flare struck: no burning end
    expect(flareTipOf(w)).toBeNull();
    w.shop.flare = { ...flare };
    // lying as the table laid it: the striking end, toward +x of the thing, at the height of its middle
    let tip = flareTipOf(w) as [number, number, number];
    expect(tip[0]).toBeCloseTo(0.1 + 1.034 * half, 9);
    expect(tip[1]).toBeCloseTo(t.p[1], 9);
    expect(tip[2]).toBeCloseTo(0.2, 9);
    // turned a quarter about the upright axis and carried: the end goes with it, the same distance from the middle
    for (const [p, q] of [
      [[0.3, 1.1, -0.2], [0, Math.SQRT1_2, 0, Math.SQRT1_2]],
      [[-0.2, 0.9, 0.4], [0.5, 0.5, 0.5, 0.5]],
      [[0, 1.4, 0], [0, 0, Math.SQRT1_2, Math.SQRT1_2]],
    ] as const) {
      t.p = [p[0], p[1], p[2]];
      t.q = [q[0], q[1], q[2], q[3]];
      tip = flareTipOf(w) as [number, number, number];
      expect(Math.hypot(tip[0] - p[0], tip[1] - p[1], tip[2] - p[2])).toBeCloseTo(1.034 * half, 9);
    }
    // held upright (a quarter turn about z): the burning end is below or above the middle, not beside it
    expect(Math.abs(tip[1] - 1.4)).toBeCloseTo(1.034 * half, 9);
    // put away, or another thing named, or none: no burning end
    t.where = "away";
    expect(flareTipOf(w)).toBeNull();
    t.where = "table";
    w.shop.flare = { ...flare, thing: "bought.7" };
    expect(flareTipOf(w)).toBeNull();
    w.shop.flare = { ...flare, thing: null };
    expect(flareTipOf(w)).toBeNull();
  });

  it("in a night the world is told of the flare from the tick it is struck, for shop.flareBurnSeconds and the clear time after, and of nothing before or after", () => {
    const preset = "gag.use.flare.strike";
    const night = startNight({ preset });
    const w = night.engine.world;
    let struckAt = -1;
    let heard = 0;
    let first: ShopFlare | null = null;
    let firstTick = -1;
    let lastTick = -1;
    let beforeStrike = 0;
    const total = gamePresets[preset].seconds * HZ;
    for (let i = 0; i < total; i++) {
      night.engine.step(1);
      for (; heard < w.sound.events.length; heard++) if (w.sound.events[heard].id === "flare.strike" && struckAt < 0) struckAt = w.sound.events[heard].tick;
      const f = w.shop.flare;
      if (f && struckAt < 0) beforeStrike++;
      if (f && !first) {
        first = { ...f };
        firstTick = w.tick;
      }
      if (f) {
        expect(f).toEqual(first);
        lastTick = w.tick;
      }
    }
    expect(struckAt).toBeGreaterThan(0);
    expect(beforeStrike).toBe(0);
    expect(first).not.toBeNull();
    const f = first as unknown as ShopFlare;
    expect(f.until - f.since).toBe(BURN);
    // the flare that burns is named by the id its order gave it, the id of its thing in world.things
    expect(f.thing).toBe(w.shop.bought.find((b) => b.item === "flare")?.uid);
    // a sound's row carries the tick it was made in; the world shows the flare from the state that tick leaves
    expect(f.since - struckAt).toBeGreaterThanOrEqual(0);
    expect(f.since - struckAt).toBeLessThanOrEqual(1);
    expect(firstTick - f.since).toBeGreaterThanOrEqual(0);
    expect(firstTick - f.since).toBeLessThanOrEqual(1);
    // the take is long enough to see the room clear: the last tick with a flare is the one before until + clear
    expect(total).toBeGreaterThan(f.until + CLEAR);
    expect(lastTick).toBe(f.until + CLEAR - 1);
    expect(w.shop.flare).toBeNull();
  });

  it("the extinguisher puts it out at that tick, a second strike while it burns only makes it burn longer, and a new night clears it", () => {
    const shop = createShopEngine();
    const w = emptyWorld(config, 1);
    shop.buyDirect("flare");
    shop.advanceTicks(10 * HZ);
    shop.useItem({ item: "flare", kind: "strike" });
    shop.syncWorld(w);
    const since = w.shop.flare!.since;
    expect(w.shop.flare!.until - since).toBe(BURN);
    shop.advanceTicks(5 * HZ);
    shop.useItem({ item: "flare", kind: "strike" });
    shop.syncWorld(w);
    expect(w.shop.flare!.since).toBe(since);
    expect(w.shop.flare!.until - since).toBe(BURN + 5 * HZ);
    shop.advanceTicks(3 * HZ);
    shop.useItem({ item: "extinguisher", kind: "squeeze", men: [] });
    shop.syncWorld(w);
    expect(w.shop.flare).toEqual({ since, until: since + 8 * HZ, thing: "bought.1" });
    expect(flareLight(w.shop.flare, since + 8 * HZ)).toBe(0);
    shop.advanceTicks(CLEAR - 1);
    shop.syncWorld(w);
    expect(w.shop.flare).not.toBeNull();
    shop.advanceTicks(1);
    shop.syncWorld(w);
    expect(w.shop.flare).toBeNull();
    shop.useItem({ item: "flare", kind: "strike" });
    shop.syncWorld(w);
    expect(w.shop.flare).not.toBeNull();
    shop.onNewNight();
    shop.syncWorld(w);
    expect(w.shop.flare).toBeNull();
  });
  it("a burning flare that the table puts away goes out at that tick, and its smoke clears as after any flare", () => {
    const shop = createShopEngine();
    const w = emptyWorld(config, 1);
    shop.buyDirect("flare");
    shop.advanceTicks(10 * HZ);
    shop.syncWorld(w);
    const uid = w.shop.bought[0].uid;
    const t = makeThing(w.things, "flare", [0.1, TABLE.feltY + 0.019, 0.2], { id: uid, owner: "You", data: { bought: uid } });
    shop.useItem({ item: "flare", kind: "strike" });
    shop.syncWorld(w);
    expect(w.shop.flare?.thing).toBe(uid);
    const since = w.shop.flare!.since;
    shop.readWorld(w);
    shop.advanceTicks(2 * HZ);
    shop.syncWorld(w);
    expect(w.shop.flare!.until - since).toBe(BURN);
    // thrown out of the room's reach: the table puts it away
    t.where = "away";
    shop.readWorld(w);
    shop.syncWorld(w);
    expect(w.shop.flare!.until).toBe(since + 2 * HZ);
    expect(flareLight(w.shop.flare, since + 2 * HZ)).toBe(0);
    shop.advanceTicks(CLEAR);
    shop.syncWorld(w);
    expect(w.shop.flare).toBeNull();
  });

  it("the pieces drawn hold no light of the shop's own, show only while there is a flare, and are all let go of with the build", () => {
    const parent = new THREE.Group();
    const fx = buildFlareFx(parent, TABLE.feltY, config);
    const world = emptyWorld(config, 1);
    const lights = (): string[] => {
      const found: string[] = [];
      parent.traverse((o) => void ((o as THREE.Light).isLight && found.push(o.name)));
      return found;
    };
    // The pieces are told by name by the build (fx.pieces()): since the lead's B4000 (2b) they are not a shape each
    // (the glare is one shape and all the others together are one more, src/shop/pieces3d.ts).
    const shown = (): number => fx.pieces().length;
    const shapesSeen = (): string[] => fx.group.children.filter((o) => o.visible).map((o) => o.name);
    const children = fx.group.children.length;
    expect(children).toBe(2);
    fx.draw(world, undefined);
    expect(shown()).toBe(0);
    expect(shapesSeen()).toEqual([]);
    expect(fx.last()).toEqual({ light: 0, smoke: 0, puffs: 0, sparks: 0, tip: null });
    const burnTicks = Math.round(config.shop.flareBurnSeconds * config.clock.tickHz);
    world.shop.flare = { since: 100, until: 100 + burnTicks, thing: "bought.1" } as ShopFlare;
    world.tick = 100 + Math.round(burnTicks / 2);
    // With the flare's thing not in the room nothing burns and no light is asked for: only the smoke that hangs is drawn.
    fx.draw(world, undefined);
    expect(fx.last().light).toBe(0);
    expect(fx.last().tip).toBeNull();
    expect(fx.last().puffs).toBe(0);
    expect(fx.last().sparks).toBe(0);
    expect(fx.pieces().every((o) => o.name.startsWith("shop.flare.haze."))).toBe(true);
    expect(shapesSeen()).toEqual(shown() > 0 ? ["shop.flare.pieces"] : []);
    const thing = makeThing(world.things, "flare", [0.1, TABLE.feltY + KINDS.flare.size[1] / 2, 0.2], { id: "bought.1", owner: "You", data: { bought: "bought.1" } });
    fx.draw(world, undefined);
    expect(shown()).toBeGreaterThan(3);
    expect(shapesSeen()).toEqual(["shop.flare.glare", "shop.flare.pieces"]);
    expect(new Set(fx.pieces().map((o) => o.name)).size).toBe(shown());
    expect(fx.last().light).toBeGreaterThan(0.5);
    expect(fx.last().tip).toEqual(flareTipOf(world));
    // carried, the glow goes with the flare's end
    thing.p = [0.3, 1.2, 0.1];
    fx.draw(world, undefined);
    expect(fx.last().tip).toEqual(flareTipOf(world));
    expect((fx.last().tip as number[])[1]).toBeCloseTo(1.2, 6);
    const glow = fx.pieces().find((o) => o.name === "shop.flare.glow") as { at: number[] };
    expect(glow.at[0]).toBeCloseTo((fx.last().tip as number[])[0], 9);
    const glare = fx.group.getObjectByName("shop.flare.glare") as THREE.Object3D;
    expect(glare.position.x).toBeCloseTo((fx.last().tip as number[])[0], 9);
    // Striking makes nothing new and no light: the red on the room is the world light's to give.
    expect(fx.group.children.length).toBe(children);
    expect(lights()).toEqual([]);
    const geometries = new Set<THREE.BufferGeometry>();
    const materials = new Set<THREE.Material>();
    const pictures = new Set<THREE.Texture>();
    fx.group.traverse((o) => {
      const s = o as THREE.Sprite | THREE.Mesh;
      if (!(s as THREE.Sprite).isSprite && !(s as THREE.Mesh).isMesh) return;
      geometries.add(s.geometry);
      const material = s.material as THREE.Material;
      materials.add(material);
      for (const value of Object.values(material)) if (value && (value as THREE.Texture).isTexture) pictures.add(value as THREE.Texture);
    });
    // Two shapes, each with its own: the glare's square, and the one shape of all the other pieces.
    expect(geometries.size).toBe(2);
    expect(materials.size).toBe(2);
    expect([...pictures].map((t) => t.name).sort()).toEqual(["shop.flare.smoke", "shop.flare.spot"]);
    let gone = 0;
    for (const r of [...geometries, ...materials, ...pictures]) r.addEventListener("dispose", () => void gone++);
    fx.dispose();
    expect(gone).toBe(geometries.size + materials.size + pictures.size);
    expect(parent.children.length).toBe(0);
  });
});
