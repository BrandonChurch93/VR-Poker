#!/usr/bin/env node
// node tools/slownet.mjs [--address URL] [--seed N] [--ticks N] [--down KBIT] [--up KBIT] [--latency MS] [--out DIR]
// kit/09-QA-GAUNTLET.md, row 20: "Loading | No line is called before its sound and face are loaded; no man is
// seen frozen while something loads | Test with the network slowed".
//
// With no --address it serves this tree's dist as `npm run build` leaves it (tools/lib/builtsite.mjs) from this
// machine; with one it opens that address. A real browser is told to slow its network (--down 1600 kbit/s,
// --up 750, --latency 150 ms: a slow phone line), to pass by the service worker and to keep nothing from before.
// The page is opened as a visitor has it (live play, the rough tier so this machine's software drawing does not
// stand in the way), "Sit down" is pressed by a real click when the page lets it be, and the night is then
// stepped by its own ticks at the game's own pace (clock.tickHz ticks to a second of the wall, so the files
// arrive in the time a visitor's would), --ticks N of them (18,000: five minutes of play).
//   - Every row the talk starts is read on the tick it starts (world.talk.started): its id, its tick, the page's
//     own mark `notLoaded`, and the page's time. When each file wholly arrived is read from the browser's own
//     list of what it fetched (the same clock). A row is called too soon when the page marks it not loaded, or
//     when it started before the file that holds its voice, or the file that holds its face, had arrived.
//   - Each man's state (his action, where he looks, his line) is read every tick: how often it changed while
//     files were arriving, and after. Two stills are taken while files arrive. Whether a man is SEEN frozen is
//     for an eye: that line is never PASS here.
// Wall seconds are measures; the verdicts are by ticks and by the order of arrivals.
// It writes <out>/slownet.json, slownet.md and the stills. Exit 0 only when every line passed. A build served
// from this machine is not the live address.
import { mkdirSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { launch, closeBrowser, browserVersion } from "./lib/browser.mjs";
import { serveDirs } from "./lib/frozen.mjs";
import { builtSite, builtWords } from "./lib/builtsite.mjs";
import { UsageError, main, parse, whole, shown, oneLine } from "./lib/cli.mjs";
import { machine, mountainTime, commit, dirty, workDir, config as readConfig } from "./lib/paths.mjs";
import { conditions, filesOfLine, slowLines, lastLine } from "./lib/slownet-plan.mjs";

/** How long the tool waits for one step of a page on a slowed network. */
const WAIT_MS = 1800000;
export const USAGE = "Usage: node tools/slownet.mjs [--address URL] [--seed N] [--ticks N] [--down KBIT] [--up KBIT] [--latency MS] [--out DIR]";

/** In the page: steps the night at its own pace and reads what starts. Runs inside the browser. */
const watch = async ({ ticks, tickHz, pressedAt }) => {
  const api = window.vrPoker;
  const lines = [];
  const seen = new Set();
  const take = (s, at) => {
    const key = `${s.lineId}@${s.startTick}`;
    if (seen.has(key)) return;
    seen.add(key);
    lines.push({ id: s.lineId, speaker: s.speaker, what: s.what, tick: s.startTick, notLoaded: !!s.notLoaded, at });
  };
  const first = api.state();
  const tick0 = first.tick;
  const said0 = first.talk.said;
  // What started before the watch began (the night's first row): counted as started at the press, the soonest it can have.
  for (const s of first.talk.speaking) take(s, pressedAt);
  const before = lines.length;
  const men = {};
  const sig = (m) => `${m.action}|${m.variant}|${m.actionSince}|${m.lookAt}|${m.lineId}`;
  for (const [name, m] of Object.entries(first.men)) men[name] = { last: sig(m), changes: [] };
  let frames = [];
  let on = true;
  const raf = () => {
    frames.push(performance.now());
    if (on) requestAnimationFrame(raf);
  };
  requestAnimationFrame(raf);
  const marks = [];
  const from = performance.now();
  let done = 0;
  let stepped = 0;
  while (done < ticks) {
    const due = Math.min(ticks, Math.floor(((performance.now() - from) / 1000) * tickHz));
    while (done < due) {
      const was = api.state().tick;
      api.step(1);
      done++;
      const w = api.state();
      if (w.tick === was + 1) stepped++;
      const now = performance.now();
      for (const s of w.talk.started) take(s, now);
      for (const [name, m] of Object.entries(w.men)) {
        const g = sig(m);
        if (g !== men[name].last) {
          men[name].last = g;
          men[name].changes.push(done);
        }
      }
    }
    marks.push([done, performance.now()]);
    if (done < ticks) await new Promise((r) => setTimeout(r, 15));
  }
  on = false;
  const last = api.state();
  const resources = performance.getEntriesByType("resource").map((e) => ({ name: e.name, start: e.startTime, end: e.responseEnd, bytes: e.encodedBodySize || e.transferSize || 0 }));
  return {
    seed: last.seed,
    tick0,
    ticks: done,
    stepped,
    lines,
    before,
    missed: Math.max(0, last.talk.said - said0 - (lines.length - before)),
    men: Object.fromEntries(Object.entries(men).map(([n, m]) => [n, m.changes])),
    marks,
    frames,
    watchFrom: from,
    watchEnd: performance.now(),
    resources,
  };
};

const run = async (argv) => {
  const o = parse(argv, { valued: ["address", "seed", "ticks", "down", "up", "latency", "out"] });
  if (o._.length) throw new UsageError(`Not understood: ${o._.join(" ")}`);
  const config = readConfig();
  const tickHz = config.clock.tickHz;
  const ticks = o.ticks === undefined ? 18000 : whole(o.ticks, "ticks", 60);
  const seed = o.seed === undefined ? 1987 : whole(o.seed, "seed");
  const c = conditions({ down: o.down === undefined ? undefined : whole(o.down, "down", 1), up: o.up === undefined ? undefined : whole(o.up, "up", 1), latencyMs: o.latency === undefined ? undefined : whole(o.latency, "latency") });
  const outDir = o.out ? resolve(o.out) : workDir("slownet");
  mkdirSync(outDir, { recursive: true });

  let served = null;
  let address = o.address;
  let from = `the address ${o.address}`;
  if (!address) {
    const site = builtSite();
    served = await serveDirs([site.dir]);
    address = served.address;
    from = builtWords(site, `${commit()}${dirty() ? " with changes not committed" : ""}`);
  }
  const url = new URL(address);
  url.searchParams.set("seed", String(seed));
  url.searchParams.set("tier", "rough");
  const read = async (path) => {
    try {
      const res = await fetch(new URL(path, address));
      return res.ok ? await res.json() : null;
    } catch {
      return null;
    }
  };
  // Which file holds which row: the site's own lists, read without the slowed browser.
  const audio = await read("audio/manifest.json");
  const packs = await read("packs/manifest.json");
  const index = packs?.audioIndex ? await read(packs.audioIndex) : null;
  const firstFaces = packs?.faces ? await read(packs.faces) : null;
  const laterFaces = packs?.facesLater ? await read(packs.facesLater) : null;
  const faces = firstFaces ? { first: Object.keys(firstFaces.rows ?? {}), later: Object.keys(laterFaces?.rows ?? {}) } : null;

  const r = { conditions: c, asked: url.href, stills: [], errors: [] };
  // A desktop's width: a narrow window is given the phone's page, which has no seat.
  const { browser, context, page } = await launch({ width: 1280, height: 720, frameLimit: true });
  let stage = "the page asked for";
  const t0 = Date.now();
  try {
    if (!audio) throw new Error("audio/manifest.json was not read from the site");
    page.setDefaultTimeout(WAIT_MS);
    page.on("pageerror", (e) => r.errors.push(oneLine(e)));
    const cdp = await context.newCDPSession(page);
    await cdp.send("Network.enable");
    await cdp.send("Network.setCacheDisabled", { cacheDisabled: true });
    await cdp.send("Network.setBypassServiceWorker", { bypass: true });
    await cdp.send("Network.emulateNetworkConditions", { offline: false, latency: c.latencyMs, downloadThroughput: c.downloadThroughput, uploadThroughput: c.uploadThroughput });
    await page.addInitScript(() => {
      performance.setResourceTimingBufferSize(20000);
      window.addEventListener("click", (e) => void (e.target && e.target.id === "sit" && (window.__pressedAt = performance.now())), true);
    });
    await page.goto(url.href, { waitUntil: "load", timeout: WAIT_MS });
    stage = "the page's own start (window.vrPoker.ready)";
    await page.waitForFunction(() => window.vrPoker && window.vrPoker.ready);
    await page.evaluate(() => window.vrPoker.ready);
    r.readySeconds = (Date.now() - t0) / 1000;
    console.log(`The page's start has answered, ${r.readySeconds.toFixed(1)} s after it was asked for.`);
    stage = `the first page with "Sit down" to be pressed`;
    await page.waitForFunction(() => typeof window.vrPoker.info === "function" && document.body.dataset.page === "first" && document.getElementById("sit") && document.getElementById("sit").disabled !== true);
    r.buttonSeconds = (Date.now() - t0) / 1000;
    console.log(`"Sit down" can be pressed, ${r.buttonSeconds.toFixed(1)} s after the page was asked for.`);
    stage = "the seat";
    r.mode = await page.evaluate(() => window.vrPoker.info().mode);
    await page.click("#sit");
    await page.waitForFunction(() => window.vrPoker.seated());
    const pressedAt = await page.evaluate(() => window.__pressedAt ?? performance.now());
    stage = "the watch of the night";
    // Two stills while files arrive: the watch runs in the page meanwhile.
    const watching = page.evaluate(watch, { ticks, tickHz, pressedAt });
    const stills = (async () => {
      for (const [i, wait] of [[1, 8000], [2, 16000]]) {
        await new Promise((done) => setTimeout(done, wait));
        const file = join(outDir, `slow.loading.${i}.png`);
        await page.screenshot({ path: file }).then(() => r.stills.push(shown(file)), () => {});
      }
    })();
    const w = await watching;
    await stills;
    const fileOf = (name) => new URL(name).pathname.replace(/^\//, "");
    const wanted = w.resources.filter((x) => /(^|\/)(packs|audio|faces)\//.test(fileOf(x.name)) && x.end > 0);
    Object.assign(r, {
      seed: w.seed,
      ticks: w.ticks,
      stepped: w.stepped,
      lines: w.lines,
      missed: w.missed,
      pressedAt,
      arrived: Object.fromEntries(wanted.map((x) => [fileOf(x.name), x.end])),
      resources: wanted.map((x) => ({ path: fileOf(x.name), bytes: x.bytes, ms: x.end - x.start, start: x.start, end: x.end })),
      files: Object.fromEntries([...new Set(w.lines.map((l) => l.id))].map((id) => [id, filesOfLine(id, { audio, index, packs, faces })])),
      watchSeconds: (w.watchEnd - w.watchFrom) / 1000,
    });
    const lastEnd = Math.max(pressedAt, ...wanted.map((x) => x.end));
    r.lastArrivalMs = lastEnd - pressedAt;
    // Times are kept from the press: a row's `at` and a file's arrival on one clock.
    r.lines = r.lines.map((l) => ({ ...l, at: l.at - pressedAt }));
    r.arrived = Object.fromEntries(Object.entries(r.arrived).map(([k, v]) => [k, v - pressedAt]));
    r.loadingTicks = (w.marks.find(([, at]) => at >= lastEnd) ?? [w.ticks])[0];
    r.men = Object.fromEntries(
      Object.entries(w.men).map(([name, changes]) => {
        const part = (list, a, b) => {
          let longest = 0;
          let last = a;
          for (const t of [...list, b]) {
            longest = Math.max(longest, t - last);
            last = t;
          }
          return { changes: list.length, longest };
        };
        return [name, { loading: part(changes.filter((t) => t <= r.loadingTicks), 0, r.loadingTicks), after: part(changes.filter((t) => t > r.loadingTicks), r.loadingTicks, w.ticks) }];
      }),
    );
    const loadingFrames = w.frames.filter((t) => t >= w.watchFrom && t <= lastEnd);
    r.frames = { loading: loadingFrames.length, all: w.frames.length, longestMs: loadingFrames.reduce((most, t, i) => (i ? Math.max(most, t - loadingFrames[i - 1]) : most), 0) };
  } catch (e) {
    const seen = await page.evaluate(() => ({ page: document.body?.dataset.page ?? null, sit: document.getElementById("sit")?.disabled ?? null, files: performance.getEntriesByType("resource").length })).catch(() => null);
    r.failed = `waiting for ${stage}: ${oneLine(e)}${seen ? ` (the page was "${seen.page}", "Sit down" ${seen.sit === null ? "not there" : seen.sit ? "not to be pressed" : "to be pressed"}, ${seen.files} files asked for)` : ""}`;
  } finally {
    await closeBrowser(browser);
    if (served) await served.close().catch(() => {});
  }
  r.seconds = Math.round((Date.now() - t0) / 100) / 10;

  const lines = slowLines(r);
  if (r.errors.length) lines.push({ state: "FAIL", name: "the page throws nothing while it loads", words: r.errors.slice(0, 2).join("; ") });
  const record = {
    what: "kit/09-QA-GAUNTLET.md, row 20: Loading, a test with the network slowed",
    label: "MEASURED on this machine by tools/slownet.mjs",
    when: mountainTime(),
    commit: commit() + (dirty() ? "+changes" : ""),
    from,
    liveAddress: Boolean(o.address),
    machine: machine(),
    browser: browserVersion(),
    stills: r.stills,
    lines,
    last: lastLine(lines),
    read: r,
  };
  writeFileSync(join(outDir, "slownet.json"), JSON.stringify(record, null, 1) + "\n");
  const md = [`# Loading with the network slowed, commit ${record.commit}`, "", `\`node tools/slownet.mjs\` on ${record.when}; ${from}. ${record.liveAddress ? "" : "Not the live address. "}Seconds are measures; the verdicts are by ticks and by the order of arrivals.`, "", ...lines.map((l) => `- ${l.state}: ${l.name}: ${l.words}`), "", record.last, "", `Stills: ${r.stills.join(", ") || "none"}`, ""];
  writeFileSync(join(outDir, "slownet.md"), md.join("\n"));
  for (const l of lines) console.log(`${l.state}  ${l.name}: ${l.words}`);
  console.log(record.last);
  console.log(`Written ${shown(join(outDir, "slownet.md"))}`);
  return record.last.startsWith("Slowed network: PASS") ? 0 : 1;
};

await main(import.meta.url, "Slowed network", USAGE, run);
