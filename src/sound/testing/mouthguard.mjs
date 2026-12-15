#!/usr/bin/env node
// npm run sound:mouthguard
// One line alone at a man's mouth, through the live player on the browser's own graph, rendered
// offline (src/sound/testing/offline.ts). Three things of the manager's call M41 come out of it:
//   proof (ii): the limiter's gain over A6.34 at Vince's mouth, as a table and a small plot;
//   point 6:    A6.34 at Vince's mouth and A5.16 at Donnie's with the player's head turned so that
//               the man is square to one ear, and leaned towards him: highest sample, deepest change;
//   point 7:    one pair of short clips of A6.34 at Vince's mouth, both at one loudness: turned down
//               to fit with no guard, and through the guard.
// No level is moved by it. Nobody in the build can hear: the answer is numbers, a plot and sound
// files that nobody here has listened to. It all goes to out/work/sound/mouthguard/.
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { register } from "tsx/esm/api";
import { build } from "vite";
import { launch } from "../../../tools/lib/browser.mjs";
import { serveDirs } from "../../../tools/lib/frozen.mjs";
import { levelLufs, truePeakDb } from "../../../tools/lib/mixer.mjs";

const root = resolve(dirname(new URL(import.meta.url).pathname), "../../..");
const config = JSON.parse(readFileSync(join(root, "config/showcase.json"), "utf8"));
const manifest = JSON.parse(readFileSync(join(root, "public/audio/manifest.json"), "utf8"));
const outDir = join(root, "out/work/sound/mouthguard");
const RATE = 48000;
const hz = config.clock.tickHz;
// The kit's line, mix.truePeakMaxDb, and the limiter's own ceiling under it (TUNING.limiterUnderDb; the lead's B8041 (2)(b)).
const lineDb = config.mix.truePeakMaxDb;
const kitLine = Math.pow(10, lineDb / 20);
let thresholdDb = lineDb;
let threshold = kitLine;
const db = (v) => (v > 0 ? 20 * Math.log10(v) : -Infinity);
const started = Date.now();
const secs = () => ((Date.now() - started) / 1000).toFixed(0);

// The seat and the two mouths, as a take writes them (src/core/world.ts line 575; src/sound/places.ts).
const SEAT = [0, config.seat.eyeHeightM, config.seat.tableDiameterM / 2 + 0.3];
const MEN = {
  Vince: { line: "A6.34", mouth: [-(config.seat.tableDiameterM / 2 + 0.3), config.seat.eyeHeightM * config.seat.heightsRelativeToVince.Vince - 0.07, 0], ear: "left" },
  Donnie: { line: "A5.16", mouth: [config.seat.tableDiameterM / 2 + 0.3, config.seat.eyeHeightM * config.seat.heightsRelativeToVince.Donnie - 0.07, 0], ear: "right" },
};
// How far a head leans, in metres along the floor from the seat towards the mouth. Neither the
// config nor the kit gives the number, and the engine does not bound a headset player's head.
// 0.30 is this file's own stand-in; 0.60 is seat.reachM, the hand's reach on picture T.
const LEANS = [0, 0.15, 0.3, 0.45, config.seat.reachM];

/** A turn about the upright axis by `degrees`; over 0 turns the head to its left. */
const yaw = (degrees) => {
  const half = (degrees * Math.PI) / 360;
  return [0, Math.sin(half), 0, Math.cos(half)];
};
/** The head leaned `lean` metres towards a mouth, level, and turned so that the mouth is square to the named ear. */
const squareTo = (man, lean) => {
  const { mouth, ear } = MEN[man];
  const flat = Math.hypot(mouth[0] - SEAT[0], mouth[2] - SEAT[2]);
  const way = [(mouth[0] - SEAT[0]) / flat, (mouth[2] - SEAT[2]) / flat];
  const p = [SEAT[0] + way[0] * lean, SEAT[1], SEAT[2] + way[1] * lean];
  // Facing -z, the left ear looks along -x. Turned by a to the left, it looks along (-cos a, sin a).
  const toMouth = Math.atan2(mouth[2] - p[2], mouth[0] - p[0]);
  const a = ear === "left" ? Math.atan2(Math.sin(toMouth), -Math.cos(toMouth)) : Math.atan2(-Math.sin(toMouth), Math.cos(toMouth));
  const far = Math.hypot(mouth[0] - p[0], mouth[1] - p[1], mouth[2] - p[2]);
  return { p, q: yaw((a * 180) / Math.PI), turnDegrees: (a * 180) / Math.PI, metresToMouth: far };
};

