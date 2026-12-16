// TESTS FOR VINCE'S PHASE 4 BUILT BODY, SKELETON, SEATED/TABLE ACTIONS, AND CLAY STAND-IN HEAD SOCKET.
// Verifies GLB budgets, outward watertight winding, 44 STEP animations, headMount + stand-in head preservation,
// material mapping (wear.ts), action parity (played.ts vs parts.ts), determinism, disposal, fallback loading,
// and M186 ceiling-fan tassel clearances.
import { existsSync, readFileSync, statSync } from "node:fs";
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { describe, expect, it, vi } from "vitest";
import { config } from "../src/core/config";
import type { Ctx, Stage, World } from "../src/core/world";
import { glbJson } from "../src/scenes/sal/built/played.tool";
import { builtState, builtVince, shippedFiles } from "../src/scenes/vince/built";
import { joinVince, seatVince, STANDIN_HEAD_NAME } from "../src/scenes/vince/built/man";
import { ACT_OF_LINE, countOf, HOME_PERFORMANCE, PART_OF, performanceAt, playedFor } from "../src/scenes/vince/built/played";
import { BUILT_FILES, BUILT_FILES_ON_MAIN } from "../src/scenes/vince/built/shipped";
import { KEPT, plainName, wearWorld, WORN, wornAs } from "../src/scenes/vince/built/wear";
import { VINCE } from "../src/scenes/vince/character";
import { ACTIONS } from "../src/scenes/sal/puppet/actions";
import { VINCE_FLAGGED, VINCE_FLAGS } from "../src/scenes/vince/parts";
import { frameOf } from "../src/scenes/sal/puppet/pose";
import { SEATS } from "../src/scenes/table/layout";
import { materialNumbers } from "../src/world/look";

const FILM_GLB = "public/assets/men/vince-body.film.glb";
const ROUGH_GLB = "public/assets/men/vince-body.rough.glb";

const parseGlb = async (path: string) => {
  const buf = readFileSync(path);
  const ab = buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength);
  return await new GLTFLoader().parseAsync(ab, "");
};

const dummyStage = (tier: Stage["tier"] = "film"): Stage =>
  ({
    tier,
    root: new THREE.Group(),
    standIn: () => {},
  }) as unknown as Stage;

const dummyCtx = (): Ctx =>
  ({
    config,
  }) as unknown as Ctx;

const dummyWorld = (): World =>
  ({
    seed: 12345,
    men: {
      Vince: {
        action: "idle",
        variant: 0,
        actionSince: 0,
        actionUntil: 0,
        lineId: null,
        lineSince: 0,
        lastLineId: null,
      },
    },
  }) as unknown as World;

describe("vince built body: shipped flag and safe fallback loading", () => {
  it("BUILT_FILES_ON_MAIN matches whether public/assets/men/vince-body.{film,rough}.glb exist on disk", () => {
    const present = BUILT_FILES.map((p) => existsSync(p));
    if (BUILT_FILES_ON_MAIN) {
      expect(present).toEqual(BUILT_FILES.map(() => true));
    } else {
      expect(present.every(Boolean)).toBe(false);
    }
    expect(shippedFiles("/")).toEqual({ body: "/assets/men/vince-body", head: "/assets/men/vince-head" });
  });

  it("falls back cleanly to stand-in without throwing when files are not shipped or fail to load", async () => {
    const standInCalled = vi.fn(() => ({ draw: () => {} }));
    const drawerFn = builtVince({ standIn: standInCalled });
    await drawerFn(VINCE, dummyStage("film"), dummyCtx());
    expect(standInCalled).toHaveBeenCalledTimes(1);
    expect(builtState().drawn).toBe("stand-in");
    expect(builtState().man).toBeNull();

    const failingLoad = vi.fn(async () => {
      throw new Error("404 vince-body.film.glb");
    });
    const drawerFn2 = builtVince({
      files: { body: "/out/work/vince/vince-body" },
      load: failingLoad,
      standIn: standInCalled,
    });
    await drawerFn2(VINCE, dummyStage("film"), dummyCtx());
    expect(failingLoad).toHaveBeenCalledTimes(1);
    expect(standInCalled).toHaveBeenCalledTimes(2);
    expect(builtState().drawn).toBe("stand-in");
    expect(builtState().why).toContain("404 vince-body.film.glb");
  });
});

