#!/usr/bin/env node
// node tools/nightsheet.mjs [--seed n] [--every ticks] [--tier rough|preview|film] [--format preview|WIDTHxHEIGHT]
//                           [--help-frame i] [--card-frame i] [--per-sheet n] [--cols n] [--max-frames n] [--out dir]
// A sheet of frames from a whole night (kit/09-QA-GAUNTLET.md, row 22: "Inside the game only the captions, the
// help card with the name of the hand, and the house card show words that the game wrote; nothing hangs in the
// air", evidence "A sheet of frames from a whole night").
// The page is opened in `capture` at the preset night.first; the made-up player plays the player's moves; the
// game's ticks are stepped by the tool, `--every` at a time, and after each step the view from the player's eyes
// is drawn once and kept, until the game says the night is over. The made-up player opens neither the help nor
// the house card, so the tool opens each once, before one frame of its own (--help-frame, --card-frame), and
// shuts it after that frame; a frame number of -1 opens neither. The scripted player's head and hands stay still,
// so for the help's frame the tool raises the left hand to the game's own pose for reading the watch, and each of
// these two frames has a second picture of the same tick beside it: the eyes turned to the thing.
// Every wait is a count of ticks. Seconds are printed as measures. Nothing is drawn between the kept frames.
//   --seed n        the night's seed; left out, the config's seed
//   --every n       ticks between frames (default 3,600: a minute of the game's time)
//   --tier t        the tier drawn (default preview)        --format f   the size drawn (default preview)
//   --help-frame i  the frame before which the help is opened on the watch (default 1)
//   --card-frame i  the frame before which the house card is picked up (default 3)
//   --per-sheet n   pictures on one sheet, 1 to 40 (default 16)      --cols n   its columns (default 4)
//   --max-frames n  stop after this many frames, the night ended or not (default 400)
//   --out dir       where the frames, the sheets and nightsheet.json go (default out/work/nightsheet/s<seed>)
//   --sheets-only   the single frames are deleted once the sheets are made (a record to commit: sheets and nightsheet.json)
// What the sheet shows is read by eye: the tool counts, from the game's own state, the frames in which a caption
// is drawn, the help is open with the name of the hand, the house card is open. It reads no words off a picture.
// Exit code 0: the night played to its end, every sheet was made, the page threw nothing, and a caption, the
// help with the name of the hand and the house card are each in a frame. 1: not so. 2: bad options.
import { spawnSync } from "node:child_process";
import { mkdirSync, rmSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { UsageError, main, parse, whole, shown, oneLine, needDisk, writeJson } from "./lib/cli.mjs";
import { openPage, formatOf, pngOf } from "./lib/page.mjs";
import { root, config as readConfig, commit, dirty, mountainTime, machine } from "./lib/paths.mjs";
import { browserVersion } from "./lib/browser.mjs";
import { fromSrc } from "./lib/src.mjs";
import { sheetsOf, labelOf, wordsOf, pressesAt, scriptOf, SHEET_MAX } from "./lib/nightsheet-plan.mjs";

export const USAGE = "Usage: node tools/nightsheet.mjs [--seed n] [--every ticks] [--tier t] [--format f] [--help-frame i] [--card-frame i] [--per-sheet n] [--cols n] [--max-frames n] [--out dir] [--sheets-only]";
/** Ticks the game is given between a press of the tool and the frame that shows what it opened. */
const SETTLE_TICKS = 120;
/** The field of view of the second picture of an opened thing, in degrees: narrow, as a look at one thing. */
const LOOK_FOV_DEGREES = 30;
const frameNumber = (text, name) => {
  if (!/^-?\d+$/.test(String(text))) throw new UsageError(`--${name} is a frame number, or -1 for none, not ${text}.`);
  return Number(text);
};

await main(import.meta.url, "nightsheet", USAGE, async (argv) => {
  const o = parse(argv, { valued: ["seed", "every", "tier", "format", "help-frame", "card-frame", "per-sheet", "cols", "max-frames", "out"], switches: ["sheets-only"] });
  const cfg = readConfig();
  const seed = o.seed === undefined ? cfg.seed : whole(o.seed, "seed");
  const every = o.every === undefined ? 3600 : whole(o.every, "every", SETTLE_TICKS + 1, 60000);
  const tier = o.tier ?? "preview";
  if (!["rough", "preview", "film"].includes(tier)) throw new UsageError(`--tier is rough, preview or film, not ${tier}.`);
  const format = formatOf(o.format ?? "preview", cfg);
  const helpFrame = o["help-frame"] === undefined ? 1 : frameNumber(o["help-frame"], "help-frame");
  const cardFrame = o["card-frame"] === undefined ? 3 : frameNumber(o["card-frame"], "card-frame");
  if (helpFrame >= 0 && helpFrame === cardFrame) throw new UsageError("--help-frame and --card-frame name two frames, not one.");
  const perSheet = o["per-sheet"] === undefined ? 16 : whole(o["per-sheet"], "per-sheet", 1, SHEET_MAX);
  const cols = o.cols === undefined ? 4 : whole(o.cols, "cols", 1, SHEET_MAX);
  const maxFrames = o["max-frames"] === undefined ? 400 : whole(o["max-frames"], "max-frames", 1, 2000);
  const outDir = resolve(o.out ?? join(root, "out", "work", "nightsheet", `s${seed}`));
  rmSync(outDir, { recursive: true, force: true });
  mkdirSync(join(outDir, "frames"), { recursive: true });
  needDisk(cfg);

  const t0 = process.hrtime.bigint();
  const since = () => Number(process.hrtime.bigint() - t0) / 1e9;
  const record = { what: "nightsheet", when: mountainTime(), commit: `${commit()}${dirty() ? "+changes" : ""}`, machine: machine(), browser: browserVersion().version, preset: "night.first", seed, every, tier, format: `${format.width}x${format.height}`, helpFrame, cardFrame, settleTicks: SETTLE_TICKS };
  const { page, close, consoleLines } = await openPage({ width: format.width, height: format.height, tier, seed, query: { preset: "night.first" } });
  page.setDefaultTimeout(600000);
  const errors = [];
  page.on("pageerror", (e) => errors.push(oneLine(e)));
  const frames = [];
  const looks = [];
  let code = 1;
  try {
    record.loadSeconds = Number(since().toFixed(1));
    const auto = await page.evaluate(() => window.vrPoker.setAutoplay(true));
    if (auto !== true) throw new Error("The page has no night to play: setAutoplay(true) gave " + JSON.stringify(auto));
    record.startTick = await page.evaluate(() => window.vrPoker.state().tick);
    // The tool's own presses go in as a script of rows by tick (in capture nothing else reads a press).
    // The left hand raised to the game's own reading pose for the help's frame (src/hands/poses.ts, watchPose), and
    // back to where a still hand lies (src/core/world.ts, stillInputs): both are the game's numbers, not copied.
    const { watchPose } = await fromSrc("hands", "poses.ts");
    const { stillInputs } = await fromSrc("core", "world.ts");
    const still = stillInputs(0, cfg);
    const raised = watchPose(cfg, still.head.p);
    const watch = { up: { wrist: { p: raised.p, q: raised.q }, pinch: raised.pinch, curl: raised.curl }, down: { wrist: still.hands.left.wrist, pinch: still.hands.left.pinch, curl: still.hands.left.curl } };
    record.script = scriptOf({ every, settle: SETTLE_TICKS, helpFrame, cardFrame, watch });
    if (record.script.length) record.scriptRowsTaken = await page.evaluate((rows) => window.vrPoker.hands(rows), record.script);
    let over = false;
    for (let index = 0; index < maxFrames && !over; index++) {
      const press = pressesAt(index, { helpFrame, cardFrame });
      const started = since();
      const f = await page.evaluate(({ every, look, lookFov }) => {
        const v = window.vrPoker;
        v.step(every);
        const w = v.state();
        const view = w.game.view;
        const png = v.still("eyes");
        const out = {
          tick: w.tick, hand: view ? view.handNumber : null, stage: view ? view.stage : null, over: Boolean(w.game.over || (view && view.nightOver)), reason: view ? view.nightEndReason : null,
          captions: w.ui.captions.length, captionsPlaced: w.ui.captions.filter((c) => c.place).length, captionText: w.ui.captions.filter((c) => c.place).map((c) => `${c.speaker}: ${c.text}`),
          helpOpen: w.ui.helpOpen, handName: w.ui.handName, cardOpen: w.shop.cardOpen, standIns: v.drawn() ? v.drawn().standIns : null, png,
        };
        // A second picture of the same tick for what the tool opened: the free camera at the player's eyes, turned
        // to the thing as a player turns his head to read it (the scripted player's head and hands stay still).
        const eyes = w.hands.head.p;
        const card = w.things.list.find((t) => t.id === "house_card");
        const at = look === "the help" ? [w.hands.left.wrist.p[0], w.hands.left.wrist.p[1] + 0.06, w.hands.left.wrist.p[2]] : look === "the house card" && card ? card.p : null;
        if (at) {
          v.setCamera(eyes, at, lookFov);
          out.lookPng = v.still("eyes");
          out.lookAt = at;
          v.setCamera(null);
        }
        return out;
      }, { every, look: press.what, lookFov: LOOK_FOV_DEGREES });
      const file = join(outDir, "frames", `f${String(index).padStart(4, "0")}.t${f.tick}.png`);
      writeFileSync(file, pngOf(f.png));
      delete f.png;
      const lookPng = f.lookPng;
      delete f.lookPng;
      const frame = { index, ...f, opened: press.what, file: shown(file), seconds: Number((since() - started).toFixed(1)) };
      frame.label = labelOf(frame);
      frames.push(frame);
      if (lookPng) {
        const lookFile = join(outDir, "frames", `f${String(index).padStart(4, "0")}.t${f.tick}.look.png`);
        writeFileSync(lookFile, pngOf(lookPng));
        looks.push({ ...frame, look: true, file: shown(lookFile), label: `the same tick ${Number(f.tick).toLocaleString("en-US")}, turned to ${press.what}` });
      }
      over = frame.over;
      console.log(`frame ${index}: ${frame.label}${press.what ? ` [the tool opened ${press.what}]` : ""} (${frame.seconds} s)`);
      if (index % 8 === 7) needDisk(cfg);
    }
    record.ended = over;
    record.endReason = frames.at(-1)?.reason ?? null;
    record.ticks = { from: record.startTick, to: frames.at(-1)?.tick ?? record.startTick };
    record.handsPlayed = frames.at(-1)?.hand ?? null;
    record.words = wordsOf(frames);
  } catch (e) {
    record.failed = oneLine(e);
    for (const l of consoleLines.slice(-8)) console.error("  page " + l);
  } finally {
    await close();
  }
  record.pageErrors = errors;
  record.frames = frames;
  record.sheets = [];
  if (!record.failed) {
    // Each look stands on the sheet right after its frame.
    const onSheets = frames.flatMap((f) => [f, ...looks.filter((l) => l.index === f.index)]);
    record.looks = looks.map((l) => ({ index: l.index, tick: l.tick, opened: l.opened, lookAt: l.lookAt, file: l.file }));
    const parts = sheetsOf(onSheets, perSheet);
    for (const [i, part] of parts.entries()) {
      const out = join(outDir, `night.s${seed}.sheet${String(i + 1).padStart(2, "0")}.png`);
      const title = `A whole night, seed ${seed}: frames ${part[0].index} to ${part.at(-1).index} of ${frames.length}, one every ${every.toLocaleString("en-US")} ticks (sheet ${i + 1} of ${parts.length})`;
      const made = spawnSync("node", ["tools/sheet.mjs", "--out", out, "--title", title, "--cols", String(Math.min(cols, part.length)), "--labels", part.map((f) => f.label).join("|"), ...part.map((f) => join(root, f.file))], { cwd: root, encoding: "utf8" });
      if (made.status !== 0) {
        record.failed = `sheet ${i + 1} was not made: ${oneLine((made.stderr || made.stdout || "").trim())}`;
        break;
      }
      record.sheets.push(shown(out));
    }
  }
  // --sheets-only: the single frames are dropped once every sheet is made; the record then names no frame file.
  if (o["sheets-only"] && !record.failed) {
    rmSync(join(outDir, "frames"), { recursive: true, force: true });
    record.framesKept = false;
    for (const f of frames) delete f.file;
    for (const l of record.looks ?? []) delete l.file;
  } else record.framesKept = true;
  record.seconds = Number(since().toFixed(1));
  const w = record.words;
  record.passed = !record.failed && record.ended === true && errors.length === 0 && record.sheets.length > 0 && !!w && w.captions > 0 && w.helpWithHandName > 0 && w.card > 0;
  writeJson(join(outDir, "nightsheet.json"), record);
  if (record.failed) console.log(`It stopped: ${record.failed}`);
  if (w) console.log(`${w.frames} frames, ticks ${record.ticks.from} to ${record.ticks.to}; the night ${record.ended ? `is over (${record.endReason ?? "no reason given"}) after hand ${record.handsPlayed}` : "did NOT end"}; a drawn caption in ${w.captions} frames (a caption with no place in ${w.captionsNotPlaced}), the help in ${w.help} (with the name of the hand in ${w.helpWithHandName}), the house card in ${w.card}; ${errors.length} page errors; ${record.seconds} s.`);
  for (const s of record.sheets) console.log(`Sheet: ${s}`);
  console.log(`Record: ${shown(join(outDir, "nightsheet.json"))}`);
  console.log(record.passed ? "nightsheet: the sheets are made. What they show is read by eye: NOT MEASURED by this tool." : "nightsheet: NOT whole.");
  code = record.passed ? 0 : 1;
  return code;
});
