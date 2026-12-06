// The whole-game join (kit/notes/whole_game_join.md; the lead's ruling B483 (1), Dec 5, 2026): no man draws a
// plain ball for a head on any tier. In the seated frame, on the rough tier and on the film tier, each of the
// three men's head mounts carries a shown mesh with a face's shapes (morph targets), no shown mesh under a mount
// is a three.js ball (`SphereGeometry`), and no shown mesh anywhere is named as a stand-in head.
// MEASURED before the men's heads joined (the join at ea485637): Vince's and Donnie's mounts fail this.
//
// Opens the page (headless Chromium), so the file is in the `browser` list of vite.config.ts.
import { describe, expect, it } from "vitest";
import { config } from "../src/core/config";
// @ts-expect-error plain JavaScript helper command
import { openPage } from "../tools/lib/page.mjs";

interface Head {
  /** The mount is in the scene, and it and every group above it are shown. */
  mount: boolean;
  /** Shown meshes under the mount. */
  meshes: string[];
  /** Triangles of the shown meshes under the mount. */
  triangles: number;
  /** Shown meshes under the mount that carry a face's shapes, with how many. */
  shaped: { mesh: string; shapes: number }[];
  /** Shown meshes under the mount whose geometry is a three.js ball. */
  balls: string[];
}
interface Seen {
  heads: Record<string, Head>;
  /** Every shown mesh of the scene named as a stand-in head. */
  standInHeads: string[];
}

const MOUNTS = { sal: "sal_head_mount", vince: "vince_head_mount", donnie: "donnie_head_mount" } as const;
const TAKE = "hand.before-draw";
const FRAME = 33;

const seated = async (tier: "rough" | "film"): Promise<Seen> => {
  const { page, close } = await openPage({ width: 320, height: 180, tier, seed: config.seed, query: { preset: TAKE } });
  try {
    return (await page.evaluate(
      async ({ seed, take, frame, mounts }: { seed: number; take: string; frame: number; mounts: Record<string, string> }) => {
        /* eslint-disable @typescript-eslint/no-explicit-any */
        const game = (window as any).vrPoker;
        const made = await game.makeTake({ preset: take, seed });
        await game.loadTake(made.text);
        game.still("room.v1", frame);
        let scene = (window as any).vrPokerWorld.lights.group;
        while (scene.parent) scene = scene.parent;
        const shown = (o: any): boolean => {
          for (let x = o; x; x = x.parent) if (!x.visible) return false;
          return true;
        };
        const seen: any = { heads: {}, standInHeads: [] };
        scene.traverse((o: any) => {
          if (o.isMesh && shown(o) && /stand-?in[_-]?head/i.test(o.name)) seen.standInHeads.push(o.name);
        });
        for (const [man, name] of Object.entries(mounts)) {
          const mount = scene.getObjectByName(name);
          const head: any = { mount: !!mount && shown(mount), meshes: [], triangles: 0, shaped: [], balls: [] };
          mount?.traverse((o: any) => {
            if (!o.isMesh || !shown(o)) return;
            head.meshes.push(o.name);
            const g = o.geometry;
            head.triangles += Math.floor((g.index ? g.index.count : g.attributes.position.count) / 3);
            const shapes = o.morphTargetInfluences?.length ?? 0;
            if (shapes > 0) head.shaped.push({ mesh: o.name, shapes });
            if (g.type === "SphereGeometry") head.balls.push(o.name);
          });
          seen.heads[man] = head;
        }
        return seen;
        /* eslint-enable @typescript-eslint/no-explicit-any */
      },
      { seed: config.seed, take: TAKE, frame: FRAME, mounts: MOUNTS },
    )) as Seen;
  } finally {
    await close();
  }
};

describe("the seated frame of the whole game: no man draws a plain ball for a head (B483)", () => {
  for (const tier of ["rough", "film"] as const) {
    it(`${tier}: each man's head mount carries a shown head with a face's shapes, and no ball`, async () => {
      const r = await seated(tier);
      for (const man of Object.keys(MOUNTS)) {
        const h = r.heads[man];
        console.log(`MEASURED ${tier}, ${TAKE} frame ${FRAME}, ${man}: ${h.meshes.length} shown meshes on the mount, ${h.triangles} triangles, with shapes: ${JSON.stringify(h.shaped)}, balls: ${JSON.stringify(h.balls)}`);
        expect(h.mount, `${man}'s head mount is in the seated frame and shown`).toBe(true);
        expect(h.shaped.length, `${man}: a shown mesh with a face's shapes hangs on the mount`).toBeGreaterThan(0);
        expect(h.balls, `${man}: no three.js ball hangs on the mount`).toEqual([]);
        expect(h.triangles, `${man}: the head is more than a plain shape`).toBeGreaterThan(1000);
      }
      expect(r.standInHeads, "no shown mesh is named as a stand-in head").toEqual([]);
    }, 180000);
  }
});