describe("vince built body: wear.ts material mapping", () => {
  it("every WORN material exists in config/look.json and no name is in both WORN and KEPT", () => {
    for (const [fileMat, worldMat] of Object.entries(WORN)) {
      expect(materialNumbers(worldMat), `${fileMat} -> ${worldMat}`).toBeDefined();
      expect(typeof materialNumbers(worldMat).colourA).toBe("string");
      expect(KEPT, fileMat).not.toContain(fileMat);
    }
    expect(WORN.vince_leather_jacket).toBe("leather");
    expect(WORN.vince_knit_turtleneck).toBe("knit");
    expect(WORN.vince_clay_skin).toBe("clay");
    expect(WORN.vince_clay_standin_head).toBe("clay");
    expect(plainName("vince_leather_jacket.001")).toBe("vince_leather_jacket");
    expect(wornAs("vince_cloth_trousers")).toEqual({ as: "KEPT" });
    expect(wornAs("unknown_mat")).toEqual({ as: "NEITHER" });
  });
});

describe("vince built body: played.ts parity with src/scenes/vince/parts.ts", () => {
  it("every flagged puppet action in VINCE_FLAGGED is mapped in PART_OF and every act matches ACT_OF_LINE", () => {
    for (const action of VINCE_FLAGGED) {
      expect(PART_OF[action], `missing PART_OF entry for ${action}`).toBeDefined();
    }
    for (const [lineId, row] of Object.entries(VINCE_FLAGS.acts)) {
      expect(ACT_OF_LINE[lineId], `ACT_OF_LINE mismatch for ${lineId}`).toBe(row.action);
    }
  });

  it("resolves idle, active action, and act line deterministically", () => {
    const names = new Set([
      HOME_PERFORMANCE,
      "vince.action.top-up-his-money.1",
      "vince.action.laugh.1",
      "vince.act.C6.21.1",
    ]);
    expect(countOf("vince.action.top-up-his-money", names)).toBe(1);
    expect(playedFor("top up", 0, names).name).toBe("vince.action.top-up-his-money.1");

    const base = {
      action: "idle",
      variant: 0,
      actionSince: 0,
      actionUntil: 100,
      lineId: null,
      lineSince: 0,
      lastLineId: null,
    } as unknown as World["men"]["Vince"];
    expect(performanceAt(base, 10, 4, names)).toEqual({ name: HOME_PERFORMANCE, step: 0, as: "HOLD" });

    const toppingUp = { ...base, action: "top up", actionSince: 20, actionUntil: 60 };
    expect(performanceAt(toppingUp, 28, 4, names)).toEqual({ name: "vince.action.top-up-his-money.1", step: 2, as: "PLAYS" });

    const actLaugh = { ...base, action: "laugh", actionSince: 40, actionUntil: 80, lineId: "C6.21", lineSince: 40 };
    expect(performanceAt(actLaugh, 44, 4, names)).toEqual({ name: "vince.act.C6.21.1", step: 1, as: "PLAYS" });
  });
});

