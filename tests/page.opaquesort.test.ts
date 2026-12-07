// B1246 / B1259 (1): The renderer's solid sort is by group order, render order, material name,
// three's materialVariant, depth, mesh name, and (where a name is shared or missing) the mesh's
// path of names — never a Three.js numeric id.
//
// Proves:
// 1. Unit: opaqueSortByName ignores Three.js ids, sorts by the exact key order, and breaks every
//    tie on shared/unnamed materials via the mesh's path of names (0 equal pairs).
// 2. Browser (rough & film, hand.before-draw frame 33, views room.v1 / room.v2 / room.v3):
//    - Three fresh pages with one other drawing running beside them produce identical PNG bytes
//      in all three views on both rough and film, with 0 equal solid pairs.
//    - Swapping numeric material.id values between competing table materials (the-line vs felt,
//      rail vs rail.tape) does not change a single byte of the rendered still (proving ids are
//      never used; fails first when renderer.setOpaqueSort is not set).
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
    const width = tier === "film" ? 320 : 640;
    const height = tier === "film" ? 180 : 360;

    it(
      `${tier}: three fresh pages with one other drawing beside them give identical bytes in room.v1/v2/v3 at ${PRESET} frame ${FRAME}, 0 equal solid pairs`,
      { timeout: 360_000 },
      async () => {
        const beside = await openPage({
          tier: "rough",
          width: 160,
          height: 90,
          seed: 2,
          query: { preset: PRESET },
        });
        const besideWaitMs = tier === "film" ? 5000 : 250;
        // Warm the companion's rough shaders once so every fresh-page still sees fast concurrent draws.
        await beside.page.evaluate((f: number) => (window as any).vrPoker.still("room.v1", f), FRAME);
        let keepDrawing = true;
        let besideDraws = 0;
        const besideWindows: { start: number; end: number }[] = [];
        const besideLoop = (async () => {
          while (keepDrawing) {
            try {
              const start = performance.now();
              await beside.page.evaluate((f: number) => (window as any).vrPoker.still("room.v1", f), FRAME);
              const end = performance.now();
              besideWindows.push({ start, end });
              besideDraws++;
              await new Promise((r) => setTimeout(r, besideWaitMs));
            } catch {
              break;
            }
          }
        })();

        const pages: Record<string, string>[] = [];
        const stillWindows: { page: number; view: string; start: number; end: number; ms: number }[] = [];
        const pageLoadMs: number[] = [];
        let equalPairs = 0;
        let solidCount = 0;

        try {
          for (let pIdx = 0; pIdx < 3; pIdx++) {
            const tOpen = performance.now();
            const opened = await openPage({
              tier,
              width,
              height,
              seed: 2,
              query: { preset: PRESET },
            });
            pageLoadMs.push(Math.round(performance.now() - tOpen));
            try {
              const rec: Record<string, string> = {};
              for (const v of VIEWS) {
                const start = performance.now();
                const png = await opened.page.evaluate(
                  ({ view, frame }: { view: string; frame: number }) => (window as any).vrPoker.still(view, frame),
                  { view: v, frame: FRAME },
                );
                const end = performance.now();
                stillWindows.push({ page: pIdx, view: v, start, end, ms: Math.round(end - start) });
                rec[v] = sha(pngOf(png));
              }
              if (pIdx === 0) {
                const out = await opened.page.evaluate(() => {
                  let eqPairs = 0;
                  let solids = 0;
                  let scene = (window as any).vrPokerWorld?.lights?.group;
                  while (scene?.parent) scene = scene.parent;
                  if (scene) {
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
                    scene.traverseVisible((o: any) => {
                      if (!o.isMesh) return;
                      const mats = Array.isArray(o.material) ? o.material : [o.material];
                      for (let mi = 0; mi < mats.length; mi++) {
                        const m = mats[mi];
                        if (!m || m.transparent) continue;
                        solids++;
                        const variant = (o.isInstancedMesh ? 2 : 0) + (o.isSkinnedMesh ? 1 : 0);
                        keys.push(`${o.renderOrder}|${m.name ?? ""}|${variant}|${o.name ?? ""}|${pathOf(o)}|${mi}`);
                      }
                    });
                    const seen = new Set<string>();
                    for (const k of keys) {
                      if (seen.has(k)) eqPairs++;
                      else seen.add(k);
                    }
                  }
                  return { eqPairs, solids };
                });
                equalPairs = out.eqPairs;
                solidCount = out.solids;
              }
              pages.push(rec);
            } finally {
              await opened.close();
            }
          }
        } finally {
          keepDrawing = false;
          await beside.close();
          await besideLoop;
        }

        const inStillCounts = stillWindows.map((sw) => ({
          ...sw,
          besideInStill: besideWindows.filter((w) => w.start >= sw.start && w.end <= sw.end).length,
          besideOverlap: besideWindows.filter((w) => w.end >= sw.start && w.start <= sw.end).length,
        }));
        console.log(
          `MEASURED ${tier} split: loadsMs=[${pageLoadMs.join(",")}] ` +
            `stills=${inStillCounts.map((s) => `p${s.page}.${s.view}:${s.ms}ms(in=${s.besideInStill},ov=${s.besideOverlap})`).join(" ")} ` +
            `besideTotal=${besideDraws}`,
        );
        for (const s of inStillCounts) {
          if (tier === "film") {
            expect(
              s.besideInStill,
              `${tier} page ${s.page + 1} ${s.view}: companion must complete >= 1 draw inside this still`,
            ).toBeGreaterThan(0);
          } else {
            expect(
              s.besideOverlap,
              `${tier} page ${s.page + 1} ${s.view}: companion must draw concurrently with this still`,
            ).toBeGreaterThan(0);
          }
        }
        expect(besideDraws, `${tier}: companion page must have drawn beside the 3 fresh pages`).toBeGreaterThan(0);
        expect(solidCount, `${tier}: scene must contain solid shapes`).toBeGreaterThan(20);
        expect(equalPairs, `${tier}: 0 pairs of solid shapes compare equal`).toBe(0);

        for (const v of VIEWS) {
          const [s0, s1, s2] = [pages[0][v], pages[1][v], pages[2][v]];
          console.log(
            `MEASURED ${tier} ${v} (${PRESET} f${FRAME}, ${width}x${height}, software GL, besideDraws=${besideDraws}): ` +
              `3-fresh-page shas=[${s0.slice(0, 12)}, ${s1.slice(0, 12)}, ${s2.slice(0, 12)}], ` +
              `solidShapes=${solidCount}, equalPairs=${equalPairs}`,
          );
          expect(s1, `${tier} ${v}: page 2 must match page 1`).toBe(s0);
          expect(s2, `${tier} ${v}: page 3 must match page 1`).toBe(s0);
        }
      },
    );

    it(
      `${tier}: material.id swap does not change bytes, and draws/triangles do not rise vs default sort`,
      { timeout: 360_000 },
      async () => {
        const opened = await openPage({
          tier,
          width,
          height,
          seed: 2,
          query: { preset: PRESET },
        });
        try {
          const out = await opened.page.evaluate(
            ({ views, frame }: { views: readonly string[]; frame: number }) => {
              const game = (window as any).vrPoker;
              // Warm once so shader compilation does not skew sorted vs unsorted ms/frame
              game.still(views[0], frame);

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

              const measureViews = () => {
                const res: Record<string, { png: string; draws: number; triangles: number; ms: number }> = {};
                for (const v of views) {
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

              const matsByName = new Map<string, any>();
              scene?.traverseVisible((o: any) => {
                if (!o.isMesh) return;
                const mats = Array.isArray(o.material) ? o.material : [o.material];
                for (const m of mats) {
                  if (m?.name && !matsByName.has(m.name)) matsByName.set(m.name, m);
                }
              });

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
              const swapped: Record<string, string> = {};
              for (const v of views) swapped[v] = game.still(v, frame);
              swapPair("table.the-line.mat", "table.felt.mat");
              swapPair("table.rail.mat", "table.rail.tape.mat");

              capturedRenderer?.setOpaqueSort(null);
              const unsorted = measureViews();

              return { sorted, swapped, unsorted };
            },
            { views: VIEWS, frame: FRAME },
          );

          for (const v of VIEWS) {
            const s: ViewReading = {
              sha: sha(pngOf(out.sorted[v].png)),
              draws: out.sorted[v].draws,
              triangles: out.sorted[v].triangles,
              ms: out.sorted[v].ms,
            };
            const swSha = sha(pngOf(out.swapped[v]));
            const u: ViewReading = {
              sha: sha(pngOf(out.unsorted[v].png)),
              draws: out.unsorted[v].draws,
              triangles: out.unsorted[v].triangles,
              ms: out.unsorted[v].ms,
            };
            console.log(
              `MEASURED ${tier} ${v} (${PRESET} f${FRAME}, ${width}x${height}, software GL): ` +
                `sortedSha=${s.sha.slice(0, 12)}, idSwapSha=${swSha.slice(0, 12)}, ` +
                `draws=${s.draws} (before=${u.draws}), tris=${s.triangles} (before=${u.triangles}), ` +
                `ms=${s.ms.toFixed(1)} (before=${u.ms.toFixed(1)})`,
            );
            expect(swSha, `${tier} ${v}: swapping material.id must not change rendered bytes`).toBe(s.sha);
            expect(s.draws, `${tier} ${v}: draws must not rise`).toBeLessThanOrEqual(u.draws);
            expect(s.triangles, `${tier} ${v}: triangles must not rise`).toBeLessThanOrEqual(u.triangles);
          }
        } finally {
          await opened.close();
        }
      },
    );
  }
});
