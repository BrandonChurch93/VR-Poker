// WHAT BREAKS (the lead's B8053, batch 5, Dec 15, 2026): src/scenes/table/things.ts (breakOn) and acts.ts
// (stepBroken). The world alone; the things are let fly by hand. Asserted by ticks and rows. Headset: UNKNOWN.
import { describe, expect, it } from "vitest";
import { MeshBasicMaterial } from "three";
import { clockNumbers, config } from "../src/core/config";
import { createRandom } from "../src/core/random";
import { emptyWorld, stillInputs, type Ctx, type Pose, type ThingHappening } from "../src/core/world";
import { BREAK, TABLE, grabbable, kindOf, letFly, makeThing, system, thingById } from "../src/scenes/table";
import { BROKEN, stepBroken } from "../src/scenes/table/acts";
import { hold, placeBack } from "../src/scenes/table/queries";
import { isFree } from "../src/scenes/table/things";
import { isBrokenVessel, makeBrokenDraw } from "../src/scenes/table/brokendraw";
import { makePourDraw, type DrawnWet } from "../src/scenes/table/pourdraw";
import { tablePort } from "../src/hands/table-port";
import { scriptedHands } from "../src/hands/sources/scripted";
import { startNight } from "../src/capture/worldtake";
import { deliveredFaults, deliveredTold, stepToDelivered } from "./shop.delivered-helper";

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
      system.step(world, { ...stillInputs(tick, config), head: world.hands.head }, tick, ctx);
      for (const h of world.things.happened) rows.push({ ...h, tick });
    }
  };
  return { world, things: world.things, step, rows, tick: () => tick };
};

