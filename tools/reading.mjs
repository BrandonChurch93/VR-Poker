#!/usr/bin/env node
// node tools/reading.mjs [--seed n] [--format WIDTHxHEIGHT] [--out DIR]             makes the frames and their key
// node tools/reading.mjs --answers FILE.json [--out DIR]                            a reviewer's answers against the key
// node tools/reading.mjs --machine [--out DIR]                                      a machine reads the frames: a measure only
// The reading test (kit/07-QUALITY-BAR.md, R8: "A fresh reviewer gets stills from the seat at the rough tier, drawn
// at `captions.readingPixelsPerDegree` pixels per degree, and writes down what each says. A wrong or missing word
// is a severe fault."; kit/09-QA-GAUNTLET.md, row 13: "read back right in the reading test", and row 22: "all three
// are read in the reading test of row 13": the captions, the help card with the name of the hand, the house card).
// The frames. The page is opened in `capture` at the preset night.first, at the rough tier; the made-up player
// plays; the tool opens the help on the watch before one frame, as tools/nightsheet.mjs does and with its script
// (the left hand raised to the game's own pose for reading the watch), and then steps on to the first tick on
// which one caption hangs. The house card is read in the hand, as the shop reads it (the preset shop.card.held:
// the left hand takes the card up and holds it to the eyes; pipeline/look/bench/shop_tools/capture.mjs), in the
// first half second after the hold with no caption, at its middle, a second in at most.
// Each frame is drawn from the player's eyes, turned to the thing, through a lens set so that the middle of the
// picture holds `captions.readingPixelsPerDegree` pixels to a degree (tools/lib/reading-plan.mjs, lensFovDegrees;
// the seat's own view of 70 degrees holds fewer at this size; a pinhole lens holds more toward its edges). The
// default size, 1440x1080, makes that lens 41 degrees high. The frames lie in DIR/frames/ under numbers that
// say nothing; what each says, by the game's own state and copy, lies apart in DIR/reading.key.json, which the
// reviewer is not given. The key of the house card holds its tabs and the prices of the open tab only, and the
// key of the hand's name the name only: a word read there that the key lacks is printed as a measure, not failed.
// The answers. FILE.json: { "reader": "who", "fresh": true, "answers": { "1": "the words of frame 1", ... } }.
// `fresh` is the reader's own word that it saw neither the key nor the game's script (STATED: no tool can check it).
// A frame is PASS only on a fresh reader's answer with no wrong and no missing word. --machine has tesseract read
// each frame and prints what it got right as a measure: a machine is not a fresh reviewer, and passes nothing.
// Exit 0: every frame was read right by a fresh reader (or, making the frames, every frame was made). 1: not so. 2: bad options.
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { UsageError, main, parse, shown, oneLine, needDisk, writeJson, ffmpeg, recordOf } from "./lib/cli.mjs";
import { openPage, formatOf, pngOf } from "./lib/page.mjs";
import { root, config as readConfig } from "./lib/paths.mjs";
import { fromSrc } from "./lib/src.mjs";
import { scriptOf } from "./lib/nightsheet-plan.mjs";
import { lensFovDegrees, middlePixelsPerDegree, helpKey, helpMiddle, quietTick, readingLine } from "./lib/reading-plan.mjs";

export const USAGE = "Usage: node tools/reading.mjs [--seed n] [--format WIDTHxHEIGHT] [--out DIR] | --answers FILE.json [--out DIR] | --machine [--out DIR]";
/** As tools/nightsheet.mjs: a minute of the game's time between the tool's frames, the help before frame 1 (tick 7,200). */
const EVERY = 3600;
const SETTLE_TICKS = 120;
const HELP_FRAME = 1;
/** The preset shop.card.held holds the card to the eyes from this tick (pipeline/look/bench/shop_tools/capture.mjs); the take runs this many seconds past it. */
const CARD_HELD_TICK = 330;
const CARD_TAKE_SECONDS = 30;
const DEFAULT_FORMAT = "1440x1080";
/** Ticks stepped at a time while waiting for a caption, and how long the tool waits for one. */
const CAPTION_STEP = 15;
const CAPTION_WAIT = 7200;

