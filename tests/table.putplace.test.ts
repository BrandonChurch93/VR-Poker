/**
 * THE STACK PUT BACK TURNED, BY ITS WHOLE OUTLINE (the lead's B10380: "For 1a quantify overlap using real shapes";
 * B10419: "destination at actual yaw, nearest whole free outline compatible with support, other pieces never
 * nudged"; B10539: "keep the downward put-back case and its negative controls as your first implementation").
 * src/scenes/table/putplace.ts alone, on stacks laid as the night had them (tests/table.award-early-pickup, YC0:
 * his top stack lay turned -162.9 degrees with its middle 809.0 mm up; the top stack of the pile beside it lay
 * level with it, 86.8 mm off; the controller's hand put it back turned -142.9). No night is played here.
 */
import { describe, expect, it } from "vitest";
import { config } from "../src/core/config";
import { emptyWorld, type Thing } from "../src/core/world";
import { KINDS, qLying, yawOf } from "../src/scenes/table/kinds";
import { shapeAt } from "../src/scenes/table/landing";
import { TABLE } from "../src/scenes/table/layout";
import { isPastLineOf } from "../src/scenes/table/money";
import { inItsLayer, MOST_PLACES_READ, outlineOverlap, railFreeNear, wholeFreeNear } from "../src/scenes/table/putplace";
import { sendTo, stepGoWays } from "../src/scenes/table/letgo";
import { release } from "../src/scenes/table/queries";
import { halfOf, makeThing, pileAt, stacksMeet } from "../src/scenes/table/things";

const RAD = Math.PI / 180;
// The night's own poses (tests/table.award-early-pickup, YC0 and YC36, printed to 0.1 mm and 0.1 degree): his top
// stack lay at (-329.8, 283.9) turned -162.9; the top stack of the pile beside it, level with it, at (-267.7, 344.5)
// turned -165.1; the controller's hand put his back at the same place turned -142.9 (YC0), and 36 mm toward him at
// (-357.1, 307.4) turned -139.9 (YC36), its middle still over the stack it had lain on.
const LAY = -162.9 * RAD;
const AT: [number, number] = [-0.3298, 0.2839];
const BESIDE: [number, number] = [-0.2677, 0.3445];
const BESIDE_YAW = -165.1 * RAD;
const PUTS: [string, [number, number], number][] = [["YC0, put back where it lay, turned -142.9", AT, -142.9 * RAD], ["YC36, put 36 mm toward him, turned -139.9", [-0.3571, 0.3074], -139.9 * RAD]];
const mm = (n: number): string => (n * 1000).toFixed(2);

