// VINCE'S AND DONNIE'S BUILT HEADS ON THEIR BODIES (the lead's ruling B480, Dec 4, 2026: no man carries a plain
// ball while a built head exists). The head files are their builders' (branches agent/head-vince and
// agent/head-donnie), taken into public/assets/men/ file by file; these tests read them with the bodies' files,
// in Node, with three.js and no drawing.
//   1. the four head files are on disk, under the site's largest-file budget, and named by shipped.ts;
//   2. joined with his head, a man has no stand-in ovoid anywhere under him, the head hangs on `<man>_head_mount`
//      at the mount's own place, and the faces' reader drives its shapes, its eyes and the bones `neck` and `head`;
//   3. with his look on the player (what the men's system writes at rest) the eyes aim at the player's seat;
//   4. the parts list names the three heads built, each by its two real files, and each of the six files is the
//      head its tier loads (the lead's B8052, Dec 15, 2026; until then this row held the rows at stand-in);
//   5. the loaders throw, with the head file's name, when the head's file is not named or is not there, and the
//      drawers print that (console.error) and draw the stand-in whole: never the built body with a ball.
import { createHash } from "node:crypto";
import { existsSync, readFileSync, statSync } from "node:fs";
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { afterEach, describe, expect, it, vi } from "vitest";
import { config, shapeNames } from "../src/core/config";
import { seatEyes } from "../src/core/headset";
import { emptyWorld, type Ctx, type Stage } from "../src/core/world";
import { readGlb } from "../src/faces/glb";
import { headFile, headOf, headSetOf } from "../src/faces/head";
import { shippedHeadUrl } from "../src/faces/names";
import { builtDonnie, builtDonnieState, shippedDonnieFiles } from "../src/scenes/donnie/built";
import { loadBuiltDonnie } from "../src/scenes/donnie/built/load";
import { joinDonnie, seatDonnie, STANDIN_HEAD_NODE } from "../src/scenes/donnie/built/man";
import { HEAD_FILES, HEAD_FILES_ON_MAIN } from "../src/scenes/donnie/built/shipped";
import { wornAs as donnieWornAs } from "../src/scenes/donnie/built/wear";
import { DONNIE } from "../src/scenes/donnie/character";
import { builtState, builtVince, shippedFiles } from "../src/scenes/vince/built";
import { loadBuiltVince } from "../src/scenes/vince/built/load";
import { joinVince, seatVince, STANDIN_HEAD_NAME } from "../src/scenes/vince/built/man";
import { BUILT_FILES } from "../src/scenes/vince/built/shipped";
import { wornAs as vinceWornAs } from "../src/scenes/vince/built/wear";
import { VINCE } from "../src/scenes/vince/character";

type Set = "film" | "rough";
const MEN = ["Vince", "Donnie"] as const;
type Man = (typeof MEN)[number];
const fileOf = (man: Man, part: "body" | "head", set: Set): string => `public/assets/men/${man.toLowerCase()}-${part}.${set}.glb`;

const parseGlb = (file: string): Promise<{ scene: THREE.Group; animations: THREE.AnimationClip[] }> => {
  const g = globalThis as unknown as Record<string, unknown>;
  if (typeof g.self === "undefined") g.self = globalThis;
  if (typeof g.createImageBitmap === "undefined") g.createImageBitmap = async () => ({ width: 1, height: 1, close() {} });
  return new Promise((ok, no) => {
    const b = readFileSync(file);
    new GLTFLoader().parse(b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength) as ArrayBuffer, "", (x) => ok({ scene: x.scene, animations: x.animations }), no);
  });
};

