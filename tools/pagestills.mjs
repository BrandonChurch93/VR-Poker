#!/usr/bin/env node
// node tools/pagestills.mjs [--address URL] [--out DIR]
// kit/09-QA-GAUNTLET.md, row 16: "A phone-width window; a browser without WebGL | The picture of the room and
// one sentence; nothing that looks playable; no error on screen | Two stills".
//
// With no --address it builds this tree as `npm run build` does and serves the build from this machine; with
// one it opens that address (the live address, from a machine the host lets in). The page runs the game's
// own start code; nothing of it is replaced. Two fresh browsers are opened:
//   - a phone-width window: 390x844, narrower than the page's own `phoneMaxWidthPx` (src/ui/tuning.ts);
//   - a browser without WebGL: 1280x720, started with --disable-3d-apis, and the tool first reads in a blank
//     page that neither "webgl2" nor "webgl" gives a context there.
// From each it reads what the page shows (its state, the sentence, the picture, every control that is shown,
// every word), keeps what the page threw, and keeps one still of the window. It writes <out>/pagestills.json
// and the two stills. Exit 0 only when every line passes. Nobody reads the stills by eye here, and a build
// served from this machine is not the live address.
import { mkdirSync, writeFileSync, existsSync } from "node:fs";
import { join, resolve } from "node:path";
import { launch, closeBrowser, browserVersion } from "./lib/browser.mjs";
import { frozenSite, serveDirs } from "./lib/frozen.mjs";
import { UsageError, main, parse, shown, oneLine, probe } from "./lib/cli.mjs";
import { root, machine, mountainTime, commit, dirty, workDir } from "./lib/paths.mjs";
import { fromSrc } from "./lib/src.mjs";
import { pageStillLines, lastLine } from "./lib/pagestills-plan.mjs";

export const USAGE = "Usage: node tools/pagestills.mjs [--address URL] [--out DIR]";

/** What the page shows now, read in one go (as tests/page.test.ts reads it). */
const readPage = () => {
  const isShown = (e) => {
    const r = e.getBoundingClientRect();
    const s = getComputedStyle(e);
    return r.width > 0 && r.height > 0 && s.visibility !== "hidden" && s.display !== "none";
  };
  const say = document.getElementById("say");
  const still = document.getElementById("still");
  const view = document.getElementById("view");
  const controls = [...document.querySelectorAll("button, a[href], input, select, textarea, [tabindex]")].filter(isShown);
  return {
    state: document.body.dataset.page ?? null,
    picture: document.body.dataset.picture ?? null,
    say: say?.textContent ?? null,
    sayShown: !!say && isShown(say),
    stillShown: !!still && isShown(still),
    stillSrc: document.querySelector("#still img")?.getAttribute("src") ?? null,
    canvasShown: !!view && isShown(view),
    controls: controls.map((c) => ({ id: c.id || c.className, name: (c.getAttribute("aria-label") ?? c.textContent ?? "").trim() })),
    text: document.body.innerText,
    title: document.title,
    window: { width: window.innerWidth, height: window.innerHeight },
  };
};

const one = async ({ view, address, outDir }) => {
  const { browser, page, consoleLines } = await launch({ width: view.width, height: view.height, frameLimit: true, extraArgs: view.extraArgs ?? [] });
  const errors = [];
  page.on("pageerror", (e) => errors.push(oneLine(e)));
  const v = { key: view.key, what: view.what, wantState: view.wantState, wantSentence: view.wantSentence, window: `${view.width}x${view.height}`, browserArgs: view.extraArgs ?? [] };
  try {
    v.premise = await view.premise(page);
    await page.goto(address, { waitUntil: "load", timeout: 180000 });
    // The page names its state when its own start code has decided; nothing waits on a time.
    await page.waitForFunction((want) => document.body.dataset.page === want || ["first", "phone", "noWebgl", "failedStart", "noSound"].includes(document.body.dataset.page ?? ""), view.wantState, { timeout: 180000 });
    await page.waitForFunction(() => {
      const img = document.querySelector("#still img");
      return !img || (img.complete && img.naturalWidth > 0);
    }, null, { timeout: 60000 });
    v.read = await page.evaluate(readPage);
    const file = join(outDir, `page.${view.key}.png`);
    writeFileSync(file, await page.screenshot({ type: "png" }));
    const p = probe(file);
    v.still = { file: shown(file), width: p.video?.width ?? 0, height: p.video?.height ?? 0 };
    v.errors = errors;
    v.console = consoleLines.filter((l) => /^error/.test(l)).slice(0, 10);
  } catch (e) {
    v.failed = oneLine(e);
    v.errors = errors;
    v.console = consoleLines.slice(-10);
  } finally {
    await closeBrowser(browser);
  }
  return v;
};

