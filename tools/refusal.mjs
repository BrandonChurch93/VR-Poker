// A HEADSET SESSION THE BROWSER REFUSES, READ ON THE REAL PAGE (the lead's B8082, B8086). A fresh browser opens a
// build of this tree with a stand-in `navigator.xr` that says a headset is there and refuses the session
// (tools/lib/refusal-plan.mjs), presses "Sit down" with a real click, and reads what a visitor then has: the
// sentence the page shows, every link and button he can see, and whether a real press of the mouse takes his
// own glass (the night played on the page with mouse hands).
//
//   node tools/refusal.mjs [--error NotAllowedError] [--seed 1987] [--out out/work/refusal]
//
// Exit 0: no fault. 1: a fault, or the run stopped. 2: bad options. The stand-in is not a headset: what a real
// headset's browser does is NOT MEASURED here, and no pass of this tool is a pass in a headset.
import { mkdirSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { launch, browserVersion } from "./lib/browser.mjs";
import { serveDirs } from "./lib/frozen.mjs";
import { builtSite, builtWords } from "./lib/builtsite.mjs";
import { main, parse, whole, shown, oneLine } from "./lib/cli.mjs";
import { root, config as readConfig, commit, dirty, mountainTime } from "./lib/paths.mjs";
import { fromSrc } from "./lib/src.mjs";
import { pixelOf } from "./lib/visitor-plan.mjs";
import { REFUSALS, refusingXr, faultsOf, linesOf } from "./lib/refusal-plan.mjs";

const USAGE = `node tools/refusal.mjs [--error <${REFUSALS.join("|")}>] [--seed <n>] [--out <dir>]`;
const config = readConfig();

await main(import.meta.url, "refusal", USAGE, async (argv) => {
  const o = parse(argv, { valued: ["error", "seed", "out"] });
  const error = o.error ?? REFUSALS[0];
  if (!REFUSALS.includes(error)) throw new Error(`--error is one of ${REFUSALS.join(", ")}`);
  const seed = o.seed === undefined ? 1987 : whole(o.seed, "seed");
  const outDir = resolve(o.out ?? join(root, "out", "work", "refusal"));
  mkdirSync(outDir, { recursive: true });
  const { copy } = await fromSrc("copy.ts");
  const { HEADSET_MODE } = await fromSrc("core", "headset.ts");
  const want = { sentence: copy.seated.noSession, mode: HEADSET_MODE };
  const hz = config.clock.tickHz;

  const site = builtSite();
  const served = await serveDirs([site.dir]);
  const url = new URL(served.address);
  url.searchParams.set("seed", String(seed));
  const opened = await launch({ width: 1280, height: 720, frameLimit: true });
  const { page, consoleLines } = opened;
  page.setDefaultTimeout(180000);
  const errors = [];
  page.on("pageerror", (e) => errors.push(oneLine(e)));
  const read = { what: "refusal", when: mountainTime(), commit: `${commit()}${dirty() ? "+changes" : ""}`, browser: browserVersion().version, builtFrom: builtWords(site, commit()), seed, error };
  let code = 1;
  try {
    await page.addInitScript(refusingXr(error));
    await page.goto(url.href, { waitUntil: "load", timeout: 120000 });
    await page.waitForFunction(() => window.vrPoker && window.vrPoker.ready, null, { timeout: 180000 });
    await page.evaluate(() => window.vrPoker.ready);
    await page.click("#sit");
    await page.waitForFunction(() => window.vrPoker.seated());
    // What a seated visitor sees: the sentence, and every link and button that is drawn and can be pressed.
    Object.assign(
      read,
      await page.evaluate(() => {
        const seen = (el) => {
          const b = el.getBoundingClientRect();
          const s = getComputedStyle(el);
          return b.width > 0 && b.height > 0 && s.visibility !== "hidden" && s.display !== "none" && !el.closest("[hidden]");
        };
        const say = document.getElementById("say");
        const panel = document.getElementById("panel");
        const view = document.getElementById("view").getBoundingClientRect();
        const box = panel && seen(panel) ? panel.getBoundingClientRect() : null;
        const over = box ? Math.max(0, Math.min(box.right, view.right) - Math.max(box.left, view.left)) * Math.max(0, Math.min(box.bottom, view.bottom) - Math.max(box.top, view.top)) : 0;
        return {
          asked: window.__xrAsked ?? [],
          seated: window.vrPoker.seated(),
          said: say && seen(say) ? say.textContent : "",
          links: [...document.querySelectorAll("a[href]")].filter(seen).map((a) => ({ text: a.textContent.trim(), href: a.getAttribute("href") })),
          buttons: [...document.querySelectorAll("button")].filter(seen).map((b) => b.textContent.trim()),
          coverPercent: Math.round((over / (view.width * view.height)) * 1000) / 10,
        };
      }),
    );
    read.consoleSaid = consoleLines.filter((l) => l.includes(want.sentence)).length;
    await page.screenshot({ path: join(outDir, "seated.png") });
    // The night on the page: a real move of the mouse to the player's own glass, a real press, and the hands read.
    const look = (n) =>
      page.evaluate((ticks) => {
        const v = window.vrPoker;
        if (ticks > 0) v.step(ticks);
        const w = v.state();
        const glass = w.things.list.find((t) => t.id === "glass.You");
        const b = document.getElementById("view").getBoundingClientRect();
        return { tick: w.tick, holds: [w.hands.left.holds, w.hands.right.holds], s: glass ? v.mouseAt(glass.p) : null, box: { left: b.left, top: b.top, width: b.width, height: b.height } };
      }, n);
    let s = await look(0);
    if (!s.s) throw new Error("the player's own glass is not in the picture");
    const px = pixelOf(s.s, s.box);
    read.pressedAt = px.map((x) => Math.round(x));
    read.underThePress = await page.evaluate(([x, y]) => { const e = document.elementFromPoint(x, y); return e ? `${e.tagName.toLowerCase()}${e.id ? "#" + e.id : ""}` : null; }, px);
    for (let i = 1; i <= 8; i++) {
      await page.mouse.move(640 + ((px[0] - 640) * i) / 8, 500 + ((px[1] - 500) * i) / 8);
      s = await look(6);
    }
    await look(Math.round(0.25 * hz));
    await page.mouse.down();
    s = await look(20);
    for (let i = 0; i < 12 && !s.holds.includes("glass.You"); i++) s = await look(20);
    read.tookGlass = s.holds.includes("glass.You");
    read.holds = s.holds;
    await page.mouse.up();
    await look(Math.round(1 * hz));
    await page.screenshot({ path: join(outDir, "played.png") });
    read.pageErrors = errors;
    const faults = faultsOf(read, want);
    read.faults = faults;
    for (const line of linesOf(read, want, faults)) console.log(line);
    console.log(`  the press was at ${read.pressedAt.join(", ")} on ${read.underThePress}; the console held the sentence ${read.consoleSaid} time${read.consoleSaid === 1 ? "" : "s"}. Record: ${shown(join(outDir, "refusal.json"))}`);
    code = faults.length ? 1 : 0;
  } catch (e) {
    read.stopped = oneLine(e);
    console.log(`refusal: stopped: ${oneLine(e)}`);
    for (const l of consoleLines.slice(-8)) console.log("  page " + l);
  } finally {
    writeFileSync(join(outDir, "refusal.json"), JSON.stringify(read, null, 1) + "\n");
    await opened.browser.close().catch(() => {});
    await served.close().catch(() => {});
  }
  return code;
});