const join = async (man: Man, set: Set) => {
  const [body, headFile] = await Promise.all([parseGlb(fileOf(man, "body", set)), parseGlb(fileOf(man, "head", set))]);
  const head = headOf(man, set, headFile.scene);
  if (man === "Vince") {
    const m = joinVince({ config, body: body.scene, animations: body.animations, tier: set, head });
    seatVince(m, config);
    return { m, standIn: m.standinHead, standInName: STANDIN_HEAD_NAME, wornAs: vinceWornAs };
  }
  const m = joinDonnie({ config, body: body.scene, animations: body.animations, head });
  seatDonnie(m, config);
  return { m, standIn: m.standInHead!, standInName: STANDIN_HEAD_NODE, wornAs: donnieWornAs };
};

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe("the two built heads' files", () => {
  it("are on disk, each under the site's largest-file budget, and are the files shipped.ts names", () => {
    for (const man of MEN) {
      for (const set of ["film", "rough"] as const) {
        const f = fileOf(man, "head", set);
        expect(existsSync(f), f).toBe(true);
        expect(statSync(f).size, f).toBeLessThanOrEqual(config.budgets.site.largestFileMb * 1_000_000);
      }
    }
    expect(HEAD_FILES_ON_MAIN).toBe(true);
    expect([...HEAD_FILES]).toEqual([fileOf("Donnie", "head", "film"), fileOf("Donnie", "head", "rough")]);
    expect(shippedDonnieFiles("/")).toEqual({ body: "/assets/men/donnie-body", head: "/assets/men/donnie-head" });
    expect(BUILT_FILES).toContain(fileOf("Vince", "head", "film"));
    expect(BUILT_FILES).toContain(fileOf("Vince", "head", "rough"));
    expect(shippedFiles("/")).toEqual({ body: "/assets/men/vince-body", head: "/assets/men/vince-head" });
  });
});

describe("the parts list", () => {
  // The lead's B8052 (Dec 15, 2026): the three head rows are real. Until then this row held vince.head and
  // donnie.head at stand-in with no file (B480, 5), while the six files below were loaded and drawn.
  const HEAD_MEN = ["Sal", "Vince", "Donnie"] as const;
  const headFiles = (man: string): string[] => (["film", "rough"] as const).map((set) => `public/assets/men/${man.toLowerCase()}-head.${set}.glb`);

  it("names the three heads built, each by its two real files, with the history's last entry built", () => {
    type Row = { id: string; state: string; files: string[]; standInHash: string; history: { state: string }[] };
    const rows = (JSON.parse(readFileSync("parts/PARTS.json", "utf8")) as { rows: Row[] }).rows;
    for (const man of HEAD_MEN) {
      const id = `${man.toLowerCase()}.head`;
      const row = rows.find((r) => r.id === id)!;
      expect(row, id).toBeDefined();
      expect(row.state, id).toBe("built");
      expect(row.files, id).toEqual(headFiles(man));
      for (const f of row.files) {
        expect(existsSync(f), f).toBe(true);
        expect(statSync(f).size, f).toBeGreaterThan(0);
      }
      // Not a relabel: as a stand-in the row named no file (its hash is the sha256 of nothing), and it is kept.
      expect(row.standInHash, id).toBe(createHash("sha256").digest("hex"));
      expect(row.history[row.history.length - 1]!.state, id).toBe("built");
    }
  });

  for (const man of HEAD_MEN) {
    for (const tier of ["film", "preview", "rough"] as const) {
      it(`${man}, ${tier}: the file the loader asks for is his row's, and it is his head: the node head, two eyeballs, his shapes by name`, () => {
        const set = headSetOf(tier);
        const asked = headFile(shippedHeadUrl("/", man), tier);
        expect(asked).toBe(`/assets/men/${man.toLowerCase()}-head.${set}.glb`);
        const file = `public${asked}`;
        expect(headFiles(man)).toContain(file);
        const glb = readGlb(new Uint8Array(readFileSync(file)));
        expect(glb.parts.get("head")?.primitives.length, file).toBeGreaterThan(0);
        expect(glb.parts.has("eyeball_L") && glb.parts.has("eyeball_R"), file).toBe(true);
        // Every shape of his list is in the file; a rough file may lack the names nothing drives and no other.
        const leftOut: readonly string[] = config.faces.budgets.rough.shapesLeftOut;
        const lacks = shapeNames(man).filter((n) => !glb.shapeNames.includes(n));
        if (set === "film") expect(lacks, file).toEqual([]);
        else expect(lacks.filter((n) => !leftOut.includes(n)), file).toEqual([]);
        console.log(`MEASURED ${man} ${tier}: ${file}, ${statSync(file).size} bytes, ${glb.shapeNames.length} shape names, lacks ${lacks.length} of his ${shapeNames(man).length}`);
      });
    }
  }
});

