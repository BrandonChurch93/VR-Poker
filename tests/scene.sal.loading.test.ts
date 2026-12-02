// LOADING THE BUILT SAL (src/scenes/sal/built/index.ts). The public page ships none of his four built
// files today (ruling B91: they are written at the Look lock). Held here: while that is so, the page
// asks for no file and draws the stand-in exactly as before; a file that is not found, or that does
// not join, gives the stand-in and throws nothing; the word in shipped.ts is true to the disk; and the
// puppet's system without a drawer builds the stand-in as it did.
import { existsSync, readFileSync } from "node:fs";
import { afterEach, describe, expect, it, vi } from "vitest";
import { config } from "../src/core/config";
import type { Ctx, Stage } from "../src/core/world";
import { builtPlays, builtSal, builtState, shippedFiles, type Drawer } from "../src/scenes/sal/built";
import type { BuiltSal } from "../src/scenes/sal/built/man";
import { playedFor, type Shows } from "../src/scenes/sal/built/played";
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

  it.skipIf(BUILT_FILES_ON_MAIN)("with no built file on main NOTHING CHANGES: no file is asked for, no loader runs, and the stand-in's own builder is called with the same three things and its drawer given back", async () => {
    const fetched: string[] = [];
    vi.stubGlobal("fetch", (url: unknown) => {
      fetched.push(String(url));
      return Promise.reject(new Error("no fetch in this test"));
    });
    const calls: unknown[][] = [];
    let loads = 0;
    const got = await builtSal({
      standIn: (...a) => (calls.push(a), drawer),
      load: () => ((loads += 1), Promise.reject(new Error("never"))),
    })(SAL, stage, ctx);
    expect(got).toBe(drawer);
    expect(calls).toHaveLength(1);
    expect(calls[0]![0]).toBe(SAL);
    expect(calls[0]![1]).toBe(stage);
    expect(calls[0]![2]).toBe(ctx);
    expect(loads).toBe(0);
    expect(fetched).toEqual([]);
    expect(builtState().drawn).toBe("stand-in");
    // and the game's own line gives no option that names a file
    const index = readFileSync("src/scenes/sal/index.ts", "utf8");
    expect(index).toContain("makeManSystem(SAL, { drawer: builtSal() })");
  });

  it("a file that is not found, or that does not join, gives the stand-in and throws nothing", async () => {
    const asked: unknown[] = [];
    const got = await builtSal({
      files: { body: "/out/work/sal/sal-body", head: "/out/work/look/ict_facekit/sal-head" },
      site: "/",
      standIn: () => drawer,
      load: (o) => (asked.push(o), Promise.reject(new Error("404 sal-body.film.glb"))),
    })(SAL, stage, ctx);
    expect(got).toBe(drawer);
    expect(asked).toHaveLength(1);
    expect(asked[0]).toMatchObject({ files: { body: "/out/work/sal/sal-body", head: "/out/work/look/ict_facekit/sal-head" }, tier: "film", facesUrl: "/faces", stepped: true });
    expect(builtState().drawn).toBe("stand-in");
    expect(builtState().why).toContain("404 sal-body.film.glb");
    expect(builtState().man).toBeNull();
  });

  it("builtPlays: false while the stand-in is drawn; with the built man drawn it is true for exactly the actions and variants playedFor marks PLAYS, and false again when a later build gives the stand-in", async () => {
    const shows = (JSON.parse(readFileSync("src/scenes/sal/built/shows.json", "utf8")) as { shows: Shows }).shows;
    // a man of this test's own: no file is read; his performances are the names shows.json holds
    const names: ReadonlySet<string> = new Set(Object.values(shows).flat());
    expect(names.size).toBeGreaterThan(0);
    const root = new THREE.Object3D();
    const man = { root, names } as unknown as BuiltSal;
    const asked: [string, number][] = [];
    for (const [action, rows] of Object.entries(shows)) for (let v = 0; v < rows.length + 1; v++) asked.push([action, v]);
    asked.push(["fix his hair", 0], ["no such action", 0], ["idle", 0]);
    // 1. the stand-in is drawn: nothing is the built man's
    await builtSal({ files: { body: "/a", head: "/b" }, site: "/", standIn: () => drawer, load: () => Promise.reject(new Error("404")) })(SAL, stage, ctx);
    for (const [action, v] of asked) expect(builtPlays(action, v), `${action} #${v}, the stand-in drawn`).toBe(false);
    // 2. the built man is drawn
    const added: unknown[] = [];
    const open = { tier: "film", root: { add: (x: unknown) => void added.push(x) } } as unknown as Stage;
    await builtSal({ files: { body: "/a", head: "/b" }, site: "/", standIn: () => drawer, load: () => Promise.resolve(man) })(SAL, open, ctx);
    expect(builtState().drawn).toBe("built");
    expect(added).toEqual([root]);
    let plays = 0;
    for (const [action, v] of asked) {
      const kind = playedFor(action, v, names, shows).kind;
      expect(builtPlays(action, v), `${action} #${v}: playedFor says ${kind}`).toBe(kind === "PLAYS");
      if (kind === "PLAYS") plays += 1;
    }
    expect(plays, "some asked action is his own").toBeGreaterThan(0);
    for (const action of Object.keys(shows)) expect(builtPlays(action, 0), action).toBe(true);
    expect(builtPlays("fix his hair", 0), "an action with no performance of his own keeps its flag").toBe(false);
    expect(builtPlays("no such action", 0)).toBe(false);
    // 3. a later build that falls back: false again
    await builtSal({ files: { body: "/a", head: "/b" }, site: "/", standIn: () => drawer, load: () => Promise.reject(new Error("404")) })(SAL, stage, ctx);
    for (const [action, v] of asked) expect(builtPlays(action, v), `${action} #${v}, the stand-in drawn again`).toBe(false);
  });

  it("the puppet's system takes a drawer only when one is given: the option is read in one place and the stand-in's line is as it was", () => {
    const source = readFileSync("src/scenes/sal/puppet/system.ts", "utf8");
    expect(source.match(/options\.drawer/g)).toHaveLength(2);
    expect(source).toContain("if (options.drawer) {");
    // Vince and Donnie give no drawer
    for (const man of ["vince", "donnie"]) expect(readFileSync(`src/scenes/${man}/index.ts`, "utf8")).not.toContain("drawer");
  });
});

