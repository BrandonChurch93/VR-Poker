// LOADING THE BUILT SAL (src/scenes/sal/built/index.ts). The public page ships none of his four built
// files today (ruling B91: they are written at the Look lock). Held here: while that is so, the page
// asks for no file and draws the stand-in exactly as before; a file that is not found, or that does
// not join, gives the stand-in and throws nothing; the word in shipped.ts is true to the disk; and the
// puppet's system without a drawer builds the stand-in as it did.
import { existsSync, readFileSync } from "node:fs";
import { afterEach, describe, expect, it, vi } from "vitest";
import { config } from "../src/core/config";
import type { Ctx, Stage } from "../src/core/world";
import { builtSal, builtState, shippedFiles, type Drawer } from "../src/scenes/sal/built";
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

  it("the puppet's system takes a drawer only when one is given: the option is read in one place and the stand-in's line is as it was", () => {
    const source = readFileSync("src/scenes/sal/puppet/system.ts", "utf8");
    expect(source.match(/options\.drawer/g)).toHaveLength(2);
    expect(source).toContain("if (options.drawer) {");
    // Vince and Donnie give no drawer
    for (const man of ["vince", "donnie"]) expect(readFileSync(`src/scenes/${man}/index.ts`, "utf8")).not.toContain("drawer");
  });
});
