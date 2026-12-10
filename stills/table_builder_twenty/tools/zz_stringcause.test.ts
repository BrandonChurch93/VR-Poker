import { it } from "vitest";
import { clockNumbers, config } from "../src/core/config";
import { createRandom } from "../src/core/random";
import { emptyWorld, stillInputs, type Ctx } from "../src/core/world";
import { TABLE, footprintOf, gapBetween, kindOf, makeThing, radiusOf, system, thingById, stepFreeThings } from "../src/scenes/table";
import { stepBought } from "../src/scenes/table/bought";
it("string cause", () => {
  const clock = clockNumbers();
  const world = emptyWorld(config, config.seed);
  const ctx: Ctx = { config, random: createRandom(config.seed), clock };
  system.init(world, ctx);
  let tick = 0;
  const step = (ticks = 1) => { for (let i = 0; i < ticks; i++, tick++) { world.tick = tick; system.step(world, stillInputs(tick, config), tick, ctx); world.shop.gone = []; world.shop.made = []; } };
  step(3);
  const s = makeThing(world.things, "firecrackers", [-0.2, TABLE.feltY + kindOf("firecrackers").size[1] / 2, 0.1], { id: "bought.2", owner: "You", data: { bought: "bought.2", item: "firecrackers" } });
  step(30);
  const p0 = s.p.slice();
  const mm = (v: number) => (v * 1000).toFixed(2);
  const say = (label: string) => {
    const c = thingById(world.things, "made.2");
    console.log(`CAUSE ${label}: string at (${mm(s.p[0])}, ${mm(s.p[1])}, ${mm(s.p[2])}) moved ${mm(Math.hypot(s.p[0] - p0[0], s.p[1] - p0[1], s.p[2] - p0[2]))} mm, asleep ${s.asleep}, v (${s.v.map(mm).join(", ")}) mm/s, where ${s.where}${c ? `; cracker at (${mm(c.p[0])}, ${mm(c.p[1])}, ${mm(c.p[2])}), where ${c.where}, asleep ${c.asleep}, v (${c.v.map(mm).join(", ")}); outlines' gap ${mm(gapBetween(footprintOf(c), footprintOf(s)))} mm; middles ${mm(Math.hypot(c.p[0] - s.p[0], c.p[2] - s.p[2]))} mm apart seen from above; radiusOf string ${mm(radiusOf(s))}, cracker ${mm(radiusOf(c))}, their sum ${mm(radiusOf(s) + radiusOf(c))}` : ""}`);
  };
  say("before T");
  const all = world.things.list.map((t) => ({ t, p: t.p.slice(), asleep: t.asleep }));
  const near = world.things.list.filter((t) => t !== s && t.where === "table" && Math.hypot(t.p[0] - s.p[0], t.p[2] - s.p[2]) < 0.2);
  for (const t of near) console.log(`CAUSE near the string before T: ${t.id} (${t.kind}, flat ${kindOf(t.kind).flat}) at (${mm(t.p[0])}, ${mm(t.p[1])}, ${mm(t.p[2])}), radiusOf ${mm(radiusOf(t))}, middles ${mm(Math.hypot(t.p[0] - s.p[0], t.p[2] - s.p[2]))} mm apart, radii's sum ${mm(radiusOf(t) + radiusOf(s))}, outlines' gap ${mm(gapBetween(footprintOf(t), footprintOf(s)))} mm, asleep ${t.asleep}, top ${mm(t.p[1] + kindOf(t.kind).size[1] / 2)}`);
  world.shop.made = [{ id: "made.2", kind: "firecracker", count: 1, from: "bought.2" }];
  world.tick = tick;
  stepBought(world, tick, clock);
  say("after stepBought alone (the make's own placing)");
  world.shop.made = [];
  stepFreeThings(world.things, clock, tick);
  say("after stepFreeThings alone, once");
  for (const a of all) { const d = Math.hypot(a.t.p[0] - a.p[0], a.t.p[1] - a.p[1], a.t.p[2] - a.p[2]); if (d > 1e-7) console.log(`CAUSE moved in that one step: ${a.t.id} (${a.t.kind}) by ${mm(d)} mm (${mm(a.t.p[0] - a.p[0])}, ${mm(a.t.p[1] - a.p[1])}, ${mm(a.t.p[2] - a.p[2])}), asleep before ${a.asleep}`); }
  stepFreeThings(world.things, clock, tick + 1);
  say("after stepFreeThings a second time");
  console.log(`CAUSE kinds: string size ${kindOf("firecrackers").size.map(mm).join(" x ")}, flat ${kindOf("firecrackers").flat}, shape ${kindOf("firecrackers").shape}; cracker size ${kindOf("firecracker").size.map(mm).join(" x ")}, flat ${kindOf("firecracker").flat}, shape ${kindOf("firecracker").shape}`);
});