describe("each man joined with his built head", () => {
  for (const man of MEN) {
    for (const set of ["film", "rough"] as const) {
      it(`${man}, ${set}: no stand-in ovoid is left, the head hangs on the mount, and the reader drives it`, async () => {
        const { m, standIn, standInName, wornAs } = await join(man, set);
        const head = m.head!;
        expect(head).not.toBeNull();

        // No plain ball: the ovoid is off the mount and nothing under the man bears its name.
        expect(standIn.parent).toBeNull();
        expect(m.root.getObjectByName(standInName)).toBeUndefined();

        // The head's scene hangs on the body's mount at the mount's own place, with no turn and no scale.
        expect(head.root.parent).toBe(m.body.mount);
        expect(head.root.position.toArray()).toEqual([0, 0, 0]);
        expect(head.root.quaternion.toArray()).toEqual([0, 0, 0, 1]);
        expect(head.root.scale.toArray()).toEqual([1, 1, 1]);

        // Every material of the head is named in the man's wear list (kept as its file has it).
        const names = new Set<string>();
        head.root.traverse((o) => {
          const mesh = o as THREE.Mesh;
          if (!mesh.isMesh) return;
          for (const mat of Array.isArray(mesh.material) ? mesh.material : [mesh.material]) names.add(mat.name);
        });
        expect(names.size).toBeGreaterThan(0);
        for (const n of names) expect(wornAs(n).as, n).toBe("KEPT");

        // The reader's face reaches the head: the order of a drawn tick, then a face given by hand.
        const world = emptyWorld(config, 7);
        const shown = m.drawAt(world, 600);
        expect(shown.order).toEqual(expect.arrayContaining(["action", "faceAt", "applyFace", "applyBody"]));
        expect(shown.order.indexOf("action")).toBeLessThan(shown.order.indexOf("applyFace"));
        const face = shown.face!;
        expect(face.man).toBe(man);
        expect(head.names).toEqual(expect.arrayContaining(["jawOpen", "eyeBlinkLeft", "eyeBlinkRight", "mouthSmileLeft"]));

        const skins: THREE.Mesh[] = [];
        head.root.traverse((o) => {
          const mesh = o as THREE.Mesh;
          if (mesh.isMesh && mesh.morphTargetDictionary && mesh.morphTargetDictionary.jawOpen !== undefined) skins.push(mesh);
        });
        expect(skins.length).toBeGreaterThan(0);
        const jaw = (): number[] => skins.map((s) => s.morphTargetInfluences![s.morphTargetDictionary!.jawOpen!]!);
        m.drawAt(world, 600, { face: { ...face, shapes: { ...face.shapes, jawOpen: 0 } } });
        for (const v of jaw()) expect(v).toBe(0);
        m.drawAt(world, 600, { face: { ...face, shapes: { ...face.shapes, jawOpen: 0.75 } } });
        for (const v of jaw()) expect(v).toBeCloseTo(0.75, 6);

        // The bones `neck` and `head` take the face's head turn on top of the action's pose.
        const turnOf = (yaw: number): THREE.Quaternion => {
          m.drawAt(world, 600, { face: { ...face, head: { yaw, pitch: 0, roll: 0 } } });
          return m.body.head.getWorldQuaternion(new THREE.Quaternion());
        };
        const a = turnOf(0);
        const b = turnOf(0.3);
        expect(a.angleTo(b)).toBeCloseTo(0.3, 3);
      });
    }

    it(`${man}: with his look on the player, his eyes aim at the player's seat`, async () => {
      const { m } = await join(man, "rough");
      const seat = new THREE.Vector3(...seatEyes(config));
      // The men's system writes where he looks into his slice (world.men.<man>.lookAt, lookPoint, lookSince); at
      // rest it is the player. Here the slice is written by hand: he has looked at the seat's eyes since tick 0.
      const world = emptyWorld(config, 7);
      Object.assign(world.men[man], { lookAt: "You", lookPoint: seatEyes(config), lookFromPoint: seatEyes(config), lookSince: 0 });
      const far: number[] = [];
      const held: number[] = [];
      const steady: number[] = [];
      const away: number[] = [];
      const off = (face: { eyesOwn?: { left: { yaw: number; pitch: number }; right: { yaw: number; pitch: number } } }): number[] => {
        m.root.updateMatrixWorld(true);
        return (["left", "right"] as const).map((side) => {
          const eye = m.head!.eyes[side]!;
          const at = eye.getWorldPosition(new THREE.Vector3());
          // B3139 (2): applyFace lays turn * own^-1 * eyeRest; when face.eyesOwn is set, the ball's own forward is
          // eyeRest^-1 * own * (+z) so undoing eyeRest alone would leave own^-1 (the ball's rest angle) in the reading.
          const ownAngle = face.eyesOwn?.[side];
          const ownFwd = ownAngle
            ? new THREE.Vector3(0, 0, 1).applyEuler(new THREE.Euler(ownAngle.pitch, ownAngle.yaw, 0, "YXZ"))
            : new THREE.Vector3(0, 0, 1);
          const restFwd = ownFwd.applyQuaternion(m.head!.eyeRest[side].clone().invert());
          const looks = restFwd.applyQuaternion(eye.getWorldQuaternion(new THREE.Quaternion()));
          return (looks.angleTo(seat.clone().sub(at)) * 180) / Math.PI;
        });
      };
      // Four seconds, read every puppet step: where the reader aims the eyes, and where the eyeballs point.
      for (let tick = 600; tick < 840; tick += 6) {
        const face = m.drawAt(world, tick).face!;
        far.push(new THREE.Vector3(...face.gaze.point).distanceTo(seat));
        (face.gaze.away ? away : held).push(...off(face));
      }
      // The same with the reader's small darts of the eyes at rest: under a tell of faces.live.stillTells the
      // reader stops them (its own switch; nothing else of the look changes).
      Object.assign(world.men[man], { tells: [config.faces.live.stillTells[0]] });
      let lastSteadyFace = m.drawAt(world, 600).face!;
      for (let tick = 600; tick < 840; tick += 6) {
        const face = m.drawAt(world, tick).face!;
        if (!face.gaze.away) {
          steady.push(...off(face));
          lastSteadyFace = face;
        }
      }
      const span = (v: number[]): string => (v.length ? `${Math.min(...v).toFixed(2)} to ${Math.max(...v).toFixed(2)}` : "none");
      console.log(`MEASURED ${man}, looking at the player, ticks 600 to 834: the reader's gaze point lies ${Math.max(...far).toFixed(3)} m at most from the seat's eyes; while the look is held (${held.length / 2} steps) the eyeballs' +z stands ${span(held)} degrees off the line to them, and ${span(steady)} with the reader's darts of the eyes stopped (${steady.length / 2} steps); ${span(away)} in his glances away (${away.length / 2} steps)`);
      expect(Math.max(...far)).toBeLessThan(1e-9);
      expect(held.length).toBeGreaterThan(0);
      // The lead's bar (B497, 2a): within 1 degree. The dart is the reader's own, at most dartDegrees on top.
      expect(Math.max(...steady)).toBeLessThan(1);
      expect(Math.max(...held)).toBeLessThan(1 + Math.hypot(config.faces.live.dartDegrees.yaw, config.faces.live.dartDegrees.pitch));
      // B3139 (2) red check: a ball turned 2 degrees off the seat line must fail the < 1 degree bar.
      const twoDeg = (2 * Math.PI) / 180;
      const turn2 = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), twoDeg);
      for (const side of ["left", "right"] as const) m.head!.eyes[side]!.quaternion.premultiply(turn2);
      const offTwo = off(lastSteadyFace);
      expect(Math.min(...offTwo)).toBeGreaterThan(1);
    });
  }
});

