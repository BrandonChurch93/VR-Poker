#!/usr/bin/env node
// node tools/emulator/seat.mjs [--seed N] [--inputs hand,controller] [--ticks 12000] [--no-hand] [--out DIR]
// kit/09-QA-GAUNTLET.md, row 14, "The headset emulator": "'Sit down' starts an immersive session; the table sits
// `seat.eyeAboveTableM` below the eyes; a scripted hand plays a whole hand with tracked-hand input and again with
// controllers". Evidence the row names: "Stills; `state()`".
//
// For each input, on a fresh load of the game's OWN page (?xr=emulator, Meta Quest 3 profile): "Sit down" is
// pressed by a real click; what the page asked the browser for is read (an immersive session or not); the
// seat is read from the page's own state and the felt's height below the eyes is set against
// `seat.eyeAboveTableM`; the made-up player's scripted hands play a hand to its end through the emulated
// device (tracked hands by the page's own door, controllers by tools/emulator/seat-page.ts); two stills of
// what the session drew to both eyes are kept. Every frame is stepped by this tool; no wall clock is read.
// It writes <out>/emulator_seat.json and the stills. Exit 0 only when every measure of every input is as the
// row words it. THE EMULATOR IS NOT A HEADSET: what a real Quest 3 does stays UNKNOWN.
import { mkdirSync, writeFileSync, rmSync } from "node:fs";
import { join, resolve } from "node:path";
import { createServer } from "vite";
import { launch, closeBrowser, browserVersion } from "../lib/browser.mjs";
import { freePort, pngOf } from "../lib/page.mjs";
import { root, machine, mountainTime, commit, dirty, config, workDir } from "../lib/paths.mjs";
import { UsageError, main, parse, whole, shown, oneLine, ffmpeg } from "../lib/cli.mjs";
import { seatLines, lastLine } from "./seat-plan.mjs";

export const USAGE = "Usage: node tools/emulator/seat.mjs [--seed N] [--inputs hand,controller] [--ticks 12000] [--no-hand] [--out DIR]";

const PUMP_CAP = 400;
const CHUNK = 300;
/** The emulated head when "Sit down" is pressed: in the device's own floor space, 1.55 m up, turned 30 degrees. */
const HEAD = { p: [0.4, 1.55, -0.3], q: [0, Math.sin(Math.PI / 12), 0, Math.cos(Math.PI / 12)] };

const one = async ({ port, input, seed, cfg, maxTicks, hand, outDir }) => {
  const { browser, page, consoleLines } = await launch({ width: 1280, height: 720 });
  const errors = [];
  page.on("pageerror", (e) => errors.push(oneLine(e)));
  const r = { input, seed, stills: [] };
  const still = async (name) => {
    const png = await page.evaluate(async () => {
      const made = window.vrPoker.headset.still();
      window.vrPokerEmulator.pump(1);
      return await made;
    });
    const file = join(outDir, `${name}.png`);
    writeFileSync(file, pngOf(png));
    const jpg = join(outDir, `${name}.jpg`);
    ffmpeg(["-i", file, "-q:v", "3", jpg]);
    rmSync(file);
    r.stills.push(shown(jpg));
  };
  try {
    // The canvas runs at 640x360 inside the 1280x720 window, as tests/engine.headset.test.ts runs it.
    await page.goto(`http://127.0.0.1:${port}/?xr=emulator&preset=hand.ante&seed=${seed}&tier=rough&w=640&h=360`, { waitUntil: "load" });
    await page.waitForFunction(() => "vrPoker" in window && "vrPokerEmulator" in window, null, { timeout: 180000 });
    await page.evaluate(async () => void (await window.vrPoker.ready));
    let pumps = 0;
    while ((await page.evaluate(() => document.body.dataset.picture ?? "")) !== "game" && pumps < PUMP_CAP) {
      pumps++;
      await page.evaluate(async () => {
        window.vrPokerEmulator.pump(1);
        await new Promise((done) => queueMicrotask(done));
      });
      await new Promise((done) => setTimeout(done, 10));
    }
    r.firstFramePumps = pumps;
    await page.evaluate(() => import("/tools/emulator/seat-page.ts"));
    r.profile = await page.evaluate(() => window.vrPokerEmulator.profile);
    r.what = await page.evaluate(() => window.vrPokerEmulator.what);
    await page.evaluate(
      ([mode, head]) => {
        window.vrPokerEmulator.input(mode);
        window.vrPokerEmulator.setHead(head);
        window.vrPokerEmulator.pump(2);
      },
      [input, HEAD],
    );
    r.before = await page.evaluate(() => ({ on: window.vrPoker.headset.state().on, page: document.body.dataset.page, tick: window.vrPoker.state().tick }));
    await page.click("#sit");
    let state = await page.evaluate(() => window.vrPoker.headset.state());
    for (let i = 0; i < PUMP_CAP && !(state.seat && state.head && (await page.evaluate(() => window.vrPoker.seated()))); i++) {
      state = await page.evaluate(async () => {
        await new Promise((done) => queueMicrotask(done));
        window.vrPokerEmulator.pump(1);
        return window.vrPoker.headset.state();
      });
    }
    r.asked = await page.evaluate(() => window.emuSeat.asked());
    r.state = { on: state.on, presenting: state.presenting, seated: state.seated, seat: state.seat, head: state.head, hands: state.hands ?? null };
    r.page = await page.evaluate(() => document.body.dataset.page);
    r.headSet = HEAD;
    r.eyesAboveFeltM = state.head ? state.head.p[1] - cfg.seat.tableHeightM : null;
    r.eyeAboveTableM = cfg.seat.eyeAboveTableM;
    if (input === "controller") r.calibration = await page.evaluate(() => window.emuSeat.calibrate());
    const play = (ticks, until) => page.evaluate(([mode, n, u]) => (mode === "controller" ? window.emuSeat.playControllers(n, u) : window.vrPokerEmulator.play(n, u)), [input, ticks, until]);
    const total = { from: null, to: null, frames: 0, happenings: [], read: [], lostTicks: 0, maxWristErrorM: 0, maxHeadErrorM: 0, kinds: {}, stopped: "" };
    const add = (p) => {
      total.from ??= p.from;
      total.to = p.to;
      total.frames += p.frames;
      total.happenings.push(...p.happenings);
      total.read.push(...p.read);
      total.lostTicks += p.lostTicks;
      total.maxWristErrorM = Math.max(total.maxWristErrorM, p.maxWristErrorM);
      total.maxHeadErrorM = Math.max(total.maxHeadErrorM, p.maxHeadErrorM);
      for (const [k, n] of Object.entries(p.kinds)) total.kinds[k] = (total.kinds[k] ?? 0) + n;
      total.stopped = p.stopped;
    };
    add(await play(40, []));
    r.handsAfter40 = await page.evaluate(() => window.vrPoker.headset.state().hands ?? null);
    await still(`seat.${input}.seated`);
    if (hand) {
      for (let done = 40; done < maxTicks && total.stopped !== "hand_ended"; done += CHUNK) {
        add(await play(CHUNK, ["hand_ended"]));
        if ((done - 40) % 1500 === 0) console.log(`${input}: tick ${total.to}${total.happenings.length ? `, last ${total.happenings.at(-1)}` : ""}`);
      }
      await still(`seat.${input}.hand-end`);
    }
    r.played = total;
    r.handPlayed = hand;
    r.errors = errors;
    r.console = consoleLines.filter((l) => /^(error|pageerror)/.test(l)).slice(0, 10);
  } catch (e) {
    r.failed = oneLine(e);
    r.errors = errors;
    r.console = consoleLines.slice(-10);
  } finally {
    await closeBrowser(browser);
  }
  return r;
};