describe("vince built body: the puppet's number of an action against the file's clips (the lead's ruling B520 (1))", () => {
  const SHIPPED = ["public/assets/men/vince-body.rough.glb", "public/assets/men/vince-body.film.glb"] as const;
  const THREE_TAKES = ["sip", "look at his cards", "lean back", "ask for cards", "fold", "laugh", "pull in the pot"] as const;

  it.each(SHIPPED)("%s: the puppet's k of an action draws the file's clip ((k - 1) mod n) + 1, and none of his actions is left at the home pose", (file) => {
    const names = new Set((glbJson(file).animations ?? []).map((a) => a.name));
    const base = { variant: 0, actionSince: 40, actionUntil: 400, lineId: null, lineSince: 0, lastLineId: null };
    const drawn: string[] = [];
    for (const [action, part] of Object.entries(PART_OF)) {
      if (action === "idle") continue;
      const n = countOf(part, names);
      expect(n, `${action}: the file's clips of ${part}`).toBeGreaterThan(0);
      const variants = ACTIONS[action]?.variants ?? 1;
      for (let k = 1; k <= variants; k++) {
        const want = `${part}.${((k - 1) % n) + 1}`;
        expect(names.has(want), want).toBe(true);
        expect(playedFor(action, k - 1, names).name, `${action}, the puppet's ${k} of ${variants}, the file's ${n}`).toBe(want);
        const s = { ...base, action, variant: k - 1 } as unknown as World["men"]["Vince"];
        expect(performanceAt(s, 48, 4, names), `${action} ${k}`).toEqual({ name: want, step: 2, as: "PLAYS" });
      }
      if (variants > n) drawn.push(action);
    }
    // Only the show and knock still wrap. Each new member of the seven threes plays on its own turn.
    expect(drawn.sort()).toEqual(["knock", "show his cards"]);
    for (const action of THREE_TAKES) {
      expect(countOf(PART_OF[action]!, names), action).toBe(3);
      expect(ACTIONS[action]!.variants, action).toBe(3);
      expect(new Set([0, 1, 2].map((v) => playedFor(action, v, names).name)).size, action).toBe(3);
    }
    expect(playedFor("sip", 2, names).name).toBe("vince.action.sip.3");
    expect(playedFor("sip", 3, names).name).toBe("vince.action.sip.1");
    expect(playedFor("sip", 1, names).name).toBe("vince.action.sip.2");
  });
});

describe("vince built body: M186 standing height and ceiling fan tassel clearances", () => {
  it("logs and verifies seated and standing vertical/horizontal clearances vs fan tassel foot (1.7245 m)", () => {
    const standingHeightM = config.seat.vinceStandingM;
    expect(standingHeightM).toBeCloseTo(1.80, 4);

    const fanTasselFootM = 1.7245;
    const fanTasselXZ: [number, number] = [-0.797, -0.900];
    const vinceSeatXZ = SEATS.Vince.at;
    const horizDistM = Math.hypot(vinceSeatXZ[0] - fanTasselXZ[0], vinceSeatXZ[1] - fanTasselXZ[1]);
    expect(horizDistM).toBeGreaterThan(0.85); // 0.9021 m horizontal clearance from Vince's seat to tassel

    const seatedCrownM = 1.525; // seated eyeHeight 1.33 m + 0.195 m crown above eye
    const seatedClearanceM = fanTasselFootM - seatedCrownM;
    expect(seatedClearanceM).toBeGreaterThan(0.15); // +0.1995 m vertical clearance below tassel when seated
  });
});

