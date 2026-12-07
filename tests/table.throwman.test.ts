// A HEAVY THING THROWN AT A MAN (the lead's B2817 (6), Dec 7, 2026: "say by parts why a thrown boombox and a
// thrown extinguisher read hit on table and stop short of Vince: print the throw's speed, the thing's mass
// and where it lands, and at what speed each reaches his head.").
//
// The table's own step in Node; the hand is set as a test sets it (a wrist, what is held). A man is, to the
// things, a round post of SEATS.<man>.solidRadius about his seat from floor to ceiling (things.ts, MEN_SOLIDS);
// "his head" here is his seat at the config's eye height. No men's unit is stepped: where his drawn head is,
// is not read. MEASURED in Node; Headset: UNKNOWN.
import { describe, expect, it } from "vitest";
import { clockNumbers, config } from "../src/core/config";
import { createRandom } from "../src/core/random";
import { emptyWorld, stillInputs, type Ctx, type Thing, type Vec3, type World } from "../src/core/world";
import { HAND, SEATS, TABLE, kindOf, makeThing, system } from "../src/scenes/table";
import { halfOf, radiusOf } from "../src/scenes/table/things";

const clock = clockNumbers();
const hz = clock.tickHz;
const HEAD: Vec3 = [SEATS.Vince.at[0], config.seat.eyeHeightM, SEATS.Vince.at[1]];
/** Before the chest, outside the table's edge: where a seated player's hand lets a thing go. */
const CHEST: Vec3 = [0.15, 1.0, 0.75];
/**
 * The thing is taken in the right hand six ticks of travel behind `from`, carried to `from` at `speed` along
 * the line to Vince's head ("head") or level toward his seat ("level"), and let go there while the hand
 * still moves; then 300 ticks.
 */
const thrown = (kind: string, from: Vec3, speed: number, aim: "level" | "head") => {
  const world: World = emptyWorld(config, config.seed);
  const ctx: Ctx = { config, random: createRandom(config.seed), clock };
  system.init(world, ctx);
  let tick = 0;
  const rows: { tick: number; h: World["things"]["happened"][number] }[] = [];
  const step = (n = 1) => {
    for (let i = 0; i < n; i++, tick++) {
      world.tick = tick;
      system.step(world, stillInputs(tick, config), tick, ctx);
      for (const h of world.things.happened) rows.push({ tick, h });
    }
  };
  step(3);
  const t: Thing = makeThing(world.things, kind, [0.2, TABLE.feltY + kindOf(kind).size[1] / 2, 0.1], { id: "bought.1", owner: "You", data: { bought: "bought.1", item: kind } });
  step(5);
  const o = HAND.gripOffset;
  const hand = (at: Vec3) => {
    world.hands.right.wrist = { p: [at[0] - o[0], at[1] - o[1], at[2] - o[2]], q: [0, 0, 0, 1] };
  };
  const d: Vec3 = [HEAD[0] - from[0], aim === "level" ? 0 : HEAD[1] - from[1], HEAD[2] - from[2]];
  const len = Math.sqrt(d[0] ** 2 + d[1] ** 2 + d[2] ** 2);
  const u: Vec3 = [d[0] / len, d[1] / len, d[2] / len];
  const at = (i: number): Vec3 => [from[0] + (u[0] * speed * (i - 6)) / hz, from[1] + (u[1] * speed * (i - 6)) / hz, from[2] + (u[2] * speed * (i - 6)) / hz];
  hand(at(0));
  world.hands.right.pinch = 1;
  world.hands.right.holds = t.id;
  step(20);
  for (let i = 1; i <= 6; i++) {
    hand(at(i));
    step(1);
  }
  hand(at(7));
  world.hands.right.holds = null;
  world.hands.right.pinch = 0;
  const first = rows.length;
  const tick0 = tick;
  step(1);
  const v0 = Math.sqrt(t.v[0] ** 2 + t.v[1] ** 2 + t.v[2] ** 2);
  let nearFlat = Infinity;
  for (let i = 0; i < 300; i++) {
    nearFlat = Math.min(nearFlat, Math.sqrt((t.p[0] - HEAD[0]) ** 2 + (t.p[2] - HEAD[2]) ** 2));
    step(1);
  }
  const mine = rows.slice(first).filter((r) => r.h.id === t.id);
  const hit = mine.find((r) => r.h.what === "hit" && r.h.on === "Vince");
  const said = mine.slice(0, 4).map((r) => `${r.h.what} on ${r.h.on} ${r.h.speed.toFixed(2)} m/s at +${r.tick - tick0}`).join("; ");
  return { t, v0, nearFlat, mine, hit, said, rest: `${t.where} (${t.p.map((v) => v.toFixed(2)).join(", ")})`, post: SEATS.Vince.solidRadius + radiusOf(t) };
};