const run = async (argv) => {
  const o = parse(argv, { valued: ["seed", "inputs", "ticks", "out"], switches: ["no-hand"] });
  if (o._.length) throw new UsageError(`Not understood: ${o._.join(" ")}`);
  const cfg = config();
  const seed = o.seed !== undefined ? whole(o.seed, "seed") : cfg.seed;
  const maxTicks = o.ticks !== undefined ? whole(o.ticks, "ticks", 40) : 12000;
  const inputs = String(o.inputs ?? "hand,controller").split(",").map((s) => s.trim());
  for (const i of inputs) if (i !== "hand" && i !== "controller") throw new UsageError(`--inputs takes hand and controller, not "${i}".`);
  const outDir = o.out ? resolve(o.out) : workDir("emulator-seat");
  mkdirSync(outDir, { recursive: true });

  const port = await freePort();
  const server = await createServer({ root, logLevel: "error", clearScreen: false, server: { host: "127.0.0.1", port, strictPort: true, hmr: false, watch: null }, optimizeDeps: { include: ["iwer"] } });
  await server.listen();
  const sessions = [];
  try {
    for (const input of inputs) {
      const r = await one({ port, input, seed, cfg, maxTicks, hand: !o["no-hand"], outDir });
      sessions.push(r);
      console.log(`${input}: ${r.failed ? `failed: ${r.failed}` : `seated ${r.state.seated}, eyes ${r.eyesAboveFeltM?.toFixed(5)} m above the felt, ${r.played.to - r.played.from} ticks played, stopped at "${r.played.stopped}"`}`);
    }
  } finally {
    if (server.httpServer && "closeAllConnections" in server.httpServer) server.httpServer.closeAllConnections();
    await server.close();
  }
  const lines = seatLines(sessions, { eyeAboveTableM: cfg.seat.eyeAboveTableM, hand: !o["no-hand"] });
  const record = {
    what: "kit/09-QA-GAUNTLET.md, row 14, in the WebXR emulator (iwer, Meta Quest 3 profile) on the game's own page: Sit down, the seat, a whole hand by emulated tracked hands and again by emulated controllers. The emulator is not a headset: what a real Quest 3 does is UNKNOWN.",
    label: "MEASURED on this machine by tools/emulator/seat.mjs",
    when: mountainTime(),
    commit: commit() + (dirty() ? "+changes" : ""),
    machine: machine(),
    browser: browserVersion(),
    seed,
    lines,
    last: lastLine(lines),
    sessions,
  };
  writeFileSync(join(outDir, "emulator_seat.json"), JSON.stringify(record, null, 1) + "\n");
  for (const l of lines) console.log(`${l.state}  ${l.name}: ${l.words}`);
  console.log(record.last);
  console.log(`Written ${shown(join(outDir, "emulator_seat.json"))}`);
  return record.last.startsWith("Emulator seat: PASS") ? 0 : 1;
};

await main(import.meta.url, "Emulator seat", USAGE, run);
