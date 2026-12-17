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
import { qLying, yawOf } from "../src/scenes/table/kinds";
import { TABLE } from "../src/scenes/table/layout";
import { isPastLineOf } from "../src/scenes/table/money";
import { inItsLayer, outlineOverlap, wholeFreeNear } from "../src/scenes/table/putplace";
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
