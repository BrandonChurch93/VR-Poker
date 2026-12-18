// B11579 (trial), the shop wire builder's own scratch rows; no file of another owner is changed by them.
// THE FIRST FACES PACK (getFacesPack, src/core/packs.ts) WHEN THE LINE FAILED AND THE SITE DID NOT SAY NO.
//   A. The null was made with NO MANIFEST (the manifest had not come). It is not kept: the next request of a caller
//      goes to the manifest again, which answers from its own keeping (no request while it waits or is given up).
//   B. The manifest was whole and the faces pack's OWN file failed at both of its asks (thrown, 5xx). Kept as none,
//      as before, until the browser brings a kept page back (pageshow, persisted): then the next request of a caller
//      asks afresh. The pageshow asks nothing.
// Never asked again, pageshow or not: a faces file the site says it has not (404), a pack that is not a pack, a
// manifest the site says it has not; a pack that came is never asked for twice.
// Every row goes through the real calls (getFacesPack, getPackManifest, prefetchDeferredPacks, and the faces
// builder's store, src/faces/store.ts, read and not edited). The site and the browser's events are made up.
import fs from "node:fs";
import path from "node:path";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { fetchPackedAudio, getFacesPack, getPackManifest, prefetchDeferredPacks, resetPackCaches } from "../src/core/packs.js";
import { beginDeferredFaces, clearManifestCache, deferFaces, facesButtonReady, loadFaceIndex, loadPerformance } from "../src/faces/store";
import { isFirstNightLine } from "../src/sound/loader";

const MANIFEST = "packs/manifest.json";
const FACES = "packs/face.json";
const LATER = "packs/later.json";
const GOOD = { v: 1, compact: true, faces: FACES, facesLater: LATER, audioPacks: ["packs/audio-0.bin"], audioIndex: "packs/audio-index.json", sizes: { "packs/audio-0.bin": 10 } };
const EMPTY_PACK = { v: 1, rows: {}, sidecars: {}, index: { v: 1, hz: 60, stepHz: 15, rows: {} } };
/** "throw": the fetch fails. A number: that status. "bad": JSON that is no pack. "cut": a 200 whose body is not JSON.
 *  "broken": a 200 whose body cannot be read to its end. "loose": the manifest of a site that is not compact. */
/** "hold": held, then the fetch fails. "hold404": held, then the site says 404. "holdok": held, then the file comes. */
type Answer = "throw" | "ok" | "bad" | "cut" | "broken" | "hold" | "hold404" | "holdok" | "loose" | number;
let manifestPlan: Answer[] = [];
let facesPlan: Answer[] = [];
let pack: unknown = EMPTY_PACK;
let asked: string[] = [];
let held: (() => void)[] = [];
let nowMs = 0;
let heard: Record<string, ((e: { persisted?: boolean }) => void)[]> = {};
const tell = (type: "pageshow" | "pagehide", persisted: boolean) => (heard[type] ?? []).forEach((h) => h({ persisted }));
const asks = (file: string) => asked.filter((f) => f === file).length;
const settle = async () => { for (let i = 0; i < 20; i++) await Promise.resolve(); };
const answer = async (a: Answer, body: unknown): Promise<Response> => {
  if (a === "hold" || a === "hold404" || a === "holdok") await new Promise<void>((go) => held.push(go));
  if (a === "hold404") return new Response("", { status: 404 });
  if (a === "throw" || a === "hold") throw new TypeError("Failed to fetch");
  if (typeof a === "number") return new Response("", { status: a });
  if (a === "bad") return Response.json({ v: 1, rows: [] });
  if (a === "cut") return new Response('{"v":1,"rows":{', { status: 200 });
  if (a === "broken") return new Response(new ReadableStream({ start: (c) => c.error(new TypeError("network error")) }), { status: 200 });
  if (a === "loose") return Response.json({ ...(body as object), compact: false });
  return Response.json(body);
};

