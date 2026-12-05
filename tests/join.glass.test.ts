// The whole-game join (kit/notes/whole_game_join.md; the lead's ruling B356, Dec 4, 2026): on the rough tier
// no material drawn in the seated frame has three.js `transmission` above 0. A material that has it makes
// three.js draw every solid shape of the frame a second time, into a texture for that material to look
// through; MEASURED on the join 25262a5e, rough, room.v1, the one such material was Vince's glass
// (`vince.prop.glassWall`): 609,494 triangles in 437 draws with it, 395,954 in 288 without. Film keeps it.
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
  /** Vince's glass wall, when it is in the scene and shown. */
  glass: { transmission: number; transparent: boolean; opacity: number; depthWrite: boolean } | null;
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
        const seen: any = { meshes: 0, transmitting: [], glass: null, triangles: stats.perSample?.triangles ?? stats.triangles, calls: stats.perSample?.calls ?? stats.calls };
        scene.traverse((o: any) => {
          if (!o.isMesh) return;
          for (let x = o; x; x = x.parent) if (!x.visible) return;
          seen.meshes += 1;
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

describe("the seated frame of the whole game: three.js transmission by tier", () => {
  it("rough: no shown material has transmission above 0, and Vince's glass is there, see-through by its opacity", async () => {
    const r = await seated("rough");
    console.log(`MEASURED rough, ${TAKE} frame ${FRAME}, room.v1: ${r.meshes} shown meshes, ${r.transmitting.length} with transmission above 0; ${r.triangles} triangles in ${r.calls} draws; Vince's glass ${JSON.stringify(r.glass)}`);
    expect(r.meshes).toBeGreaterThan(50);
    expect(r.transmitting).toEqual([]);
    expect(r.glass, "Vince's built glass is in the seated frame").not.toBeNull();
    expect(r.glass).toMatchObject({ transmission: 0, transparent: true, depthWrite: false });
    expect(r.glass!.opacity).toBeGreaterThan(0);
    expect(r.glass!.opacity).toBeLessThan(1);
  }, 180000);

  it("film: Vince's glass still has transmission", async () => {
    const f = await seated("film");
    console.log(`MEASURED film, ${TAKE} frame ${FRAME}, room.v1: ${f.meshes} shown meshes, with transmission above 0: ${JSON.stringify(f.transmitting)}; ${f.triangles} triangles in ${f.calls} draws a sample`);
    expect(f.glass, "Vince's built glass is in the seated frame").not.toBeNull();
    expect(f.glass!.transmission).toBeGreaterThan(0);
    expect(f.transmitting.map((t) => t.mesh)).toContain(GLASS);
  }, 180000);
});
