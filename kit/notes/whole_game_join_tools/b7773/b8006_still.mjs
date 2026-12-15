// B8006 (3), (4)(b): ONE still of the seated page with the answer's new field forced true. NOT STARTED:
// it waits on the lead's read and word. It is run from the standing tree's folder with the diff put in
// (b8006_still.sh), as `node --input-type=module - < this file`, so "vite" and ./tools resolve there.
// The page's own code is the folder's (src/ui, index.html); src/main.ts is stood in for by a made-up Page,
// as tests/page.test.ts l.23 to 36 does: no game, no sound, no session. So the picture shows where the
// panel lies and what words it holds, not the game under it (the canvas is empty) and nothing of a headset.
import { createServer } from "vite";
import { writeFileSync } from "node:fs";
import { launch, browserVersion } from "./tools/lib/browser.mjs";
import { freePort } from "./tools/lib/page.mjs";

const OUT = process.env.OUT;
const COMMIT = process.env.COMMIT ?? "";
if (!OUT) throw new Error("OUT is not set");

/** The made-up Page. `refused` is the one thing that differs between the two pages read. */
const fakeMain = (refused) => `
import { mountPage } from "/src/ui/index.ts";
const calls = [];
const world = { ui: { screen: "page" } };
window.fake = { calls, world };
mountPage({
  mode: "live",
  ready: Promise.resolve(),
  canHeadset: async () => true,
  sitDown: async (options) => { calls.push(["sitDown", options]); world.ui.screen = "seated"; return { seed: 1, nightNumber: 1${refused ? ", sessionRefused: true" : ""} }; },
  standUp: () => { calls.push(["standUp"]); world.ui.screen = "page"; },
  onSessionEnd: (listener) => { window.fake.sessionEnd = listener; },
  world: () => world,
});`;

/** What the page shows now: the state, the words, and each named element's box and whether it is drawn. */
const read = (page) =>
  page.evaluate(() => {
    const one = (id) => {
      const e = document.getElementById(id);
      if (!e) return null;
      const r = e.getBoundingClientRect();
      const s = getComputedStyle(e);
      return {
        x0: r.left, y0: r.top, x1: r.right, y1: r.bottom,
        display: s.display, visibility: s.visibility, hiddenAttribute: e.hasAttribute("hidden"),
        drawn: r.width > 0 && r.height > 0 && s.visibility !== "hidden" && s.display !== "none",
        text: ["say", "title", "note", "sit"].includes(id) ? e.textContent : undefined,
      };
    };
    const out = { state: document.body.dataset.page ?? null, picture: document.body.dataset.picture ?? null, window: [innerWidth, innerHeight], scroll: [document.documentElement.scrollWidth, document.documentElement.scrollHeight], title: document.title, calls: JSON.parse(JSON.stringify(window.fake?.calls ?? null)) };
    for (const id of ["page", "stage", "view", "still", "panel", "title", "say", "controls", "sit", "load-label", "note"]) out[id] = one(id);
    return out;
  });

const sit = async (base, refused, picture) => {
  // frameLimit: true: the page runs its own frame loop and is photographed with page.screenshot (tools/lib/browser.mjs l.98 to 105).
  const { browser, page, consoleLines, close } = await launch({ width: 1280, height: 720, frameLimit: true });
  try {
    await page.route("**/src/main.ts", (route) => route.fulfill({ contentType: "text/javascript", body: fakeMain(refused) }));
    await page.goto(`${base}/`, { waitUntil: "load" });
    await page.waitForFunction(() => document.body.dataset.page === "first" && !!document.getElementById("sit") && !document.getElementById("sit").disabled, null, { timeout: 20000 });
    const before = await read(page);
    await page.click("#sit");
    let seated = true;
    await page.waitForFunction(() => document.body.dataset.page === "seated", null, { timeout: 10000 }).catch(() => (seated = false));
    const after = await read(page);
    if (picture) await page.screenshot({ path: picture });
    return { refused, seated, before, after, consoleLines: consoleLines.slice(0, 40) };
  } finally {
    await close();
  }
};

const port = await freePort();
const server = await createServer({ root: process.cwd(), logLevel: "silent", clearScreen: false, server: { host: "127.0.0.1", port, strictPort: true } });
await server.listen();
let code = 1;
try {
  const base = `http://127.0.0.1:${port}`;
  // The one picture: the answer with sessionRefused true.
  const withField = await sit(base, true, `${OUT}/seated_refused.png`);
  // A control, numbers only, NO picture: the same page with the answer as it is today (no field).
  const without = await sit(base, false, null);
  writeFileSync(`${OUT}/seated_refused.json`, JSON.stringify({ what: "a trial still of nothing of record: the seated page, a made-up Page, the answer's sessionRefused forced true; and a control read with no picture", commit: COMMIT, changes: "", browser: browserVersion(), viewport: [1280, 720], withField, without }, null, 1));
  code = withField.seated && without.seated ? 0 : 2;
} finally {
  await server.close();
}
process.exit(code);