beforeEach(() => {
  resetPackCaches();
  clearManifestCache();
  manifestPlan = [];
  facesPlan = [];
  pack = EMPTY_PACK;
  asked = [];
  held = [];
  nowMs = 1000;
  heard = {};
  vi.spyOn(performance, "now").mockImplementation(() => nowMs);
  vi.stubGlobal("addEventListener", (type: string, h: (e: { persisted?: boolean }) => void) => void (heard[type] ??= []).push(h));
  vi.stubGlobal("__VR_POKER_EMBEDDED__", true);
  vi.stubGlobal("document", { querySelector: () => ({}) });
  vi.stubGlobal("fetch", async (url: string) => {
    const file = url.replace(/^\.\//, "");
    asked.push(file);
    if (file === MANIFEST) return answer(manifestPlan.shift() ?? "ok", GOOD);
    if (file === FACES) return answer(facesPlan.shift() ?? "ok", pack);
    if (file === LATER) return Response.json({ v: 1, rows: {}, sidecars: {} });
    if (file === GOOD.audioIndex) return Response.json({ v: 1, entries: { "audio/a.ogg": [0, 0, 10] }, packs: GOOD.audioPacks });
    if (file === GOOD.audioPacks[0]) return new Response(new Uint8Array(10));
    return new Response("", { status: 404 });
  });
});
afterEach(() => {
  deferFaces(false);
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
  resetPackCaches();
  clearManifestCache();
});

/** The manifest's whole budget is spent on failures of the line; the faces pack was asked for meanwhile. */
const manifestLost = async () => {
  manifestPlan = Array<Answer>(12).fill("throw");
  const first = await getFacesPack();
  for (let i = 0; i < 4; i++) {
    nowMs += 5000;
    await getPackManifest();
  }
  expect(first).toBeNull();
  expect(await getPackManifest()).toBeNull();
  manifestPlan = [];
};
/** The manifest whole, the faces pack's own file answered `a` at both of its asks. */
const facesFailed = async (a: Answer, b: Answer = a) => {
  facesPlan = [a, b];
  expect(await getFacesPack()).toBeNull();
  expect(asks(FACES)).toBe(2);
  facesPlan = [];
};
/** Ten requests of callers, five seconds apart: how many requests the site saw for them, and the last answer. */
const tenRequests = async () => {
  const before = asked.length;
  let last: unknown = null;
  for (let i = 0; i < 10; i++) {
    nowMs += 5000;
    last = await getFacesPack();
  }
  return { requests: asked.length - before, last };
};

describe("B11579 A: the faces pack's null was made with no manifest", () => {
  it("THE MEND: the manifest fails at its first two asks and comes at the third, four seconds on, with no pageshow: the next request for the faces pack gets the pack, its file asked once", async () => {
    manifestPlan = ["throw", "throw"];
    expect(await getFacesPack()).toBeNull();
    expect(asks(FACES)).toBe(0);
    nowMs += 5000;
    expect(await getPackManifest()).not.toBeNull();
    expect(await getFacesPack()).not.toBeNull();
    expect(asks(FACES)).toBe(1);
    expect((await tenRequests()).requests, "a pack that came is not asked for again").toBe(0);
  });
  it("THE MEND: the manifest's whole budget lost to the line; the page kept and brought back; the next request for the faces pack gets the pack; the pageshow itself asks nothing", async () => {
    await manifestLost();
    tell("pagehide", true);
    const before = asked.length;
    tell("pageshow", true);
    tell("pageshow", true);
    await settle();
    expect(asked.length - before, "the pageshows ask nothing").toBe(0);
    expect(await getFacesPack()).not.toBeNull();
    expect(asks(FACES)).toBe(1);
  });
  it("NO STORM: while the manifest is lost and no pageshow came, ten requests for the faces pack make no request at all", async () => {
    await manifestLost();
    const ten = await tenRequests();
    expect(ten).toEqual({ requests: 0, last: null });
    expect(asks(FACES)).toBe(0);
  });
  it("AT ONCE: twenty requests for the faces pack in one turn, when the manifest's wait has run out and the site is whole: one manifest ask, one faces ask, twenty packs", async () => {
    manifestPlan = ["throw", "throw"];
    expect(await getFacesPack()).toBeNull();
    const before = asked.length;
    nowMs += 5000;
    const all = await Promise.all(Array.from({ length: 20 }, () => getFacesPack()));
    expect(all.filter((p) => p !== null).length).toBe(20);
    expect(asked.slice(before)).toEqual([MANIFEST, FACES]);
  });
  it("AT ONCE, the line still down: twenty requests in one turn after the wait make the manifest's one remaining ask and no other; twenty more make none", async () => {
    manifestPlan = Array<Answer>(12).fill("throw");
    expect(await getFacesPack()).toBeNull();
    const before = asked.length;
    nowMs += 5000;
    const all = await Promise.all(Array.from({ length: 20 }, () => getFacesPack()));
    expect(all.filter((p) => p !== null).length).toBe(0);
    expect(asked.slice(before)).toEqual([MANIFEST]);
    nowMs += 5000;
    await Promise.all(Array.from({ length: 20 }, () => getFacesPack()));
    expect(asked.slice(before)).toEqual([MANIFEST]);
  });
  it("THE SITE'S WORD: a manifest the site says it has not (404): the faces pack is none, pageshow or not, and nothing more is asked", async () => {
    manifestPlan = [404, 404, 404, 404];
    expect(await getFacesPack()).toBeNull();
    const spent = asks(MANIFEST);
    tell("pagehide", true);
    tell("pageshow", true);
    await settle();
    expect(await tenRequests()).toEqual({ requests: 0, last: null });
    expect(asks(MANIFEST)).toBe(spent);
    expect(asks(FACES)).toBe(0);
  });
  it("THE PREFETCH: the page's prefetch ran while the manifest was failing; the manifest comes at its third ask: the faces pack comes at the next request, its file asked once", async () => {
    manifestPlan = ["throw", "throw"];
    prefetchDeferredPacks();
    await settle();
    expect(await getFacesPack()).toBeNull();
    nowMs += 5000;
    expect(await getFacesPack()).not.toBeNull();
    expect(asks(FACES)).toBe(1);
  });
  it("THE PREFETCH, THEN THE FILE LOST: the prefetch ran while the manifest was failing; the faces pack is first wanted after the wait: the manifest comes, the file's one ask is thrown; kept as none; after a pageshow the next request gets the pack", async () => {
    manifestPlan = ["throw", "throw"];
    prefetchDeferredPacks();
    await settle();
    nowMs += 5000;
    facesPlan = ["throw"];
    expect(await getFacesPack()).toBeNull();
    expect([asks(MANIFEST), asks(FACES)]).toEqual([3, 1]);
    expect(await tenRequests()).toEqual({ requests: 0, last: null });
    tell("pageshow", true);
    expect(asked.length).toBe(4);
    expect(await getFacesPack()).not.toBeNull();
    expect([asks(MANIFEST), asks(FACES)]).toEqual([3, 2]);
  });
});

describe("B11579 B: the manifest whole, the faces pack's own file failed", () => {
  for (const [name, a] of [["thrown", "throw"], ["a 503", 503]] as [string, Answer][]) {
    it(`THE MEND: ${name} at both asks: kept as none with no pageshow (ten requests, none sent); after a pageshow (persisted) the next request asks afresh and gets the pack; the pageshow asks nothing`, async () => {
      await facesFailed(a);
      expect(await tenRequests()).toEqual({ requests: 0, last: null });
      tell("pagehide", true);
      const before = asked.length;
      tell("pageshow", true);
      tell("pageshow", true);
      await settle();
      expect(asked.length - before, "the pageshows ask nothing").toBe(0);
      expect(await getFacesPack()).not.toBeNull();
      expect(asks(FACES)).toBe(3);
      tell("pageshow", true);
      expect((await tenRequests()).requests, "a pack that came is not asked for again").toBe(0);
    });
  }
  for (const [name, a, b] of [["404 at both asks", 404, 404], ["a pack that is no pack", "bad", "bad"], ["a body that is not JSON", "cut", "cut"], ["thrown, then 404 (the site's word last)", "throw", 404], ["404, then thrown (the site's word first)", 404, "throw"], ["no pack, then a 503", "bad", 503], ["a 200 whose body breaks off, at both asks (counted as the site's word)", "broken", "broken"]] as [string, Answer, Answer][]) {
    it(`NEVER ASKED AGAIN: ${name}: none after a pageshow too, and nothing more is asked`, async () => {
      await facesFailed(a, b);
      tell("pagehide", true);
      tell("pageshow", true);
      await settle();
      expect(await tenRequests()).toEqual({ requests: 0, last: null });
      expect(asks(FACES)).toBe(2);
    });
  }
  it("BACK TO BACK: two pageshows give one fresh budget (two asks); a failure of that budget stays until the next pageshow", async () => {
    await facesFailed("throw");
    tell("pageshow", true);
    tell("pageshow", true);
    facesPlan = ["throw", "throw"];
    expect(await getFacesPack()).toBeNull();
    expect(asks(FACES)).toBe(4);
    facesPlan = [];
    expect(await tenRequests()).toEqual({ requests: 0, last: null });
    tell("pageshow", true);
    expect(await getFacesPack()).not.toBeNull();
    expect(asks(FACES)).toBe(5);
  });
  it("NO SUCCESS DISCARDED: thrown at both asks, the page brought back, the pack came: three more pageshows and ten requests ask nothing and give the same pack", async () => {
    await facesFailed("throw");
    tell("pageshow", true);
    const came = await getFacesPack();
    expect(came).not.toBeNull();
    expect(asks(FACES)).toBe(3);
    for (let i = 0; i < 3; i++) tell("pageshow", true);
    const after = await tenRequests();
    expect(after.requests).toBe(0);
    expect(after.last === came).toBe(true);
  });
  it("NOT A BRINGING BACK: a pageshow that is not persisted gives nothing; nor does any pageshow after a pagehide that does not keep the page", async () => {
    await facesFailed("throw");
    tell("pageshow", false);
    expect(await tenRequests()).toEqual({ requests: 0, last: null });
    tell("pagehide", false);
    tell("pageshow", true);
    expect(await tenRequests()).toEqual({ requests: 0, last: null });
    expect(asks(FACES)).toBe(2);
  });
  it("IN FLIGHT: a pageshow while the file's second ask is on its way gives nothing; the failure that lands after it stays until the next pageshow", async () => {
    facesPlan = ["throw", "hold"];
    const pending = getFacesPack();
    await settle();
    expect(asks(FACES)).toBe(2);
    tell("pageshow", true);
    held.shift()?.();
    expect(await pending).toBeNull();
    facesPlan = [];
    expect(await tenRequests()).toEqual({ requests: 0, last: null });
    tell("pageshow", true);
    expect(await getFacesPack()).not.toBeNull();
    expect(asks(FACES)).toBe(3);
  });
  it("THE STANDALONE SITE (a manifest that is not compact: one ask, no second): as it was: none after a pageshow too, nothing more asked", async () => {
    vi.stubGlobal("__VR_POKER_EMBEDDED__", false);
    manifestPlan = Array<Answer>(12).fill("loose");
    facesPlan = ["throw"];
    expect(await getFacesPack()).toBeNull();
    expect(asks(FACES)).toBe(1);
    facesPlan = [];
    tell("pagehide", true);
    tell("pageshow", true);
    expect(await tenRequests()).toEqual({ requests: 0, last: null });
  });
  it("AFTER A RESET: the caches cleared: a pageshow forgets nothing of the old generation and the new one starts whole", async () => {
    await facesFailed("throw");
    resetPackCaches();
    tell("pageshow", true);
    expect(await getFacesPack()).not.toBeNull();
    expect(asks(FACES)).toBe(3);
  });
});

describe("B11616: how an ask went belongs to its own request; nothing of an old request reaches a new one", () => {
  it("AN OLD WORD AFTER A RESET: the old generation's held ask of the faces file is answered 404 after the caches were cleared; the new generation's file is thrown at both asks; after a pageshow the next request gets the pack", async () => {
    facesPlan = ["hold404"];
    const old = getFacesPack();
    await settle();
    expect(asks(FACES)).toBe(1);
    resetPackCaches();
    held.shift()?.();
    expect(await old).toBeNull();
    facesPlan = ["throw", "throw"];
    expect(await getFacesPack()).toBeNull();
    expect(asks(FACES)).toBe(3);
    facesPlan = [];
    expect(await tenRequests()).toEqual({ requests: 0, last: null });
    tell("pageshow", true);
    expect(await getFacesPack()).not.toBeNull();
    expect(asks(FACES)).toBe(4);
  });
  it("AN OLD FAILURE LAST: the old generation's held ask fails after the reset and after the new generation's manifest and pack came by themselves: nothing discarded, nothing more asked, a pageshow changes nothing", async () => {
    facesPlan = ["hold"];
    const old = getFacesPack();
    await settle();
    resetPackCaches();
    const came = await getFacesPack();
    expect(came).not.toBeNull();
    expect([asks(MANIFEST), asks(FACES)]).toEqual([2, 2]);
    held.shift()?.();
    expect(await old).toBeNull();
    await settle();
    tell("pageshow", true);
    const after = await tenRequests();
    expect(after.requests).toBe(0);
    expect(after.last === came).toBe(true);
    expect(await getPackManifest()).not.toBeNull();
    expect([asks(MANIFEST), asks(FACES)]).toEqual([2, 2]);
  });
  it("AN OLD FAILURE LAST, the new site saying no: the new generation's faces file is 404; the old held ask fails after it; none, pageshow or not, and nothing more asked", async () => {
    facesPlan = ["hold"];
    const old = getFacesPack();
    await settle();
    resetPackCaches();
    facesPlan = [404, 404];
    expect(await getFacesPack()).toBeNull();
    const spent = asks(FACES);
    held.shift()?.();
    expect(await old).toBeNull();
    await settle();
    facesPlan = [];
    tell("pageshow", true);
    expect(await tenRequests()).toEqual({ requests: 0, last: null });
    expect(asks(FACES)).toBe(spent);
  });
  it("BOTH ON THEIR WAY: the old generation's prefetch and consumer share one held ask; after the reset the new generation's prefetch and consumer share another; the old one fails first: a second new consumer joins the new ask, one pack for both, nothing more asked, a pageshow changes nothing", async () => {
    facesPlan = ["hold"];
    prefetchDeferredPacks();
    const old = getFacesPack();
    await settle();
    expect(asks(FACES)).toBe(1);
    resetPackCaches();
    facesPlan = ["holdok"];
    prefetchDeferredPacks();
    const first = getFacesPack();
    await settle();
    expect([asks(MANIFEST), asks(FACES)]).toEqual([2, 2]);
    held.shift()?.();
    expect(await old).toBeNull();
    await settle();
    const second = getFacesPack();
    await settle();
    expect(asks(FACES)).toBe(2);
    held.shift()?.();
    const came = await first;
    expect(came).not.toBeNull();
    expect((await second) === came).toBe(true);
    tell("pageshow", true);
    const after = await tenRequests();
    expect(after.requests).toBe(0);
    expect(after.last === came).toBe(true);
    expect([asks(MANIFEST), asks(FACES)]).toEqual([2, 2]);
  });
  it("AN OLD WORD, THE NEW ONE ON ITS WAY: the new generation's first ask is held when the old held ask is answered 404; the new one then fails at both asks; after a pageshow the next request gets the pack", async () => {
    facesPlan = ["hold404"];
    const old = getFacesPack();
    await settle();
    resetPackCaches();
    facesPlan = ["hold", "throw"];
    const fresh = getFacesPack();
    await settle();
    expect(asks(FACES)).toBe(2);
    held.shift()?.();
    expect(await old).toBeNull();
    held.shift()?.();
    expect(await fresh).toBeNull();
    expect(asks(FACES)).toBe(3);
    facesPlan = [];
    expect(await tenRequests()).toEqual({ requests: 0, last: null });
    tell("pageshow", true);
    expect(await getFacesPack()).not.toBeNull();
    expect(asks(FACES)).toBe(4);
  });
  for (const [name, third] of [["fails", "hold"], ["comes", "holdok"]] as const) {
    it(`AN OLD CONSUMER AT THE MANIFEST, which ${name}: the old consumer waits on the manifest's held third ask when the caches are cleared; the new generation's faces file is 404 (the site's word, kept for good); the old ask then ${name}: the new none stays, pageshow or not, and no faces file is asked for the old generation`, async () => {
      manifestPlan = ["throw", "throw", third];
      prefetchDeferredPacks();
      await settle();
      nowMs += 5000;
      const old = getFacesPack();
      await settle();
      expect([asks(MANIFEST), asks(FACES)]).toEqual([3, 0]);
      resetPackCaches();
      facesPlan = [404, 404];
      expect(await getFacesPack()).toBeNull();
      const spent = asks(FACES);
      facesPlan = ["throw"];
      held.shift()?.();
      expect(await old).toBeNull();
      await settle();
      const strays = asks(FACES) - spent;
      facesPlan = [];
      const before = await tenRequests();
      tell("pageshow", true);
      const after = await tenRequests();
      console.log(`OLD CONSUMER AT THE MANIFEST (${name}): faces asks for the old generation after the reset ${strays}; the new none: ten requests ${before.requests} asks, last ${before.last === null ? "none" : "a pack"}; after a pageshow ${after.requests} asks, last ${after.last === null ? "none" : "a pack"}`);
      expect(before).toEqual({ requests: 0, last: null });
      expect(after).toEqual({ requests: 0, last: null });
      expect(strays).toBe(0);
    });
  }
  it("AUDIO ALONE: a sound's bytes asked for before the reset, while the old faces ask is held, after it failed, and after a pageshow: ten bytes each time, and the same asks of the index and the audio pack as the same four requests make with no faces request at all", async () => {
    const bytes = async () => (await fetchPackedAudio("./audio/a.ogg"))?.byteLength ?? null;
    const audioAsks = () => [asks(GOOD.audioIndex), asks(GOOD.audioPacks[0])];
    const alone = [await bytes()];
    resetPackCaches();
    alone.push(await bytes(), await bytes());
    tell("pageshow", true);
    alone.push(await bytes());
    const aloneAsks = audioAsks();
    resetPackCaches();
    asked = [];
    facesPlan = ["hold"];
    const old = getFacesPack();
    await settle();
    const got = [await bytes()];
    resetPackCaches();
    got.push(await bytes());
    facesPlan = ["throw", "throw"];
    expect(await getFacesPack()).toBeNull();
    held.shift()?.();
    expect(await old).toBeNull();
    got.push(await bytes());
    tell("pageshow", true);
    got.push(await bytes());
    console.log(`AUDIO ALONE: bytes with no faces request ${alone.join(",")}, asks [index, pack] ${aloneAsks.join(",")}; with the faces sequence ${got.join(",")}, asks ${audioAsks().join(",")}`);
    expect(alone).toEqual([10, 10, 10, 10]);
    expect(got).toEqual(alone);
    expect(audioAsks()).toEqual(aloneAsks);
  });
});

describe("B11579 C: the faces builder's store, as it is (src/faces/store.ts), over the real pack calls", () => {
  const FACES_DIR = path.resolve(__dirname, "..", "public", "faces");
  const index = JSON.parse(fs.readFileSync(path.join(FACES_DIR, "index.json"), "utf8")) as { rows: Record<string, { silent?: boolean }> };
  const rows = Object.fromEntries(Object.keys(index.rows).map((id) => [id, JSON.parse(fs.readFileSync(path.join(FACES_DIR, `${id}.json`), "utf8"))]));
  const buttonId = Object.keys(index.rows).find((id) => index.rows[id]?.silent !== true && isFirstNightLine(id)) as string;
  /** The store's start, as src/main.ts makes it once for a page: deferred, the url given, the loading begun. */
  const storeStart = async (): Promise<string> => {
    deferFaces(true);
    await loadFaceIndex("./faces");
    void beginDeferredFaces();
    return facesButtonReady().then(() => "ready", (e: Error) => `failed: ${e.message}`);
  };
  beforeEach(() => {
    pack = { v: 1, rows, sidecars: {}, index };
  });
  it("the store's direct calls: the manifest lost and the page brought back: loadFaceIndex and loadPerformance give the pack's index and row", async () => {
    await manifestLost();
    expect(await loadFaceIndex("./faces")).toBeNull();
    expect(await loadPerformance("./faces", buttonId)).toBeNull();
    tell("pagehide", true);
    tell("pageshow", true);
    const got = await loadFaceIndex("./faces");
    expect(Object.keys(got?.rows ?? {}).length).toBe(Object.keys(index.rows).length);
    expect(await loadPerformance("./faces", buttonId)).not.toBeNull();
    expect(asks(FACES)).toBe(1);
  });
  it("the store's direct calls: the faces file thrown at both asks and the page brought back: the same", async () => {
    await facesFailed("throw");
    expect(await loadFaceIndex("./faces")).toBeNull();
    tell("pageshow", true);
    expect(Object.keys((await loadFaceIndex("./faces"))?.rows ?? {}).length).toBe(Object.keys(index.rows).length);
    expect(await loadPerformance("./faces", buttonId)).not.toBeNull();
  });
  it("the store's start (deferred, as the page makes it): it fails when the pack did not come; started over in the same document after the pageshow it is ready, and a button row is held", async () => {
    manifestPlan = Array<Answer>(12).fill("throw");
    const first = await storeStart();
    for (let i = 0; i < 4; i++) {
      nowMs += 5000;
      await getPackManifest();
    }
    manifestPlan = [];
    tell("pagehide", true);
    tell("pageshow", true);
    const sameRun = await facesButtonReady().then(() => "ready", (e: Error) => `failed: ${e.message}`);
    const second = await storeStart();
    console.log(`STORE: first start "${first}"; after the pageshow, the same run "${sameRun}"; started over "${second}"; faces asks ${asks(FACES)}`);
    expect(first).toMatch(/^failed/);
    expect(sameRun, "the store's own run is not started over by anything here: its owner's").toMatch(/^failed/);
    expect(second).toBe("ready");
    expect(await loadPerformance("./faces", buttonId)).not.toBeNull();
  });
});
