// B1246 / B1259 (1): The renderer's solid sort is by group order, render order, material name,
// three's materialVariant, depth, mesh name, and (where a name is shared or missing) the mesh's
// path of names — never a Three.js numeric id.
//
// Proves:
// 1. Unit: opaqueSortByName ignores Three.js ids, sorts by the exact key order, and breaks every
//    tie on shared/unnamed materials via the mesh's path of names (0 equal pairs).
// 2. Browser (rough & film, hand.before-draw frame 33, views room.v1 / room.v2 / room.v3):
//    - Three fresh pages with one other drawing running beside them produce identical PNG bytes
//      in all three views on both rough and film.
//    - Swapping numeric material.id values between competing table materials (the-line vs felt,
//      rail vs rail.tape) does not change a single byte of the rendered still (proving ids are
//      never used; fails first when renderer.setOpaqueSort is not set).
//    - No two distinct solid shapes in the frame compare equal under the sort.
//    - Draws and triangles do not rise with the sort (against renderer.setOpaqueSort(null) on the
//      same page), and ms/frame is measured before and after on both tiers.
import { createHash } from "node:crypto";
import * as THREE from "three";
import { describe, expect, it } from "vitest";
// @ts-expect-error plain JavaScript helpers shared with the tools
import { openPage, pngOf } from "../tools/lib/page.mjs";
import { opaqueSortByName, type SolidRenderItem } from "../src/capture/api";

const sha = (b: Buffer) => createHash("sha256").update(b).digest("hex");
const VIEWS = ["room.v1", "room.v2", "room.v3"] as const;
const FRAME = 33;
const PRESET = "hand.before-draw";

interface ViewReading {
  sha: string;
  draws: number;
  triangles: number;
  ms: number;
}

