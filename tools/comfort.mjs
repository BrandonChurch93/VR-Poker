#!/usr/bin/env node
// node tools/comfort.mjs [--seed N] [--tier rough|preview|film] [--format NAME|WxH] [--only RUN,RUN] [--out DIR]
// kit/09-QA-GAUNTLET.md, row 21: "Comfort | Nothing moves the player or the horizon; the fireball, the flare and
// the lamp change the light over at least a few frames | Frame runs of each". kit/02-SUBJECT.md: "the horizon never
// moves, the player is never moved ... the fireball, the flare and the lamp going out change the light in the room
// over at least a few frames".
//
// It opens the page in capture three times from a built copy of this tree (tools/lib/page.mjs): the first night
// with the lamp's chain pulled twice by the page's own press, with the shop's gag use.flare.strike, and with the
// shop's gag use.hairspray.fire. When each thing happens is first found by playing the same night with no picture
// (the game's own code, the same seed), and the page's night is checked against it. Then every tick about each
// event is drawn from the player's eyes, one frame a tick (tools/lib/comfort-plan.mjs, RUNS):
//   - the head the game holds is read on every tick from the night's start to the last frame: it must stay where
//     the still player's input put it;
//   - each frame is laid over the frame before by the edges of the picture: it must lie unmoved, to one pixel;
//   - the mean brightness of each frame is read: the change must take at least a few frame steps ("a few" is read
//     as 3: the kit gives no number; a frame is a tick, the shortest step in which the game changes what is drawn).
// A real headset is never measured here: that line is NOT MEASURED, so the exit code is never 0.
// It writes <out>/comfort.json, comfort.md and a strip of frames for each run. Exit 1: a line did not pass. 2: bad options.
import { mkdirSync, rmSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { UsageError, main, parse, whole, shown, oneLine, needDisk, rawRgb, ffmpeg } from "./lib/cli.mjs";
import { openPage, formatOf, pngOf } from "./lib/page.mjs";
import { browserVersion } from "./lib/browser.mjs";
import { fromSrc } from "./lib/src.mjs";
import { root, machine, mountainTime, commit, dirty, config as readConfig } from "./lib/paths.mjs";
import { RUNS, LOADS, LAMP_PULLS, FEW, REACH_PX, HEAD_WITHIN, lumaOf, edgesOf, shiftOf, changesOf, headMoved, comfortLines, lastLine } from "./lib/comfort-plan.mjs";

const USAGE = "node tools/comfort.mjs [--seed N] [--tier rough|preview|film] [--format NAME|WxH] [--only RUN,RUN] [--out DIR]";
const PRESET = "night.first";
/** Pictures on a run's strip: even, so its two rows are of one width. */
const STRIP_FRAMES = 8;
const LIMIT_TICKS = 60 * 60 * 2;
/** How far the page's tick of a thing may lie from the tick found with no picture. */
const EVENT_WITHIN_TICKS = 2;

/** When the things happen, from the night played with no picture: the game's own code and the same seed. */
const eventsOf = async (load, seed, cfg) => {
  if (load === "lamp") return { lampOut: LAMP_PULLS[0], lampOn: LAMP_PULLS[1] };
  const { startNight } = await fromSrc("capture", "worldtake.ts");
  const night = startNight({ preset: PRESET, seed, mode: "capture", gag: LOADS[load].gag });
  const out = {};
  for (let t = 0; t < LIMIT_TICKS; t++) {
    night.engine.step(1);
    const w = night.engine.world;
    const tick = w.tick - night.startTick;
    if (load === "flare" && w.shop.flare) return { flareSince: w.shop.flare.since - night.startTick, flareUntil: w.shop.flare.until - night.startTick };
    if (load === "fireball") {
      const row = w.sound.events.find((e) => e.id === "fire.ball" && e.action === "play");
      if (row) return { fireBall: row.tick - night.startTick };
    }
    if (tick > LIMIT_TICKS) break;
  }
  void cfg;
  return out;
};

const run = async (argv) => {
  const o = parse(argv, { valued: ["seed", "tier", "format", "only", "out"] });
  if (o._.length) throw new UsageError(`Not understood: ${o._.join(" ")}`);
  const cfg = readConfig();
  const seed = o.seed === undefined ? 1987 : whole(o.seed, "seed");
  const tier = o.tier ?? "rough";
  if (!["rough", "preview", "film"].includes(tier)) throw new UsageError(`--tier is rough, preview or film, not ${tier}.`);
  let format;
  try {
    format = formatOf(o.format ?? "640x360", cfg);
  } catch (e) {
    throw new UsageError(oneLine(e));
  }
  const only = o.only ? String(o.only).split(",") : null;
  if (only) for (const id of only) if (!RUNS.some((r) => r.id === id)) throw new UsageError(`--only names the runs ${RUNS.map((r) => r.id).join(", ")}, not ${id}.`);
  const wanted = RUNS.filter((r) => !only || only.includes(r.id));
  const outDir = resolve(o.out ?? join(root, "out", "work", "comfort", `s${seed}`));
  rmSync(outDir, { recursive: true, force: true });
  mkdirSync(join(outDir, "frames"), { recursive: true });
  needDisk(cfg);

  const t0 = process.hrtime.bigint();
  const since = () => Number(process.hrtime.bigint() - t0) / 1e9;
  const degreesPerPixel = (Math.atan(Math.tan(((cfg.formats.seatFovDegrees / 2) * Math.PI) / 180) / (format.height / 2)) * 180) / Math.PI;
  const record = {
    what: "comfort: kit/09-QA-GAUNTLET.md row 21",
    when: mountainTime(),
    commit: `${commit()}${dirty() ? "+changes" : ""}`,
    machine: machine(),
    browser: browserVersion().version,
    preset: PRESET,
    seed,
    tier,
    format: `${format.width}x${format.height}`,
    few: FEW,
    reachPx: REACH_PX,
    headWithinM: HEAD_WITHIN,
    liveAddress: false,
    only,
  };
  const runs = [];
  const loads = [];
  const pageErrors = [];
  for (const name of Object.keys(LOADS)) {
    const mine = wanted.filter((r) => r.load === name);
    if (!mine.length) continue;
    const events = await eventsOf(name, seed, cfg);
    for (const r of mine) if (!Number.isFinite(events[r.event])) throw new Error(`The night of ${LOADS[name].what} never came to ${r.what}: nothing to draw.`);
    const spans = mine.map((r) => ({ run: r, from: events[r.event] - r.before, to: events[r.event] + r.after })).sort((a, b) => a.from - b.from);
    for (let i = 1; i < spans.length; i++) if (spans[i].from <= spans[i - 1].to) throw new Error(`Two runs of ${name} lie over each other.`);
    if (spans[0].from < 2) throw new Error(`The run ${spans[0].run.id} begins before the night does.`);
    const query = { preset: PRESET, ...(LOADS[name].gag ? { gag: LOADS[name].gag } : {}) };
    const { page, close, consoleLines, site } = await openPage({ width: format.width, height: format.height, tier, seed, query });
    record.site = record.site ?? { sha256: site.sha256 ?? null, files: site.files ?? null };
    page.setDefaultTimeout(600000);
    page.on("pageerror", (e) => pageErrors.push(`${name}: ${oneLine(e)}`));
    const load = { name, gag: LOADS[name].gag, what: LOADS[name].what, events, ticksRead: 0, headMovedTicks: 0, firstMovedTick: null, loadedAfterSeconds: Number(since().toFixed(1)) };
    try {
      const start = await page.evaluate(() => window.vrPoker.state().tick);
      load.startTick = start;
      if (name === "lamp") load.scriptRowsTaken = await page.evaluate((rows) => window.vrPoker.hands(rows), LAMP_PULLS.map((tick) => ({ tick, presses: ["lamp.chain"] })));
      let headFirst = null;
      let tick = 0;
      // Steps with no picture, the head read on every tick.
      const walk = async (to) => {
        if (to <= tick) return;
        const got = await page.evaluate(({ n, first, within }) => {
          const v = window.vrPoker;
          let moved = 0;
          let firstMoved = null;
          let head0 = first;
          for (let i = 0; i < n; i++) {
            v.step(1);
            const w = v.state();
            const h = w.hands.head;
            if (!head0) head0 = { p: [...h.p], q: [...h.q] };
            else if (h.p.some((x, k) => !(Math.abs(x - head0.p[k]) <= within)) || h.q.some((x, k) => !(Math.abs(x - head0.q[k]) <= within))) {
              moved += 1;
              if (firstMoved === null) firstMoved = w.tick;
            }
          }
          return { moved, firstMoved, head0, tick: v.state().tick };
        }, { n: to - tick, first: headFirst, within: HEAD_WITHIN });
        headFirst = got.head0;
        load.ticksRead += to - tick;
        load.headMovedTicks += got.moved;
        if (got.firstMoved !== null && load.firstMovedTick === null) load.firstMovedTick = got.firstMoved - start;
        tick = to;
        if (got.tick - start !== tick) throw new Error(`The page stands at tick ${got.tick - start} of its night, not at ${tick}.`);
      };
      for (const span of spans) {
        const r = span.run;
        await walk(span.from - 1);
        const frames = [];
        const started = since();
        for (let t = span.from; t <= span.to; t++) {
          const f = await page.evaluate(() => {
            const v = window.vrPoker;
            v.step(1);
            const w = v.state();
            const fire = w.sound.events.find((e) => e.id === "fire.ball" && e.action === "play");
            return { tick: w.tick, head: w.hands.head, lamp: { on: w.room.lamp.on, level: w.room.lamp.level }, flare: w.shop.flare ? { since: w.shop.flare.since, until: w.shop.flare.until } : null, fireBall: fire ? fire.tick : null, png: v.still("eyes") };
          });
          tick = t;
          load.ticksRead += 1;
          if (f.tick - start !== t) throw new Error(`The page drew tick ${f.tick - start} of its night, not ${t}.`);
          if (headMoved(headFirst, f.head)) {
            load.headMovedTicks += 1;
            if (load.firstMovedTick === null) load.firstMovedTick = t;
          }
          const file = join(outDir, "frames", `${r.id}.t${String(t).padStart(5, "0")}.png`);
          writeFileSync(file, pngOf(f.png));
          const rgb = rawRgb(file);
          frames.push({ tick: t, file, luma: lumaOf(rgb), edges: edgesOf(rgb), lamp: f.lamp, flare: f.flare, fireBall: f.fireBall === null ? null : f.fireBall - start });
        }
        // The page's night against the night the ticks were found in: the page's own tick is the one written down,
      // and the two may lie EVENT_WITHIN_TICKS apart (the run has `quiet` still frames at each end to spare).
      const last = frames.at(-1);
      const seen = name === "lamp" ? events[r.event] : name === "flare" ? (last.flare ? (r.event === "flareSince" ? last.flare.since : last.flare.until) - start : null) : last.fireBall;
      if (name === "lamp" && !(r.event === "lampOut" ? last.lamp.on === false && last.lamp.level === 0 : last.lamp.on === true && last.lamp.level === 1)) throw new Error(`After ${r.what} the page's lamp is ${JSON.stringify(last.lamp)}: the pull was not taken as planned.`);
      if (seen === null || Math.abs(seen - events[r.event]) > EVENT_WITHIN_TICKS) throw new Error(`In the page ${r.what} is at tick ${seen}, in the night played with no picture at ${events[r.event]}: more than ${EVENT_WITHIN_TICKS} ticks apart, the frames are not about it.`);
      const shifts = [];
        let flat = 0;
        for (let i = 1; i < frames.length; i++) {
          const s = shiftOf(frames[i - 1].edges, frames[i].edges);
          if (s.flat) flat += 1;
          else if (s.dx !== 0 || s.dy !== 0) shifts.push({ tick: frames[i].tick, dx: s.dx, dy: s.dy });
        }
        const lumas = frames.map((f) => f.luma);
        const changes = changesOf(r, lumas);
        // A strip for an eye: frames spread over the run, the two ends and the change among them.
        const picks = [...new Set(Array.from({ length: STRIP_FRAMES }, (_, i) => Math.round((i * (frames.length - 1)) / (STRIP_FRAMES - 1))))];
        const strip = join(outDir, `${r.id}.strip.jpg`);
        // Two rows, read left to right and then down.
        const half = Math.ceil(picks.length / 2);
        const row = (from, to, name) => `${picks.slice(from, to).map((_, i) => `[${from + i}:v]`).join("")}hstack=inputs=${to - from}[${name}]`;
        ffmpeg([...picks.flatMap((i) => ["-i", frames[i].file]), "-filter_complex", `${row(0, half, "a")};${row(half, picks.length, "b")};[a][b]vstack=inputs=2`, "-q:v", "4", strip]);
        runs.push({
          id: r.id,
          what: r.what,
          load: name,
          reads: r.reads,
          eventTick: seen,
          eventTickWithNoPicture: events[r.event],
          ticks: [span.from, span.to],
          frames: frames.length,
          seconds: Number((since() - started).toFixed(1)),
          lumas: lumas.map((v) => Math.round(v * 1000) / 1000),
          changes,
          shifts,
          flat,
          strip: shown(strip),
          stripTicks: picks.map((i) => frames[i].tick),
        });
        console.log(`${r.id}: ${frames.length} frames, ticks ${span.from} to ${span.to} (${runs.at(-1).seconds} s)`);
        needDisk(cfg);
      }
    } catch (e) {
      for (const l of consoleLines.slice(-6)) console.error("  page " + l);
      throw e;
    } finally {
      await close();
    }
    loads.push(load);
  }
  rmSync(join(outDir, "frames"), { recursive: true, force: true });
  record.loads = loads;
  record.runs = runs;
  record.pageErrors = pageErrors;
  record.stills = runs.map((r) => r.strip);
  const lines = comfortLines({ runs, loads, format: record.format, degreesPerPixel });
  if (pageErrors.length) lines.push({ name: "the page threw nothing while the frames were drawn", state: "FAIL", words: `${pageErrors.length} thrown: ${pageErrors.slice(0, 2).join("; ")}` });
  if (only) lines.push({ name: "frame runs of each of the fireball, the flare and the lamp", state: "FAIL", words: `only ${only.join(", ")} of ${RUNS.map((r) => r.id).join(", ")} drawn (--only)` });
  record.lines = lines;
  record.seconds = Number(since().toFixed(1));
  record.from = `a copy of this tree at commit ${record.commit}, built and served from this machine in capture`;
  record.lastLine = lastLine(lines);
  writeFileSync(join(outDir, "comfort.json"), JSON.stringify(record, null, 2) + "\n");
  const md = [
    `# Comfort, seed ${seed}`,
    "",
    `${record.when}. Commit ${record.commit}. ${record.format}, tier ${tier}. ${record.from}. Not run at the live address. A headset: UNKNOWN.`,
    "",
    ...lines.map((l) => `- ${l.state}: ${l.name}: ${l.words}`),
    "",
    ...runs.map((r) => `- ${r.id}: ${r.frames} frames, ticks ${r.ticks[0]} to ${r.ticks[1]}, strip ${r.strip} (ticks ${r.stripTicks.join(", ")})`),
    "",
    record.lastLine,
    "",
  ];
  writeFileSync(join(outDir, "comfort.md"), md.join("\n"));
  for (const l of lines) console.log(`${l.state}: ${l.name}: ${l.words}`);
  console.log(`Record: ${shown(join(outDir, "comfort.json"))} (${record.seconds} s)`);
  console.log(record.lastLine);
  return lines.every((l) => l.state === "PASS") ? 0 : 1;
};

await main(import.meta.url, "comfort", USAGE, run);
