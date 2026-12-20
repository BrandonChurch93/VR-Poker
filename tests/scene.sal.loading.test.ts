// LOADING THE BUILT SAL (src/scenes/sal/built/index.ts). Check the shipped files against disk.
// The game's drawer fails loudly on missing files; it must not silently switch to a stand-in.
// The puppet can still be used without that drawer on a bench.
import { existsSync, readFileSync } from "node:fs";
import { afterEach, describe, expect, it, vi } from "vitest";
import { clockNumbers, config } from "../src/core/config";
import type { Ctx, Stage } from "../src/core/world";
import { builtSal, builtState, shippedFiles, type Drawer } from "../src/scenes/sal/built";
import { wholeSteps } from "../src/scenes/sal/built/played";
import { BUILT_FILES, BUILT_FILES_ON_MAIN } from "../src/scenes/sal/built/shipped";
import { SAL } from "../src/scenes/sal/character";
import { shippedHeadUrl } from "../src/faces/names";

const stage = { tier: "film", root: { add: () => { throw new Error("the stage was touched"); } } } as unknown as Stage;
const ctx = { config } as unknown as Ctx;
const drawer: Drawer = { draw: () => {} };

afterEach(() => void vi.unstubAllGlobals());

describe("loading the built Sal", () => {
  it("the word in shipped.ts is true to the disk: yes with all four files in public/assets/men/, no with none", () => {
    const there = BUILT_FILES.filter((f) => existsSync(f));
    console.log(`MEASURED ${there.length} of ${BUILT_FILES.length} built files of Sal are in public/assets/men/; BUILT_FILES_ON_MAIN is ${BUILT_FILES_ON_MAIN}`);
    if (BUILT_FILES_ON_MAIN) expect(there).toEqual([...BUILT_FILES]);
    else expect(there, "the built files are there: set BUILT_FILES_ON_MAIN true in src/scenes/sal/built/shipped.ts in the same commit").toEqual([]);
    // the names are B91's, and the head's is the face player's own
    expect(shippedFiles("/")).toEqual({ body: "/assets/men/sal-body", head: shippedHeadUrl("/", "Sal") });
    for (const set of ["film", "rough"]) {
      expect(BUILT_FILES).toContain(`public${shippedFiles("/").body}.${set}.glb`);
      expect(BUILT_FILES).toContain(`public${shippedFiles("/").head}.${set}.glb`);
    }
  });

  it("with no built file configured, builtSal fails loudly instead of drawing a silent stand-in (B441 #3)", async () => {
    const fetched: string[] = [];
    vi.stubGlobal("fetch", (url: unknown) => {
      fetched.push(String(url));
      return Promise.reject(new Error("no fetch in this test"));
    });
    const calls: unknown[][] = [];
    let loads = 0;
    await expect(
      builtSal({
        shipped: false,
        standIn: (...a) => (calls.push(a), drawer),
        load: () => ((loads += 1), Promise.reject(new Error("never"))),
      })(SAL, stage, ctx),
    ).rejects.toThrow(/Built Sal failed to load/);
    expect(calls).toHaveLength(0);
    expect(loads).toBe(0);
    expect(fetched).toEqual([]);
    expect(builtState().drawn).toBe("not built yet");
    // The game's drawer still takes no file override. The extra hook reads the ante
    // lengths even without a loaded body; it must not start a file request of its own.
    const index = readFileSync("src/scenes/sal/index.ts", "utf8");
    expect(index.split("\n")).toContain('import { wholeSteps } from "./built/played";');
    expect(index.split("\n")).toContain("const sal = makeManSystem(SAL, { drawer: builtSal(), rideSteps: wholeSteps });");
    const k = clockNumbers(config).tickHz / config.clock.puppetStepHz;
    expect([0, 1, 2].map((variant) => wholeSteps({ action: "call the ante", variant }, k))).toEqual([33, 40, 34]);
    expect(wholeSteps({ action: "idle", variant: 0 }, k)).toBeNull();
    expect(fetched).toEqual([]);
  });

  it("a file that is not found, or that does not join, fails loudly instead of drawing a silent stand-in (B441 #3)", async () => {
    const asked: unknown[] = [];
    await expect(
      builtSal({
        files: { body: "/out/work/sal/sal-body", head: "/out/work/look/ict_facekit/sal-head" },
        site: "/",
        standIn: () => drawer,
        load: (o) => (asked.push(o), Promise.reject(new Error("404 sal-body.film.glb"))),
      })(SAL, stage, ctx),
    ).rejects.toThrow(/404 sal-body\.film\.glb/);
    expect(asked).toHaveLength(1);
    expect(asked[0]).toMatchObject({ files: { body: "/out/work/sal/sal-body", head: "/out/work/look/ict_facekit/sal-head" }, tier: "film", facesUrl: "/faces", stepped: false });
    expect(builtState().drawn).toBe("not built yet");
    expect(builtState().why).toContain("404 sal-body.film.glb");
    expect(builtState().man).toBeNull();
  });

  it("the puppet's system takes a drawer only when one is given: the option is read in one place and the stand-in's line is as it was", () => {
    const source = readFileSync("src/scenes/sal/puppet/system.ts", "utf8");
    expect(source.match(/options\.drawer/g)).toHaveLength(2);
    expect(source).toContain("if (options.drawer) {");
    // Whole-game join: Vince wires builtVince() and Donnie wires builtDonnie(), each with its stand-in fallback.
    // Each unit's branch had taken its own man out of the "gives no drawer" list; with both merged the list is empty, so both are checked for giving one.
    for (const man of ["vince", "donnie"]) expect(readFileSync(`src/scenes/${man}/index.ts`, "utf8")).toContain("drawer");
  });
});

