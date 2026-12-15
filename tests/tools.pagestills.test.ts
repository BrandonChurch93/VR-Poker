// The lines of tools/pagestills.mjs (kit/09-QA-GAUNTLET.md, row 16): "A phone-width window; a browser without
// WebGL | The picture of the room and one sentence; nothing that looks playable; no error on screen | Two
// stills". The run itself needs a browser; what it reads is judged here.
import { describe, expect, it } from "vitest";
// @ts-expect-error a plain module of tools/
import { pageStillLines, lastLine, sentences, PASS, FAIL } from "../tools/lib/pagestills-plan.mjs";

type Line = { state: string; name: string; words: string };
const PHONE = "VR Poker is played in a VR headset or at a desktop computer with a mouse and keyboard.";
const NOGL = "This browser cannot draw the game, so try a current Chrome or Edge at a desktop, or the browser of a Meta Quest headset.";
const view = (key: "phone" | "noWebgl", over: Record<string, unknown> = {}, read: Record<string, unknown> = {}) => {
  const sentence = key === "phone" ? PHONE : NOGL;
  return {
    key,
    what: key === "phone" ? "a phone-width window" : "a browser without WebGL",
    wantState: key,
    wantSentence: sentence,
    premise: { ok: true, words: "as named" },
    read: { state: key, say: sentence, sayShown: true, stillShown: true, canvasShown: false, controls: [], text: `VR Poker\n\n${sentence}`, ...read },
    still: { file: `page.${key}.png`, width: 390, height: 844 },
    errors: [],
    console: [],
    ...over,
  };
};
const opts = { titleWords: ["VR Poker"] };
const lines = (...views: unknown[]): Line[] => pageStillLines(views, opts);

describe("the two stills of the gauntlet's row 16, by the row's own words", () => {
  it("five lines for each window, all PASS when each is as the row words it", () => {
    const l = lines(view("phone"), view("noWebgl"));
    expect(l.map((x) => x.name)).toEqual([
      "the window is a phone-width window",
      "the picture of the room and one sentence (a phone-width window)",
      "nothing that looks playable (a phone-width window)",
      "no error on screen (a phone-width window)",
      "a still (a phone-width window)",
      "the window is a browser without WebGL",
      "the picture of the room and one sentence (a browser without WebGL)",
      "nothing that looks playable (a browser without WebGL)",
      "no error on screen (a browser without WebGL)",
      "a still (a browser without WebGL)",
    ]);
    expect(l.every((x) => x.state === PASS)).toBe(true);
    expect(lastLine(l)).toBe("Page stills: PASS, 10 lines; the two stills are not read by eye.");
  });
  it("one sentence is one sentence", () => {
    expect(sentences(PHONE)).toBe(1);
    expect(sentences(NOGL)).toBe(1);
    expect(sentences("One. Two.")).toBe(2);
  });
  it("a window that is not what the row names fails: a browser that still draws WebGL is not one without", () => {
    const l = lines(view("phone"), view("noWebgl", { premise: { ok: false, words: "this browser still gives a context for webgl2" } }));
    expect(l[5]).toEqual({ state: FAIL, name: "the window is a browser without WebGL", words: "this browser still gives a context for webgl2" });
  });
  it("another state, no picture, another sentence, a second sentence or other words fail", () => {
    const second = (read: Record<string, unknown>) => lines(view("phone", {}, read), view("noWebgl"))[1];
    expect(second({ state: "first" }).words).toMatch(/in the state "first", not "phone"/);
    expect(second({ stillShown: false }).words).toMatch(/picture of the room is not shown/);
    expect(second({ sayShown: false }).words).toMatch(/no sentence is shown/);
    expect(second({ say: "Something else." }).words).toMatch(/not src\/copy\.ts's/);
    expect(second({ text: `VR Poker\n${PHONE}\nStand-in picture, not a frame of the game yet.` }).words).toMatch(/other words on the page: "Stand-in picture/);
    expect(second({}).state).toBe(PASS);
  });
  it("a control that is shown, or the game's canvas, looks playable and fails", () => {
    const third = (read: Record<string, unknown>) => lines(view("phone", {}, read), view("noWebgl"))[2];
    expect(third({ controls: [{ id: "sit", name: "Sit down" }] }).words).toMatch(/1 controls are shown: Sit down/);
    expect(third({ canvasShown: true }).state).toBe(FAIL);
  });
  it("a word of an error on the page, or an error thrown in the page, fails; a console line alone is named, not failed", () => {
    const fourth = (over: Record<string, unknown>, read: Record<string, unknown> = {}) => lines(view("phone"), view("noWebgl", over, read))[8];
    expect(fourth({}, { text: `VR Poker\n${NOGL}\nTypeError: x is undefined` }).state).toBe(FAIL);
    expect(fourth({ errors: ["boom"] }).words).toMatch(/1 page errors: boom/);
    const named = fourth({ console: ["error: WebGL2 is not available"] });
    expect(named.state).toBe(PASS);
    expect(named.words).toMatch(/1 console lines of the kind "error" \(not on screen: error: WebGL2/);
  });
  it("no still, a failed run, or a window that was not run is not PASS", () => {
    expect(lines(view("phone", { still: null }), view("noWebgl"))[4].state).toBe(FAIL);
    const failed = lines(view("phone", { failed: "the page did not load" }), view("noWebgl"));
    expect(failed[0]).toEqual({ state: FAIL, name: "the picture of the room and one sentence (a phone-width window)", words: "the run failed: the page did not load" });
    const alone = lines(view("phone"));
    expect(alone.at(-1)).toEqual({ state: FAIL, name: "a still (a browser without WebGL)", words: "not run" });
    expect(lastLine(alone)).toBe("Page stills: FAIL, 1 of 6 lines not passed.");
  });
});