describe("a player's slow release at the rail, beside a won pile (YE130)", () => {
  const turn = -131.5 * RAD;
  const at: [number, number] = [-0.4283, 0.3687];
  const replay = (crowded: boolean) => {
    const things = emptyWorld(config, 7, "live").things;
    // Measured centres and turns, from the bottom up. Keep the two low
    // layers: they are below the raised rail and must not count as hits.
    const pile = [
      [-330.2, 285.3, -164.3], [-326.6, 283.1, -166.5], [-327.5, 284.3, -166.5],
      [-327.6, 285.8, -165.3], [-328.4, 284.0, -163.9], [-326.3, 284.7, -165.2],
      [-325.7, 284.1, -163.6], [-329.3, 284.1, -163.8], [-326.9, 285.4, -166],
      [-327.8, 284.6, -164.4], [-336.7, 278.1, -162.8],
    ] as const;
    const others = pile.map(([x, z, yaw], i) => makeThing(things, "stack",
      [x / 1000, TABLE.feltY + 0.003 + i * 0.006, z / 1000], { q: qLying(yaw * RAD), owner: "You" }));
    // In the full hand a short pile on the rail occupies the nearer exit.
    if (crowded) {
      const rail = [[-332.6, 449.4, -34.2], [-333.1, 449.5, -37.5], [-328.1, 448, -37.8], [-333.4, 447.6, -36.6]] as const;
      rail.forEach(([x, z, yaw], i) => others.push(makeThing(things, "stack",
        [x / 1000, TABLE.feltY + TABLE.railRise + 0.003 + i * 0.006, z / 1000], { q: qLying(yaw * RAD), owner: "You" })));
    }
    const self = makeThing(things, "stack", [at[0], 0.809, at[1]], { q: qLying(turn), owner: "You", where: "hand" });
    self.heldBy = "left";
    self.asleep = false;
    return { things, self, others };
  };

  it.each([false, true])("clears nine ends without moving the pile, changing the bet or losing support (crowded: %s)", (crowded) => {
    const { things, self, others } = replay(crowded);
    const before = JSON.stringify(others);
    expect(inItsLayer(things.list, self, ...at, turn)).toHaveLength(9);
    expect(sendTo(things, self, at, self.q)).toBe(false);
    const work = { read: 0, same: 0 };
    const goal = railFreeNear(things.list, self, turn, () => true, work);
    expect(work.read).toBeLessThanOrEqual(MOST_PLACES_READ);
    expect(goal).not.toBeNull();
    const far = (p: [number, number]) => Math.max(...shapeAt(KINDS.stack!, ...p, turn).map(([x, z]) => Math.hypot(x, z)));
    expect(far(goal!)).toBeLessThanOrEqual(far(at) + 1e-9);
    expect(Math.hypot(at[0] - goal![0], at[1] - goal![1])).toBeLessThanOrEqual(KINDS.stack!.size[0]);
    expect(isPastLineOf("You", goal!)).toBe(false);
    expect(Math.hypot(...goal!)).toBeGreaterThanOrEqual(TABLE.feltRadius + 0.0315 - 1e-9);
    expect(Math.hypot(...goal!)).toBeLessThanOrEqual(TABLE.radius - 0.0315 + 1e-9);
    release(things, self.id, [0, 0, 0]);
    for (let i = 0; i < 48; i++) stepGoWays(things);
    expect(self.where).toBe("table");
    expect(self.heldBy).toBeNull();
    expect(self.p[0]).toBeCloseTo(goal![0], 6);
    expect(self.p[2]).toBeCloseTo(goal![1], 6);
    expect(self.p[1]).toBeCloseTo(TABLE.feltY + TABLE.railRise + halfOf(self), 6);
    expect(yawOf(self.q)).toBeCloseTo(turn, 6);
    expect(inItsLayer(things.list, self, self.p[0], self.p[2], yawOf(self.q))).toHaveLength(0);
    expect(JSON.stringify(others)).toBe(before);
  });

  it("does not redirect a throw, a clear drop, an obstructed route or a wager", () => {
    const { things, self } = replay(true);
    const before = JSON.stringify(things);
    expect(railFreeNear(things.list, self, turn, () => false)).toBeNull();
    expect(railFreeNear([self], self, turn, () => true)).toBeNull();
    expect(JSON.stringify(things)).toBe(before);
    self.p[2] = -at[1];
    expect(isPastLineOf("You", [self.p[0], self.p[2]])).toBe(true);
    expect(railFreeNear(things.list, self, turn, () => true)).toBeNull();
    self.p[2] = at[1];
    release(things, self.id, [2, 0, 0]);
    expect(self.v).toEqual([2, 0, 0]);
    expect(self.where).toBe("air");
  });
});