// WHAT HE WEARS (src/scenes/sal/built/wear.ts; the lead's ruling B202): the look's materials by name.
import * as THREE from "three";
import { materialNumbers } from "../src/world/look";
import { glbJson } from "../src/scenes/sal/built/played.tool";
import { builtOnDisk, builtPaths } from "../src/scenes/sal/built/testing";
import { KEPT, PAINTED, WORN, plainName, wearWorld, wornAs } from "../src/scenes/sal/built/wear";

describe("what the built Sal wears", () => {
  it("every name of the map is a material of the world (config/look.json), no name is in both lists, and the loader wears the world's unless a bench asks for the file's", () => {
    for (const [file, world] of Object.entries(WORN)) {
      expect(materialNumbers(world), `${file} -> ${world}`).toBeDefined();
      expect(typeof materialNumbers(world).colourA).toBe("string");
      expect(KEPT, file).not.toContain(file);
    }
    expect(WORN.sal_cloth_pinstripe).toBe("wool");
    expect(WORN.sal_clay_skin).toBe("clay");
    const source = readFileSync("src/scenes/sal/built/load.ts", "utf8");
    expect(source).toContain("man.root.userData.wear = o.fileMaterials ? null : wearWorld(man.root, o.tier);");
  });

  it("wearWorld changes a material for the world's by its name, one world material for every mesh of that name, and leaves the kept and the unnamed as they are, saying which", () => {
    const named = (name: string) => Object.assign(new THREE.MeshStandardMaterial(), { name });
    const suit = named("sal_cloth_pinstripe");
    const shirt = named("sal_cloth_shirt");
    const odd = named("sal_new_thing");
    const eye = named("clay_eye.001");
    const root = new THREE.Group();
    const meshes = [suit, suit, named("sal_clay_skin"), shirt, odd, eye].map((m) => new THREE.Mesh(new THREE.BufferGeometry(), m));
    root.add(...meshes);
    const made: string[] = [];
    const wear = wearWorld(root, "film", (name, _tier, options) => (made.push(name), Object.assign(new THREE.MeshBasicMaterial(), { name: options.name })));
    expect(wear).toEqual({ worn: { sal_cloth_pinstripe: "wool", sal_clay_skin: "clay" }, kept: ["sal_cloth_shirt", "clay_eye.001"], neither: ["sal_new_thing"], painted: [] });
    expect(made).toEqual(["wool", "clay"]);
    // ONE CLAY: the head's skin wears the world's clay; with painted points its clay is its own, white, the paint on; with none it is the hands' clay
    const painted = new THREE.BufferGeometry();
    painted.setAttribute("color", new THREE.BufferAttribute(new Float32Array(9), 3));
    const head = new THREE.Group();
    const parts = [new THREE.Mesh(painted, named("clay_head")), new THREE.Mesh(new THREE.BufferGeometry(), named("sal_clay_skin")), new THREE.Mesh(new THREE.BufferGeometry(), named("clay_head"))];
    head.add(...parts);
    const worn = wearWorld(head, "film", (_name, _tier, options) => Object.assign(new THREE.MeshStandardMaterial({ color: 0x804020 }), { name: options.name }));
    expect(worn.worn).toEqual({ clay_head: "clay", sal_clay_skin: "clay" });
    expect(worn.painted).toEqual(["clay_head"]);
    const skin = parts[0]!.material as THREE.MeshStandardMaterial;
    expect(skin.name).toBe("sal.built.clay.painted");
    expect(skin.vertexColors).toBe(true);
    expect(skin.color.getHex()).toBe(0xffffff);
    const hand = parts[1]!.material as THREE.MeshStandardMaterial;
    expect(hand.vertexColors).toBe(false);
    expect(hand.color.getHex()).toBe(0x804020);
    expect(parts[2]!.material).toBe(hand);
    expect(WORN.clay_head).toBe("clay");
    expect(PAINTED).toEqual(["clay_head"]);
    expect((meshes[0]!.material as THREE.Material).name).toBe("sal.built.wool");
    expect(meshes[1]!.material).toBe(meshes[0]!.material);
    expect((meshes[2]!.material as THREE.Material).name).toBe("sal.built.clay");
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