const keyFile = (dir) => join(dir, "reading.key.json");
const readKey = (dir) => {
  if (!existsSync(keyFile(dir))) throw new UsageError(`No frames are made in ${shown(dir)}: run node tools/reading.mjs first.`);
  return JSON.parse(readFileSync(keyFile(dir), "utf8"));
};
const report = (key, answers, { fresh, reader }) => {
  const lines = key.frames.map((f) => readingLine(f, answers ? (answers[String(f.n)] ?? null) : null, { fresh, reader }));
  for (const l of lines) console.log(l.line);
  const count = (v) => lines.filter((l) => l.verdict === v).length;
  const passed = count("PASS") === lines.length && lines.length > 0;
  console.log(`Reading test: ${passed ? "PASS" : count("FAIL") ? "FAIL" : "NOT MEASURED"}, ${count("PASS")} of ${lines.length} frames read right by a fresh reviewer; ${count("FAIL")} FAIL, ${count("NOT MEASURED")} NOT MEASURED.${fresh ? ` The reader, ${reader}, is fresh by its own word (STATED).` : ""}`);
  return { lines, passed };
};

const makeFrames = async ({ seed, format, dir, cfg }) => {
  rmSync(dir, { recursive: true, force: true });
  mkdirSync(join(dir, "frames"), { recursive: true });
  needDisk(cfg);
  const ppd = cfg.captions.readingPixelsPerDegree;
  const fov = lensFovDegrees(format.height, ppd);
  const t0 = process.hrtime.bigint();
  const { page, close, consoleLines } = await openPage({ width: format.width, height: format.height, tier: "rough", seed, query: { preset: "night.first" } });
  page.setDefaultTimeout(600000);
  const errors = [];
  page.on("pageerror", (e) => errors.push(oneLine(e)));
  const frames = [];
  const notes = [];
  const keep = (what, key, whole, shot) => {
    const n = frames.length + 1;
    const file = join(dir, "frames", `${n}.png`);
    writeFileSync(file, pngOf(shot.png));
    frames.push({ n, what, key, whole, tick: shot.tick, aim: shot.at, file: shown(file) });
    console.log(`frame ${n}: ${what}, tick ${shot.tick}, ${key.split("\n").length} row${key.includes("\n") ? "s" : ""} of words in its key`);
  };
  const lensOf = (pg) => (at, frame = null) => pg.evaluate(({ at, fov, frame }) => {
    const v = window.vrPoker;
    const w = v.state();
    v.setCamera(frame === null ? w.hands.head.p : at.from, at.to ?? at, fov);
    const png = frame === null ? v.still("eyes") : v.still("eyes", frame);
    v.setCamera(null);
    return { png, tick: w.tick, at: at.to ?? at };
  }, { at, fov, frame });
  try {
    const auto = await page.evaluate(() => window.vrPoker.setAutoplay(true));
    if (auto !== true) throw new Error("The page has no night to play: setAutoplay(true) gave " + JSON.stringify(auto));
    const { watchPose } = await fromSrc("hands", "poses.ts");
    const { stillInputs } = await fromSrc("core", "world.ts");
    const { copy } = await fromSrc("copy.ts");
    const { helpOnWrist } = await fromSrc("ui", "help.ts");
    const still = stillInputs(0, cfg);
    const raised = watchPose(cfg, still.head.p);
    const watch = { up: { wrist: { p: raised.p, q: raised.q }, pinch: raised.pinch, curl: raised.curl }, down: { wrist: still.hands.left.wrist, pinch: still.hands.left.pinch, curl: still.hands.left.curl } };
    await page.evaluate((rows) => window.vrPoker.hands(rows), scriptOf({ every: EVERY, settle: SETTLE_TICKS, helpFrame: HELP_FRAME, cardFrame: -1, watch }));
    // One still through the lens, from the eyes, turned to a place of the room.
    const lens = lensOf(page);
    const s = await page.evaluate((ticks) => {
      const v = window.vrPoker;
      v.step(ticks);
      const w = v.state();
      const mine = w.things.list.filter((t) => t.kind === "card" && t.owner === "You" && t.where !== "away");
      const mid = mine.length ? [0, 1, 2].map((i) => mine.reduce((sum, t) => sum + t.p[i], 0) / mine.length) : null;
      return { tick: w.tick, helpOpen: w.ui.helpOpen, handName: w.ui.handName, wrist: w.hands.left.wrist, fan: mid };
    }, (HELP_FRAME + 1) * EVERY);
    if (!s.helpOpen) throw new Error(`The help was not open at tick ${s.tick}.`);
    keep("the help card on the watch", helpKey(copy.world.help), true, await lens(helpMiddle(helpOnWrist(cfg), s.wrist)));
    if (s.handName && s.fan) keep("the name of the hand, under the player's cards", s.handName, false, await lens(s.fan));
    else notes.push(`the name of the hand was not shown at tick ${s.tick} (the player held no hand to name): no frame of it`);
    // The caption: the first tick, the help shut again, on which exactly one hangs with ticks to stay.
    await page.evaluate((ticks) => window.vrPoker.step(ticks), SETTLE_TICKS);
    let caption = null;
    for (let waited = 0; waited < CAPTION_WAIT && !caption; waited += CAPTION_STEP) {
      caption = await page.evaluate((step) => {
        const v = window.vrPoker;
        v.step(step);
        const w = v.state();
        const hung = w.ui.captions.filter((c) => c.place);
        return !w.ui.helpOpen && hung.length === 1 && hung[0].toTick - w.tick >= step ? { text: hung[0].text, lineId: hung[0].lineId, speaker: hung[0].speaker, at: hung[0].place.p, tick: w.tick } : null;
      }, CAPTION_STEP);
    }
    if (!caption) throw new Error(`No caption hung alone in ${CAPTION_WAIT} ticks.`);
    keep(`a caption (line ${caption.lineId}, ${caption.speaker})`, caption.text, true, await lens(caption.at));
  } catch (e) {
    notes.push(`it stopped: ${oneLine(e)}`);
    for (const l of consoleLines.slice(-8)) console.error("  page " + l);
  } finally {
    await close();
  }
  // The house card, read in the hand: a second page, the preset shop.card.held.
  if (!notes.some((n) => n.startsWith("it stopped"))) {
    const second = await openPage({ width: format.width, height: format.height, tier: "rough", seed, query: { preset: "shop.card.held" } });
    second.page.setDefaultTimeout(600000);
    second.page.on("pageerror", (e) => errors.push(oneLine(e)));
    try {
      const hz = cfg.clock.tickHz;
      const ticks = CARD_HELD_TICK + CARD_TAKE_SECONDS * hz;
      const made = await second.page.evaluate(async ({ seed, ticks }) => {
        const t = await window.vrPoker.makeTake({ preset: "shop.card.held", seed, script: [], ticks });
        await window.vrPoker.loadTake(t.text);
        const take = JSON.parse(t.text);
        const last = (rows, at) => { let v = rows[0][1]; for (const [tick, slice] of rows) { if (tick > at) break; v = slice; } return v; };
        return { sha256: t.sha256, ticks: t.ticks, ui: take.slices.ui.map(([tick, slice]) => [tick, { captions: (slice.captions ?? []).map(() => ({})) }]), shop: take.slices.shop, things: take.slices.things.map(([tick, slice]) => [tick, { list: slice.list.filter((x) => x.kind === "house_card") }]), eyes: last(take.slices.hands, t.ticks).head.p };
      }, { seed, ticks });
      const at = quietTick(made.ui, CARD_HELD_TICK, made.ticks, hz / 2, hz);
      if (at < 0) throw new Error(`The card in the hand: no half second without a caption in the ${CARD_TAKE_SECONDS} s after the hold.`);
      const lastAt = (rows, t) => { let v = rows[0][1]; for (const [tick, slice] of rows) { if (tick > t) break; v = slice; } return v; };
      const shop = lastAt(made.shop, at);
      const held = lastAt(made.things, at).list[0];
      if (!shop.cardOpen) throw new Error(`The house card was not open at tick ${at} of the preset shop.card.held.`);
      if (!held || held.heldBy !== "left") notes.push(`the left hand does not hold the house card at tick ${at} (heldBy ${held ? held.heldBy ?? "nobody" : "no card"})`);
      if (shop.card.view !== "grid") notes.push(`the house card was open on ${shop.card.view}, not on its grid`);
      const frame = Math.floor(at / (hz / cfg.clock.captureFps));
      // The frame is drawn once from the eyes, so that the page can say where the card is drawn; then through the lens.
      const centre = await second.page.evaluate((frame) => {
        window.vrPoker.still("eyes", frame);
        return window.vrPokerShop ? window.vrPokerShop.card() : null;
      }, frame);
      if (!centre || !centre.shown) throw new Error("The page does not say where the house card is drawn (window.vrPokerShop.card()).");
      const shot = await lensOf(second.page)({ from: made.eyes, to: centre.centre }, frame);
      const prices = cfg.shop.items.filter((i) => i.category === shop.card.category).map((i) => `$${String(Math.round(i.price)).replace(/\B(?=(\d{3})+(?!\d))/g, ",")}`);
      keep(`the house card in the left hand, open on "${shop.card.category}"`, [cfg.shop.categories.join("\n"), prices.join(" ")].join("\n"), false, { ...shot, tick: at });
      frames.at(-1).take = { preset: "shop.card.held", sha256: made.sha256, ticks: made.ticks, frame };
    } catch (e) {
      notes.push(`it stopped: ${oneLine(e)}`);
      for (const l of second.consoleLines.slice(-8)) console.error("  page " + l);
    } finally {
      await second.close();
    }
  }
  const whole = !notes.some((n) => n.startsWith("it stopped")) && errors.length === 0 && frames.some((f) => f.what.startsWith("a caption")) && frames.some((f) => f.what.startsWith("the help card")) && frames.some((f) => f.what.startsWith("the house card"));
  const record = await recordOf(import.meta.url, { what: "reading", seed, preset: "night.first", tier: "rough", format: `${format.width}x${format.height}`, pixelsPerDegree: ppd, lensFovDegrees: Number(fov.toFixed(4)), middlePixelsPerDegree: Number(middlePixelsPerDegree(format.height, fov).toFixed(4)), seatFovDegrees: cfg.formats.seatFovDegrees, seatMiddlePixelsPerDegree: Number(middlePixelsPerDegree(format.height, cfg.formats.seatFovDegrees).toFixed(2)), frames, notes, pageErrors: errors, whole, seconds: Number((Number(process.hrtime.bigint() - t0) / 1e9).toFixed(1)) }, { browser: true });
  writeJson(keyFile(dir), record);
  writeJson(join(dir, "answers.template.json"), { reader: "", fresh: false, answers: Object.fromEntries(frames.map((f) => [String(f.n), ""])) });
  for (const n of notes) console.log(`Note: ${n}`);
  console.log(`${frames.length} frames in ${shown(join(dir, "frames"))}, ${format.width}x${format.height}, rough tier, a lens of ${fov.toFixed(2)} degrees: ${ppd} pixels to a degree in the middle. The key, not for the reviewer: ${shown(keyFile(dir))}. ${record.seconds} s.`);
  console.log(whole ? "Reading test: the frames are made. NOT MEASURED until a fresh reviewer writes down what each says (--answers FILE.json)." : "Reading test: the frames are NOT whole.");
  return whole ? 0 : 1;
};