describe("a heavy thing thrown at a man (B2817, 6)", () => {
  it("a thing that meets a man's post and the table's side in one piece of its way is said hit on the man: an extinguisher thrown level from before the chest at 9 m/s, and a boombox at 6 m/s, each write a hit row on Vince", () => {
    const lines: string[] = [];
    for (const [kind, speed] of [["extinguisher", 9], ["boombox", 6]] as const) {
      const r = thrown(kind, CHEST, speed, "level");
      lines.push(`${kind}, ${kindOf(kind).mass} kg, let go at ${r.v0.toFixed(2)} m/s: ${r.said}; hit on Vince: ${r.hit ? `${r.hit.h.speed.toFixed(2)} m/s, its middle at (${r.hit.h.at.map((v) => v.toFixed(2)).join(", ")})` : "none"}; nearest to his seat's axis ${r.nearFlat.toFixed(3)} m (his post and its own radius: ${r.post.toFixed(3)} m); at rest ${r.rest}`);
      expect(Math.abs(r.v0 - speed), "the speed it left the hand with").toBeLessThan(0.05);
      expect(r.nearFlat, "it came to his post").toBeLessThan(r.post + 0.01);
      expect(r.hit, `${kind}: a hit row on Vince`).toBeTruthy();
    }
    console.log(`MEASURED thrown level from before the chest (${CHEST.join(", ")}) toward Vince's seat:\n  ${lines.join("\n  ")}`);
  });

  it("by parts: thrown from before the chest along the line to his head at 6, 9 and 14 m/s both reach his post with a hit row on Vince of the throw's own speed to within a tenth; thrown level at 2 m/s both come down before they are there and write none", () => {
    const lines: string[] = [];
    for (const kind of ["boombox", "extinguisher"]) {
      const k = kindOf(kind);
      const probe = thrown(kind, CHEST, 2, "level");
      lines.push(`${kind}: ${k.mass} kg, ${k.size.join(" x ")} m; to the things a round thing of radius ${radiusOf(probe.t).toFixed(3)} m and half height ${halfOf(probe.t).toFixed(3)} m; held with its middle at 1.00 m its underside is ${((CHEST[1] - k.size[1] / 2 - TABLE.feltY - TABLE.railRise) * 1000).toFixed(0)} mm over the rail's top`);
      lines.push(`  level, 2.00 m/s: ${probe.said}; hit on Vince: none; nearest to his seat's axis ${probe.nearFlat.toFixed(3)} m; at rest ${probe.rest}`);
      expect(probe.hit, `${kind} at 2 m/s level`).toBeUndefined();
      for (const speed of [6, 9, 14]) {
        const r = thrown(kind, CHEST, speed, "head");
        lines.push(`  at his head, ${r.v0.toFixed(2)} m/s: ${r.said}; hit on Vince: ${r.hit ? `${r.hit.h.speed.toFixed(2)} m/s at height ${r.hit.h.at[1].toFixed(2)} m` : "none"}; nearest to his seat's axis ${r.nearFlat.toFixed(3)} m; at rest ${r.rest}`);
        expect(r.hit, `${kind} at ${speed} m/s at his head`).toBeTruthy();
        expect(Math.abs(r.hit!.h.speed - speed), "the hit row's speed against the throw's").toBeLessThan(0.1 * speed);
        expect(r.nearFlat, "never nearer his seat's axis than his post and its own radius").toBeGreaterThan(r.post - 0.02);
      }
    }
    console.log(`MEASURED a boombox and an extinguisher thrown at Vince (his seat (${SEATS.Vince.at.join(", ")}), his post ${SEATS.Vince.solidRadius} m; "his head" (${HEAD.map((v) => v.toFixed(2)).join(", ")})):\n${lines.join("\n")}`);
  });
});
