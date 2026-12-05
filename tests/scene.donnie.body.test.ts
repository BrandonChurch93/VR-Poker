import { existsSync, readFileSync, statSync } from "node:fs";
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { describe, expect, it } from "vitest";
import { config } from "../src/core/config";
import { emptyWorld } from "../src/core/world";
import { DONNIE } from "../src/scenes/donnie/character";
import { DONNIE_FLAGGED } from "../src/scenes/donnie/parts";
import { builtDonnie, builtDonnieState, shippedDonnieFiles } from "../src/scenes/donnie/built";
import { joinDonnie, seatDonnie, STANDIN_HEAD_NODE } from "../src/scenes/donnie/built/man";
import { ACT_OF_LINE, HOME_PERFORMANCE, PART_OF, actFor, performanceAt, playedFor } from "../src/scenes/donnie/built/played";
import { BODY_FILES, BODY_FILES_ON_MAIN, HEAD_FILES, HEAD_FILES_ON_MAIN } from "../src/scenes/donnie/built/shipped";
import { KEPT, WORN, wearWorld, wornAs } from "../src/scenes/donnie/built/wear";
import { materialNumbers } from "../src/world/look";

interface GlbParsed {
  json: {
    nodes: Array<{ name?: string; children?: number[] }>;
    meshes: Array<{ name: string; primitives: Array<{ attributes: Record<string, number>; indices?: number; material?: number }> }>;
    materials?: Array<{ name?: string }>;
    accessors: Array<{ bufferView: number; byteOffset?: number; componentType: number; count: number; type: string }>;
    bufferViews: Array<{ byteOffset?: number; byteLength: number; byteStride?: number }>;
    animations?: Array<{
      name: string;
      samplers: Array<{ input: number; output: number; interpolation?: string }>;
      channels: Array<{ sampler: number; target: { node: number; path: string } }>;
    }>;
  };
  bin: Buffer;
  bytes: number;
}

const readGlb = (path: string): GlbParsed => {
  const buf = readFileSync(path);
  const jlen = buf.readUInt32LE(12);
  const json = JSON.parse(buf.subarray(20, 20 + jlen).toString("utf8")) as GlbParsed["json"];
  const blen = buf.readUInt32LE(20 + jlen);
  const bin = buf.subarray(28 + jlen, 28 + jlen + blen);
  return { json, bin, bytes: buf.length };
};

const readAccessor = (glb: GlbParsed, idx: number): Float64Array => {
  const acc = glb.json.accessors[idx]!;
  const bv = glb.json.bufferViews[acc.bufferView]!;
  const nc = acc.type === "SCALAR" ? 1 : acc.type === "VEC2" ? 2 : acc.type === "VEC3" ? 3 : 4;
  const off = (bv.byteOffset ?? 0) + (acc.byteOffset ?? 0);
  const compSize = acc.componentType === 5126 || acc.componentType === 5125 ? 4 : acc.componentType === 5123 || acc.componentType === 5122 ? 2 : 1;
  const stride = bv.byteStride ?? compSize * nc;
  const out = new Float64Array(acc.count * nc);
  for (let i = 0; i < acc.count; i++) {
    const base = off + i * stride;
    for (let c = 0; c < nc; c++) {
      const p = base + c * compSize;
      if (acc.componentType === 5126) out[i * nc + c] = glb.bin.readFloatLE(p);
      else if (acc.componentType === 5125) out[i * nc + c] = glb.bin.readUInt32LE(p);
      else if (acc.componentType === 5123) out[i * nc + c] = glb.bin.readUInt16LE(p);
      else if (acc.componentType === 5121) out[i * nc + c] = glb.bin.readUInt8(p);
      else throw new Error(`unsupported componentType ${acc.componentType}`);
    }
  }
  return out;
};