const takeOf = (man, head, leadTicks = 30) => {
  const { line, mouth } = MEN[man];
  const seconds = manifest.items[line].pieces[0].seconds;
  return { ticks: leadTicks + Math.ceil(seconds * hz) + 30, head, rows: [{ id: line, kind: "line", tick: leadTicks, at: mouth, source: `${man}.mouth`, key: `line:${man}` }] };
};

/** A 24-bit WAV of two channels. */
const wav = (channels) => {
  const n = channels[0].length;
  const out = Buffer.alloc(44 + n * 6);
  out.write("RIFF", 0);
  out.writeUInt32LE(36 + n * 6, 4);
  out.write("WAVEfmt ", 8);
  out.writeUInt32LE(16, 16);
  out.writeUInt16LE(1, 20);
  out.writeUInt16LE(2, 22);
  out.writeUInt32LE(RATE, 24);
  out.writeUInt32LE(RATE * 6, 28);
  out.writeUInt16LE(6, 32);
  out.writeUInt16LE(24, 34);
  out.write("data", 36);
  out.writeUInt32LE(n * 6, 40);
  for (let i = 0; i < n; i++) {
    for (let ch = 0; ch < 2; ch++) {
      const v = Math.max(-8388608, Math.min(8388607, Math.round(channels[ch][i] * 8388608)));
      out.writeIntLE(v, 44 + i * 6 + ch * 3, 3);
    }
  }
  return out;
};

