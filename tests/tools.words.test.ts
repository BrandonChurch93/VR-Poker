// What `npm run still` prints about a drawn frame (tools/lib/words.mjs). A game preset is drawn by the game's
// scene, whose page gives no `stats().built` and no `info().shapes`: the still was written and then the
// command failed on its own printout ("Cannot read properties of undefined (reading 'triangles')").
// Pure: no page, no file, no network, no wall-time wait.
import { describe, expect, it } from "vitest";
// @ts-expect-error plain JavaScript helper command
import { costWords, drawnWords, shapesWords } from "../tools/lib/words.mjs";

describe("the words of a still", () => {
  const perSample = { calls: 211, triangles: 123456.4 };
  it("names the cost and what was built for the Phase 0 test scene, as before", () => {
    expect(costWords({ perSample, built: { triangles: 250000, headPoints: 30000 } })).toBe("One sample: 123,456 triangles in 211 draws. Built: 250,000 triangles, 30,000 head points in three heads.");
    expect(shapesWords({ Sal: { found: 52, wanted: 52, missing: [] }, Vince: { found: 52, wanted: 52, missing: [] } })).toBe("Face shapes: every name found on every head (52, 52).");
    expect(shapesWords({ Sal: { found: 50, wanted: 52, missing: ["jawOpen", "blink_L"] } })).toBe("Face shapes missing: Sal jawOpen blink_L");
  });
  it("does not fail on a game preset, whose page gives no built count and no face shapes, and says so", () => {
    // stats() of a game preset as JSON brings it over: `built: undefined` is dropped on the way.
    const game = JSON.parse(JSON.stringify({ calls: 300, triangles: 9000, samples: 1, perSample, built: undefined }));
    expect(game.built).toBeUndefined();
    expect(costWords(game)).toBe("One sample: 123,456 triangles in 211 draws. Built: the page gave no count for this scene (the game's scene gives none; only the Phase 0 test scene does).");
    expect(shapesWords(undefined)).toContain("the page named none for this scene");
    expect(shapesWords({})).toContain("the page named none for this scene");
    expect(costWords(undefined)).toContain("the page gave no count of triangles and draws");
    expect(costWords({ perSample, built: { triangles: 12 } })).toBe("One sample: 123,456 triangles in 211 draws. Built: 12 triangles.");
  });
  it("says what the page says is drawn: each man, and the stand-ins by the register and the page's flags (B8065)", () => {
    const men = { Sal: { drawn: "built", why: "x", set: "rough" }, Vince: { drawn: "stand-in", why: "404 vince-body.rough.glb", set: null }, Donnie: { drawn: "built", why: "y", set: "film" } };
    const status = { registerKnown: true, registerRows: 1838, registerStandIns: 357, byUnit: { sal: 88, sound: 101 }, flagged: ["a.b", "c.d"], flaggedNotInRegister: ["c.d"], total: 358 };
    expect(drawnWords(men, status)).toBe(
      "Men: Sal built (rough), Vince stand-in (404 vince-body.rough.glb), Donnie built (film). Stand-ins: 357 of 1,838 rows of the register are stand-ins (sal 88, sound 101); 2 flagged on this page; 358 in all. 1 flagged on the page and not a stand-in in the register: c.d.",
    );
    expect(drawnWords(men, { registerKnown: false, flagged: ["a.b"], flaggedNotInRegister: [], total: 1 })).toContain("the build had no register, so the count is the page's flags alone; 1 flagged on this page; 1 in all.");
    expect(drawnWords(null, null)).toBe("Men: the page named none for this scene. Stand-ins: the page gave no status for this scene.");
    expect(drawnWords(undefined, undefined)).toContain("the page gave no status");
  });
});
