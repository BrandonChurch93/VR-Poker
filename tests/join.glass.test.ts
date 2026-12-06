// The whole-game join (kit/notes/whole_game_join.md; the lead's ruling B356, Dec 4, 2026): on the rough tier
// no material drawn in the seated frame has three.js `transmission` above 0. A material that has it makes
// three.js draw every solid shape of the frame a second time, into a texture for that material to look
// through; MEASURED on the join 25262a5e, rough, room.v1, the one such material was Vince's glass
// (`vince.prop.glassWall`): 609,494 triangles in 437 draws with it, 395,954 in 288 without. Film kept it.
//
// Since the lead's rulings B510 and B621 (Dec 5, 2026: one glass at each place, the table's) Vince's scene builds
// no glass of its own on either tier, so `vince.prop.glassWall` is in no frame of the game; the four glasses of
// the seated frame are rows of the table's one mesh `every glass`. What was asked of his glass on the rough tier
// is asked of every shown material as before; on film the test says what, if anything, still has transmission.
//
// Opens the page (headless Chromium), so the file is in the `browser` list of vite.config.ts.
import { describe, expect, it } from "vitest";
import { config } from "../src/core/config";
// @ts-expect-error plain JavaScript helper command
import { openPage } from "../tools/lib/page.mjs";

interface Seen {
  /** Meshes of the scene that are shown (they and every group above them). */
  meshes: number;
  /** Every shown mesh with a material whose `transmission` is above 0. */
  transmitting: { mesh: string; material: string; transmission: number }[];
  /** Vince's own glass wall, when it is in the scene and shown (B510: it is not). */
  glass: { transmission: number; transparent: boolean; opacity: number; depthWrite: boolean } | null;
  /** The rows of the table's shown mesh `every glass`: the things it draws, by id. */
  tableGlasses: string[];
  triangles: number;
  calls: number;
}

const GLASS = "vince.prop.glassWall";
const TAKE = "hand.before-draw";
const FRAME = 33;

const seated = async (tier: "rough" | "film"): Promise<Seen> => {
  const { page, close } = await openPage({ width: 320, height: 180, tier, seed: config.seed, query: { preset: TAKE } });
  try {
    return (await page.evaluate(
      async ({ seed, take, frame, glassName }: { seed: number; take: string; frame: number; glassName: string }) => {
        /* eslint-disable @typescript-eslint/no-explicit-any */
        const game = (window as any).vrPoker;
        const made = await game.makeTake({ preset: take, seed });
        await game.loadTake(made.text);
        game.still("room.v1", frame);
        const stats = game.stats();
        let scene = (window as any).vrPokerWorld.lights.group;
        while (scene.parent) scene = scene.parent;
        const seen: any = { meshes: 0, transmitting: [], glass: null, tableGlasses: [], triangles: stats.perSample?.triangles ?? stats.triangles, calls: stats.perSample?.calls ?? stats.calls };
        scene.traverse((o: any) => {
          if (!o.isMesh) return;
          for (let x = o; x; x = x.parent) if (!x.visible) return;
          seen.meshes += 1;
          if (o.isInstancedMesh && o.name === "every glass") seen.tableGlasses = (o.userData.rows as string[]).slice(0, o.count);
          for (const m of Array.isArray(o.material) ? o.material : [o.material]) {
            if (!m) continue;
            if (typeof m.transmission === "number" && m.transmission > 0) seen.transmitting.push({ mesh: o.name, material: m.name, transmission: m.transmission });
            if (o.name === glassName) seen.glass = { transmission: m.transmission, transparent: m.transparent, opacity: m.opacity, depthWrite: m.depthWrite };
          }
        });
        return seen;
        /* eslint-enable @typescript-eslint/no-explicit-any */
      },
      { seed: config.seed, take: TAKE, frame: FRAME, glassName: GLASS },
    )) as Seen;
  } finally {
    await close();
  }
};

const PLACES = ["glass.Donnie", "glass.Sal", "glass.Vince", "glass.You"];

describe("the seated frame of the whole game: three.js transmission by tier", () => {
  it("rough: no shown material has transmission above 0; Vince has no glass of his own and the table draws one at each place", async () => {
    const r = await seated("rough");
    console.log(`MEASURED rough, ${TAKE} frame ${FRAME}, room.v1: ${r.meshes} shown meshes, ${r.transmitting.length} with transmission above 0; ${r.triangles} triangles in ${r.calls} draws; Vince's own glass ${JSON.stringify(r.glass)}; the table's glasses ${JSON.stringify(r.tableGlasses)}`);
    expect(r.meshes).toBeGreaterThan(50);
    expect(r.transmitting).toEqual([]);
    expect(r.glass, "Vince's own glass is not in the seated frame (B510)").toBeNull();
    expect(r.tableGlasses.filter((id) => PLACES.includes(id)).sort()).toEqual(PLACES);
  }, 180000);

  it("film: Vince has no glass of his own and the table draws one at each place", async () => {
    const f = await seated("film");
    console.log(`MEASURED film, ${TAKE} frame ${FRAME}, room.v1: ${f.meshes} shown meshes, with transmission above 0: ${JSON.stringify(f.transmitting)}; ${f.triangles} triangles in ${f.calls} draws a sample; the table's glasses ${JSON.stringify(f.tableGlasses)}`);
    expect(f.glass, "Vince's own glass is not in the seated frame (B510)").toBeNull();
    expect(f.transmitting.map((t) => t.mesh)).not.toContain(GLASS);
    expect(f.tableGlasses.filter((id) => PLACES.includes(id)).sort()).toEqual(PLACES);
  }, 180000);
});