describe("a stack put back turned lies with its whole outline clear (B10419, B10525)", () => {
  const made = (besideUp = 0, beside: [number, number] = BESIDE) => {
    const world = emptyWorld(config, 7, "live");
    const things = world.things;
    const stack = (id: string, x: number, z: number, y: number, yaw: number): Thing => {
      const t = makeThing(things, "stack", [x, y, z], { id, q: qLying(yaw), owner: "You" });
      t.asleep = true;
      return t;
    };
    const h = 0.003;
    const under = stack("stack.Donnie.13", AT[0], AT[1], TABLE.feltY + h, LAY);
    const besideLow = stack("stack.Sal.13", beside[0], beside[1], TABLE.feltY + h, BESIDE_YAW);
    const besideTop = stack("stack.Sal.12", beside[0], beside[1], TABLE.feltY + 3 * h + besideUp, BESIDE_YAW);
    const self = stack("stack.Donnie.12", AT[0], AT[1], TABLE.feltY + 3 * h + 0.002, LAY);
    self.heldBy = "left";
    self.asleep = false;
    return { world, things, under, besideLow, besideTop, self };
  };
  const snap = (list: readonly Thing[]): string => JSON.stringify(list.map((t) => [t.id, t.p, t.q, t.v, t.asleep, t.heldBy, t.data]));

  it("the night's two put-backs: the overlap by the real shapes, the nearest whole clear place at the yaw it has, on the same stack, nothing moved", () => {
    const lay = outlineOverlap(AT[0], AT[1], LAY, BESIDE[0], BESIDE[1], BESIDE_YAW);
    expect([lay.area, lay.depth], "CONTROL: as it lay the two outlines do not meet").toEqual([0, 0]);
    for (const [name, at, yaw] of PUTS) {
      const m = made();
      const list = m.things.list as Thing[];
      expect(isPastLineOf("You", at), name + ": the place is on his side of his line").toBe(false);
      const put = outlineOverlap(at[0], at[1], yaw, BESIDE[0], BESIDE[1], BESIDE_YAW);
      const before = snap(list);
      const hit = inItsLayer(list, m.self, at[0], at[1], yaw).map((t) => t.id);
      const free = wholeFreeNear(list, m.self, at[0], at[1], yaw);
      console.log(`PUTPLACE ${name}: its outline and the stack's beside it share ${(put.area * 1e6).toFixed(2)} mm2, ${mm(put.depth)} mm deep; it would lie in: ${hit.join(", ") || "none"}; the nearest whole clear place ${free ? `${mm(free.moved)} mm off, ${free.tried} places read, on a top ${mm(free.under)} mm up` : "none"}`);
      expect(put.area > 0 && put.depth > 0, name + ", RED BEFORE: put back so, its outline is in the stack beside it").toBe(true);
      expect(hit, name + ": that stack reaches higher than its underside there").toEqual(["stack.Sal.12"]);
      expect(free !== null, name + ": a whole clear place is answered").toBe(true);
      expect(free!.moved, name + ": carried, and no farther than the outlines were deep in one another (no clearance added)").toBeGreaterThan(0);
      expect(free!.moved, name + ": no farther than the outlines were deep in one another (no clearance added)").toBeLessThanOrEqual(put.depth * (1 + 1e-6));
      expect(inItsLayer(list, m.self, free!.at[0], free!.at[1], yaw), name + ": there its whole outline is clear of every lying stack that reaches higher").toEqual([]);
      expect(outlineOverlap(free!.at[0], free!.at[1], yaw, BESIDE[0], BESIDE[1], BESIDE_YAW).area, name + ": the outlines share nothing there").toBe(0);
      expect(pileAt(list, m.self, free!.at[0], free!.at[1]), name + ", COMPATIBLE WITH SUPPORT: it lies on the same top there").toBe(pileAt(list, m.self, at[0], at[1]));
      expect(stacksMeet(free!.at[0], free!.at[1], yaw, m.under.p[0], m.under.p[2], yawOf(m.under.q)), name + ": its outline still meets the stack it lies on").toBe(true);
      expect(snap(list), name + ": NOTHING IS MOVED OR WRITTEN, the stack asked for neither (the call only answers)").toBe(before);
    }
  });

  it("negative controls: clear as it lay, a stack one layer lower, one far off, one on a way or in a hand, past his line, and a thing that is no stack", () => {
    const rows: string[] = [];
    const [, at0, yaw0] = PUTS[1]!;
    const ask = (name: string, m: ReturnType<typeof made>, yaw: number, at: [number, number] = at0): ReturnType<typeof wholeFreeNear> => {
      const before = snap(m.things.list as Thing[]);
      const r = wholeFreeNear(m.things.list as Thing[], m.self, at[0], at[1], yaw);
      rows.push(`${name}: ${r ? `${mm(r.moved)} mm off` : "no answer"}`);
      expect(snap(m.things.list as Thing[]), name + ": nothing written").toBe(before);
      return r;
    };
    expect(ask("turned as it lay, where it lay", made(), LAY, AT)?.moved, "turned as it lay: the place asked, to the last bit").toBe(0);
    expect(ask("the stack beside lies one layer lower (its top at this one's underside)", made(-2 * 0.003), yaw0)?.moved, "a stack that does not reach higher than its underside bars nothing").toBe(0);
    expect(ask("the stack beside is 200 mm farther off", made(0, [BESIDE[0] + 0.2, BESIDE[1]]), yaw0)?.moved, "a stack whose outline it does not meet bars nothing").toBe(0);
    { const m = made(); (m.besideTop.data as Record<string, unknown>).path = true; expect(ask("the stack beside is on a way", m, yaw0)?.moved, "a stack on a way is not read").toBe(0); }
    { const m = made(); m.besideTop.heldBy = "right"; expect(ask("the stack beside is in the other hand", m, yaw0)?.moved, "a held stack is not read").toBe(0); }
    { const m = made(); const past: [number, number] = [0, 0.05]; expect(isPastLineOf("You", past)).toBe(true); expect(ask("asked past his line (a wager's place)", m, yaw0, past), "past his line nothing is answered: the let-go does what it did").toBe(null); }
    { const m = made(); m.self.kind = "die"; expect(ask("a die", m, yaw0), "only a stack").toBe(null); }
    console.log(`PUTPLACE negatives:\n  ${rows.join("\n  ")}`);
  });
});

