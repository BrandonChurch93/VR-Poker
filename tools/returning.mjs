// A VISITOR WHO COMES BACK, READ ON THE REAL PAGE (kit/09-QA-GAUNTLET.md, "The product": the browser closed and
// opened again; the storage removed or broken). For each case of tools/lib/returning-plan.mjs a fresh page opens a
// build of this tree with that storage in place, presses "Sit down" with a real click, steps the night, and reads
// the night's number and the first line said. Then the written half: the preset keys.hand is played in the page
// (play mode) until the night is over, the storage is read, and the plain page is opened again in the same browser.
//
//   node tools/returning.mjs [--case <name,name>] [--no-write] [--ticks 1500] [--seed 1987] [--out out/work/returning]
//
// Exit 0: no fault. 1: a fault, or the run stopped. 2: bad options. Where the played night does not end in the ticks
// given, the written half is printed NOT MEASURED and is not a pass.
import { mkdirSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { launch, browserVersion } from "./lib/browser.mjs";
import { serveDirs } from "./lib/frozen.mjs";
import { builtSite, builtWords } from "./lib/builtsite.mjs";
import { main, parse, whole, shown, oneLine } from "./lib/cli.mjs";
import { root, commit, dirty, mountainTime } from "./lib/paths.mjs";
import { fromSrc } from "./lib/src.mjs";
import { CASES, caseNamed, storageScript, faultsOf, writeFaults, lineOf } from "./lib/returning-plan.mjs";

const USAGE = `node tools/returning.mjs [--case <${CASES.map((c) => c.name).join("|")}>[,...]] [--no-write] [--ticks <n>] [--write-ticks <n>] [--seed <n>] [--out <dir>]`;
const WRITE_PRESET = "keys.hand";
const WRITE_SEED = 3;

await main(import.meta.url, "returning", USAGE, async (argv) => {
  const o = parse(argv, { valued: ["case", "ticks", "write-ticks", "seed", "out"], switches: ["no-write"] });
  const names = o.case === undefined ? CASES.map((c) => c.name) : o.case.split(",");
  for (const n of names) if (!caseNamed(n)) throw new Error(`--case is one of ${CASES.map((c) => c.name).join(", ")}`);
  const ticks = o.ticks === undefined ? 1500 : whole(o.ticks, "ticks");
  const writeTicks = o["write-ticks"] === undefined ? 12000 : whole(o["write-ticks"], "write-ticks");
  const seed = o.seed === undefined ? 1987 : whole(o.seed, "seed");
  const outDir = resolve(o.out ?? join(root, "out", "work", "returning"));
  mkdirSync(outDir, { recursive: true });
  const { STORAGE_KEY } = await fromSrc("core", "storage.ts");

  const site = builtSite();
  const served = await serveDirs([site.dir]);
  const opened = await launch({ width: 1280, height: 720, frameLimit: true });
  await opened.page.close().catch(() => {});
  const record = { what: "returning", when: mountainTime(), commit: `${commit()}${dirty() ? "+changes" : ""}`, browser: browserVersion().version, builtFrom: builtWords(site, commit()), seed, key: STORAGE_KEY, cases: [], faults: [] };
  let code = 1;

  // One page of a context: opened, seated by a real click, stepped until a line starts or `most` ticks are done.
  const sitAndRead = async (context, params, most, until = "line") => {
    const page = await context.newPage();
    page.setDefaultTimeout(180000);
    const pageErrors = [];
    page.on("pageerror", (e) => pageErrors.push(oneLine(e)));
    const url = new URL(served.address);
    for (const [k, v] of Object.entries(params)) url.searchParams.set(k, String(v));
    await page.goto(url.href, { waitUntil: "load", timeout: 120000 });
    await page.waitForFunction(() => window.vrPoker && window.vrPoker.ready, null, { timeout: 180000 });
    await page.evaluate(() => window.vrPoker.ready);
    await page.click("#sit");
    await page.waitForFunction(() => window.vrPoker.seated());
    const read = { seated: true, night: null, firstLine: null, over: false, ticksStepped: 0 };
    for (let done = 0; done < most; ) {
      const got = await page.evaluate(
        ([n, until]) => {
          const v = window.vrPoker;
          let line = null;
          let over = false;
          let stepped = 0;
          for (let i = 0; i < n; i++) {
            v.step(1);
            stepped++;
            const w = v.state();
            over = !!w.game.over;
            if (!line) {
              const l = w.talk.started.find((s) => s.what === "line");
              if (l) line = { lineId: l.lineId, moment: l.momentId, speaker: l.speaker, tick: w.tick };
            }
            if ((until === "line" && line) || (until === "over" && over)) break;
          }
          const w = v.state();
          return { line, over, stepped, night: (w.talk?.memory?.nightsPlayed ?? 0) + 1, tick: w.tick };
        },
        [Math.min(120, most - done), until],
      );
      done += got.stepped;
      read.ticksStepped = done;
      read.night = got.night;
      read.over = got.over;
      if (!read.firstLine && got.line) read.firstLine = got.line;
      if ((until === "line" && read.firstLine) || (until === "over" && read.over)) break;
    }
    read.pageErrors = pageErrors;
    return { page, read };
  };

  try {
    console.log(`returning: the page of ${record.builtFrom}, the storage key "${STORAGE_KEY}", seed ${seed}, at most ${ticks} ticks a case.`);
    for (const name of names) {
      const c = caseNamed(name);
      const context = await opened.browser.newContext({ viewport: { width: 1280, height: 720 }, deviceScaleFactor: 1 });
      try {
        await context.addInitScript(storageScript(STORAGE_KEY, c));
        const { read } = await sitAndRead(context, { seed }, ticks);
        const faults = faultsOf(c, read);
        record.cases.push({ ...c, read, faults });
        record.faults.push(...faults);
        console.log(lineOf(c, read, faults));
        for (const f of faults) console.log(`      ${f}`);
      } finally {
        await context.close().catch(() => {});
      }
    }
    if (!o["no-write"]) {
      // The written half: one context, so the second page finds what the first one kept.
      const context = await opened.browser.newContext({ viewport: { width: 1280, height: 720 }, deviceScaleFactor: 1 });
      try {
        const first = await sitAndRead(context, { preset: WRITE_PRESET, seed: WRITE_SEED }, writeTicks, "over");
        // The page keeps the night's end on the frame it draws after the end: one frame is waited for.
        await first.page.evaluate(() => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(() => done(null)))));
        const text = await first.page.evaluate((key) => { try { return localStorage.getItem(key); } catch { return null; } }, STORAGE_KEY);
        const wrote = { preset: WRITE_PRESET, seed: WRITE_SEED, over: first.read.over, ticksStepped: first.read.ticksStepped, before: first.read.night - 1, text, pageErrors: first.read.pageErrors };
        await first.page.close().catch(() => {});
        let again = null;
        if (wrote.over) again = (await sitAndRead(context, { seed }, ticks)).read;
        const faults = [...writeFaults(wrote, again), ...wrote.pageErrors.map((e) => `the played night threw: ${e}`), ...(again?.pageErrors ?? []).map((e) => `opened again, the page threw: ${e}`)];
        record.written = { wrote, again, faults, measured: wrote.over };
        record.faults.push(...faults);
        if (!wrote.over) console.log(`  NOT MEASURED  the written half: the night of preset ${WRITE_PRESET} (seed ${WRITE_SEED}) was not over after ${wrote.ticksStepped} ticks, so nothing was kept to read.`);
        else {
          console.log(`  ${faults.length ? "FAULT" : "kept and read again"}  the written half: preset ${WRITE_PRESET} (seed ${WRITE_SEED}) was over after ${wrote.ticksStepped} ticks; the storage holds ${text ?? "nothing"}; opened again: night ${again?.night}, first line ${again?.firstLine ? `${again.firstLine.lineId} of ${again.firstLine.moment}` : "none"}.`);
          for (const f of faults) console.log(`      ${f}`);
        }
      } finally {
        await context.close().catch(() => {});
      }
    } else console.log("  NOT MEASURED  the written half (--no-write).");
    const n = record.faults.length;
    console.log(`returning: ${record.cases.length - record.cases.filter((c) => c.faults.length).length} of ${record.cases.length} cases with no fault; ${n} fault${n === 1 ? "" : "s"} in all. A headset's browser is NOT MEASURED here. Record: ${shown(join(outDir, "returning.json"))}`);
    code = n ? 1 : 0;
  } catch (e) {
    record.stopped = oneLine(e);
    console.log(`returning: stopped: ${oneLine(e)}`);
  } finally {
    writeFileSync(join(outDir, "returning.json"), JSON.stringify(record, null, 1) + "\n");
    await opened.browser.close().catch(() => {});
    await served.close().catch(() => {});
  }
  return code;
});