describe("a missing head file is said aloud: no built body with a plain ball", () => {
  const makeStage = (tier: Stage["tier"]): Stage => ({ tier, root: new THREE.Group() }) as unknown as Stage;
  // three's FileLoader tells its progress with the browser's ProgressEvent, which Node has not.
  const browserThings = (): void => {
    vi.stubGlobal("ProgressEvent", class { constructor(readonly type: string, readonly init?: unknown) {} });
  };
  const ctx = { config } as unknown as Ctx;

  // The page's fetch, from the disk: the body's file is there, the head's is not (404).
  const fetchFromDisk = (gone: RegExp) => (input: unknown): Promise<Response> => {
    const url = typeof input === "string" ? input : ((input as { url?: string }).url ?? String(input));
    const path = `public${new URL(url).pathname}`;
    if (gone.test(path) || !existsSync(path)) return Promise.resolve(new Response("not found", { status: 404, statusText: "Not Found" }));
    return Promise.resolve(new Response(new Uint8Array(readFileSync(path)), { status: 200 }));
  };

  it("the loaders throw before any fetch when no head file is named", async () => {
    const fetched: string[] = [];
    vi.stubGlobal("fetch", (u: unknown) => (fetched.push(String(u)), Promise.reject(new Error("no fetch was expected"))));
    await expect(loadBuiltVince({ files: { body: "http://site.test/assets/men/vince-body" }, tier: "rough", config })).rejects.toThrow(/built Vince: no head file was named/);
    await expect(loadBuiltDonnie({ files: { body: "http://site.test/assets/men/donnie-body" }, tier: "rough", config })).rejects.toThrow(/built Donnie: no head file was named/);
    expect(fetched).toEqual([]);
  });

  it("the loaders throw with the head file's name when the body's file is there and the head's is not", async () => {
    browserThings();
    vi.stubGlobal("fetch", fetchFromDisk(/-head\./));
    await expect(
      loadBuiltVince({ files: { body: "http://site.test/assets/men/vince-body", head: "http://site.test/assets/men/vince-head" }, tier: "rough", config }),
    ).rejects.toThrow(/his head file http:\/\/site\.test\/assets\/men\/vince-head\.rough\.glb was not found or did not load/);
    await expect(
      loadBuiltDonnie({ files: { body: "http://site.test/assets/men/donnie-body", head: "http://site.test/assets/men/donnie-head" }, tier: "rough", config }),
    ).rejects.toThrow(/his head file http:\/\/site\.test\/assets\/men\/donnie-head\.rough\.glb was not found or did not load/);
  });

  // B513 (1): a head's file says which of its meshes cast no shadow (`extras.castShadow: false` on the glTF mesh,
  // which three's loader puts in `userData`); the loaders read it (built/load.ts). Counted here against the file
  // itself, with the real loaders, for each head and tier: how many meshes the head draws and how many cast.
  it("a head's meshes cast unless the head's file says they cast none (real loaders, each head and tier)", async () => {
    browserThings();
    vi.stubGlobal("fetch", fetchFromDisk(/^$/));
    const said: Record<string, { draws: number; cast: number; carriesTheWord: boolean }> = {};
    for (const man of MEN) {
      for (const tier of ["film", "rough"] as const) {
        const low = man.toLowerCase();
        const file = readFileSync(`public/assets/men/${low}-head.${tier}.glb`);
        const json = JSON.parse(file.subarray(20, 20 + file.readUInt32LE(12)).toString("utf8")) as {
          meshes: { name: string; primitives: unknown[]; extras?: { castShadow?: boolean } }[];
        };
        const draws = json.meshes.reduce((n, m) => n + m.primitives.length, 0);
        const cast = json.meshes.reduce((n, m) => n + (m.extras?.castShadow === false ? 0 : m.primitives.length), 0);
        const files = { body: `http://site.test/assets/men/${low}-body`, head: `http://site.test/assets/men/${low}-head` };
        const built = man === "Vince" ? await loadBuiltVince({ files, tier, config }) : await loadBuiltDonnie({ files, tier, config });
        const meshes: THREE.Mesh[] = [];
        built.body.mount.traverse((o) => {
          if ((o as THREE.Mesh).isMesh) meshes.push(o as THREE.Mesh);
        });
        expect(meshes.length, `${man} ${tier}: draws`).toBe(draws);
        // B1232 (3) / Place 2 (headcast.ts): the rough head casts no shadow (0); the film head casts per extras.castShadow.
        const expectedCast = tier === "rough" ? 0 : cast;
        expect(meshes.filter((m) => m.castShadow).length, `${man} ${tier}: cast`).toBe(expectedCast);
        for (const m of meshes) {
          expect(m.castShadow, `${man} ${tier} ${m.name}`).toBe(tier === "rough" ? false : m.userData.castShadow !== false);
        }
        said[`${man} ${tier}`] = { draws, cast, carriesTheWord: cast < draws };
        built.dispose();
      }
    }
    // Vince's files carry the word from 233d9335 (his builder's count: film 7 draws, 2 cast; rough 4 draws, 1
    // casts). His film head from 3b0d4952 is 10 draws, 3 casting (STATED by his builder and the joiner, B700).
    // The counts are the head's file's own and move with it; what is held here is what does not: each of his
    // files says of some draw that it casts none (fewer cast than are drawn). The loop above holds the counts
    // themselves to each file.
    expect(said["Vince film"]!.carriesTheWord, `Vince film: ${JSON.stringify(said["Vince film"])}`).toBe(true);
    expect(said["Vince rough"]!.carriesTheWord, `Vince rough: ${JSON.stringify(said["Vince rough"])}`).toBe(true);
    console.log(`Vince's heads: film ${JSON.stringify(said["Vince film"])}, rough ${JSON.stringify(said["Vince rough"])}`);
  });

  it("the drawers print the error and draw the stand-in whole, with the real loaders", async () => {
    browserThings();
    vi.stubGlobal("fetch", fetchFromDisk(/-head\./));
    const said = vi.spyOn(console, "error").mockImplementation(() => {});
    const standIn = { draw: () => {} };

    const vince = await builtVince({ site: "http://site.test/", standIn: () => standIn })(VINCE, makeStage("rough"), ctx);
    expect(vince).toBe(standIn);
    expect(builtState().drawn).toBe("stand-in");
    expect(builtState().man).toBeNull();
    expect(builtState().why).toContain("vince-head.rough.glb");
    expect(said).toHaveBeenCalledTimes(1);
    expect(String(said.mock.calls[0]![0])).toContain("vince-head.rough.glb");

    const donnie = await builtDonnie({ site: "http://site.test/", standIn: () => standIn })(DONNIE, makeStage("rough"), ctx);
    expect(donnie).toBe(standIn);
    expect(builtDonnieState().drawn).toBe("stand-in");
    expect(builtDonnieState().man).toBeNull();
    expect(builtDonnieState().why).toContain("donnie-head.rough.glb");
    expect(said).toHaveBeenCalledTimes(2);
    expect(String(said.mock.calls[1]![0])).toContain("donnie-head.rough.glb");
  });
});
