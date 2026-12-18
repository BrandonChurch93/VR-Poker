// B11498 and B11509 (trial), the shop wire builder's own scratch rows; no file of another owner is changed by them.
// A page the browser kept and brings back whole (pageshow, persisted) after the pack manifest's asks were all spent
// on a failure of the line: the failed answer is forgotten, and the NEXT request by a caller asks afresh. The
// pageshow itself asks nothing, starts nothing, and never touches a success, an ask on its way, another generation,
// a page that is gone, or an answer the site itself gave (404, 410, a page of HTML, a body that is not JSON, a
// manifest the build does not take).
// The rows hold on a tree that asks twice in all (S, T7) and on one that asks a third time 4 s later (T5, T8): a
// request is made, the clock is moved on past any wait, and a request is made again, until no request asks.
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { getPackManifest, resetPackCaches } from "../src/core/packs.js";

const MANIFEST = "packs/manifest.json";
const GOOD = { v: 1, compact: true, faces: "packs/face.json", facesLater: "packs/later.json", audioPacks: ["packs/audio-0.bin"], audioIndex: "packs/audio-index.json", sizes: { "packs/audio-0.bin": 10 } };
type Answer = "throw" | "abort" | "ok" | "rejected" | "html" | "garbage" | number | Promise<Response>;
let plan: Answer[] = [];
let asked = 0;
let nowMs = 0;
let heard: Record<string, ((e: { persisted?: boolean }) => void)[]> = {};
const tell = (type: "pageshow" | "pagehide", persisted: boolean) => (heard[type] ?? []).forEach((h) => h({ persisted }));
/** The most the page may ask for its manifest before it gives up, on any of the trees. */
const MOST = 3;
/** Requests, each 5 s after the last, until one asks nothing: every ask the page will make by itself is then spent. Returns the last answer. */
const spend = async () => {
  let answer = await getPackManifest();
  for (let i = 0; i < 6; i++) {
    const before = asked;
    nowMs += 5000;
    answer = await getPackManifest();
    if (asked === before) break;
  }
  return answer;
};
/** Asks made by one more request 5 s on. */
const moreAsks = async () => {
  const before = asked;
  nowMs += 5000;
  await getPackManifest();
  return asked - before;
};

beforeEach(() => {
  resetPackCaches();
  plan = [];
  asked = 0;
  nowMs = 1000;
  heard = {};
  vi.spyOn(performance, "now").mockImplementation(() => nowMs);
  vi.stubGlobal("addEventListener", (type: string, h: (e: { persisted?: boolean }) => void) => void (heard[type] ??= []).push(h));
  vi.stubGlobal("__VR_POKER_EMBEDDED__", true);
  vi.stubGlobal("document", { querySelector: () => ({}) });
  vi.stubGlobal("fetch", async (url: string) => {
    if (url.replace(/^\.\//, "") !== MANIFEST) return new Response("", { status: 404 });
    asked++;
    const a = plan.shift() ?? "ok";
    if (a === "throw") throw new TypeError("Failed to fetch");
    if (a === "abort") throw new DOMException("The user aborted a request.", "AbortError");
    if (typeof a === "number") return new Response("", { status: a });
    if (a === "rejected") return Response.json({ v: 1, compact: true });
    if (a === "html") return new Response("<!doctype html><title>not here</title>", { headers: { "content-type": "text/html; charset=utf-8" } });
    if (a === "garbage") return new Response("{ this is not", { headers: { "content-type": "application/json" } });
    if (a === "ok") return Response.json(GOOD);
    return a;
  });
});
afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
  resetPackCaches();
});

