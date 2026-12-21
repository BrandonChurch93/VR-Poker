// Same joined setup as tests/shop.section7-joined.test.ts. Observe, never displace
// an object by writing its state. A shop use press is not physical fuse coverage.
import { it, expect } from "vitest";
import { startNight } from "../../src/capture/worldtake";
import { config } from "../../src/core/config";
import type { Inputs, InputSource, Vec3, World } from "../../src/core/world";
import { scriptedHands } from "../../src/hands/sources/scripted";
import { tablePort } from "../../src/hands/table-port";
import { insideReach, TABLE } from "../../src/scenes/table/layout";
import { alwaysComesBack } from "../../src/scenes/table/queries";
import { usePress } from "../../src/shop/gags";

type Sample = {
  id: string; origin: Vec3; peak: number; air?: number; radius?: number;
  reach?: number; leftTable?: number; pickup?: number; man?: string;
  scheduled?: number; toss?: number; home?: number; pickupAt?: Vec3;
  moved?: number; maxRadiusBeforePickup?: number; jolt?: number;
  rest?: { tick: number; p: Vec3; owner: string; spot: string; horizontalMm: number; verticalMm: number };
  latest?: { tick: number; p: Vec3; owner: string; spot: string; where: string };
};
const limit = Math.round(config.shop.returnSeconds * config.clock.tickHz);
const delta = (end?: number, start?: number) =>
  end === undefined || start === undefined ? null : end - start;