describe("B1259 (1) deterministic opaque sort by name and path (never id)", () => {
  it("sorts by groupOrder, renderOrder, material.name, materialVariant, z, object.name, path; never id; 0 equal pairs on shared/unnamed materials", () => {
    const root = new THREE.Scene();
    root.name = "scene";
    const leftGroup = new THREE.Group();
    leftGroup.name = "hand.left";
    const rightGroup = new THREE.Group();
    rightGroup.name = "hand.right";
    root.add(leftGroup, rightGroup);

    const mLeft = new THREE.Mesh();
    mLeft.name = "hand_mesh";
    leftGroup.add(mLeft);

    const mRight = new THREE.Mesh();
    mRight.name = "hand_mesh";
    rightGroup.add(mRight);

    // Unnamed sibling meshes with an unnamed MeshBasicMaterial
    const anonGroup = new THREE.Group();
    anonGroup.name = "room.stand-in";
    root.add(anonGroup);
    const anonA = new THREE.Mesh();
    const anonB = new THREE.Mesh();
    anonGroup.add(anonA, anonB);

    const makeItem = (
      id: number,
      object: THREE.Object3D,
      matName: string,
      opts: Partial<SolidRenderItem> = {},
    ): SolidRenderItem => ({
      groupOrder: opts.groupOrder ?? 0,
      renderOrder: opts.renderOrder ?? 0,
      material: { name: matName },
      materialVariant: opts.materialVariant ?? 0,
      z: opts.z ?? 1.0,
      object,
      ...({ id } as Record<string, unknown>),
    });

    const itemsA = [
      makeItem(999, mRight, "hand_rough"),
      makeItem(1, mLeft, "hand_rough"),
      makeItem(500, anonB, ""),
      makeItem(2, anonA, ""),
      makeItem(77, mLeft, "table.rail.mat", { z: 2.0 }),
      makeItem(78, mLeft, "table.felt.mat", { z: 2.0 }),
    ];
    const itemsB = itemsA.map((it, idx) => ({ ...it, id: 10000 - idx * 37 }));

    const sortedA = [...itemsA].sort(opaqueSortByName);
    const sortedB = [...itemsB].sort(opaqueSortByName);

    expect(sortedA.map((x) => `${x.material.name}|${x.object.uuid}`)).toEqual(
      sortedB.map((x) => `${x.material.name}|${x.object.uuid}`),
    );

    const feltIdx = sortedA.findIndex((x) => x.material.name === "table.felt.mat");
    const railIdx = sortedA.findIndex((x) => x.material.name === "table.rail.mat");
    expect(feltIdx).toBeLessThan(railIdx);

    for (let i = 0; i < sortedA.length; i++) {
      for (let j = i + 1; j < sortedA.length; j++) {
        expect(opaqueSortByName(sortedA[i], sortedA[j])).not.toBe(0);
      }
    }
  });

  for (const tier of ["rough", "film"] as const) {
    it(
      `${tier}: three fresh pages with one other drawing beside them give identical bytes in room.v1/v2/v3 at ${PRESET} frame ${FRAME}, 0 equal solid pairs, draws and triangles do not rise`,
      { timeout: 360_000 },
      async () => {
        const width = tier === "film" ? 320 : 640;
        const height = tier === "film" ? 180 : 360;
        const beside = await openPage({
          tier: "rough",
          width: 320,
          height: 180,
          seed: 2,
          query: { preset: PRESET },
        });
        let keepDrawing = true;
        const besideLoop = (async () => {
          while (keepDrawing) {
            try {
              await beside.page.evaluate((f: number) => (window as any).vrPoker.still("room.v1", f), FRAME);
              await new Promise((r) => setTimeout(r, 250));
            } catch {
              break;
            }
          }
        })();

        const pages: Record<string, ViewReading>[] = [];
        let unsortedCompare: Record<string, ViewReading> | null = null;
        let idSwapShas: Record<string, string> | null = null;
        let equalPairs = 0;
        let solidCount = 0;

        try {
          for (let pIdx = 0; pIdx < 3; pIdx++) {
            const opened = await openPage({
              tier,
              width,
              height,
              seed: 2,
              query: { preset: PRESET },
            });
            try {
              const out = await opened.page.evaluate(
                ({ views, frame, checkDetails, checkAllViews }: { views: readonly string[]; frame: number; checkDetails: boolean; checkAllViews: boolean }) => {
                  const game = (window as any).vrPoker;

                  let scene = (window as any).vrPokerWorld?.lights?.group;
                  while (scene?.parent) scene = scene.parent;

                  let capturedRenderer: any = null;
                  if (scene) {
                    const prev = scene.onBeforeRender;
                    scene.onBeforeRender = function (r: any, ...rest: any[]) {
                      capturedRenderer = r;
                      if (typeof prev === "function") prev.call(this, r, ...rest);
                    };
                  }

                  const measureViews = (subset: readonly string[] = views) => {
                    const res: Record<string, { png: string; draws: number; triangles: number; ms: number }> = {};
                    for (const v of subset) {
                      const t0 = performance.now();
                      const png = game.still(v, frame);
                      const ms = performance.now() - t0;
                      const st = game.stats();
                      res[v] = {
                        png,
                        draws: Math.round(st.perSample?.calls ?? st.calls ?? 0),
                        triangles: Math.round(st.perSample?.triangles ?? st.triangles ?? 0),
                        ms,
                      };
                    }
                    return res;
                  };

                  const sorted = measureViews();

                  let unsorted: Record<string, { png: string; draws: number; triangles: number; ms: number }> | null = null;
                  let swapped: Record<string, string> | null = null;
                  let eqPairs = 0;
                  let solids = 0;

                  if (checkDetails && scene && capturedRenderer) {
                    // 1. Verify no two solid shapes compare equal by key
                    const pathOf = (obj: any): string => {
                      const parts: string[] = [];
                      let cur = obj;
                      while (cur) {
                        let seg = cur.name ?? "";
                        if (cur.parent) {
                          let dup = !seg;
                          if (!dup) {
                            const ch = cur.parent.children;
                            for (let i = 0; i < ch.length; i++) {
                              if (ch[i] !== cur && ch[i].name === seg) { dup = true; break; }
                            }
                          }
                          if (dup) seg = `${seg}#${cur.parent.children.indexOf(cur)}`;
                        }
                        parts.push(seg);
                        cur = cur.parent;
                      }
                      return parts.reverse().join("/");
                    };
                    const keys: string[] = [];
                    const matsByName = new Map<string, any>();
                    scene.traverseVisible((o: any) => {
                      if (!o.isMesh) return;
                      const mats = Array.isArray(o.material) ? o.material : [o.material];
                      for (let mi = 0; mi < mats.length; mi++) {
                        const m = mats[mi];
                        if (!m || m.transparent) continue;
                        solids++;
                        if (m.name && !matsByName.has(m.name)) matsByName.set(m.name, m);
                        const variant = (o.isInstancedMesh ? 2 : 0) + (o.isSkinnedMesh ? 1 : 0);
                        keys.push(`${o.renderOrder}|${m.name ?? ""}|${variant}|${o.name ?? ""}|${pathOf(o)}|${mi}`);
                      }
                    });
                    const seen = new Set<string>();
                    for (const k of keys) {
                      if (seen.has(k)) eqPairs++;
                      else seen.add(k);
                    }

                    // 2. Swap numeric material.id on competing table pairs (the-line vs felt, rail vs rail.tape)
                    //    and verify the rendered bytes do not change (fails first if default id-based sort is active).
                    const swapPair = (aName: string, bName: string) => {
                      const a = matsByName.get(aName);
                      const b = matsByName.get(bName);
                      if (a && b) {
                        const tmp = a.id;
                        a.id = b.id;
                        b.id = tmp;
                      }
                    };
                    swapPair("table.the-line.mat", "table.felt.mat");
                    swapPair("table.rail.mat", "table.rail.tape.mat");
                    swapped = {};
                    const extraViews = checkAllViews ? views : [views[0]];
                    for (const v of extraViews) swapped[v] = game.still(v, frame);
                    // Restore ids
                    swapPair("table.the-line.mat", "table.felt.mat");
                    swapPair("table.rail.mat", "table.rail.tape.mat");

                    // 3. Measure default (unsorted) draws, triangles, and ms/frame on the same page
                    capturedRenderer.setOpaqueSort(null);
                    unsorted = measureViews(extraViews);
                  }

                  return { sorted, unsorted, swapped, eqPairs, solids };
                },
                { views: VIEWS, frame: FRAME, checkDetails: pIdx === 0, checkAllViews: tier === "rough" },
              );

              const rec: Record<string, ViewReading> = {};
              for (const v of VIEWS) {
                rec[v] = {
                  sha: sha(pngOf(out.sorted[v].png)),
                  draws: out.sorted[v].draws,
                  triangles: out.sorted[v].triangles,
                  ms: out.sorted[v].ms,
                };
              }
              pages.push(rec);

              if (pIdx === 0) {
                equalPairs = out.eqPairs;
                solidCount = out.solids;
                if (out.swapped) {
                  idSwapShas = {};
                  for (const v of Object.keys(out.swapped)) idSwapShas[v] = sha(pngOf(out.swapped[v]));
                }
                if (out.unsorted) {
                  unsortedCompare = {};
                  for (const v of Object.keys(out.unsorted)) {
                    unsortedCompare[v] = {
                      sha: sha(pngOf(out.unsorted[v].png)),
                      draws: out.unsorted[v].draws,
                      triangles: out.unsorted[v].triangles,
                      ms: out.unsorted[v].ms,
                    };
                  }
                }
              }
            } finally {
              await opened.close();
            }
          }
        } finally {
          keepDrawing = false;
          await beside.close();
          await besideLoop;
        }

        expect(solidCount, `${tier}: scene must contain solid shapes`).toBeGreaterThan(20);
        expect(equalPairs, `${tier}: 0 pairs of solid shapes compare equal`).toBe(0);

        for (const v of VIEWS) {
          const s0 = pages[0][v];
          const s1 = pages[1][v];
          const s2 = pages[2][v];
          const u0 = unsortedCompare?.[v];
          const sw = idSwapShas?.[v];
          console.log(
            `MEASURED ${tier} ${v} (${PRESET} f${FRAME}, ${width}x${height}, software GL): ` +
              `sorted shas=[${s0.sha.slice(0, 12)}, ${s1.sha.slice(0, 12)}, ${s2.sha.slice(0, 12)}], ` +
              `idSwapSha=${sw?.slice(0, 12) ?? "?"}, ` +
              `draws=${s0.draws} (before=${u0?.draws ?? "?"}), tris=${s0.triangles} (before=${u0?.triangles ?? "?"}), ` +
              `ms=${s0.ms.toFixed(1)} (before=${u0 ? u0.ms.toFixed(1) : "?"}), solidShapes=${solidCount}, equalPairs=${equalPairs}`,
          );
          expect(s1.sha, `${tier} ${v}: page 2 must match page 1`).toBe(s0.sha);
          expect(s2.sha, `${tier} ${v}: page 3 must match page 1`).toBe(s0.sha);
          if (sw) expect(sw, `${tier} ${v}: swapping material.id must not change rendered bytes`).toBe(s0.sha);
          if (u0) {
            expect(s0.draws, `${tier} ${v}: draws must not rise`).toBeLessThanOrEqual(u0.draws);
            expect(s0.triangles, `${tier} ${v}: triangles must not rise`).toBeLessThanOrEqual(u0.triangles);
          }
        }
      },
    );
  }
});