describe("the cost of the nearest whole clear place (B10576): a place is read once", () => {
  const H = 0.003;
  const scene = (towers: [number, number, number][], n: number, jitter = false) => {
    const world = emptyWorld(config, 7, "live");
    const things = world.things;
    let k = 0;
    for (const [x, z, yaw] of towers)
      for (let i = 0; i < n; i++) {
        // (jitter: a pile as a night leaves it, each stack a little off and a little turned, by a fixed rule)
        const j = jitter ? [(((i * 7) % 5) - 2) * 0.001, (((i * 3) % 5) - 2) * 0.0008, (((i * 11) % 7) - 3) * 0.6 * RAD] : [0, 0, 0];
        const t = makeThing(things, "stack", [x + j[0]!, TABLE.feltY + H + i * 2 * H, z + j[1]!], { id: `stack.T.${k++}`, q: qLying(yaw + j[2]!), owner: "You" });
        t.asleep = true;
      }
    const self = makeThing(things, "stack", [0, TABLE.feltY + 0.1, 0], { id: "stack.self", q: qLying(LAY), owner: "You" });
    self.heldBy = "left";
    return { list: things.list as Thing[], self };
  };
  // along the short side of a stack turned LAY
  const SHORT: [number, number] = [Math.sin(LAY), Math.cos(LAY)];
  const off = (k: number): [number, number] => [AT[0] + SHORT[0] * k, AT[1] + SHORT[1] * k];
  const timed = (m: ReturnType<typeof scene>, at: [number, number], yaw: number) => {
    const work = { read: 0, same: 0 };
    const t1 = performance.now();
    const r = wholeFreeNear(m.list, m.self, at[0], at[1], yaw, work);
    const first = performance.now() - t1;
    // (the first call as it is; then the mean of 50 more where one call is under 20 ms)
    const N = first < 20 ? 50 : 0;
    const t0 = performance.now();
    for (let i = 0; i < N; i++) wholeFreeNear(m.list, m.self, at[0], at[1], yaw);
    return { r, ms: N ? (performance.now() - t0) / N : first, first, work };
  };

  it("ten stacks at one place cost the places of one; the towers of a crowded felt, timed", () => {
    const yaw = -139.9 * RAD;
    const rows: string[] = [];
    // 1. beside one tower, its middle off it, its outline in it
    const one = timed(scene([[AT[0], AT[1], LAY]], 1), off(0.05), yaw);
    const ten = timed(scene([[AT[0], AT[1], LAY]], 10), off(0.05), yaw);
    rows.push(`beside ONE stack: ${one.r ? `${mm(one.r.moved)} mm off, ${one.r.tried} places read` : "no answer"}, ${one.ms.toFixed(3)} ms a call (the first ${one.first.toFixed(3)}); carries left out as the same ${one.work.same}`);
    rows.push(`beside a tower of TEN at one place: ${ten.r ? `${mm(ten.r.moved)} mm off, ${ten.r.tried} places read` : "no answer"}, ${ten.ms.toFixed(3)} ms a call (the first ${ten.first.toFixed(3)}); carries left out as the same ${ten.work.same}`);
    // 2. in the gap between towers that stand all round, 70 mm apart along the short side, three rows: no place within its length
    const wall: [number, number, number][] = [];
    const LONG: [number, number] = [Math.cos(LAY), -Math.sin(LAY)];
    for (let a = -1; a <= 1; a++) for (let b = -4; b <= 4; b++) wall.push([AT[0] + SHORT[0] * 0.07 * b + LONG[0] * 0.14 * a, AT[1] + SHORT[1] * 0.07 * b + LONG[1] * 0.14 * a, LAY]);
    const gap = off(0.035);
    const wall1 = timed(scene(wall, 1), gap, yaw);
    const wall10 = timed(scene(wall, 10), gap, yaw);
    const wall10j = timed(scene(wall, 10, true), gap, yaw);
    const say = (w: typeof wall1): string => `${w.r ? `${mm(w.r.moved)} mm off, ${w.r.tried} places read` : "no answer"}, ${w.ms.toFixed(3)} ms a call (the first ${w.first.toFixed(3)}); places read ${w.work.read} of at most ${MOST_PLACES_READ}, carries left out as the same ${w.work.same}`;
    rows.push(`in the gap of 27 towers of ONE: ${say(wall1)}`);
    rows.push(`in the gap of 27 towers of TEN at one place each (270 stacks): ${say(wall10)}`);
    rows.push(`in the gap of 27 towers of TEN, each stack a little off and turned (270 stacks): ${say(wall10j)}`);
    console.log(`PUTPLACE COST (wholeFreeNear, one call at a let-go; mean of 50 calls after the first):\n  ${rows.join("\n  ")}`);
    expect(ten.r !== null && one.r !== null, "both answered").toBe(true);
    expect(ten.r!.tried, "TEN AT ONE PLACE: no more places read than beside one stack").toBe(one.r!.tried);
    expect(ten.r!.moved, "and the same place").toBe(one.r!.moved);
    expect([wall10.r === null, wall10.r?.moved], "CROWDED: ten at one place each answer what one each answers").toEqual([wall1.r === null, wall1.r?.moved]);
    expect(wall10.work.read, "CROWDED: ten at one place each read the places one each reads").toBe(wall1.work.read);
    for (const w of [one, ten, wall1, wall10, wall10j]) expect(w.work.read, "never more places read than the most").toBeLessThanOrEqual(MOST_PLACES_READ);
  });
});