const dir = mkdtempSync(join(tmpdir(), "sound-mouthguard-"));
let code = 0;
try {
  register();
  const { limiterCore } = await import(pathToFileURL(join(root, "src/sound/limiter.ts")).href);
  const { TUNING, limiterCeilingDb } = await import(pathToFileURL(join(root, "src/sound/tuning.ts")).href);
  thresholdDb = limiterCeilingDb(lineDb);
  threshold = Math.pow(10, thresholdDb / 20);
  await build({ root, configFile: false, logLevel: "silent", publicDir: false, build: { outDir: dir, emptyOutDir: false, minify: false, lib: { entry: join(root, "src/sound/testing/offline.ts"), formats: ["iife"], name: "soundOfflinePage", fileName: () => "offline.js" } } });
  writeFileSync(join(dir, "index.html"), '<!doctype html><meta charset="utf-8"><link rel="icon" href="data:,"><script src="offline.js"></script>');
  const served = await serveDirs([dir, join(root, "public")]);
  const { browser, page } = await launch({ width: 900, height: 420 });
  mkdirSync(outDir, { recursive: true });
  try {
    await page.goto(served.address, { waitUntil: "load" });
    const proved = await Promise.race([page.evaluate(() => soundOffline.loadPlaces(2000)), new Promise((done) => setTimeout(() => done(null), 30000))]);
    if (proved === null) throw new Error("The browser did not end one placed render in 30 s. Run it again.");
    const pull = async (frames) => {
      const channels = [];
      for (let ch = 0; ch < 2; ch++) {
        const x = new Float32Array(frames);
        for (let from = 0; from < frames; from += 480000) {
          const b = Buffer.from(await page.evaluate(([c, f, n]) => soundOffline.chunk(c, f, n), [ch, from, 480000]), "base64");
          x.set(new Float32Array(b.buffer, b.byteOffset, b.length / 4), from);
        }
        channels.push(x);
      }
      return channels;
    };
    /** One render with the limiter alone and the tap: what went in, what the limiter did. */
    const measure = async (take, room) => {
      const a = await page.evaluate(([t, r]) => soundOffline.renderTake(t, "audio/manifest.json", { room: r, guard: "limiter", tap: true, tailSeconds: 1.5 }), [take, room]);
      await page.evaluate(() => soundOffline.keepAsBefore());
      const tops = await page.evaluate(() => soundOffline.beforeTops());
      const p = await page.evaluate(() => soundOffline.limiterProof(50));
      // The guard's count as M37 keeps it: the samples over the threshold before the guard, and what the fixed curve alone does to the highest.
      await page.evaluate(() => soundOffline.swapTap());
      const g = await page.evaluate(() => soundOffline.guardTable(50));
      await page.evaluate(() => soundOffline.swapTap());
      return { a, tops, p, g };
    };

    // ---- point 6: turned and leaned ----
    const rows = [];
    for (const man of Object.keys(MEN)) {
      for (const room of [true, false]) {
        const plain = await measure(takeOf(man, { p: SEAT, q: [0, 0, 0, 1] }), room);
        rows.push({ man, line: MEN[man].line, room, head: "at the seat, facing Sal (plain play)", leanM: 0, turnDegrees: 0, metresToMouth: Number(Math.hypot(MEN[man].mouth[0] - SEAT[0], MEN[man].mouth[1] - SEAT[1], MEN[man].mouth[2] - SEAT[2]).toFixed(3)), ...summary(plain) });
        for (const lean of LEANS) {
          const head = squareTo(man, lean);
          const m = await measure(takeOf(man, { p: head.p, q: head.q }), room);
          rows.push({ man, line: MEN[man].line, room, head: `the man square to the ${MEN[man].ear} ear`, leanM: lean, turnDegrees: Number(head.turnDegrees.toFixed(1)), metresToMouth: Number(head.metresToMouth.toFixed(3)), ...summary(m) });
        }
      }
    }
    // The turn alone, all the way round in steps of 15 degrees, at the seat: a voice keeps its level
    // wherever the head is (src/sound/levels.ts, fallsWithDistance), so only the turn moves the ears.
    const turns = [];
    for (const man of Object.keys(MEN)) {
      for (let degrees = -180; degrees < 180; degrees += 15) {
        const m = await measure(takeOf(man, { p: SEAT, q: yaw(degrees) }), true);
        turns.push({ man, line: MEN[man].line, room: true, turnDegrees: degrees, ...summary(m) });
      }
    }
    function summary(m) {
      return { topLeftDb: Number(m.tops[0].toFixed(2)), topRightDb: Number(m.tops[1].toFixed(2)), samplesOver: m.p.overBefore, limiterDeepestDb: Number(m.p.deepestDb.toFixed(2)), curveDeepestDb: Number(m.g.deepestDb.toFixed(2)), stretches: m.p.stretchCount, longestBackMs: Number(m.p.longestBackMs.toFixed(1)), largestStepDb: Number(m.p.largestStepDb.toFixed(4)), overAfterLimiter: m.p.overAfter, differWherePlain: m.p.differWherePlain };
    }
    const fmt = (v) => (v >= 0 ? "+" : "") + v.toFixed(2);
    const head6 = "| man, line | room | head | lean, m | turn, degrees | metres to the mouth | highest sample, left / right, dB | samples over -1.0 dB | deepest change, the limiter, dB | deepest change, the fixed curve alone (M37's count), dB |\n|---|---|---|---|---|---|---|---|---|---|";
    const table6 = rows.map((r) => `| ${r.man}, ${r.line} | ${r.room ? "on" : "off"} | ${r.head} | ${r.leanM.toFixed(2)} | ${r.turnDegrees.toFixed(1)} | ${r.metresToMouth.toFixed(3)} | ${fmt(r.topLeftDb)} / ${fmt(r.topRightDb)} | ${r.samplesOver} | ${r.limiterDeepestDb.toFixed(2)} | ${r.curveDeepestDb.toFixed(2)} |`).join("\n");
    const headT = "| man, line | turn, degrees (over 0 is to the left) | highest sample, left / right, dB | samples over -1.0 dB | deepest change, the limiter, dB | deepest change, the fixed curve alone (M37's count), dB |\n|---|---|---|---|---|---|";
    const tableT = turns.map((r) => `| ${r.man}, ${r.line} | ${r.turnDegrees} | ${fmt(r.topLeftDb)} / ${fmt(r.topRightDb)} | ${r.samplesOver} | ${r.limiterDeepestDb.toFixed(2)} | ${r.curveDeepestDb.toFixed(2)} |`).join("\n");
    const worst = Object.keys(MEN).map((man) => turns.filter((r) => r.man === man).reduce((a, b) => (Math.max(b.topLeftDb, b.topRightDb) > Math.max(a.topLeftDb, a.topRightDb) ? b : a)));
    const worstLine = worst.map((r) => `${r.man}, ${r.line}: the highest sample of all turns is ${fmt(Math.max(r.topLeftDb, r.topRightDb))} dB at a turn of ${r.turnDegrees} degrees; deepest change there ${r.limiterDeepestDb.toFixed(2)} dB by the limiter, ${r.curveDeepestDb.toFixed(2)} dB by the fixed curve alone.`).join("\n");
    writeFileSync(join(outDir, "point6.json"), JSON.stringify({ what: "M41 point 6: one line alone at a man's mouth, the head turned so that the man is square to one ear and leaned towards him; no level moved", seat: SEAT, men: MEN, leans: LEANS, thresholdDb, rows, turns, worst }, null, 1) + "\n");
    writeFileSync(join(outDir, "point6.md"), `${head6}\n${table6}\n\nThe turn alone, at the seat, the room on:\n\n${headT}\n${tableT}\n\n${worstLine}\n`);
    console.log(`POINT 6, MEASURED (${secs()} s):\n${head6}\n${table6}\n${worstLine}`);

    // ---- proof (ii): the gain's path over A6.34 at Vince's mouth, plain play, the room on ----
    const take = takeOf("Vince", { p: SEAT, q: [0, 0, 0, 1] });
    const a = await page.evaluate((t) => soundOffline.renderTake(t, "audio/manifest.json", { room: true, guard: "limiter", tap: true, tailSeconds: 1.5 }), take);
    const after = await pull(a.frames);
    await page.evaluate(() => soundOffline.swapTap());
    const before = await pull(a.frames);
    await page.evaluate(() => soundOffline.swapTap());
    const core = limiterCore(RATE, threshold, TUNING.limiterLookSeconds, TUNING.limiterReleaseSeconds, TUNING.limiterLandOver);
    const n = a.frames;
    const want = [new Float32Array(n), new Float32Array(n)];
    const gain = new Float64Array(n);
    core.run(before[0], before[1], want[0], want[1], n, gain);
    const same = Buffer.from(after[0].buffer, after[0].byteOffset, n * 4).equals(Buffer.from(want[0].buffer)) && Buffer.from(after[1].buffer, after[1].byteOffset, n * 4).equals(Buffer.from(want[1].buffer));
    const stretches = [];
    let now = null;
    let largest = 0;
    let largestDb = 0;
    let largestAt = 0;
    for (let i = 0; i < n; i++) {
      const g = gain[i];
      const step = Math.abs(g - (i ? gain[i - 1] : 1));
      if (step > largest) {
        largest = step;
        largestDb = Math.abs(db(g / (i ? gain[i - 1] : 1)));
        largestAt = i;
      }
      const cameIn = i >= core.delay ? Math.max(Math.abs(before[0][i - core.delay]), Math.abs(before[1][i - core.delay])) : 0;
      if (g < 1) {
        if (!now) now = { first: i, low: g, lowAt: i, lastOver: i, firstOver: -1, over: 0 };
        if (g < now.low) {
          now.low = g;
          now.lowAt = i;
        }
        if (cameIn > threshold) {
          now.lastOver = i;
          now.over++;
          if (now.firstOver < 0) now.firstOver = i;
        }
      } else if (now) {
        stretches.push({ ...now, last: i - 1 });
        now = null;
      }
    }
    if (now) stretches.push({ ...now, last: n - 1 });
    const ms = (frames) => (frames / RATE) * 1000;
    const pathRows = stretches.map((s, k) => ({ stretch: k + 1, startsAtS: Number((s.first / RATE).toFixed(4)), gainUnderOneMs: Number(ms(s.last - s.first + 1).toFixed(2)), samplesOverInIt: s.over, firstOverAfterStartMs: Number(ms(s.firstOver - s.first).toFixed(2)), deepestDb: Number(db(s.low).toFixed(3)), deepestAtS: Number((s.lowAt / RATE).toFixed(4)), backMs: Number(ms(s.last + 1 - s.lastOver).toFixed(1)) }));
    const topIn = Math.max(...before.map((x) => x.reduce((m, v) => Math.max(m, Math.abs(v)), 0)));
    const topOut = Math.max(...after.map((x) => x.reduce((m, v) => Math.max(m, Math.abs(v)), 0)));
    let deepest = 1;
    for (let i = 0; i < n; i++) if (gain[i] < deepest) deepest = gain[i];
    const proof2 = {
      what: "M41 proof (ii): the limiter's gain over A6.34 alone at Vince's mouth, the head at the seat facing Sal, the room on, through the live player on the browser's own graph",
      frames: n, lineStartsAtS: 30 / hz, delayFrames: core.delay,
      highestSampleInDb: Number(db(topIn).toFixed(3)), highestSampleOutDb: Number(db(topOut).toFixed(4)),
      deepestDb: Number(db(deepest).toFixed(3)), timeToComeBackMs: Math.max(...pathRows.map((r) => r.backMs)),
      largestStepBetweenTwoSamples: largest, largestStepDb: Number(largestDb.toFixed(4)), largestStepAtS: Number((largestAt / RATE).toFixed(4)),
      browserEqualsFunction: same, stretches: pathRows,
    };
    // The path itself: every millisecond, the lowest gain in it and the highest sample that came in.
    const per = RATE / 1000;
    const path = [];
    for (let from = 0; from + per <= n; from += per) {
      let low = 1;
      let top = 0;
      for (let i = from; i < from + per; i++) {
        if (gain[i] < low) low = gain[i];
        const v = i >= core.delay ? Math.max(Math.abs(before[0][i - core.delay]), Math.abs(before[1][i - core.delay])) : 0;
        if (v > top) top = v;
      }
      path.push({ ms: from / per, gainDb: db(low), inDb: db(top) });
    }
    writeFileSync(join(outDir, "proof2.json"), JSON.stringify(proof2, null, 1) + "\n");
    writeFileSync(join(outDir, "proof2.path.csv"), "ms,lowest gain in that ms (dB),highest sample that left in that ms before the gain (dB)\n" + path.map((r) => `${r.ms},${r.gainDb.toFixed(4)},${Number.isFinite(r.inDb) ? r.inDb.toFixed(2) : ""}`).join("\n") + "\n");
    const head2 = "| stretch | starts at, s | gain under 1 for, ms | samples over -1.0 dB in it | first of them after the start, ms | deepest, dB | time to come back, ms |\n|---|---|---|---|---|---|---|";
    const table2 = pathRows.map((r) => `| ${r.stretch} | ${r.startsAtS.toFixed(4)} | ${r.gainUnderOneMs.toFixed(2)} | ${r.samplesOverInIt} | ${r.firstOverAfterStartMs.toFixed(2)} | ${r.deepestDb.toFixed(3)} | ${r.backMs.toFixed(1)} |`).join("\n");
    writeFileSync(join(outDir, "proof2.md"), `${head2}\n${table2}\n\nHighest sample into the limiter ${fmt(proof2.highestSampleInDb)} dB, out of it ${proof2.highestSampleOutDb.toFixed(4)} dB. Deepest ${proof2.deepestDb.toFixed(3)} dB. Longest time to come back ${proof2.timeToComeBackMs.toFixed(1)} ms. Largest step between two samples ${largest.toExponential(3)} (${proof2.largestStepDb.toFixed(4)} dB). The browser's samples are those of src/sound/limiter.ts run over what went in: ${same ? "yes, bit for bit" : "NO"}.\n`);
    // The small plot: the gain in dB (dark line) and the level that came in (grey), over the line.
    const W = 860;
    const H = 380;
    const L = 60;
    const R = 20;
    const T = 30;
    const B = 45;
    const t0 = 400;
    const t1 = Math.min(path.length - 1, 2000);
    const lowDb = -6;
    const highDb = 3;
    const X = (t) => L + ((t - t0) / (t1 - t0)) * (W - L - R);
    const Y = (d) => T + ((highDb - Math.max(lowDb, Math.min(highDb, d))) / (highDb - lowDb)) * (H - T - B);
    const line = (key, floor) => path.filter((r) => r.ms >= t0 && r.ms <= t1).map((r, i) => `${i ? "L" : "M"}${X(r.ms).toFixed(1)},${Y(Number.isFinite(r[key]) ? r[key] : floor).toFixed(1)}`).join("");
    const gridY = [-6, -5, -4, -3, -2, -1, 0, 1, 2, 3].map((d) => `<line x1="${L}" x2="${W - R}" y1="${Y(d)}" y2="${Y(d)}" stroke="${d === 0 ? "#888" : "#ddd"}"/><text x="${L - 8}" y="${Y(d) + 4}" text-anchor="end">${d}</text>`).join("");
    const gridX = [];
    for (let t = t0; t <= t1; t += 200) gridX.push(`<line x1="${X(t)}" x2="${X(t)}" y1="${T}" y2="${H - B}" stroke="#eee"/><text x="${X(t)}" y="${H - B + 16}" text-anchor="middle">${t}</text>`);
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" font-family="sans-serif" font-size="12"><rect width="${W}" height="${H}" fill="#fff"/>${gridY}${gridX.join("")}<line x1="${L}" x2="${W - R}" y1="${Y(thresholdDb)}" y2="${Y(thresholdDb)}" stroke="#c33" stroke-dasharray="5 4"/><text x="${W - R - 4}" y="${Y(thresholdDb) - 5}" text-anchor="end" fill="#c33">mix.truePeakMaxDb ${thresholdDb} dB</text><path d="${line("inDb", lowDb)}" fill="none" stroke="#9ab" stroke-width="1"/><path d="${line("gainDb", lowDb)}" fill="none" stroke="#124" stroke-width="2"/><text x="${L}" y="18" font-size="13">The limiter's gain over A6.34 alone at Vince's mouth (dark, dB) and the highest sample that came in, each ms (grey, dB of full scale)</text><text x="${(L + W - R) / 2}" y="${H - 8}" text-anchor="middle">ms from the start of the render (the line starts at 500 ms; the limiter delays by 5 ms)</text><text x="${W - R - 4}" y="${Y(db(deepest)) + 16}" text-anchor="end" fill="#124">deepest ${db(deepest).toFixed(2)} dB; back at 0 dB ${proof2.timeToComeBackMs.toFixed(0)} ms after the last sample over</text></svg>`;
    writeFileSync(join(outDir, "proof2.plot.svg"), svg);
    await page.setContent(`<!doctype html><body style="margin:0">${svg}</body>`);
    await page.setViewportSize({ width: W, height: H });
    await page.screenshot({ path: join(outDir, "proof2.plot.png") });
    await page.goto(served.address, { waitUntil: "load" });
    console.log(`PROOF (ii), MEASURED (${secs()} s):\n${readFileSync(join(outDir, "proof2.md"), "utf8")}`);

    // ---- point 7: the pair of clips, both at one loudness ----
    const clipOf = async (guard) => {
      const c = await page.evaluate(([t, g]) => soundOffline.renderTake(t, "audio/manifest.json", { room: true, guard: g, tailSeconds: 1.5 }), [take, guard]);
      return pull(c.frames);
    };
    const top = (x) => Math.max(...x.map((ch) => ch.reduce((m, v) => Math.max(m, Math.abs(v)), 0)));
    const scaled = (x, by) => x.map((ch) => Float32Array.from(ch, (v) => v * by));
    const raw = await clipOf(false);
    const clean = scaled(raw, Math.min(1, kitLine / top(raw)));
    const cleanLufs = levelLufs(clean).lufs;
    const clips = [{ name: "A6.34.vince.clean.turned-down.no-guard", what: "no guard; the whole clip turned down by one number so that its highest sample is at mix.truePeakMaxDb", turnedDb: db(Math.min(1, kitLine / top(raw))), x: clean }];
    for (const [guard, name, what] of [["curve", "A6.34.vince.guard-fixed-curve", "through the fixed curve alone: the guard of agent/sound-m39 at 0751a6e"], [true, "A6.34.vince.guard-limiter-then-curve", "through the limiter, then the fixed curve: the guard of agent/sound-limiter"]]) {
      const x = await clipOf(guard);
      const own = levelLufs(x).lufs;
      const by = Math.pow(10, (cleanLufs - own) / 20);
      clips.push({ name, what, ownLufs: own, ownTopDb: db(top(x)), ownTruePeakDb: truePeakDb(x), turnedDb: db(by), x: scaled(x, by) });
    }
    const card = clips.map((c) => {
      writeFileSync(join(outDir, `${c.name}.wav`), wav(c.x));
      const l = levelLufs(c.x);
      return { file: `${c.name}.wav`, what: c.what, seconds: Number((c.x[0].length / RATE).toFixed(2)), turnedByDb: Number(c.turnedDb.toFixed(2)), lufs: Number(l.lufs.toFixed(2)), lufsMeasure: l.measure, highestSampleDb: Number(db(top(c.x)).toFixed(2)), truePeakDb: Number(truePeakDb(c.x).toFixed(2)), beforeTurning: c.ownLufs === undefined ? { highestSampleDb: Number(db(top(raw)).toFixed(2)), lufs: Number(levelLufs(raw).lufs.toFixed(2)) } : { highestSampleDb: Number(c.ownTopDb.toFixed(2)), truePeakDb: Number(c.ownTruePeakDb.toFixed(2)), lufs: Number(c.ownLufs.toFixed(2)) } };
    });
    writeFileSync(join(outDir, "clips.json"), JSON.stringify({ what: "M41 point 7: A6.34 alone at Vince's mouth through the live player (the head at the seat facing Sal, the room on), 48000 Hz, two channels, 24 bits. All clips at one loudness: that of the clean one. Nobody in the build has listened to them.", clips: card }, null, 1) + "\n");
    console.log(`POINT 7, the clips, MEASURED (${secs()} s):`);
    for (const c of card) console.log(`  ${c.file}: ${c.seconds} s, ${c.lufs} LUFS (${c.lufsMeasure}), highest sample ${c.highestSampleDb} dB, true peak ${c.truePeakDb} dB, turned by ${c.turnedByDb} dB; before turning: ${JSON.stringify(c.beforeTurning)}. ${c.what}.`);
    console.log(`All of it is in ${outDir}. ${secs()} s.`);
  } finally {
    await Promise.race([browser.close(), new Promise((done) => setTimeout(done, 5000))]);
    await served.close();
  }
} catch (e) {
  console.error(`The measure failed: ${e.stack ?? e.message}`);
  code = 2;
} finally {
  rmSync(dir, { recursive: true, force: true });
}
process.exit(code);