describe("a glass or a bottle that comes down hard breaks (B8053, batch 5)", () => {
  it.each(["glass.You", "whiskey_bottle"])("keeps %s broken and non-solid while watched, then tidies offscreen in a later gap (B10256)", (id) => {
    const n = night();
    n.step(5);
    const t = thingById(n.things, id)!;
    t.p = [0.04, TABLE.feltY + kindOf(t.kind).size[1] / 2 + 0.05, 0.37];
    letFly(t, [0, -6, 0]);
    n.step(2);
    expect(t.data.broken).toBe(true);
    const noPickup = () => {
      expect(tablePort.near(n.world, t.p, 0.2, "right").some(s => s.id === id)).toBe(false);
      expect(tablePort.all(n.world).some(s => s.id === id)).toBe(false);
      expect(tablePort.shape(n.world, id)).toBeNull();
      expect(hold(n.things, id, "left", n.world.hands.head)).toBe(false);
      expect(placeBack(n.things, id, n.tick(), clock)).toBe(false);
    };
    noPickup();
    n.step(Math.round(BROKEN.cleanSeconds * clock.tickHz) + 5);
    expect(t.where).toBe("shards");
    expect(t.asleep).toBe(true);
    expect(isFree(t)).toBe(false);
    const at = [...t.p];
    const head = n.world.hands.head;
    head.p = [0, 1.2, 0.9];
    head.q = [-Math.sin(0.32), 0, 0, Math.cos(0.32)];
    n.world.game.view = { stage: "none", handNumber: 1 } as never;
    n.step(120);
    noPickup();
    expect(t.p).toEqual(at);
    expect(t.where).toBe("shards");
    expect(t.data.fill).toBe(0);
    expect(t.data.path).not.toBe(true);
    const draw = makeBrokenDraw({ plain: true });
    const rows = () => {
      draw.begin();
      draw.put(t, t.p, t.q, n.tick());
      draw.end();
      return draw.group.userData.rows;
    };
    expect(rows()).toMatchObject([{ id, position: at }]);
    // Looking away during play cannot tidy up, nor can a missing eye sample between hands.
    n.world.game.view = { stage: "ante", handNumber: 2 } as never;
    head.q = [0, 1, 0, 0];
    n.step(5);
    expect(t.where).toBe("shards");
    n.world.game.view = { stage: "none", handNumber: 2 } as never;
    stepBroken(n.world, undefined, n.tick(), clock);
    stepBroken(n.world, { p: head.p, q: [0, 0, 0, 0] }, n.tick(), clock);
    expect(t.where).toBe("shards");
    // The centre just behind him is insufficient. Keep the edge and any earlier pour in sight.
    head.q = [0, Math.SQRT1_2, 0, Math.SQRT1_2];
    n.step();
    expect(t.where).toBe("shards");
    head.q = [0, 1, 0, 0];
    Object.assign(t.data, { wet0L: 0.1, wet0X: 0, wet0Y: 0, wet0Z: 1.3 });
    n.step();
    expect(t.where).toBe("shards");
    head.q = [Math.SQRT1_2, 0, 0, Math.SQRT1_2];
    n.step();
    expect(t.where).toBe("away");
    expect(rows()).toEqual([]);
    draw.dispose();
    expect(t.data.broken).toBe(true);
    noPickup();
    expect(n.rows.filter(r => r.id === id && r.what === "came_back")).toEqual([]);
    expect(n.rows.filter(r => r.id === id && r.cue?.endsWith(".smash"))).toHaveLength(1);
  });

  it("uses the lower edge of a real desktop view for the whole cluster and every pour (B11182)", () => {
    const n = night();
    const t = thingById(n.things, "whiskey_bottle")!;
    const ready = Math.round(BROKEN.cleanSeconds * clock.tickHz);
    // Eye 1.2 m up, looking down 15 degrees. A 60 degree picture ends 45 degrees down.
    const head: Pose = { p: [0, 1.2, 1], q: [-Math.sin(Math.PI / 24), 0, 0, Math.cos(Math.PI / 24)] };
    const watching: Pose = { p: head.p, q: [-Math.sin(Math.PI / 6), 0, 0, Math.cos(Math.PI / 6)] };
    n.world.hands.head = head;
    n.world.game.view = { stage: "none", handNumber: 1 } as never;
    t.p = [0, kindOf(t.kind).size[1] / 2, 0.6];
    t.asleep = true;
    t.where = "shards";
    Object.assign(t.data, { broken: true, brokeTick: 0, tip: false });
    const keep = (eye: Pose | undefined, degrees?: number, tick = ready) => {
      stepBroken(n.world, eye, tick, clock, degrees);
      expect(t.where).toBe("shards");
    };
    for (const fov of [undefined, NaN, Infinity, -1, 0, 180, 130]) keep(head, fov);
    keep(undefined, 60);
    keep({ p: [0, NaN, 1], q: head.q }, 60);
    keep({ p: head.p, q: [0, 0, 0, 0] }, 60);
    keep({ p: head.p, q: [0, 0, 0, 1] }, 60);
    keep(head, 60, ready - 1);
    keep(watching, 60);
    n.world.hands.head = watching;
    keep(head, 60);
    n.world.hands.head = head;
    t.asleep = false;
    keep(head, 60);
    t.asleep = true;
    n.world.game.view = { stage: "none", handNumber: 0 } as never;
    keep(head, 60);
    n.world.game.view = { stage: "draw", handNumber: 1 } as never;
    keep(head, 60);
    n.world.game.view = { stage: "none", handNumber: 1 } as never;
    t.p[2] = 0.1; // centre below the picture, but less than a shard radius below it
    keep(head, 60);
    t.p[2] = 0.6;
    Object.assign(t.data, {
      wet0L: 0.05, wet0X: 0, wet0Y: 0, wet0Z: 0.6, wet0On: "floor",
      wet1L: 0.1, wet1X: 0, wet1Y: TABLE.feltY, wet1Z: -0.2, wet1On: "felt",
      // Below the bottom edge by its centre, not by its whole radius.
      wet2L: 0.1, wet2X: 0, wet2Y: 0, wet2Z: -0.1, wet2On: "floor",
    });
    const material = new MeshBasicMaterial(), pour = makePourDraw(material);
    const wet = () => {
      pour.draw(n.things, ready + 1);
      return (pour.mesh.userData.wets as DrawnWet[]).filter(row => row.id === t.id).map(row => [row.on, ...row.at, row.litres]);
    };
    const original = wet();
    expect(original).toHaveLength(3);
    const inputs = { ...stillInputs(ready, config), head, desktopFovYDegrees: 60 };
    const ctx: Ctx = { config, random: createRandom(config.seed), clock };
    system.step(n.world, { ...inputs, headsetField: { fovXDegrees: 50, fovYDegrees: 50, minDepthM: 0.2 } }, ready, ctx);
    expect(t.where).toBe("shards"); // a common XR projection is not the outside edge of either eye
    expect(wet()).toEqual(original);
    system.step(n.world, { ...inputs, tick: ready + 1 }, ready + 1, ctx);
    expect(t.where).toBe("away");
    expect(t.data.broken).toBe(true);
    expect(t.data.fill).toBe(0);
    expect(wet()).toEqual(original.slice(1));
    expect(pour.mesh.visible).toBe(true);
    const up: Pose = { p: head.p, q: [Math.SQRT1_2, 0, 0, Math.SQRT1_2] };
    stepBroken(n.world, up, ready + 2, clock, 60); // the hands still give the old view
    expect(wet()).toEqual(original.slice(1));
    n.world.hands.head = up;
    stepBroken(n.world, undefined, ready + 3, clock, 60);
    expect(wet()).toEqual(original.slice(1));
    n.world.game.view = { stage: "draw", handNumber: 2 } as never;
    stepBroken(n.world, up, ready + 4, clock, 60);
    expect(wet()).toEqual(original.slice(1));
    n.world.game.view = { stage: "none", handNumber: 2 } as never;
    stepBroken(n.world, up, ready + 5, clock, 60);
    expect(wet()).toEqual([]);
    expect(pour.mesh.visible).toBe(false);
    expect(t.where).toBe("away");
    expect(t.data.wetPending).toBeUndefined();
    expect(t.data.broken).toBe(true);
    pour.mesh.geometry.dispose();
    material.dispose();
  });

  it("a man's own glass still comes back empty; each impact uses the fill then left (B10190)", () => {
    const n = night();
    n.step(5);
    const glass = thingById(n.things, "glass.Donnie")!;
    for (const fill of [0.5, 0]) {
      expect(glass.data.brokeFill).toBeUndefined();
      glass.data.fill = fill;
      glass.p = [0, TABLE.feltY + kindOf("glass").size[1] / 2 + 0.05, 0.3];
      letFly(glass, [0, -6, 0]);
      n.step(60);
      expect(glass.data.broken).toBe(true);
      expect(glass.data.brokeFill).toBe(fill);
      expect(glass.data.fill).toBe(0);
      n.step(400);
      expect(glass.where).toBe("table");
      expect(glass.data.broken).toBeUndefined();
      expect(glass.data.brokeFill).toBeUndefined();
      expect(glass.data.fill).toBe(0);
    }
    expect(n.rows.filter(r => r.id === glass.id && r.cue === "glass.smash")).toHaveLength(2);
    expect(n.rows.filter(r => r.id === glass.id && r.what === "came_back")).toHaveLength(2);
    expect(n.rows.filter(r => r.id === glass.id && r.what === "spill")).toEqual([]);
  });

  it("the player's glass dropped beside the table: one smash on landing, empty, no spill, pickup or free return", () => {
    const n = night();
    n.step(5);
    const glass = thingById(n.things, "glass.You")!;
    expect(Number(glass.data.fill)).toBeGreaterThan(0);
    glass.p = [-0.3, TABLE.feltY + 0.05, 1.3];
    letFly(glass, [0, 0, 0]);
    let broke = -1;
    for (let i = 0; i < 120 && broke < 0; i++) {
      n.step(1);
      if (glass.data.broken === true) broke = n.tick() - 1;
    }
    expect(broke).toBeGreaterThan(0);
    const at = n.rows.filter((r) => r.tick === broke && r.id === "glass.You");
    const landed = at.findIndex((r) => r.what === "landed" || r.what === "hit");
    const smash = at.findIndex((r) => r.what === "activity" && r.cue === "glass.smash");
    expect(landed).toBeGreaterThanOrEqual(0);
    expect(smash).toBeGreaterThan(landed);
    expect(at[smash]!.at).toEqual(at[landed]!.at);
    expect(at[smash]!.on).toBe("floor");
    expect(at[smash]!.speed).toBeGreaterThanOrEqual(BREAK.hardMps);
    expect(glass.data.fill).toBe(0);
    expect(n.rows.filter((r) => r.what === "spill" && r.id === "glass.You")).toEqual([]);
    expect(grabbable(n.things, glass.p, 0.3).some((g) => g.id === "glass.You"), "a hand at it").toBe(false);
    console.log(`[breaks] the glass: landed on the floor at ${at[landed]!.speed.toFixed(2)} m/s on tick ${broke}, glass.smash on that tick at (${at[smash]!.at.map((x) => x.toFixed(3)).join(", ")})`);
    n.step(400);
    expect(n.rows.filter((r) => r.what === "activity" && r.cue === "glass.smash").length, "once").toBe(1);
    expect(n.rows.some((r) => r.what === "came_back" && r.id === "glass.You")).toBe(false);
    expect(glass.data.broken).toBe(true);
    expect(glass.where).toBe("shards");
    expect(glass.data.fill).toBe(0);
  });

  it("the glass let fall 50 mm onto the felt, and thrown at 3 m/s down onto the felt, does not break; thrown down at 6 m/s it does (the felt is soft: 4.5 m/s)", () => {
    for (const [down, breaks] of [[0, false], [3, false], [6, true]] as [number, boolean][]) {
      const n = night();
      n.step(5);
      const glass = thingById(n.things, "glass.You")!;
      glass.p = [0.0, TABLE.feltY + kindOf("glass").size[1] / 2 + 0.05, 0.3];
      letFly(glass, [0, -down, 0]);
      n.step(60);
      const smashed = n.rows.filter((r) => r.what === "activity" && r.cue === "glass.smash");
      console.log(`[breaks] the glass onto the felt, thrown down at ${down} m/s: ${smashed.length} glass.smash${smashed[0] ? ` at ${smashed[0].speed.toFixed(2)} m/s on ${smashed[0].on}` : ""}`);
      expect(smashed.length).toBe(breaks ? 1 : 0);
      expect(glass.data.broken === true).toBe(breaks);
    }
  });

  it("the whiskey bottle thrown at the wall at 6 m/s: one bottle.smash on the wall; no free refill", () => {
    const n = night();
    n.step(5);
    const bottle = thingById(n.things, "whiskey_bottle")!;
    bottle.data.fill = 0.25;
    bottle.p = [1.2, 1.2, 0.3];
    letFly(bottle, [6, 0.5, 0]);
    n.step(90);
    const smashed = n.rows.filter((r) => r.what === "activity" && r.cue === "bottle.smash");
    expect(smashed.length).toBe(1);
    console.log(`[breaks] the whiskey bottle: bottle.smash at ${smashed[0]!.speed.toFixed(2)} m/s on ${smashed[0]!.on} on tick ${smashed[0]!.tick}`);
    expect(smashed[0]!.on).toBe("wall");
    expect(bottle.data.brokeFill).toBe(0.25);
    n.step(500);
    expect(bottle.data.broken).toBe(true);
    expect(bottle.data.brokeFill).toBe(0.25);
    expect(bottle.where).toBe("shards");
    expect(bottle.data.fill).toBe(0);
    expect(n.rows.filter(r => r.id === bottle.id && r.what === "came_back")).toEqual([]);
    expect(n.rows.filter((r) => r.what === "activity" && r.cue === "bottle.smash").length).toBe(1);
  });

  it("a bought beer dropped on the floor: one beer.smash, no return, even eviction waits for safe cleanup", () => {
    const n = night();
    n.step(5);
    const beer = makeThing(n.things, "beer_bottle", [-0.3, TABLE.feltY + 0.2, 1.3], { id: "bought.3", owner: "You", data: { bought: "bought.3", item: "beer", fill: 1 } });
    letFly(beer, [0, 0, 0]);
    n.step(60);
    const smashed = n.rows.filter((r) => r.what === "activity" && r.cue === "beer.smash");
    expect(smashed.length).toBe(1);
    expect(beer.data.broken).toBe(true);
    expect(beer.data.brokeFill).toBe(1);
    expect(beer.where).not.toBe("away");
    n.step(200);
    n.world.shop.gone = [beer.id];
    n.step();
    expect(isBrokenVessel(beer)).toBe(true);
    n.world.shop.gone = [];
    n.world.game.view = { stage: "none", handNumber: 1 } as never;
    n.world.hands.head.q = [Math.SQRT1_2, 0, 0, Math.SQRT1_2];
    n.step();
    expect(beer.where).toBe("away");
    expect(beer.data.broken).toBe(true);
    expect(beer.data.fill).toBe(0);
    console.log(`[breaks] the bought beer: beer.smash at ${smashed[0]!.speed.toFixed(2)} m/s on ${smashed[0]!.on}; away ${beer.where === "away"}`);
  });

  it.each(["glass", "whiskey_bottle"] as const)("only the paid %s arrives, through the normal shop slide", (item) => {
    const play = startNight({ preset: "night.later", seed: 1987, script: [{ tick: 30, presses: ["shop.buy:" + item] }] });
    const w = play.engine.world;
    const id = item === "glass" ? "glass.You" : item;
    const old = thingById(w.things, id)!;
    old.p = [0.04, TABLE.feltY + kindOf(old.kind).size[1] / 2 + 0.05, 0.37];
    letFly(old, [0, -6, 0]);
    const returns: number[] = [];
    const stale: number[] = [];
    const delivery = stepToDelivered(w, () => play.engine.step(1), item, () => {
      if (w.things.happened.some(r => r.id === id && r.what === "came_back")) returns.push(w.tick);
      if (old.data.broken && (tablePort.shape(w, id) || tablePort.all(w).some(s => s.id === id))) stale.push(w.tick);
      if (w.tick === 30) expect(old.data.broken).toBe(true);
    });
    console.log(deliveredTold(delivery));
    expect(deliveredFaults(delivery)).toEqual([]);
    // The incoming order's offer gate is tested by the shop. The shattered original must never be offered.
    console.log("incoming offers before delivery:", delivery.offered.length);
    expect(stale).toEqual([]);
    expect(returns).toEqual([]);
    expect(old.where).toBe("shards");
    expect(tablePort.shape(w, id)).toBeNull();
    const fresh = w.things.list.filter(t => t.kind === item && t.owner === "You" && t.data.broken !== true && t.where !== "away");
    expect(fresh).toHaveLength(1);
    expect(fresh[0]).toMatchObject({ id: delivery.uid, where: "table", heldBy: null, data: { bought: delivery.uid } });
    expect(fresh[0]!.data.fill).toBeGreaterThan(0);
    expect(tablePort.all(w).some(s => s.id === delivery.uid)).toBe(true);
    const played = w.sound.events.filter(e => e.action === "play").map(e => e.id);
    expect(played.filter(id => id.endsWith(".smash"))).toEqual([item === "glass" ? "glass.smash" : "bottle.smash"]);
    expect(played.filter(id => id === "shop.slide")).toHaveLength(1);
    expect(played.filter(id => id === "glass.down_felt" || id === "bottle.down")).toEqual([]);
    // Act on the new id only after it has arrived. This is the player's set-down, not a second slide sound.
    const glass = fresh[0]!;
    const y = glass.p[1];
    const hands = scriptedHands(config, tablePort, play.engine.ctx.random);
    play.setSource(hands);
    play.engine.step(1);
    hands.add([
      { do: "take", hand: "right", thing: glass.id },
      { do: "wait", seconds: 0.6 },
      { do: "put", hand: "right", at: [0.04, 0.37] },
      { do: "rest", hand: "right" },
    ]);
    let held = -1, down = -1, lifted = 0;
    let contact: number[] | null = null;
    for (let k = 0; k < 10 * clock.tickHz && (down < 0 || w.tick < down + clock.tickHz); k++) {
      play.engine.step(1);
      if (glass.heldBy === "right" && w.hands.right.holds === glass.id) {
        if (held < 0) held = w.tick;
        lifted = Math.max(lifted, glass.p[1] - y);
      }
      if (held >= 0 && down < 0 && glass.where === "table" && glass.heldBy === null) {
        down = w.tick;
        contact = [...glass.p];
      }
    }
    expect(hands.skipped).toEqual([]);
    expect(held).toBeGreaterThan(delivery.lyingTick);
    expect(lifted).toBeGreaterThan(0.07);
    expect(down).toBeGreaterThan(held);
    expect(old.where).toBe("shards");
    expect(glass.data.broken).not.toBe(true);
    const sound = item === "glass" ? "glass.down_felt" : "bottle.down";
    const plays = w.sound.events.filter(e => e.action === "play" && e.id === sound);
    console.log({ item, held, lifted, down, sound, ticks: plays.map(e => e.tick) });
    expect(plays).toHaveLength(1);
    expect(plays[0]!.tick).toBe(down - 1);
    expect(plays[0]!.at).toEqual(contact);
  }, 120000);

  it.each(["bill", "die"])("a %s dropped on settled shards follows the same path as on clear felt", (kind) => {
    const drop = (control: boolean) => {
      const n = night();
      n.step(5);
      const glass = thingById(n.things, "glass.You")!;
      glass.p = [0.04, TABLE.feltY + kindOf("glass").size[1] / 2 + 0.05, 0.37];
      letFly(glass, [0, -6, 0]);
      n.step(120);
      expect(glass.where).toBe("shards");
      const at = [...glass.p];
      if (control) glass.where = "away";
      const piece = makeThing(n.things, kind, [glass.p[0], TABLE.feltY + 0.3, glass.p[2]], { id: "drop", owner: "You" });
      letFly(piece, [0, -1, 0]);
      const path = Array.from({ length: 100 }, () => {
        n.step();
        return [piece.where, piece.asleep, ...piece.p, ...piece.q, ...piece.v, ...piece.w];
      });
      expect(piece.where).toBe("table");
      expect(piece.asleep).toBe(true);
      expect(glass.p).toEqual(at);
      return { path, contacts: n.rows.filter(r => r.id === piece.id) };
    };
    const clear = drop(true);
    expect(clear.contacts.some(r => r.what === "landed" && r.on === "felt")).toBe(true);
    expect(drop(false)).toEqual(clear);
  });

  it("a stack of bills thrown at the glass at 5 m/s breaks nothing", () => {
    const n = night();
    n.step(5);
    const glass = thingById(n.things, "glass.You")!;
    const stack = n.things.list.find((t) => t.kind === "stack" && t.owner === "You")!;
    stack.p = [glass.p[0] - 0.25, glass.p[1], glass.p[2]];
    letFly(stack, [5, 0.3, 0]);
    n.step(120);
    expect(n.rows.filter((r) => r.what === "activity" && typeof r.cue === "string" && r.cue.endsWith(".smash"))).toEqual([]);
    expect(glass.data.broken).toBeUndefined();
  });
});
