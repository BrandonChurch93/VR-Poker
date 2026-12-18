// B11509 (trial), the shop wire builder's own scratch rows; no file of another owner is changed by them.
// ADVERSE ROWS, NOT BUILT: what the pageshow mend does NOT reach. They print what is, and hold only what no tree
// may break (a pageshow asks nothing itself; an answer of the site's own is never asked again).
// The first faces pack (getFacesPack, src/core/packs.ts): its failed answer is kept for the page's life.
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { getFacesPack, getPackManifest, resetPackCaches } from "../src/core/packs.js";

const MANIFEST = "packs/manifest.json";
const FACES = "packs/face.json";
const GOOD = { v: 1, compact: true, faces: FACES, facesLater: "packs/later.json", audioPacks: ["packs/audio-0.bin"], audioIndex: "packs/audio-index.json", sizes: { "packs/audio-0.bin": 10 } };
const PACK = { v: 1, rows: {}, sidecars: {}, index: { rows: {} } };
type Answer = "throw" | "ok" | number;
let plan: Answer[] = [];
let asked: string[] = [];
let nowMs = 0;
let heard: Record<string, ((e: { persisted?: boolean }) => void)[]> = {};
const tell = (type: "pageshow" | "pagehide", persisted: boolean) => (heard[type] ?? []).forEach((h) => h({ persisted }));
const facesAsks = () => asked.filter((f) => f === FACES).length;

beforeEach(() => {
  resetPackCaches();
  plan = [];
  asked = [];
  nowMs = 1000;
  heard = {};
  vi.spyOn(performance, "now").mockImplementation(() => nowMs);
  vi.stubGlobal("addEventListener", (type: string, h: (e: { persisted?: boolean }) => void) => void (heard[type] ??= []).push(h));
  vi.stubGlobal("__VR_POKER_EMBEDDED__", true);
  vi.stubGlobal("document", { querySelector: () => ({}) });
  vi.stubGlobal("fetch", async (url: string) => {
    const file = url.replace(/^\.\//, "");
    asked.push(file);
    if (file === MANIFEST) return Response.json(GOOD);
    if (file !== FACES) return new Response("", { status: 404 });
    const a = plan.shift() ?? "ok";
    if (a === "throw") throw new TypeError("Failed to fetch");
    if (typeof a === "number") return new Response("", { status: a });
    return Response.json(PACK);
  });
});
afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
  resetPackCaches();
});

describe("B11509 ADVERSE (not built): the first faces pack after a pageshow", () => {
  for (const [name, what] of [["thrown", "throw"], ["503", 503], ["404", 404]] as [string, Answer][]) {
    it(`the faces pack ${name} at every ask of the start, the manifest whole; the page kept and brought back, the site whole`, async () => {
      plan = [what, what, what, what];
      const first = await getFacesPack();
      const spent = facesAsks();
      nowMs += 5000;
      const second = await getFacesPack();
      const idle = facesAsks() - spent;
      await getPackManifest();
      plan = [];
      tell("pagehide", true);
      const beforeShow = asked.length;
      tell("pageshow", true);
      tell("pageshow", true);
      await Promise.resolve();
      const byShow = asked.length - beforeShow;
      nowMs += 5000;
      const after = await getFacesPack();
      const fresh = facesAsks() - spent - idle;
      console.log(`ADVERSE faces ${name}: first answer ${first ? "pack" : "null"}, faces asks spent ${spent}; asked again 5 s on: ${second ? "pack" : "null"}, new asks ${idle}; asks made by the two pageshows ${byShow}; the next request after the pageshow: ${after ? "pack" : "null"}, new asks ${fresh}; manifest asks in all ${asked.filter((f) => f === MANIFEST).length}`);
      // On every tree: the pageshow asks nothing itself, and the site's own 404 is never asked again.
      expect(byShow).toBe(0);
      if (what === 404) expect(fresh).toBe(0);
    });
  }
});