const run = async (argv) => {
  const o = parse(argv, { valued: ["address", "out"] });
  if (o._.length) throw new UsageError(`Not understood: ${o._.join(" ")}`);
  const { copy } = await fromSrc("copy.ts");
  const { ui } = await fromSrc("ui", "tuning.ts");
  const outDir = o.out ? resolve(o.out) : workDir("pagestills");
  mkdirSync(outDir, { recursive: true });

  let served = null;
  let address = o.address;
  let from = `the address ${o.address}`;
  if (!address) {
    const site = await frozenSite(root);
    served = await serveDirs([site.dir, ...(existsSync(site.publicDir) ? [site.publicDir] : [])]);
    address = served.address;
    from = `this tree at ${commit()}${dirty() ? " with changes not committed" : ""}, built in ${site.seconds.toFixed(1)} s and served from this machine: not the live address`;
  }
  const phoneWidth = 390;
  const VIEWS = [
    {
      key: "phone",
      what: "a phone-width window",
      width: phoneWidth,
      height: 844,
      wantState: "phone",
      wantSentence: copy.page.phone,
      premise: async (page) => {
        const w = await page.evaluate(() => window.innerWidth);
        return { ok: w === phoneWidth && w <= ui.page.phoneMaxWidthPx, words: `the window is ${w} px wide; the page calls ${ui.page.phoneMaxWidthPx} px and under a phone's` };
      },
    },
    {
      key: "noWebgl",
      what: "a browser without WebGL",
      width: 1280,
      height: 720,
      extraArgs: ["--disable-3d-apis"],
      wantState: "noWebgl",
      wantSentence: copy.page.noWebgl,
      premise: async (page) => {
        const got = await page.evaluate(() => ["webgl2", "webgl", "experimental-webgl"].filter((k) => document.createElement("canvas").getContext(k) !== null));
        return { ok: got.length === 0, words: got.length ? `this browser still gives a context for ${got.join(", ")}` : 'the browser was started with --disable-3d-apis; in a blank page a canvas gives no context for "webgl2", "webgl" or "experimental-webgl"' };
      },
    },
  ];
  const views = [];
  try {
    for (const view of VIEWS) {
      const v = await one({ view, address, outDir });
      views.push(v);
      console.log(`${view.what}: ${v.failed ? `failed: ${v.failed}` : `state "${v.read.state}", "${v.read.say}"`}`);
    }
  } finally {
    if (served) await served.close().catch(() => {});
  }
  const lines = pageStillLines(views, { titleWords: [copy.title] });
  const record = {
    what: "kit/09-QA-GAUNTLET.md, row 16: a phone-width window and a browser without WebGL, each read and photographed",
    label: "MEASURED on this machine by tools/pagestills.mjs",
    when: mountainTime(),
    commit: commit() + (dirty() ? "+changes" : ""),
    from,
    liveAddress: Boolean(o.address),
    machine: machine(),
    browser: browserVersion(),
    lines,
    last: lastLine(lines),
    views,
  };
  writeFileSync(join(outDir, "pagestills.json"), JSON.stringify(record, null, 1) + "\n");
  for (const l of lines) console.log(`${l.state}  ${l.name}: ${l.words}`);
  console.log(record.last);
  console.log(`Written ${shown(join(outDir, "pagestills.json"))}`);
  return record.last.startsWith("Page stills: PASS") ? 0 : 1;
};

await main(import.meta.url, "Page stills", USAGE, run);