// WHAT HE WEARS (src/scenes/sal/built/wear.ts; the lead's ruling B202): the look's materials by name.
import * as THREE from "three";
import { materialNumbers } from "../src/world/look";
import { glbJson } from "../src/scenes/sal/built/played.tool";
import { builtOnDisk, builtPaths } from "../src/scenes/sal/built/testing";
import { KEPT, WORN, plainName, wearWorld, wornAs } from "../src/scenes/sal/built/wear";

describe("what the built Sal wears", () => {
  it("every name of the map is a material of the world (config/look.json), no name is in both lists, and the loader wears the world's unless a bench asks for the file's", () => {
    for (const [file, world] of Object.entries(WORN)) {
      expect(materialNumbers(world), `${file} -> ${world}`).toBeDefined();
      expect(typeof materialNumbers(world).colourA).toBe("string");
      expect(KEPT, file).not.toContain(file);
    }
    expect(WORN.sal_cloth_pinstripe).toBe("wool");
    expect(KEPT).toContain("sal_clay_skin");
    const source = readFileSync("src/scenes/sal/built/load.ts", "utf8");
    expect(source).toContain("man.root.userData.wear = o.fileMaterials ? null : wearWorld(man.root, o.tier);");
  });

  it("wearWorld changes a material for the world's by its name, one world material for every mesh of that name, and leaves the kept and the unnamed as they are, saying which", () => {
    const named = (name: string) => Object.assign(new THREE.MeshStandardMaterial(), { name });
    const suit = named("sal_cloth_pinstripe");
    const skin = named("sal_clay_skin");
    const shirt = named("sal_cloth_shirt");
    const odd = named("sal_new_thing");
    const eye = named("clay_eye.001");
    const root = new THREE.Group();
    const meshes = [suit, suit, skin, shirt, odd, eye].map((m) => new THREE.Mesh(new THREE.BufferGeometry(), m));
    root.add(...meshes);
    const made: string[] = [];
    const wear = wearWorld(root, "film", (name, _tier, options) => (made.push(name), Object.assign(new THREE.MeshBasicMaterial(), { name: options.name })));
    expect(wear).toEqual({ worn: { sal_cloth_pinstripe: "wool" }, kept: ["sal_clay_skin", "sal_cloth_shirt", "clay_eye.001"], neither: ["sal_new_thing"] });
    expect(made).toEqual(["wool"]);
    expect((meshes[0]!.material as THREE.Material).name).toBe("sal.built.wool");
    expect(meshes[1]!.material).toBe(meshes[0]!.material);
    expect(meshes[2]!.material).toBe(skin);
    expect(meshes[3]!.material).toBe(shirt);
    expect(meshes[4]!.material).toBe(odd);
    expect(meshes[5]!.material).toBe(eye);
  });

  it.skipIf(!builtOnDisk("film") || !builtOnDisk("rough"))("SKIPPED with no built files of Sal on this machine. With them: every material name of the body's and the head's files maps to a material of the world or is on the list of the kept", () => {
    const said: string[] = [];
    for (const set of ["film", "rough"] as const) {
      const paths = builtPaths(set);
      for (const file of [paths.body, paths.head]) {
        const names = ((glbJson(file) as unknown as { materials?: { name: string }[] }).materials ?? []).map((m) => m.name);
        expect(names.length, file).toBeGreaterThan(0);
        for (const name of names) expect(wornAs(name).as, `${name} in ${file}: add it to WORN or to KEPT in src/scenes/sal/built/wear.ts`).not.toBe("NEITHER");
        if (set === "film") said.push(...names.map((n) => `${n}: ${wornAs(n).as === "WORN" ? `the world's ${WORN[plainName(n)]}` : "kept"}`));
      }
    }
    console.log(`MEASURED the material names of the film files: ${said.join("; ")}`);
  });
});