describe("B11498: a kept page brought back after the pack manifest's asks were spent", () => {
  it("THE MEND: every ask thrown, pageshow (persisted) asks nothing itself, and the next request asks afresh and takes the manifest", async () => {
    plan = ["throw", "abort", "throw"];
    expect(await spend()).toBeNull();
    const spent = asked;
    expect(spent).toBeLessThanOrEqual(MOST);
    expect(await moreAsks()).toBe(0);
    tell("pageshow", true);
    await Promise.resolve();
    nowMs += 5000;
    expect(asked).toBe(spent);
    plan = [];
    expect(await getPackManifest()).toEqual(GOOD);
    expect(asked).toBe(spent + 1);
  });
  it("a 503 at every ask is a failure of the line too: asked afresh after the pageshow", async () => {
    plan = [503, 503, 503];
    expect(await spend()).toBeNull();
    const spent = asked;
    tell("pageshow", true);
    plan = [];
    expect(await getPackManifest()).toEqual(GOOD);
    expect(asked).toBe(spent + 1);
  });
  it("back to back: two pageshows give one fresh budget, not two; a failure of that budget stays until the next pageshow", async () => {
    plan = Array<Answer>(12).fill("throw");
    expect(await spend()).toBeNull();
    const first = asked;
    tell("pageshow", true);
    tell("pageshow", true);
    expect(await spend()).toBeNull();
    // The fresh budget is the page's own budget once over, and no more.
    expect(asked).toBe(first * 2);
    expect(await moreAsks()).toBe(0);
    tell("pageshow", true);
    plan = [];
    expect(await getPackManifest()).toEqual(GOOD);
    expect(asked).toBe(first * 2 + 1);
  });
  it("a success is never let go: pageshow twice, and the same answer with no new ask", async () => {
    const first = getPackManifest();
    expect(await first).toEqual(GOOD);
    tell("pageshow", true);
    tell("pageshow", true);
    nowMs += 5000;
    expect(getPackManifest()).toBe(first);
    expect(asked).toBe(1);
  });
  it("unpersisted: a pageshow that is no bringing back (the page's first showing) changes nothing", async () => {
    plan = Array<Answer>(6).fill("throw");
    expect(await spend()).toBeNull();
    tell("pageshow", false);
    expect(await moreAsks()).toBe(0);
  });
  // B11524: the page's FIRST showing. Every page is told pageshow (not persisted) once, after its load, in the
  // middle of the start's own asks. It makes no request and spends no ask: the asks are the same, one by one,
  // as on a page that is told nothing, whether the last ask comes or fails.
  for (const [name, rest] of [["the ask after the wait comes", ["throw", "ok"]], ["every ask fails", ["throw", "throw", "throw", "throw"]]] as [string, Answer[]][]) {
    it(`initial navigation (${name}): a pageshow (not persisted) while the first ask is on its way, in the wait and after makes no request and spends no ask`, async () => {
      const night = async (shown: boolean) => {
        resetPackCaches();
        asked = 0;
        nowMs = 1000;
        const trace: string[] = [];
        let byShows = 0;
        const step = (what: string, answer?: unknown) => {
          const before = asked;
          if (shown) tell("pageshow", false);
          byShows += asked - before;
          trace.push(`${what}: asked ${asked}${answer === undefined ? "" : answer ? " manifest" : " none"}`);
        };
        let fail: (e: Error) => void = () => {};
        plan = [new Promise<Response>((_ok, no) => (fail = no)), ...rest];
        const first = getPackManifest();
        await Promise.resolve();
        step("first ask on its way");
        fail(new TypeError("Failed to fetch"));
        step("first answer", await first);
        for (const wait of [1000, 2000, 2000, 5000, 5000]) {
          nowMs += wait;
          step(`${nowMs - 1000} ms`, await getPackManifest());
        }
        return { trace, byShows };
      };
      const none = await night(false);
      const told = await night(true);
      console.log(`INITIAL ${name}: ${JSON.stringify(told.trace)}`);
      expect(told.byShows).toBe(0);
      expect(told.trace).toEqual(none.trace);
    });
  }
  it("destroyed: a page that went for good (pagehide, not persisted) is not asked for again, whatever is told after", async () => {
    plan = Array<Answer>(6).fill("throw");
    expect(await spend()).toBeNull();
    tell("pagehide", false);
    tell("pageshow", true);
    expect(await moreAsks()).toBe(0);
  });
  it("a kept page (pagehide, persisted) that is shown again is asked afresh", async () => {
    plan = ["throw", "throw", "throw"];
    expect(await spend()).toBeNull();
    const spent = asked;
    tell("pagehide", true);
    tell("pageshow", true);
    plan = [];
    expect(await getPackManifest()).toEqual(GOOD);
    expect(asked).toBe(spent + 1);
  });
  it("in flight: a pageshow while the asks are still on their way adds no ask and gives no second budget; the failure that lands after it stays", async () => {
    let fail: (e: Error) => void = () => {};
    plan = [new Promise<Response>((_ok, no) => (fail = no)), "throw", "throw", "throw", "throw", "throw"];
    const first = getPackManifest();
    await Promise.resolve();
    tell("pageshow", true);
    expect(getPackManifest()).toBe(first);
    expect(asked).toBe(1);
    fail(new TypeError("Failed to fetch"));
    expect(await first).toBeNull();
    expect(await spend()).toBeNull();
    expect(asked).toBeLessThanOrEqual(MOST);
    expect(await moreAsks()).toBe(0);
  });
  it("in the wait: a pageshow between two asks of one budget gives no second budget", async () => {
    // The page's own budget, measured with no pageshow: on a tree that spends it all at once there is no wait
    // between two asks of it, and the row has nothing to hold there (the pageshow after it is "back to back"'s).
    plan = Array<Answer>(12).fill("throw");
    expect(await spend()).toBeNull();
    const budget = asked;
    resetPackCaches();
    asked = 0;
    plan = Array<Answer>(12).fill("throw");
    expect(await getPackManifest()).toBeNull();
    if (asked === budget) return;
    tell("pageshow", true);
    expect(await spend()).toBeNull();
    expect(asked).toBe(budget);
    expect(await moreAsks()).toBe(0);
  });
  it("another generation: a failure of a cleared generation is not reopened, and the new generation's own answer is not touched", async () => {
    let fail: (e: Error) => void = () => {};
    plan = [new Promise<Response>((_ok, no) => (fail = no))];
    const old = getPackManifest();
    await Promise.resolve();
    resetPackCaches();
    const fresh = getPackManifest();
    expect(await fresh).toEqual(GOOD);
    // The old generation's first ask fails now, and any ask it still makes with it.
    plan = ["throw"];
    fail(new TypeError("Failed to fetch"));
    expect(await old).toBeNull();
    const before = asked;
    tell("pageshow", true);
    nowMs += 5000;
    expect(getPackManifest()).toBe(fresh);
    expect(asked).toBe(before);
  });
  for (const [name, answers] of [
    ["404", [404, 404]],
    ["410", [410, 410]],
    ["a page of HTML", ["html", "html"]],
    ["a manifest the build does not take", ["rejected", "rejected"]],
    ["a body that is not JSON", ["garbage", "garbage"]],
    ["a thrown ask and then 404", ["throw", 404]],
    ["404 and then thrown asks", [404, "throw", "throw"]],
  ] as [string, Answer[]][]) {
    it(`the site's own word is final (${name}): not asked again after a pageshow`, async () => {
      plan = [...answers];
      expect(await spend()).toBeNull();
      // Every answer of the row was given, but for the last where the tree asks twice in all.
      expect(plan.length).toBeLessThanOrEqual(answers.length - 2);
      tell("pageshow", true);
      plan = [];
      expect(await moreAsks()).toBe(0);
      expect(await getPackManifest()).toBeNull();
    });
  }
});
