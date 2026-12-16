#!/usr/bin/env node
// node tools/modepass.mjs [--address URL] [--tier NAME] [--probe-minutes N] [--men Sal,Vince,Donnie] [--rows N] [--out DIR]
// kit/09-QA-GAUNTLET.md, row 19: "`?mode=probe` and `?mode=face` | `probe` ends in text that can be copied;
// the face viewer plays any line of any man, stepped and smooth | Stills".
//
// With no --address it serves this tree's dist as `npm run build` leaves it (tools/lib/builtsite.mjs) from this
// machine; with one it opens that address.
//   probe: `?mode=probe` is opened, "Sit down" is pressed by a real click, and the tool waits for the page to say
//     the probe is done. The text is read from its field; the field is selected; the page's own "Copy the text"
//     is pressed by a real click and the clipboard is read back. A still. The probe measures its frames at the
//     speed this machine draws them: --probe-minutes N (30) is how long the tool waits for its end, and --tier
//     NAME adds &tier=NAME to the address (the record says so) where the tier the page takes is too slow here.
//   face: `?mode=face&man=<man>` is opened for each man. EVERY row the viewer's own list holds for him is set
//     through the viewer (window.vrPoker.viewer(): setLine, setStepped, at, draw, face), stepped and smooth, and
//     read at a quarter, a half and three quarters of its length and at two ticks that follow each other inside
//     one face step; a row with words whose face is one and the same at those three instants is looked at
//     at every tick, to the first that differs (--rows N takes the first N of each man: a quicker look, and then no line is PASS). Then, on
//     the page as a visitor has it: the real "Stepped" box is pressed and the readout read, with a still of each
//     way; the real "Play with sound" is pressed and the row is watched to its end.
// What a face looks like, and whether a sound is heard, is not measured here: the stills are for an eye.
// It writes <out>/modepass.json, modepass.md and the stills. Exit 0 only when every line passed. A build served
// from this machine is not the live address.
import { mkdirSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { launch, closeBrowser, browserVersion } from "./lib/browser.mjs";
import { serveDirs } from "./lib/frozen.mjs";
import { builtSite, builtWords } from "./lib/builtsite.mjs";
import { UsageError, main, parse, whole, shown, oneLine } from "./lib/cli.mjs";
import { machine, mountainTime, commit, dirty, workDir, config as readConfig } from "./lib/paths.mjs";
import { MEN, modeLines, lastLine } from "./lib/modepass-plan.mjs";

export const USAGE = "Usage: node tools/modepass.mjs [--address URL] [--tier NAME] [--probe-minutes N] [--men Sal,Vince,Donnie] [--rows N] [--out DIR]";
const CHUNK = 30;

/** In the page: sets each row and reads the face the viewer shows. Runs inside the browser. */
const sweep = async ({ ids, tickHz, lengths }) => {
  const viewer = await window.vrPoker.viewer();
  const pre = document.querySelector("#faces pre");
  const key = (f) => Object.keys(f.shapes).sort().map((k) => f.shapes[k].toFixed(3)).join(",");
  const shot = (tick) => {
    viewer.at(tick / tickHz);
    viewer.draw();
    const f = viewer.face();
    return { tick, step: f.step, state: f.line.state, frame: Math.round(f.line.frame * 1000) / 1000, key: key(f) };
  };
  const out = [];
  for (const id of ids) {
    const row = { id, seconds: lengths[id]?.seconds ?? null, silent: !!lengths[id]?.silent };
    try {
      await viewer.setLine(id);
      const length = row.seconds ?? 1;
      for (const stepped of [true, false]) {
        viewer.setStepped(stepped);
        const shots = [0.25, 0.5, 0.75].map((q) => shot(Math.max(1, Math.round(q * length * tickHz))));
        // Three instants with one face are no proof of a still face (a short word is over before the first of
        // them): then every tick of the row is looked at, to the first one whose face differs.
        let moved = new Set(shots.map((s) => s.key)).size > 1;
        let everyTick = null;
        if (!moved && !row.silent) {
          const last = Math.max(1, Math.round(length * tickHz));
          everyTick = { ticks: last, movedAt: null };
          for (let t = 1; t <= last && everyTick.movedAt === null; t++) if (shot(t).key !== shots[0].key) everyTick.movedAt = t;
          moved = everyTick.movedAt !== null;
        }
        let a = shot(shots[1].tick);
        let b = shot(a.tick + 1);
        for (let i = 0; i < 12 && a.step !== b.step; i++) {
          a = b;
          b = shot(a.tick + 1);
        }
        row[stepped ? "stepped" : "smooth"] = { states: shots.map((s) => s.state), frames: shots.map((s) => s.frame), moved, ...(everyTick ? { everyTick } : {}), pair: { ticks: [a.tick, b.tick], steps: [a.step, b.step], frames: [a.frame, b.frame], same: a.key === b.key } };
      }
      row.noFile = /NO FILE/.test(pre?.textContent ?? "");
    } catch (e) {
      row.failed = String(e?.message ?? e).slice(0, 200);
    }
    out.push(row);
  }
  viewer.setStepped(true);
  return out;
};

const run = async (argv) => {
  const o = parse(argv, { valued: ["address", "tier", "probe-minutes", "men", "rows", "out"] });
  if (o._.length) throw new UsageError(`Not understood: ${o._.join(" ")}`);
  const men = o.men ? String(o.men).split(",").map((s) => s.trim()).filter(Boolean) : MEN;
  const strangers = men.filter((m) => !MEN.includes(m));
  if (strangers.length) throw new UsageError(`--men takes ${MEN.join(", ")}, not ${strangers.join(", ")}.`);
  const most = o.rows === undefined ? null : whole(o.rows, "rows", 1);
  const probeMinutes = o["probe-minutes"] === undefined ? 30 : whole(o["probe-minutes"], "probe-minutes", 1, 600);
  if (o.tier !== undefined && !/^[a-z]+$/.test(String(o.tier))) throw new UsageError(`--tier is a tier's name, not ${o.tier}.`);
  const probeQuery = `mode=probe${o.tier ? `&tier=${o.tier}` : ""}`;
  const config = readConfig();
  const tickHz = config.clock.tickHz;
  const outDir = o.out ? resolve(o.out) : workDir("modepass");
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
  // Read at the start: the page shown is the one that stood then, whatever is typed in the tree while this runs.
  const stamp = commit() + (dirty() ? "+changes" : "");
  const urlOf = (query) => {
    const u = new URL(address);
    for (const [k, v] of new URLSearchParams(query)) u.searchParams.set(k, v);
    return u.href;
  };
  const r = { men: [], plays: [], boxes: [], stills: [] };
  const t0 = Date.now();
  const since = () => Math.round((Date.now() - t0) / 100) / 10;

  // ---- probe ----
  {
    const { browser, context, page } = await launch({ width: 1280, height: 720, frameLimit: true });
    page.setDefaultTimeout(240000);
    const errors = [];
    page.on("pageerror", (e) => errors.push(oneLine(e)));
    const p = { asked: urlOf(probeQuery), query: `?${probeQuery}`, errors };
    try {
      await context.grantPermissions(["clipboard-read", "clipboard-write"]).catch((e) => void (p.permission = oneLine(e)));
      await page.goto(p.asked, { waitUntil: "load", timeout: 120000 });
      await page.waitForFunction(() => window.vrPoker && window.vrPoker.ready);
      await page.evaluate(() => window.vrPoker.ready);
      await page.waitForFunction(() => document.getElementById("sit") && document.getElementById("sit").disabled !== true && document.body.dataset.page === "first");
      await page.click("#sit");
      const pressed = Date.now();
      await page.waitForFunction(() => document.getElementById("probe")?.dataset.done === "1", null, { timeout: probeMinutes * 60000, polling: 1000 });
      p.probeSeconds = Math.round((Date.now() - pressed) / 100) / 10;
      Object.assign(
        p,
        await page.evaluate(() => {
          const box = document.getElementById("probe");
          const field = document.getElementById("probe-text");
          const rect = field.getBoundingClientRect();
          field.focus();
          field.select();
          return {
            done: box.dataset.done === "1" && !box.hidden && rect.width > 0 && rect.height > 0,
            say: document.getElementById("probe-say")?.textContent ?? "",
            text: field.value,
            readOnly: field.readOnly,
            selected: field.selectionEnd - field.selectionStart,
            buttonBefore: document.getElementById("probe-copy")?.textContent ?? "",
          };
        }),
      );
      await page.click("#probe-copy");
      await page.waitForFunction((before) => (document.getElementById("probe-copy")?.textContent ?? "") !== before, p.buttonBefore, { timeout: 15000 }).catch(() => {});
      p.button = await page.evaluate(() => document.getElementById("probe-copy")?.textContent ?? "");
      try {
        p.clipboard = await page.evaluate(() => navigator.clipboard.readText());
      } catch (e) {
        p.clipboard = null;
        p.clipboardFailed = oneLine(e);
      }
      await page.screenshot({ path: join(outDir, "probe.end.png") });
      p.still = shown(join(outDir, "probe.end.png"));
      r.stills.push(p.still);
    } catch (e) {
      p.failed = oneLine(e);
    } finally {
      await closeBrowser(browser);
    }
    p.seconds = since();
    r.probe = p;
    console.log(`?mode=probe: ${p.failed ? `failed: ${p.failed}` : "read"} (${p.seconds} s)`);
  }

  // ---- face ----
  for (const man of men) {
    const m = { man, asked: urlOf(`mode=face&man=${man}`), errors: [], rows: [], listed: [], indexed: 0 };
    const started = Date.now();
    // A small picture for the many rows: a face is read here as numbers, and a picture is drawn for each reading.
    let b = await launch({ width: 640, height: 400, frameLimit: true });
    let lengths = {};
    let pick = null;
    try {
      const page = b.page;
      page.setDefaultTimeout(240000);
      page.on("pageerror", (e) => m.errors.push(oneLine(e)));
      await page.goto(m.asked, { waitUntil: "load", timeout: 120000 });
      await page.waitForFunction(() => window.vrPoker && window.vrPoker.mode === "face");
      await page.evaluate(() => window.vrPoker.ready);
      const read = await page.evaluate(async (name) => {
        const index = await (await fetch(new URL("faces/index.json", document.baseURI))).json();
        const status = document.querySelector("#faces pre")?.textContent ?? "";
        return {
          listed: [...document.querySelectorAll("#faces-viewer-rows option")].map((n) => n.value),
          lengths: Object.fromEntries(Object.entries(index.rows).filter(([, v]) => v.man === name).map(([id, v]) => [id, { seconds: v.seconds, silent: !!v.silent }])),
          headNote: status.split("\n").find((l) => /^no head file/.test(l)) ?? "",
        };
      }, man);
      m.listed = read.listed;
      m.indexed = Object.keys(read.lengths).length;
      m.headNote = read.headNote;
      lengths = read.lengths;
      const ids = most === null ? m.listed : m.listed.slice(0, most);
      for (let i = 0; i < ids.length; i += CHUNK) {
        const part = await page.evaluate(sweep, { ids: ids.slice(i, i + CHUNK), tickHz, lengths });
        m.rows.push(...part);
        console.log(`?mode=face, ${man}: ${m.rows.length} of ${ids.length} rows read (${since()} s)`);
      }
      // The row for the stills and the press on Play: his shortest row with words of a second or more.
      pick = Object.entries(lengths).filter(([id, v]) => !v.silent && v.seconds >= 1 && m.listed.includes(id)).sort((x, y) => x[1].seconds - y[1].seconds || (x[0] < y[0] ? -1 : 1))[0] ?? null;
    } catch (e) {
      m.failed = oneLine(e);
    } finally {
      await closeBrowser(b.browser);
    }
    m.seconds = Math.round((Date.now() - started) / 100) / 10;
    r.men.push(m);

    // ---- the page as a visitor has it: the box, the stills, Play ----
    if (!pick) continue;
    const [id, facts] = pick;
    const box = { man, id };
    const play = { man, id, seconds: facts.seconds, seen: [] };
    b = await launch({ width: 1280, height: 720, frameLimit: true });
    try {
      const page = b.page;
      page.setDefaultTimeout(240000);
      await page.goto(urlOf(`mode=face&man=${man}&line=${id}&stepped=1`), { waitUntil: "load", timeout: 120000 });
      await page.waitForFunction(() => window.vrPoker && window.vrPoker.mode === "face");
      await page.evaluate(() => window.vrPoker.ready);
      const way = async () => {
        await page.evaluate(() => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(() => done()))));
        return page.evaluate(() => (/tick \d+ {2}step \d+ {2}(stepped|smooth)/.exec(document.querySelector("#faces pre")?.textContent ?? "") ?? [])[1] ?? "");
      };
      await page.evaluate(async (second) => (await window.vrPoker.viewer()).at(second), facts.seconds / 2);
      box.before = await way();
      await page.screenshot({ path: join(outDir, `face.${man.toLowerCase()}.stepped.png`) });
      await page.click('#faces input[type="checkbox"]');
      box.after = await way();
      await page.screenshot({ path: join(outDir, `face.${man.toLowerCase()}.smooth.png`) });
      await page.click('#faces input[type="checkbox"]');
      box.back = await way();
      box.stills = [shown(join(outDir, `face.${man.toLowerCase()}.stepped.png`)), shown(join(outDir, `face.${man.toLowerCase()}.smooth.png`))];
      r.stills.push(...box.stills);
      try {
        await page.locator("#faces button", { hasText: "Play with sound" }).click();
        const seen = await page.evaluate(async (ms) => {
          const viewer = await window.vrPoker.viewer();
          const list = [];
          const from = performance.now();
          // Until the press is answered the viewer still shows the instant the still was taken at: that is
          // not the row playing, and it is left out. The row plays from its start once its sound has answered.
          const held = viewer.face();
          const heldAt = held ? `${held.line.state} ${held.line.frame}` : "";
          let let_go = false;
          let was = false;
          while (performance.now() - from < ms) {
            const f = viewer.face();
            if (f && (let_go || `${f.line.state} ${f.line.frame}` !== heldAt)) {
              let_go = true;
              const s = { state: f.line.state, frame: Math.round(f.line.frame * 100) / 100 };
              const last = list[list.length - 1];
              if (!last || last.state !== s.state || last.frame !== s.frame) list.push(s);
              if (s.state === "playing") was = true;
              else if (was) break;
            }
            await new Promise((done) => setTimeout(done, 40));
          }
          const status = document.querySelector("#faces pre")?.textContent ?? "";
          return { list, wallMs: Math.round(performance.now() - from), soundNote: status.split("\n").find((l) => /sound/.test(l) && !/^silent /.test(l)) ?? "" };
        }, 60000 + facts.seconds * 4000);
        play.seen = seen.list;
        play.last = seen.list.length ? seen.list[seen.list.length - 1].state : "nothing";
        play.wallSeconds = seen.wallMs / 1000;
        play.soundNote = seen.soundNote;
      } catch (e) {
        play.failed = oneLine(e);
      }
    } catch (e) {
      box.failed = oneLine(e);
      play.failed = play.failed ?? oneLine(e);
    } finally {
      await closeBrowser(b.browser);
    }
    r.boxes.push(box);
    r.plays.push(play);
    console.log(`?mode=face, ${man}: the box and Play on ${id} (${since()} s)`);
  }
  if (served) await served.close().catch(() => {});

  const lines = modeLines(r);
  // A quicker look is no measure of "any line": nothing of the face is PASS then.
  if (most !== null || men.length < MEN.length) for (const l of lines) if (l.state === "PASS" && /face viewer|Play with sound|Stepped/.test(l.name)) Object.assign(l, { state: "NOT MEASURED", words: `${l.words} (a part only: ${most !== null ? `the first ${most} rows of each man` : ""}${most !== null && men.length < MEN.length ? ", " : ""}${men.length < MEN.length ? `${men.join(", ")} only` : ""})` });
  const record = {
    what: "kit/09-QA-GAUNTLET.md, row 19: `?mode=probe` and `?mode=face`",
    label: "MEASURED on this machine by tools/modepass.mjs",
    when: mountainTime(),
    commit: stamp,
    from,
    liveAddress: Boolean(o.address),
    machine: machine(),
    browser: browserVersion(),
    seconds: since(),
    stills: r.stills,
    lines,
    last: lastLine(lines),
    read: r,
  };
  writeFileSync(join(outDir, "modepass.json"), JSON.stringify(record, null, 1) + "\n");
  const md = [`# \`?mode=probe\` and \`?mode=face\`, commit ${record.commit}`, "", `\`node tools/modepass.mjs\` on ${record.when}; ${from}. ${record.liveAddress ? "" : "Not the live address. "}What a face looks like and whether a sound is heard is not measured: the stills are for an eye.`, "", ...lines.map((l) => `- ${l.state}: ${l.name}: ${l.words}`), "", record.last, "", `Stills: ${r.stills.join(", ")}`, ""];
  writeFileSync(join(outDir, "modepass.md"), md.join("\n"));
  for (const l of lines) console.log(`${l.state}  ${l.name}: ${l.words}`);
  console.log(record.last);
  console.log(`Written ${shown(join(outDir, "modepass.md"))}`);
  return record.last.startsWith("Modes: PASS") ? 0 : 1;
};

await main(import.meta.url, "Modes", USAGE, run);