const machineRead = (file, dir) => {
  const big = join(dir, "machine.tmp.png");
  ffmpeg(["-i", join(root, file), "-vf", "scale=iw*2:ih*2:flags=lanczos,format=gray", big]);
  try {
    return execFileSync("tesseract", [big, "stdout", "--psm", "11", "-l", "eng"], { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] });
  } finally {
    rmSync(big, { force: true });
  }
};

await main(import.meta.url, "Reading test", USAGE, async (argv) => {
  const o = parse(argv, { valued: ["seed", "format", "out", "answers"], switches: ["machine"] });
  if (o._.length) throw new UsageError(`Not understood: ${o._.join(" ")}`);
  if (o.answers && o.machine) throw new UsageError("--answers and --machine are two readers: give one.");
  const cfg = readConfig();
  const seed = o.seed === undefined ? cfg.seed : Number(o.seed);
  if (!Number.isInteger(seed) || seed < 0) throw new UsageError(`--seed is a whole number, not ${o.seed}.`);
  const dir = resolve(root, o.out ?? join("out", "work", "reading", `s${seed}`));
  if (o.answers) {
    const key = readKey(dir);
    let given;
    try {
      given = JSON.parse(readFileSync(resolve(o.answers), "utf8"));
    } catch (e) {
      throw new UsageError(`--answers could not be read: ${oneLine(e)}`);
    }
    if (!given || typeof given.answers !== "object" || !String(given.reader ?? "").trim()) throw new UsageError('--answers is { "reader": "who", "fresh": true|false, "answers": { "1": "...", ... } }, with a reader named.');
    const r = report(key, given.answers, { fresh: given.fresh === true, reader: String(given.reader).trim() });
    writeJson(join(dir, `reading.read.${String(given.reader).trim().replace(/[^A-Za-z0-9._-]+/g, "_")}.json`), await recordOf(import.meta.url, { what: "reading.read", reader: given.reader, fresh: given.fresh === true, keyCommit: key.commit, answers: given.answers, lines: r.lines, passed: r.passed }));
    return r.passed ? 0 : 1;
  }
  if (o.machine) {
    const key = readKey(dir);
    const answers = Object.fromEntries(key.frames.map((f) => [String(f.n), machineRead(f.file, dir)]));
    const r = report(key, answers, { fresh: false, reader: "a machine reader (tesseract, the frame twice its size)" });
    writeJson(join(dir, "reading.read.machine.json"), await recordOf(import.meta.url, { what: "reading.read", reader: "tesseract", fresh: false, keyCommit: key.commit, answers, lines: r.lines, passed: false }));
    return 1;
  }
  return makeFrames({ seed, format: formatOf(o.format ?? DEFAULT_FORMAT, cfg), dir, cfg });
});