const parseGlbThree = async (path: string) => {
  const raw = readFileSync(path);
  const ab = raw.buffer.slice(raw.byteOffset, raw.byteOffset + raw.byteLength);
  const g = globalThis as Record<string, unknown>;
  const hadSelf = "self" in g;
  const prevSelf = g.self;
  const hadBitmap = "createImageBitmap" in g;
  const prevBitmap = g.createImageBitmap;
  if (!hadSelf) g.self = globalThis;
  if (!hadBitmap) g.createImageBitmap = async () => ({ width: 256, height: 256, close: () => {} });
  try {
    const loader = new GLTFLoader();
    return await new Promise<Awaited<ReturnType<GLTFLoader["parseAsync"]>>>((resolve, reject) => {
      loader.parse(ab, "", resolve, reject);
    });
  } finally {
    if (!hadSelf) delete g.self;
    else g.self = prevSelf;
    if (!hadBitmap) delete g.createImageBitmap;
    else g.createImageBitmap = prevBitmap;
  }
};

describe("Donnie Phase 4 body, skeleton, actions, and stand-in head", () => {
  it("ships Donnie's film and rough body GLBs and his built head's two files on disk (B480)", () => {
    expect(BODY_FILES_ON_MAIN).toBe(true);
    expect(HEAD_FILES_ON_MAIN).toBe(true);
    for (const p of BODY_FILES) expect(existsSync(p)).toBe(true);
    for (const p of HEAD_FILES) expect(existsSync(p)).toBe(true);
    expect(shippedDonnieFiles("/")).toEqual({ body: "/assets/men/donnie-body", head: "/assets/men/donnie-head" });
  });

  it("satisfies GLB budgets, outward winding, watertightness, and finite geometry on both film and rough", () => {
    for (const path of BODY_FILES) {
      const glb = readGlb(path);
      const mb = statSync(path).size / (1024 * 1024);
      expect(mb).toBeLessThanOrEqual(config.budgets.site.largestFileMb);
      expect(glb.json.meshes.length).toBeLessThanOrEqual(config.budgets.rough.drawCalls);

      let totalTris = 0;
      for (const mesh of glb.json.meshes) {
        for (const prim of mesh.primitives) {
          const pos = readAccessor(glb, prim.attributes.POSITION!);
          for (let i = 0; i < pos.length; i++) expect(Number.isFinite(pos[i])).toBe(true);
          if (prim.attributes.NORMAL !== undefined) {
            const nrm = readAccessor(glb, prim.attributes.NORMAL);
            for (let i = 0; i < nrm.length; i++) expect(Number.isFinite(nrm[i])).toBe(true);
          }
          const ind = readAccessor(glb, prim.indices!);
          const triCount = ind.length / 3;
          totalTris += triCount;

          // Signed volume > 0 (outward winding) + 0 open boundary edges (watertight)
          let vol6 = 0;
          const weld = new Map<string, number>();
          const vid = new Int32Array(pos.length / 3);
          for (let v = 0; v < vid.length; v++) {
            const key = `${Math.round(pos[v * 3]! * 1e5)},${Math.round(pos[v * 3 + 1]! * 1e5)},${Math.round(pos[v * 3 + 2]! * 1e5)}`;
            let id = weld.get(key);
            if (id === undefined) {
              id = weld.size;
              weld.set(key, id);
            }
            vid[v] = id;
          }
          const edges = new Map<string, number>();
          for (let t = 0; t < triCount; t++) {
            const i0 = ind[t * 3]!;
            const i1 = ind[t * 3 + 1]!;
            const i2 = ind[t * 3 + 2]!;
            const x0 = pos[i0 * 3]!, y0 = pos[i0 * 3 + 1]!, z0 = pos[i0 * 3 + 2]!;
            const x1 = pos[i1 * 3]!, y1 = pos[i1 * 3 + 1]!, z1 = pos[i1 * 3 + 2]!;
            const x2 = pos[i2 * 3]!, y2 = pos[i2 * 3 + 1]!, z2 = pos[i2 * 3 + 2]!;
            vol6 += x0 * (y1 * z2 - z1 * y2) + y0 * (z1 * x2 - x1 * z2) + z0 * (x1 * y2 - y1 * x2);

            const a = vid[i0]!, b = vid[i1]!, c = vid[i2]!;
            if (a !== b && b !== c && c !== a) {
              for (const [u, v] of [[a, b], [b, c], [c, a]] as const) {
                const k = u < v ? `${u}:${v}` : `${v}:${u}`;
                edges.set(k, (edges.get(k) ?? 0) + 1);
              }
            }
          }
          expect(vol6, `${path} ${mesh.name} must be outward-wound`).toBeGreaterThan(0);
          let openEdges = 0;
          for (const cnt of edges.values()) if (cnt === 1) openEdges++;
          expect(openEdges, `${path} ${mesh.name} must be watertight`).toBe(0);
        }
      }
      if (path.includes(".rough.")) {
        expect(totalTris).toBeLessThanOrEqual(40000);
      } else {
        expect(totalTris).toBeLessThanOrEqual(80000);
      }
    }
  });

  it("enforces skeleton contract, stand-in head socket, 15 Hz STEP animations, and 0 neck/head keys", () => {
    const glb = readGlb(BODY_FILES[0]);
    const names = new Set(glb.json.nodes.map((n) => n.name));
    for (const req of [
      "hips", "spine_1", "spine_2", "chest", "neck", "head",
      "shoulder_L", "upper_arm_L", "forearm_L", "hand_L",
      "shoulder_R", "upper_arm_R", "forearm_R", "hand_R",
      "thigh_L", "shin_L", "foot_L", "thigh_R", "shin_R", "foot_R",
      "donnie_head_mount", "donnie_hold_L", "donnie_hold_R", STANDIN_HEAD_NODE,
    ]) {
      expect(names.has(req), `missing node ${req}`).toBe(true);
    }

    const anims = glb.json.animations ?? [];
    expect(anims.length).toBe(47);
    const hz = config.clock.puppetStepHz;
    for (const a of anims) {
      for (const s of a.samplers) {
        expect(s.interpolation).toBe("STEP");
        const times = readAccessor(glb, s.input);
        for (let i = 0; i < times.length; i++) {
          const err = Math.abs(times[i]! * hz - Math.round(times[i]! * hz));
          expect(err).toBeLessThan(1e-3);
        }
      }
      for (const ch of a.channels) {
        const nodeName = glb.json.nodes[ch.target.node]?.name;
        expect(nodeName).not.toBe("neck");
        expect(nodeName).not.toBe("head");
      }
    }

    // Every material in the GLB is classified in wear.ts (no NEITHER)
    for (const worldMat of Object.values(WORN)) expect(materialNumbers(worldMat)).toBeDefined();
    for (const m of glb.json.materials ?? []) {
      const w = wornAs(m.name ?? "");
      expect(w.as, `unclassified material ${m.name}`).not.toBe("NEITHER");
    }
    expect(KEPT.length).toBeGreaterThan(0);
  });

  it("maps every Donnie puppet action and line act to a real performance in the GLB", () => {
    const glb = readGlb(BODY_FILES[1]);
    const animNames = new Set((glb.json.animations ?? []).map((a) => a.name));
    expect(animNames.has(HOME_PERFORMANCE)).toBe(true);
    for (const action of DONNIE_FLAGGED) {
      expect(PART_OF[action], `missing PART_OF for ${action}`).toBeDefined();
      const res = playedFor(action, 0, animNames);
      expect(res.name, `unmapped action ${action}`).not.toBeNull();
      expect(animNames.has(res.name!)).toBe(true);
    }
    for (const [line, action] of Object.entries(ACT_OF_LINE)) {
      const actName = actFor({ action, actionSince: 100, lineId: line, lineSince: 100, lastLineId: null }, 4, animNames);
      expect(actName).toBe(`donnie.act.${line}.1`);
      expect(animNames.has(actName!)).toBe(true);
    }
  });

  it("joins in Three.js, solves seated actions deterministically, wears look materials, and disposes cleanly", async () => {
    const gltf = await parseGlbThree(BODY_FILES[1]);
    const man = joinDonnie({ config, body: gltf.scene, animations: gltf.animations });
    seatDonnie(man, config);

    expect(man.head).toBeNull();
    expect(man.standInHead).not.toBeNull();
    expect(man.standInHead!.visible).toBe(true);
    expect(man.standInHead!.parent?.name).toBe("donnie_head_mount");

    // Wear world materials (using dummy materials so no canvas/DOM needed in Node)
    const wear = wearWorld(man.root, "rough", (name) => new THREE.MeshStandardMaterial({ name: `test.${name}` }));
    expect(wear.neither).toEqual([]);
    expect(wear.worn.donnie_cloth_satin_cream).toBe("satin");
    // The rough body is two draws (the lead's rulings B373 and B412, Dec 4, 2026): the cream sleeves in the
    // world's satin, and every other part in one painted mesh that keeps the file's material. The film body
    // still wears all three of the world's materials.
    expect(wear.kept).toContain("donnie_painted");
    const film = await parseGlbThree(BODY_FILES[0]);
    const filmWear = wearWorld(film.scene, "film", (name) => new THREE.MeshStandardMaterial({ name: `test.${name}` }));
    expect(filmWear.neither).toEqual([]);
    expect(filmWear.worn.donnie_cloth_satin_cream).toBe("satin");
    expect(filmWear.worn.donnie_cloth_denim).toBe("denim");
    expect(filmWear.worn.donnie_clay_skin).toBe("clay");

    // Deterministic action solve across ticks & out-of-order replay
    const world = emptyWorld(config, 7);
    const d = world.men.Donnie;
    d.action = "push a bet";
    d.variant = 0;
    d.actionSince = 60;
    d.actionUntil = 180;

    const handR = man.root.getObjectByName("hand_R")!;
    const pA = new THREE.Vector3();
    const pB = new THREE.Vector3();
    const pHome = new THREE.Vector3();

    const shown1 = man.drawAt(world, 96);
    expect(shown1.now.name).toBe("donnie.action.push-a-bet.1");
    expect(shown1.now.as).toBe("PLAYS");
    handR.getWorldPosition(pA);

    // Jump to home pose (idle) -> hand moves
    d.action = "idle";
    const shownHome = man.drawAt(world, 200);
    expect(shownHome.now.as).toBe("HOLD");
    handR.getWorldPosition(pHome);
    expect(pA.distanceTo(pHome)).toBeGreaterThan(0.05);

    // Jump back to tick 96 -> bit-exact same hand world position!
    d.action = "push a bet";
    man.drawAt(world, 96);
    handR.getWorldPosition(pB);
    expect(pA.distanceTo(pB)).toBeLessThan(1e-6);

    // Verify performanceAt holds after actionUntil
    const after = performanceAt(d, 180, 4, man.names);
    expect(after.as).toBe("HOLD");

    // Verify clean disposal removes root from parent and disposes without throwing
    const parent = new THREE.Group();
    parent.add(man.root);
    expect(parent.children).toContain(man.root);
    man.dispose();
    expect(parent.children).not.toContain(man.root);
  });

  it("falls back cleanly to stand-in drawer if loading fails", async () => {
    let fellBack = false;
    const drawer = await builtDonnie({
      site: "/",
      load: async () => {
        throw new Error("simulated 404 donnie-body.rough.glb");
      },
      standIn: () => {
        fellBack = true;
        return { draw() {} };
      },
    })(DONNIE, { root: new THREE.Group(), tier: "rough" } as never, { config } as never);
    expect(drawer).toBeDefined();
    expect(fellBack).toBe(true);
    expect(builtDonnieState().drawn).toBe("stand-in");
    expect(builtDonnieState().why).toContain("simulated 404");
  });
});
