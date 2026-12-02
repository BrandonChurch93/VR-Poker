// WHAT info() SAYS OF THE MEN (the lead's ruling B208, 4c and 2b; src/capture/meninfo.ts), against the shape
// of the scene's own `builtState()` with MADE-UP states: no built file is on this machine.
import { describe, expect, it } from "vitest";
import { assetsOf, manInfoOf, type SceneState } from "../src/capture/meninfo";
import { builtState } from "../src/scenes/sal/built";
import { menDrawn } from "../src/scenes/sal/puppet/limit";

const builtFrom = (set: unknown): SceneState => ({ drawn: "built", why: "body /assets/men/sal-body, head /assets/men/sal-head", man: { root: { userData: { set } } } });

describe("info().men and info().assets (B208)", () => {
  it("the scene's own state and the puppet's own have the shapes that are read", () => {
    // The two lines that join the branches: builtState() of src/scenes/sal/built and menDrawn() of the puppet.
    const scene: SceneState = builtState();
    expect(["not built yet", "stand-in", "built"]).toContain(scene.drawn);
    expect(typeof scene.why).toBe("string");
    expect(manInfoOf(scene, menDrawn("Sal")).set).toBe(null);
  });

  it("a built man: drawn built, the scene's own sentence, and the set he was really loaded from", () => {
    expect(manInfoOf(builtFrom("rough"))).toEqual({ drawn: "built", why: "body /assets/men/sal-body, head /assets/men/sal-head", set: "rough" });
    expect(manInfoOf(builtFrom("film"), { drawn: "given", why: "" }).set).toBe("film");
    // a set that is neither is not passed on as one
    expect(manInfoOf(builtFrom("big")).set).toBe(null);
  });

  it("a stand-in: the reason is kept, and no set", () => {
    const why = "a built file was not found or did not join: 404 sal-body.film.glb";
    expect(manInfoOf({ drawn: "stand-in", why, man: null })).toEqual({ drawn: "stand-in", why, set: null });
    expect(manInfoOf({ drawn: "not built yet", why: "", man: null })).toEqual({ drawn: "not built yet", why: "", set: null });
    // the scene says built and holds no man: not passed on as built
    expect(manInfoOf({ drawn: "built", why: "x", man: null }).drawn).toBe("stand-in");
  });

  it("the puppet's word wins where it drew the stand-in itself (the files came too late), whatever the scene says later", () => {
    const late = { drawn: "stand-in" as const, why: "his built files did not come within 30 seconds (B208): the stand-in is drawn" };
    expect(manInfoOf(builtFrom("film"), late)).toEqual({ drawn: "stand-in", why: late.why, set: null });
  });

  it("info().assets is the set the men were really loaded from; with no built man, the set of the tier as before", () => {
    expect(assetsOf({ Sal: manInfoOf(builtFrom("rough")) }, "film")).toBe("rough");
    expect(assetsOf({ Sal: manInfoOf(builtFrom("film")) }, "rough")).toBe("film");
    expect(assetsOf({ Sal: manInfoOf({ drawn: "stand-in", why: "", man: null }) }, "film")).toBe("film");
    expect(assetsOf(null, "rough")).toBe("rough");
  });
});
