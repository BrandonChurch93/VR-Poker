// LOADING & TIER SWITCHING OF THE BUILT VINCE (src/scenes/vince/built/index.ts).
// Mirrors tests/scene.sal.loading.test.ts (ruling B91: body GLBs ship at Look lock; stand-in head only until stop 1).
import { existsSync, readFileSync } from "node:fs";
import * as THREE from "three";
import { afterEach, describe, expect, it, vi } from "vitest";
import { config } from "../src/core/config";
import type { Ctx, Stage } from "../src/core/world";
import { builtState, builtVince, shippedFiles, type Drawer } from "../src/scenes/vince/built";
import { BUILT_FILES, BUILT_FILES_ON_MAIN } from "../src/scenes/vince/built/shipped";
import { KEPT, wearWorld, WORN } from "../src/scenes/vince/built/wear";
import { VINCE } from "../src/scenes/vince/character";
import { materialNumbers } from "../src/world/look";

const makeStage = (tier: Stage["tier"] = "film"): Stage =>
  ({
    tier,
    root: { add: () => { throw new Error("the stage was touched unexpectedly"); } },
  }) as unknown as Stage;

const ctx = { config } as unknown as Ctx;
const standInDrawer: Drawer = { draw: () => {} };

afterEach(() => void vi.unstubAllGlobals());

describe("loading the built Vince", () => {
  it("shipped.ts agrees with disk (B91, B480) and points at vince-body.{film,rough}.glb and vince-head.{film,rough}.glb", () => {
    const there = BUILT_FILES.filter((f) => existsSync(f));
    if (BUILT_FILES_ON_MAIN) expect(there).toEqual([...BUILT_FILES]);
    else expect(there).toEqual([]);
    expect(shippedFiles("/")).toEqual({ body: "/assets/men/vince-body", head: "/assets/men/vince-head" });
    for (const tier of ["film", "rough"] as const) {
      expect(BUILT_FILES).toContain(`public${shippedFiles("/").body}.${tier}.glb`);
      expect(BUILT_FILES).toContain(`public${shippedFiles("/").head}.${tier}.glb`);
    }
  });

  it.skipIf(BUILT_FILES_ON_MAIN)(
    "when BUILT_FILES_ON_MAIN is false, nothing is fetched and stand-in draws cleanly",
    async () => {
      const fetched: string[] = [];
      vi.stubGlobal("fetch", (url: unknown) => {
        fetched.push(String(url));
        return Promise.reject(new Error("unexpected fetch"));
      });
      let loads = 0;
      const calls: unknown[][] = [];
      const got = await builtVince({
        standIn: (...a) => (calls.push(a), standInDrawer),
        load: () => ((loads += 1), Promise.reject(new Error("never"))),
      })(VINCE, makeStage("film"), ctx);

      expect(got).toBe(standInDrawer);
      expect(calls).toHaveLength(1);
      expect(loads).toBe(0);
      expect(fetched).toEqual([]);
      expect(builtState().drawn).toBe("stand-in");
      expect(readFileSync("src/scenes/vince/index.ts", "utf8")).toContain(
        "makeManSystem(VINCE, { drawer: builtVince() })",
      );
    },
  );

  it("forwards stage.tier (film and rough) cleanly to loader and falls back to stand-in on 404", async () => {
    for (const tier of ["film", "rough"] as const) {
      const asked: Array<{ files: { body: string }; tier: Stage["tier"] }> = [];
      const got = await builtVince({
        files: { body: "/out/work/vince/vince-body" },
        site: "/",
        standIn: () => standInDrawer,
        load: (o) => {
          asked.push({ files: o.files, tier: o.tier });
          return Promise.reject(new Error(`404 vince-body.${tier}.glb`));
        },
      })(VINCE, makeStage(tier), ctx);

      expect(got).toBe(standInDrawer);
      expect(asked).toHaveLength(1);
      expect(asked[0]).toEqual({ files: { body: "/out/work/vince/vince-body" }, tier });
      expect(builtState().drawn).toBe("stand-in");
      expect(builtState().why).toContain(`404 vince-body.${tier}.glb`);
      expect(builtState().man).toBeNull();
    }
  });
});

describe("what the built Vince wears (wear.ts)", () => {
  it("maps every WORN slot to a valid config/look.json world material and never overlaps KEPT", () => {
    for (const [slot, worldMat] of Object.entries(WORN)) {
      expect(materialNumbers(worldMat), `${slot} -> ${worldMat}`).toBeDefined();
      expect(typeof materialNumbers(worldMat).colourA).toBe("string");
      expect(KEPT, slot).not.toContain(slot);
    }
    expect(WORN.vince_leather_jacket).toBe("leather");
    expect(WORN.vince_knit_turtleneck).toBe("knit");
    expect(WORN.vince_clay_skin).toBe("clay");
    expect(WORN.vince_clay_standin_head).toBe("clay");
  });

  it("wearWorld swaps WORN materials per tier and leaves KEPT materials intact", () => {
    const mk = (name: string) => new THREE.Mesh(new THREE.BufferGeometry(), Object.assign(new THREE.MeshStandardMaterial(), { name }));
    const root = new THREE.Group();
    const jacket = mk("vince_leather_jacket");
    const neck = mk("vince_knit_turtleneck");
    const head = mk("vince_clay_standin_head");
    const buckle = mk("vince_metal_buckle");
    root.add(jacket, neck, head, buckle);

    const tiersSeen: string[] = [];
    const res = wearWorld(root, "rough", (name, tier, opts) => {
      tiersSeen.push(`${name}:${tier}`);
      return Object.assign(new THREE.MeshBasicMaterial(), { name: opts.name });
    });

    expect(res.worn).toEqual({
      vince_leather_jacket: "leather",
      vince_knit_turtleneck: "knit",
      vince_clay_standin_head: "clay",
    });
    expect(res.kept).toEqual(["vince_metal_buckle"]);
    expect(res.neither).toEqual([]);
    expect(tiersSeen).toEqual(["leather:rough", "knit:rough", "clay:rough"]);
  });
});