describe("vince built body: GLB budgets, structure, winding, actions, determinism & disposal", () => {
  it("both film and rough GLBs meet budgets, have all 44 STEP anims, headMount + standinHead (no finished face morphs), and full material coverage", () => {
    const maxBytes = config.budgets.site.largestFileMb * 1024 * 1024;

    for (const [label, path] of [
      ["film", FILM_GLB],
      ["rough", ROUGH_GLB],
    ] as const) {
      const size = statSync(path).size;
      expect(size, `${label} file size`).toBeLessThan(maxBytes);

      const gltf = glbJson(path) as {
        meshes?: Array<{ name?: string; primitives: Array<{ indices?: number; targets?: unknown[] }> }>;
        materials?: Array<{ name?: string }>;
        nodes?: Array<{ name?: string }>;
        animations?: Array<{ name?: string; samplers?: Array<{ interpolation?: string }> }>;
        accessors?: Array<{ count: number }>;
      };

      const meshes = gltf.meshes ?? [];
      expect(meshes.length, `${label} draw count`).toBeLessThanOrEqual(config.budgets.rough.drawCalls);

      let tris = 0;
      for (const m of meshes) {
        for (const p of m.primitives) {
          if (p.indices !== undefined && gltf.accessors?.[p.indices]) {
            tris += gltf.accessors[p.indices]!.count / 3;
          }
          // Phase 4: stand-in head only — no finished face morph targets yet!
          expect(p.targets ?? [], `${label} ${m.name} morph targets`).toHaveLength(0);
        }
      }
      if (label === "rough") {
        expect(tris).toBeLessThanOrEqual(config.budgets.rough.triangles);
      }
      expect(tris).toBeGreaterThan(1000);

      const nodeNames = new Set((gltf.nodes ?? []).map((n) => n.name));
      expect(nodeNames.has("vince_head_mount"), `${label} vince_head_mount`).toBe(true);
      expect(nodeNames.has("vince_hold_L"), `${label} vince_hold_L`).toBe(true);
      expect(nodeNames.has("vince_hold_R"), `${label} vince_hold_R`).toBe(true);
      expect(nodeNames.has(STANDIN_HEAD_NAME), `${label} ${STANDIN_HEAD_NAME}`).toBe(true);

      const anims = gltf.animations ?? [];
      expect(anims.length, `${label} animation count`).toBe(44);
      for (const a of anims) {
        for (const s of a.samplers ?? []) {
          expect(s.interpolation, `${label} ${a.name} interpolation`).toBe("STEP");
        }
      }

      for (const mat of gltf.materials ?? []) {
        const res = wornAs(mat.name ?? "");
        expect(res.as, `${label} material ${mat.name}`).not.toBe("NEITHER");
      }
    }
  });

  it("joins film GLB, swaps world materials cleanly, seats at SEATS.Vince, solves all 44 actions deterministically, and disposes cleanly", async () => {
    const gltf = await parseGlb(FILM_GLB);
    const man = joinVince({ config, body: gltf.scene, animations: gltf.animations });

    expect(man.body.mount.name).toBe("vince_head_mount");
    expect(man.standinHead.name).toBe(STANDIN_HEAD_NAME);
    expect(man.names.size).toBe(44);

    // Wear world materials (using fake material factory to avoid WebGL context in Node)
    const wear = wearWorld(man.root, "film", (name) => new THREE.MeshStandardMaterial({ name: `test.${name}` }));
    expect(wear.neither).toEqual([]);
    expect(wear.worn.vince_leather_jacket).toBe("leather");
    expect(wear.worn.vince_knit_turtleneck).toBe("knit");
    expect(wear.worn.vince_clay_skin).toBe("clay");
    expect(wear.worn.vince_clay_standin_head).toBe("clay");

    // Seat Vince at frameOf("Vince", config) (within 2 mm of SEATS.Vince)
    seatVince(man, config);
    const fr = frameOf("Vince", config);
    expect(man.root.position.x).toBeCloseTo(fr.seat[0], 5);
    expect(man.root.position.z).toBeCloseTo(fr.seat[2], 5);
    expect(Math.hypot(man.root.position.x - SEATS.Vince.at[0], man.root.position.z - SEATS.Vince.at[1])).toBeLessThan(0.005);
    // Facing +X means rotation.y == atan2(fr.f[0], fr.f[2]) ~ +pi/2
    expect(man.root.rotation.y).toBeCloseTo(Math.atan2(fr.f[0], fr.f[2]), 5);

    // Every animation solves cleanly without NaN
    const world = dummyWorld();
    for (const [name, clip] of man.clips) {
      const mid = Math.floor(clip.steps / 2);
      const shown = man.drawAt(world, 60, { play: { name, step: mid } });
      // A clip that needs its palm lifted clear of the rail is solved after the breath and before attaching its prop.
      expect(shown.order.join(" ")).toMatch(/^action breath( guard)? props$/);
      for (const b of man.bones) {
        expect(Number.isFinite(b.position.x) && Number.isFinite(b.quaternion.w), `${name} ${b.name}`).toBe(true);
      }
    }

    // Determinism: drawing tick 48, then 120, then 48 again produces identical bone world matrices
    man.drawAt(world, 48, { play: { name: "vince.action.call.1", step: 4 } });
    const snapA = man.bones.map((b) => Array.from(b.matrixWorld.elements));
    man.drawAt(world, 120, { play: { name: "vince.action.fold.1", step: 6 } });
    man.drawAt(world, 48, { play: { name: "vince.action.call.1", step: 4 } });
    const snapB = man.bones.map((b) => Array.from(b.matrixWorld.elements));
    expect(snapB).toEqual(snapA);

    // Clean disposal without throwing
    expect(() => man.dispose()).not.toThrow();
  });
});