it.each([
  { label: "row", at: [-0.12, 0.36] as [number, number] },
  { label: "outer pile", at: [-0.29, 0.255] as [number, number] },
  { label: "near radial", at: [-0.312, 0.270] as [number, number] },
])("$label: measure toss and settled home from first exit, not merely assignment", ({ label, at }) => {
  const night = startNight({ preset: "night.later", seed: 1987, autoplay: true });
  const world = night.engine.world as World;
  const hands = scriptedHands(config, tablePort, night.engine.ctx.random, []);
  const presses: string[] = [];
  let count = 0;
  night.setSource({
    name: "scripted", gripBlend: 1,
    at(tick: number, w: Readonly<World>): Inputs {
      const input = (hands as unknown as { at(t: number, w: Readonly<World>): Inputs }).at(tick, w);
      if (count++ === 30) input.presses.push("shop.buy:firecrackers");
      input.presses.push(...presses.splice(0));
      return input;
    },
  } as unknown as InputSource);
  const step = () => night.engine.step(1);
  const dealt = () => world.game.view?.stage === "before_draw" && world.game.view.potDollars > 0 &&
    world.things.list.filter(t => t.kind === "card" && t.owner === "You" && t.where === "table" &&
      t.asleep && t.data.spot === "row" && !t.data.path).length === 5;
  for (let i = 0; i < 20_000 && !dealt(); i++) step();
  expect(dealt()).toBe(true);
  const bought = world.things.list.filter(t => t.kind === "firecrackers" && t.id.startsWith("bought"));
  expect(bought).toHaveLength(1);
  const string = bought[0];
  hands.add([{ do: "take", hand: "right", thing: string.id },
    { do: "put", hand: "right", at }, { do: "rest", hand: "right" }]);
  for (let i = 0; i < 420; i++) step();
  expect([string.where, string.asleep, string.heldBy, world.hands.right.holds]).toEqual(["table", true, null, null]);
  const samples = new Map<string, Sample>();
  for (const t of world.things.list) {
    if (t.owner === "You" && alwaysComesBack(t) && (t.data.spot === "row" || t.data.spot === "pile"))
      samples.set(t.id, { id: t.id, origin: [...t.p], peak: 0 });
  }
  const bangs: number[] = [];
  const watched = new Set<string>(), unreachable = new Set<string>(), hidden = new Set<string>();
  const assignments: string[] = [];
  presses.push(usePress({ item: "firecrackers", kind: "light_string" }));
  for (let i = 0; i < limit + 240; i++) {
    step();
    const tick = world.tick;
    for (const j of world.shop.jolt ?? []) {
      bangs.push(tick);
      console.log("B15037 bang", JSON.stringify({ label, tick, ...j, limit, radius: TABLE.radius }));
    }
    const rec = night.set.shop.engine().recovery;
    for (const row of rec.displaced) {
      watched.add(row.id);
      if (!row.manCanReach) unreachable.add(row.id);
    }
    for (const row of rec.returnedLog) if (row.returnedBy === "out_of_view") hidden.add(row.id);
    for (const t of world.things.list) {
      const s = samples.get(t.id);
      if (!s || s.home !== undefined || !bangs.length) continue;
      const back = world.things.happened.find(h => h.id === t.id && h.what === "came_back");
      if (s.pickup === undefined) {
        // came_back.at retains the pre-relocation origin on the pickup tick.
        // A man's subsequent reach outside the polygon is NOT the player's loss.
        const [x, y, z] = back?.at ?? t.p;
        if (typeof t.data.jolt === "number") s.jolt ??= tick;
        if (Math.hypot(x-s.origin[0], y-s.origin[1], z-s.origin[2]) > 1e-6) s.moved ??= tick;
        s.maxRadiusBeforePickup = Math.max(s.maxRadiusBeforePickup ?? 0, Math.hypot(x, z));
        if (t.where === "air") s.air ??= tick;
        if (Math.hypot(x, z) > TABLE.radius) s.radius ??= tick;
        if (!insideReach([x, z])) s.reach ??= tick;
        if (world.things.happened.some(h => h.id === t.id && h.what === "left_table")) s.leftTable ??= tick;
      }
      if (back) {
        assignments.push(t.id);
        s.pickup = tick;
        s.man = String(back.on);
        s.pickupAt = [...back.at];
        s.scheduled = Number(t.data.pathT0);
      }
      if (s.pickup !== undefined && t.where === "air" && t.data.path === true) s.toss ??= tick;
      const d = Math.hypot(...t.p.map((v, k) => v - s.origin[k]));
      s.peak = Math.max(s.peak, d);
      if (s.toss !== undefined) {
        s.latest = { tick, p: [...t.p], owner: String(t.owner), spot: String(t.data.spot), where: t.where };
        if (t.asleep && t.where === "table") {
          s.rest ??= { ...s.latest, horizontalMm: 1000 * Math.hypot(t.p[0]-s.origin[0], t.p[2]-s.origin[2]),
            verticalMm: 1000 * (t.p[1]-s.origin[1]) };
          if (d <= 0.005) s.home = tick;
        }
      }
    }
  }
  const rows = [...samples.values()].filter(s => s.jolt !== undefined || s.pickup !== undefined || s.peak > .05).map(s => {
    const first = Math.min(s.radius ?? Infinity, s.reach ?? Infinity, s.leftTable ?? Infinity);
    const exit = Number.isFinite(first) ? first : undefined;
    return { label, ...s, exit: exit ?? null, exitToPickup: delta(s.pickup, exit), exitToToss: delta(s.toss, exit),
      exitToHome: delta(s.home, exit), airToToss: delta(s.toss, s.air), airToHome: delta(s.home, s.air),
      movedToToss: delta(s.toss, s.moved), movedToHome: delta(s.home, s.moved),
      movedToRest: delta(s.rest?.tick, s.moved), exitToRest: delta(s.rest?.tick, exit),
      bangToHome: delta(s.home, bangs[0]), pickupToHome: delta(s.home, s.pickup) };
  });
  for (const r of rows) console.log("B15037 piece", JSON.stringify(r));
  const lateToss = rows.filter(r => r.exitToToss !== null && r.exitToToss > limit);
  const lateHome = rows.filter(r => r.exitToHome !== null && r.exitToHome > limit);
  console.log("B15037 result", JSON.stringify({ label, count: rows.length, exits: rows.filter(r => r.exit !== null).length,
    lateToss: lateToss.map(r => r.id), lateHome: lateHome.map(r => r.id), watched: [...watched],
    unreachable: [...unreachable], hidden: [...hidden], assignments }));
  expect(bangs).toHaveLength(1);
  if (label === "row") expect(rows).toHaveLength(17);
  expect(rows.length).toBeGreaterThan(0);
  for (const r of rows) {
    expect(assignments.filter(id => id === r.id), r.id).toHaveLength(1);
    expect(["Sal", "Donnie", "Vince"], r.id).toContain(r.man);
    expect(r.toss, r.id).toBeGreaterThan(r.pickup!);
    expect.soft(r.rest?.owner, r.id).toBe("You");
    expect.soft(r.rest?.spot, r.id).toBe(r.id.startsWith("card.") ? "row" : "pile");
    expect.soft(r.home !== undefined && r.home > r.toss!, r.id + " home within 5 mm after toss").toBe(true);
    expect.soft(r.pickupToHome !== null && r.pickupToHome <= limit, r.id + " home within pickup budget").toBe(true);
  }
  expect.soft(lateToss.map(r => r.id), "first exit to actual toss").toEqual([]);
  expect.soft(lateHome.map(r => r.id), "first exit to settled home").toEqual([]);
});
