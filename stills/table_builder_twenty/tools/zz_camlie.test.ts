// A reading tool of table_builder_twenty's, no bar (the lead's B5655 (1), case I): can a camera lie on its back,
// side or face at all? The table alone on the set table: a bought camera let go in the air 150 mm over a free
// place of the felt, turned each of seven ways, with and without a spin; read when it is at rest: how far its
// own up is from the world's up, and how its underside stands over the felt. Nothing but the read.
import { it } from "vitest";
import { clockNumbers, config } from "../src/core/config";
import { createRandom } from "../src/core/random";
import { emptyWorld, stillInputs, type Ctx } from "../src/core/world";
import { TABLE, kindOf, makeThing, qTurn, qUnit, system } from "../src/scenes/table";
it("camera lie", () => {
  const turns: [string, [number, number, number, number]][] = [
    ["upright", [0, 0, 0, 1]], ["on its back (90 about x)", [Math.SQRT1_2, 0, 0, Math.SQRT1_2]], ["on its face (-90 about x)", [-Math.SQRT1_2, 0, 0, Math.SQRT1_2]],
    ["on its side (90 about z)", [0, 0, Math.SQRT1_2, Math.SQRT1_2]], ["on its other side (-90 about z)", [0, 0, -Math.SQRT1_2, Math.SQRT1_2]], ["upside down (180 about x)", [1, 0, 0, 0]], ["45 about x", [Math.sin(Math.PI / 8), 0, 0, Math.cos(Math.PI / 8)]],
  ];
  for (const spin of [0, 6]) for (const [name, q] of turns) {
    const world = emptyWorld(config, config.seed);
    const ctx: Ctx = { config, random: createRandom(config.seed), clock: clockNumbers() };
    system.init(world, ctx);
    let tick = 0;
    const step = (n: number) => { for (let i = 0; i < n; i++, tick++) { world.tick = tick; system.step(world, stillInputs(tick, config), tick, ctx); world.shop.gone = []; world.shop.made = []; } };
    step(3);
    const cam = makeThing(world.things, "camera", [0.0, TABLE.feltY + 0.15, 0.2], { id: "bought.1", owner: "You", data: { bought: "bought.1", item: "camera" } });
    cam.q = qUnit(q); cam.where = "air"; cam.asleep = false; cam.v = [0, 0, 0]; cam.w = [spin, 0, spin / 2];
    let rest = -1;
    for (let i = 0; i < 600 && rest < 0; i++) { step(1); if (cam.where === "table" && cam.asleep) rest = tick; }
    const first = `first asleep on the table on tick ${rest} at (${(cam.p[0] * 1000).toFixed(1)}, ${(cam.p[2] * 1000).toFixed(1)}), middle ${((cam.p[1] - TABLE.feltY) * 1000).toFixed(2)} mm over the felt, on a way ${String(cam.data.path === true)}`;
    step(300);
    const under = world.things.list.filter((t) => t && t !== cam && t.where === "table" && Math.hypot(t.p[0] - cam.p[0], t.p[2] - cam.p[2]) < 0.06).map((t) => t.id);
    const up = qTurn(qUnit(cam.q), [0, 1, 0]);
    const off = (Math.acos(Math.max(-1, Math.min(1, up[1]))) * 180) / Math.PI;
    console.log(`LIE let go ${name}, spin ${spin} rad/s: ${first}; 300 ticks later: where ${cam.where}, asleep ${String(cam.asleep)}, things within 60 mm of its middle [${under.join(", ")}]; its own up ${off.toFixed(2)} degrees off the world's up; its middle ${((cam.p[1] - TABLE.feltY) * 1000).toFixed(2)} mm over the felt (half its height ${(kindOf("camera").size[1] * 500).toFixed(2)}); at (${(cam.p[0] * 1000).toFixed(1)}, ${(cam.p[2] * 1000).toFixed(1)})`);
  }
}, 120000);
