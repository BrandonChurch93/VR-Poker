#!/usr/bin/env node
// STILLS OF THE BUILT SAL FROM THE BENCH PAGE (bench.html), for the lead. Not for Brandon.
//
//   node src/scenes/sal/built/bench.shots.mjs [--files out/work] [--to out/work/sal_bench] [--port 5197]
//        [--only d179,d179rest,rest,hands,look] [--cloth file] [--grade aces] [--note "head of <commit>"]
//
// It starts the dev server, opens the bench page in the workspace's own browser (launch, with the
// frame limit left on: tools/lib/browser.mjs) and asks it for pictures:
//   d179   the row D1.79 at ten frames of its baked face file, smooth (the frame itself, not its step),
//          from the player's eye, the head large
//   rest   his rest pose (no line, the home pose) from the player's eye, the whole of him
//   resthead  his head at rest from the player's eye, large, with the head's top and the mouth in pixels
//   beat   one row of the body under one line, tick by tick (`--beatRow`, `--beatLine`, `--beatTicks`, `--beatAim head`,
//          `--beatStep n` to hold one step of the row; `--across none|fall|steps|ticks`, `--beat off`)
//   hands  three performances that use his hands, each at its first, middle and last step
// Every picture goes to --to/<set>/ as a PNG, with shots.json: every number the page gave.
// bench.sheets.py then lays them out and counts changed pixels. Nothing here says how a picture looks.
import fs from "node:fs";
import path from "node:path";
import { spawn } from "node:child_process";
import { fileURLToPath } from "node:url";
import { launch } from "../../../../tools/lib/browser.mjs";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..", "..", "..");
const args = {};
for (let i = 2; i < process.argv.length; i++) if (process.argv[i].startsWith("--")) args[process.argv[i].slice(2)] = process.argv[i + 1] && !process.argv[i + 1].startsWith("--") ? process.argv[++i] : true;
const files = args.files || "out/work";
const out = path.resolve(ROOT, args.to || "out/work/sal_bench");
const port = Number(args.port || 5197);
const only = String(args.only || "d179,rest,hands").split(",");
export const D179_FRAMES = [49, 52, 63, 68, 87, 131, 167, 170, 174, 178];
export const HANDS = ["sal.action.shuffle.1", "sal.action.deal.1", "sal.action.idle-at-the-table.2"];

const vite = spawn("npx", ["vite", "--port", String(port), "--strictPort"], { cwd: ROOT, stdio: ["ignore", "pipe", "pipe"], detached: true });
const stop = () => { try { process.kill(-vite.pid); } catch { /* gone already */ } };
process.on("exit", stop);
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const url = `http://localhost:${port}/src/scenes/sal/built/bench.html?files=${encodeURIComponent(files)}&still=1${args.cloth ? `&cloth=${args.cloth}` : ""}${args.grade ? `&grade=${args.grade}` : ""}${args.eyes ? `&eyes=${args.eyes}` : ""}${args.beat ? `&beat=${args.beat}` : ""}${args.across ? `&across=${args.across}` : ""}`;
let up = false;
for (let i = 0; i < 120 && !up; i++) { try { up = (await fetch(url)).ok; } catch { /* not up yet */ } if (!up) await wait(250); }
if (!up) { console.error("bench.shots: the dev server did not come up"); process.exit(1); }

const started = Date.now();
const job = { files, note: args.note || "", url, sets: {}, seconds: {} };
// the browser is this script's own: it is closed by its handle, below
const { browser, page, consoleLines } = await launch({ width: 780, height: 780, frameLimit: true });
const notFound = [];
page.on("response", (r) => { if (r.status() >= 400) notFound.push(`${r.status()} ${r.url()}`); });
page.on("console", (m) => { if (m.type() === "error") notFound.push(`console error at ${m.location().url}: ${m.text()}`); });
page.on("requestfailed", (r) => notFound.push(`failed ${r.url()}`));
try {
  await page.goto(url);
  await page.waitForFunction(() => window.bench && window.bench.ready, null, { timeout: 120000 });
  job.ready = await page.evaluate(() => window.bench.ready);
  job.eye = await page.evaluate(() => window.bench.eye);
  const shot = async (set, name, ask, input) => {
    const t0 = Date.now();
    const got = await page.evaluate(ask, input);
    if (!got.ok) throw new Error(`bench.shots: the page could not show ${set} ${name}`);
    fs.mkdirSync(path.join(out, set), { recursive: true });
    fs.writeFileSync(path.join(out, set, `${name}.png`), Buffer.from(got.picture.split(",")[1], "base64"));
    (job.sets[set] ??= []).push({ name, picture: `${set}/${name}.png`, asked: input, numbers: got.numbers, ms: Date.now() - t0 });
  };
  if (only.includes("d179")) {
    const t0 = Date.now();
    await page.setViewportSize({ width: 780, height: 780 });
    for (const frame of D179_FRAMES) {
      await shot("d179", `D1.79.frame${String(frame).padStart(3, "0")}`, ({ frame }) => {
        const b = window.bench;
        b.view("head", 11);
        const ok = b.line("D1.79", frame, false);
        return { ok, picture: ok ? b.picture() : "", numbers: b.numbers() };
      }, { row: "D1.79", frame, stepped: false, view: "head", degrees: 11 });
    }
    // his rest face through the same camera: the pictures above are counted against it
    await shot("d179rest", "rest.head", () => {
      const b = window.bench;
      b.view("head", 11);
      b.rest();
      return { ok: true, picture: b.picture(), numbers: b.numbers() };
    }, { view: "head", degrees: 11 });
    job.seconds.d179 = (Date.now() - t0) / 1000;
  }
  // HIS HEAD AT REST, LARGE, WITH TWO POINTS OF IT ON THE PICTURE (for bench.beside.py): the head's top and the mouth
  // of places.json, in pixels, so that another picture of a head can be laid beside it at the same size.
  if (only.includes("resthead")) {
    const t0 = Date.now();
    await page.setViewportSize({ width: 780, height: 780 });
    const places = JSON.parse(fs.readFileSync(path.join(ROOT, "src/scenes/sal/built/places.json"), "utf8"));
    // `--headDegrees 20`: a wider picture than the 11 degrees (the chin, the ears and the collar are in it).
    const headDegrees = Number(args.headDegrees || 11);
    await shot("resthead", "rest.head", ({ top, mouth, degrees }) => {
      const b = window.bench;
      b.view("head", degrees);
      b.rest();
      const picture = b.picture();
      return { ok: true, picture, numbers: { ...b.numbers(), topPx: b.px(top[0], top[1], top[2]), mouthPx: b.px(mouth[0], mouth[1], mouth[2]) } };
    }, { view: "head", degrees: headDegrees, top: places.head.top, mouth: places.mouth });
    job.seconds.resthead = (Date.now() - t0) / 1000;
  }
  // COLLAR AT LIVE HEAD TURNS (Job 2): rest plus the four live extremes (yaw +/-32 deg, chin down 31 deg, chin up 16 deg),
  // from the player's eye at --headDegrees (default 20), 780x780 unscaled.
  if (only.includes("collar")) {
    const t0 = Date.now();
    await page.setViewportSize({ width: 780, height: 780 });
    const headDegrees = Number(args.headDegrees || 20);
    const poses = [
      { name: "01.rest", yaw: 0, pitch: 0 },
      { name: "02.left32", yaw: 32, pitch: 0 },
      { name: "03.right32", yaw: -32, pitch: 0 },
      { name: "04.down31", yaw: 0, pitch: 31 },
      { name: "05.up16", yaw: 0, pitch: -16 },
    ];
    for (const p of poses) {
      await shot("collar", p.name, ({ yawDeg, pitchDeg, degrees }) => {
        const b = window.bench;
        b.view("head", degrees);
        b.headTurn(yawDeg, pitchDeg);
        return { ok: true, picture: b.picture(), numbers: b.numbers() };
      }, { pose: p.name, yawDeg: p.yaw, pitchDeg: p.pitch, view: "head", degrees: headDegrees });
    }
    job.seconds.collar = (Date.now() - t0) / 1000;
  }
  if (only.includes("rest")) {
    const t0 = Date.now();
    await page.setViewportSize({ width: 780, height: 1045 });
    await shot("rest", "rest", () => {
      const b = window.bench;
      b.view("body", 38);
      b.rest();
      return { ok: true, picture: b.picture(), numbers: b.numbers() };
    }, { view: "body", degrees: 38 });
    job.seconds.rest = (Date.now() - t0) / 1000;
  }
  // The look held still round the cigar's take: one performance, he looks far to his side the whole time.
  if (only.includes("look")) {
    const t0 = Date.now();
    await page.setViewportSize({ width: 390, height: 390 });
    const name = "sal.action.idle-at-the-table.2";
    for (const step of [0, 2, 3, 4, 5, 6, 8, 12, 42, 44, 46, 47, 48, 49, 50, 56]) {
      await shot("look", `look.step${String(step).padStart(2, "0")}`, ({ name, step, point }) => {
        const b = window.bench;
        b.view("body", 40);
        const ok = b.performance(name, step);
        b.lookAt(point[0], point[1], point[2]);
        return { ok, picture: ok ? b.picture() : "", numbers: b.numbers() };
      }, { name, step, point: [1.4, 1.2, -0.3], view: "body", degrees: 40 });
    }
    job.seconds.look = (Date.now() - t0) / 1000;
  }
  // THE SHOULDER BEAT OF A LAUGH (man.ts, step 5): one row of the body under one row of the script, at the ticks
  // asked, the face on its steps as the game draws it, from the player's eye aimed at where his chest is at rest.
  // shots.json holds face.breath.beat at each tick and where the two shoulder joints (upper_arm_L, upper_arm_R)
  // are in the room and in the picture. bench.beat.py lays the strips out. A reading tool: nothing here says how it looks.
  if (only.includes("beat")) {
    const t0 = Date.now();
    await page.setViewportSize({ width: 390, height: 390 });
    const clock = JSON.parse(fs.readFileSync(path.join(ROOT, "config/showcase.json"), "utf8")).clock;
    const k = clock.tickHz / clock.puppetStepHz;
    const row = args.beatRow || "sal.act.D2.10.1";
    const id = args.beatLine || "D2.10";
    const degrees = Number(args.beatDegrees || 30);
    // `--beatStep 0`: the body holds this one step of the row at every tick (with `--beatRow sal.action.idle-at-the-table.1`
    // it is the home pose), so that the same laugh can be read with the body still. Left out: the row plays, a step every k ticks.
    const held = args.beatStep === undefined ? null : Number(args.beatStep);
    // `--beatAction fold --beatVariant 2 --beatSince -12`: no row is named. The line is said while this action of
    // the game runs (begun so many ticks from the line's first tick), AS THE GAME DRAWS IT: played.ts picks the row
    // and the beat is taken away at the action's takes and let-goes (the bench's `actionOver`). `--beatAction idle`:
    // the line alone, he holds the home pose. With a row named (`--beatRow`) the beat is laid on at a mark too.
    const action = args.beatAction ? { name: String(args.beatAction), variant: Number(args.beatVariant || 0), since: Number(args.beatSince || 0) } : null;
    // `--beatAim head`: aimed midway between his head's top at rest (places.json, head.top) and his two shoulder
    // joints at rest, so that his whole head and both shoulders are in the still. Left out: at his chest at rest.
    const top = JSON.parse(fs.readFileSync(path.join(ROOT, "src/scenes/sal/built/places.json"), "utf8")).head.top;
    const aimed = args.beatAim === "head" ? "midway between his head's top and his two shoulder joints at rest" : "where his chest is at rest";
    const aim = await page.evaluate(({ top, high }) => {
      const b = window.bench; b.view("body", 38); b.rest(); b.picture();
      if (!high) return b.boneNow("chest").at;
      const l = b.boneNow("upper_arm_L").at, r = b.boneNow("upper_arm_R").at;
      return [(l[0] + r[0]) / 2, ((l[1] + r[1]) / 2 + top[1]) / 2, (l[2] + r[2]) / 2];
    }, { top, high: args.beatAim === "head" });
    for (const tick of String(args.beatTicks || "12,16,20,24,44,48,52,56").split(",").map(Number)) {
      await shot("beat", `beat.tick${String(tick).padStart(3, "0")}`, ({ row, id, tick, aim, degrees, tickHz, step, action }) => {
        const b = window.bench;
        b.viewFrom(b.eye, aim, degrees);
        const frames = !action ? b.lineOver(row, step, id, tick, true) : action.name === "idle" ? (b.line(id, tick, true) ? 1 : 0) : b.actionOver(action.name, action.variant, [], action.since, id, tick, true);
        const picture = frames ? b.picture() : "";
        const joints = {};
        if (frames) for (const name of ["upper_arm_L", "upper_arm_R"]) { const at = b.boneNow(name).at; joints[name] = { at, px: b.px(at[0], at[1], at[2]) }; }
        return { ok: frames > 0, picture, numbers: { ...b.numbers(), joints, second: tick / tickHz } };
      }, { row, id, tick, k, aim, degrees, tickHz: clock.tickHz, step: held ?? Math.floor(tick / k), action, from: "the player's eye", at: aim, aimed });
    }
    job.seconds.beat = (Date.now() - t0) / 1000;
  }
  // The whole man from the front, level, as the approved picture P1 stands him (he sits here): not the player's eye.
  if (only.includes("front")) {
    const t0 = Date.now();
    await page.setViewportSize({ width: 780, height: 1045 });
    await shot("front", "front", () => {
      const b = window.bench;
      b.viewFrom([0, 0.72, 2.9], [0, 0.72, -0.67], 26);
      b.rest();
      return { ok: true, picture: b.picture(), numbers: b.numbers() };
    }, { from: [0, 0.72, 2.9], at: [0, 0.72, -0.67], degrees: 26 });
    job.seconds.front = (Date.now() - t0) / 1000;
    job.wear = await page.evaluate(() => window.bench.wear());
  }
  // THE STRIPE ON MOVING CLOTH (the lead, Dec 2, 2026): one sleeve at two steps of one performance, the camera at the
  // player's eye aimed at the forearm's middle, three points of the jacket's own mesh found at the first step and
  // found again at the second. A reading tool: it says where the points are, not what the stripe does.
  if (only.includes("cloth")) {
    const t0 = Date.now();
    await page.setViewportSize({ width: 780, height: 780 });
    const found = await page.evaluate(({ name, side, steps }) => {
      const b = window.bench;
      const angle = (p, q) => (2 * Math.acos(Math.min(1, Math.abs(p[0] * q[0] + p[1] * q[1] + p[2] * q[2] + p[3] * q[3]))) * 180) / Math.PI;
      const mid = () => {
        const f = b.boneNow(`forearm_${side}`).at;
        const h = b.boneNow(`hand_${side}`).at;
        return [(f[0] + h[0]) / 2, (f[1] + h[1]) / 2, (f[2] + h[2]) / 2];
      };
      const aimAt = (step) => {
        b.view("body", 38);
        b.performance(name, step);
        b.picture();
        b.viewFrom(b.eye, mid(), 9);
        b.performance(name, step);
        return b.picture();
      };
      const a = aimAt(steps[0]);
      const turn0 = b.boneNow(`forearm_${side}`).turn;
      const marks = [0.3, 0.5, 0.7].map((share) => b.clothMark("sal_jacket", `forearm_${side}`, `hand_${side}`, share));
      const at0 = marks.map((m) => (m === null ? null : b.clothPx("sal_jacket", m)));
      const pictureB = aimAt(steps[1]);
      const at1 = marks.map((m) => (m === null ? null : b.clothPx("sal_jacket", m)));
      return { name, side, steps, degrees: angle(turn0, b.boneNow(`forearm_${side}`).turn), marks, at0, at1, a, b: pictureB };
    }, { name: args.clothName || "sal.action.idle-at-the-table.2", side: args.clothSide || "R", steps: String(args.clothSteps || "0,8").split(",").map(Number) });
    job.cloth = { ...found, a: undefined, b: undefined };
    if (found.a) {
      fs.mkdirSync(path.join(out, "cloth"), { recursive: true });
      fs.writeFileSync(path.join(out, "cloth", "first.png"), Buffer.from(found.a.split(",")[1], "base64"));
      fs.writeFileSync(path.join(out, "cloth", "second.png"), Buffer.from(found.b.split(",")[1], "base64"));
    }
    job.seconds.cloth = (Date.now() - t0) / 1000;
  }
  // HEAD AND HAND UNDER ONE LIGHT: the step the cigar leaves his mouth in a hand (the body's record), the head's view.
  if (only.includes("hand")) {
    await page.setViewportSize({ width: 780, height: 780 });
    const steps = JSON.parse(fs.readFileSync(path.join(ROOT, "src/scenes/sal/built/cigar.json"), "utf8"));
    const rows = steps.performances ?? steps;
    const [name, row] = Object.entries(rows).find(([, r]) => r && typeof r === "object" && "out" in r);
    for (const step of [row.out - 1, row.out, row.out + 2]) {
      await shot("hand", `${name}.step${step}`, ({ name, step }) => {
        const b = window.bench;
        b.view("head", 16);
        const ok = b.performance(name, step);
        return { ok, picture: ok ? b.picture() : "", numbers: b.numbers() };
      }, { name, step, view: "head", degrees: 16, row });
    }
  }
  // THE NECK AND THE COLLAR at rest: from the player's eye and from the front, level; with what a ray meets on a grid of pixels.
  if (only.includes("neck")) {
    await page.setViewportSize({ width: 780, height: 780 });
    const places = JSON.parse(fs.readFileSync(path.join(ROOT, "src/scenes/sal/built/places.json"), "utf8"));
    const neck = [places.mount[0], places.mount[1] - 0.115, places.mount[2] + 0.02];
    for (const [name, from, degrees] of [["eye", null, 7], ["front", [0, neck[1] + 0.02, neck[2] + 1.2], 14], ["above", [0, neck[1] + 0.55, neck[2] + 0.75], 16]]) {
      await shot("neck", name, ({ from, neck, degrees }) => {
        const b = window.bench;
        b.viewFrom(from ?? b.eye, neck, degrees);
        b.rest();
        const picture = b.picture();
        const grid = [];
        for (let y = 30; y < 780; y += 60) { const row = []; for (let x = 30; x < 780; x += 60) { const w = b.whatAt(x, y); row.push(w ? `${w.mesh}/${w.material}` : "-"); } grid.push(row); }
        return { ok: true, picture, numbers: { grid } };
      }, { from, neck, degrees });
    }
  }
  // The reading picture that goes with the last shot: every mesh in one flat colour of its own (bench.page.ts, ids).
  const ids = async (set, name) => {
    const got = await page.evaluate(() => window.bench.ids());
    fs.writeFileSync(path.join(out, set, `${name}.ids.png`), Buffer.from(got.picture.split(",")[1], "base64"));
    return { picture: `${set}/${name}.ids.png`, legend: got.legend };
  };
  const last = (set) => job.sets[set][job.sets[set].length - 1];
  // SKIN: THE CHEEK AND THE BACK OF THE HAND, from the player's eye (bench.colour.py reads the boxes). Two pictures:
  // at rest (the whole of him; the right hand lies on the table under the lamp) and the step the cigar leaves his
  // mouth (the right hand is beside his face). With each: the reading picture, and the pixels of both eyes and both hands.
  // HIS EYES UNDER THE WIDE LIGHT (the manager's M51; the lead, B260): one close still of his two eyes at rest, the
  // lamp on, from the player's eye, 1280 by 1280, the camera's angle set so that 26 mm at his eyes is 116 pixels
  // (the scale of the look builder's close still: src/world/bench/men.mjs --views close). shots.json holds each
  // eyeball's place in the picture and its box of 116 by 45 pixels about it, for src/world/bench/eyes.py `box`.
  // --eyes file leaves his eyeballs as the file has them (no word of the world's on them).
  if (only.includes("eyes")) {
    await page.setViewportSize({ width: 1280, height: 1280 });
    await page.evaluate(() => { const b = window.bench; b.view("head", 16); b.rest(); b.picture(); });
    const e = await page.evaluate(() => window.bench.eyesAt());
    const mid = [0, 1, 2].map((i) => (e.left[i] + e.right[i]) / 2);
    const far = Math.hypot(...mid.map((n, i) => n - job.eye[i]));
    const pxPerM = 116 / 0.026;
    const degrees = (2 * Math.atan(640 / (pxPerM * far)) * 180) / Math.PI;
    await shot("eyes", "close", ({ from, at, degrees }) => { const b = window.bench; b.viewFrom(from, at, degrees); b.rest(); return { ok: true, picture: b.picture(), numbers: b.numbers() }; }, { from: job.eye, at: mid, degrees });
    const px = await page.evaluate(() => { const b = window.bench; const e = b.eyesAt(); return { left: b.px(...e.left), right: b.px(...e.right) }; });
    const box = (p) => [Math.round(p[0] - 58), Math.round(p[1] - 22.5), 116, 45];
    last("eyes").eyes = { metresFromTheEye: far, degrees, m: e, px, boxes: { left: box(px.left), right: box(px.right) }, marked: await page.evaluate(() => window.bench.eyesMarked()) };
    await page.setViewportSize({ width: 780, height: 780 });
  }
  if (only.includes("skin")) {
    const steps = JSON.parse(fs.readFileSync(path.join(ROOT, "src/scenes/sal/built/cigar.json"), "utf8")).performances;
    const name = "sal.action.idle-at-the-table.2";
    const points = () => {
      const b = window.bench;
      const e = b.eyesAt();
      const at = (n) => { const p = b.nodeAt(n); return p ? { m: p, px: b.px(p[0], p[1], p[2]) } : null; };
      return { eyeL: { m: e.left, px: b.px(...e.left) }, eyeR: { m: e.right, px: b.px(...e.right) }, handL: at("hand_L"), handR: at("hand_R"), holdL: at("sal_hold_L"), holdR: at("sal_hold_R"), forearmR: at("forearm_R"), forearmL: at("forearm_L") };
    };
    await page.setViewportSize({ width: 780, height: 1045 });
    await shot("skin", "rest", () => { const b = window.bench; b.view("body", 38); b.rest(); return { ok: true, picture: b.picture(), numbers: b.numbers() }; }, { view: "body", degrees: 38 });
    last("skin").points = await page.evaluate(points);
    last("skin").ids = await ids("skin", "rest");
    await page.setViewportSize({ width: 780, height: 780 });
    await shot("skin", "rest.head", () => { const b = window.bench; b.view("head", 16); b.rest(); return { ok: true, picture: b.picture(), numbers: b.numbers() }; }, { view: "head", degrees: 16 });
    last("skin").points = await page.evaluate(points);
    last("skin").ids = await ids("skin", "rest.head");
    const step = steps[name].out;
    await shot("skin", `take.step${step}`, ({ name, step }) => { const b = window.bench; b.view("head", 16); const ok = b.performance(name, step); return { ok, picture: ok ? b.picture() : "", numbers: b.numbers() }; }, { name, step, view: "head", degrees: 16 });
    last("skin").points = await page.evaluate(points);
    last("skin").ids = await ids("skin", `take.step${step}`);
  }
  // WHERE THE CIGAR IS (the lead, Dec 2, 2026): chosen steps of the performances that take it out, from the player's
  // eye and from his right side, each with its reading picture and the cigar's node. --cigarRows name:step,step;name:...
  if (only.includes("cigar")) {
    await page.setViewportSize({ width: 390, height: 390 });
    const rows = String(args.cigarRows || "sal.action.idle-at-the-table.2:4,5,7,12,42,43,44,45,46,48,49").split(";").map((r) => { const [name, list] = r.split(":"); return { name, steps: list.split(",").map(Number) }; });
    const places = JSON.parse(fs.readFileSync(path.join(ROOT, "src/scenes/sal/built/places.json"), "utf8"));
    const mouth = places.mouth;
    job.cigarViews = { eye: "the player's eye, aimed between his eyes, 16 degrees high", side: { from: [mouth[0] - 1.3, mouth[1] + 0.05, mouth[2] + 0.12], at: [mouth[0], mouth[1] - 0.02, mouth[2] + 0.05], degrees: 20 } };
    for (const row of rows) {
      for (const step of row.steps) {
        for (const view of ["eye", "side"]) {
          await shot("cigar", `${row.name}.step${String(step).padStart(2, "0")}.${view}`, ({ name, step, view, side }) => {
            const b = window.bench;
            if (view === "eye") b.view("head", 16); else b.viewFrom(side.from, side.at, side.degrees);
            const ok = b.performance(name, step);
            return { ok, picture: ok ? b.picture() : "", numbers: b.numbers() };
          }, { name: row.name, step, view, side: job.cigarViews.side });
          last("cigar").cigarNode = await page.evaluate(() => window.bench.cigarNode());
          last("cigar").hold = await page.evaluate(() => { const b = window.bench; const p = b.nodeAt("sal_hold_R"); return p ? { m: p, px: b.px(p[0], p[1], p[2]) } : null; });
          last("cigar").ids = await ids("cigar", `${row.name}.step${String(step).padStart(2, "0")}.${view}`);
        }
      }
    }
  }
  // A LINE THAT STARTS IN THE MIDDLE OF AN ACTION HE PICKED HIMSELF (the lead's point 4): the action goes on, the
  // line's face is drawn over it. From the player's eye. --overRows name:firstStep;name:firstStep  --overLine D1.79
  // The body steps config.clock.puppetStepHz times a second and the line's file has faces.bakeHz frames a second,
  // so the line's frame at body step s is (s - firstStep) * bakeHz / puppetStepHz.
  if (only.includes("over")) {
    await page.setViewportSize({ width: 390, height: 390 });
    const cfg = JSON.parse(fs.readFileSync(path.join(ROOT, "config/showcase.json"), "utf8"));
    const perStep = cfg.faces.bakeHz / cfg.clock.puppetStepHz;
    const line = String(args.overLine || "D1.79");
    const rows = String(args.overRows || "sal.action.idle-at-the-table.2:20;sal.action.sip.1:18").split(";").map((r) => { const [name, first] = r.split(":"); return { name, first: Number(first) }; });
    const every = Number(args.overEvery || 3);
    const count = Number(args.overCount || 8);
    job.over = { line, framesPerBodyStep: perStep, rows, every, count };
    for (const row of rows) {
      for (let i = 0; i < count; i++) {
        const step = row.first + i * every;
        const frame = Math.round(i * every * perStep);
        await shot("over", `${row.name}.step${String(step).padStart(2, "0")}.line${String(frame).padStart(3, "0")}`, ({ name, step, line, frame }) => {
          const b = window.bench;
          b.view("head", 16);
          const frames = b.lineOver(name, step, line, frame);
          return { ok: frames > 0 && frame < frames, picture: frames > 0 ? b.picture() : "", numbers: b.numbers(), frames };
        }, { name: row.name, step, line, frame });
        last("over").cigarNode = await page.evaluate(() => window.bench.cigarNode());
        last("over").ids = await ids("over", `${row.name}.step${String(step).padStart(2, "0")}.line${String(frame).padStart(3, "0")}`);
      }
    }
  }
  // THE BAND (for the men's second shadow): the built Sal at rest from the player's eye, with a thin level line at each
  // height of --band (metres, default 1.06,1.53) in the upright plane through the middle of his head; and every mesh's
  // lowest and highest point in the room.
  if (only.includes("band")) {
    await page.setViewportSize({ width: 780, height: 1045 });
    const places = JSON.parse(fs.readFileSync(path.join(ROOT, "src/scenes/sal/built/places.json"), "utf8"));
    const ys = String(args.band || "1.06,1.53").split(",").map(Number);
    const z = places.head.centre[2];
    await shot("band", "rest", ({ ys, z }) => {
      const b = window.bench;
      // from the player's eye, aimed level-ish at the plane of his head, 42 degrees high: both lines are in the picture
      b.viewFrom(b.eye, [0, 1.2, z], 42);
      b.rest();
      b.heights(ys.map((y) => ({ y, z, x0: -0.75, x1: 0.75, hex: 0xffff00 })));
      const picture = b.picture();
      const rows = ys.map((y) => ({ y, left: b.px(-0.75, y, z), right: b.px(0.75, y, z) }));
      const meshes = b.meshes();
      const bones = Object.fromEntries(["head", "neck", "chest", "shoulder_L", "shoulder_R", "upper_arm_L", "upper_arm_R", "forearm_L", "forearm_R", "hand_L", "hand_R"].map((n) => [n, b.nodeAt(n)]));
      b.heights([]);
      return { ok: true, picture, numbers: { ...b.numbers(), rows, z, meshes, bones } };
    }, { ys, z });
    last("band").ids = await ids("band", "rest");
  }
  // THE NECK FROM ABOVE, WITH CHOSEN MESHES IN A PLAIN BRIGHT COLOUR (--bright mesh,mesh): as the set `neck`'s third view.
  if (only.includes("above")) {
    await page.setViewportSize({ width: 780, height: 780 });
    const places = JSON.parse(fs.readFileSync(path.join(ROOT, "src/scenes/sal/built/places.json"), "utf8"));
    const neck = [places.mount[0], places.mount[1] - 0.115, places.mount[2] + 0.02];
    const from = [0, neck[1] + 0.55, neck[2] + 0.75];
    const tries = [[], ...String(args.bright || "").split(";").filter(Boolean).map((t) => t.split(","))];
    for (const names of tries) {
      const label = names.length ? names.join("+") : "as-drawn";
      await shot("above", label, ({ from, neck, names }) => {
        const b = window.bench;
        b.viewFrom(from, neck, 16);
        b.rest();
        const found = b.bright(names, 0xff00ff);
        const picture = b.picture();
        b.bright([]);
        return { ok: true, picture, numbers: { found, names } };
      }, { from, neck, names });
      if (!names.length) last("above").ids = await ids("above", label);
    }
  }
  if (only.includes("hands")) {
    const t0 = Date.now();
    await page.setViewportSize({ width: 520, height: 520 });
    for (const name of HANDS) {
      const steps = await page.evaluate((n) => window.bench.steps(n), name);
      for (const [word, step] of [["first", 0], ["middle", Math.floor((steps - 1) / 2)], ["last", steps - 1]]) {
        await shot("hands", `${name}.${word}`, ({ name, step }) => {
          const b = window.bench;
          b.view("body", 38);
          const ok = b.performance(name, step);
          return { ok, picture: ok ? b.picture() : "", numbers: b.numbers() };
        }, { name, step, word, steps, view: "body", degrees: 38 });
      }
    }
    job.seconds.hands = (Date.now() - t0) / 1000;
  }
} finally {
  await browser.close();
  stop();
}
job.pageErrors = consoleLines.filter((l) => /^(error|pageerror)/.test(l));
job.notFound = notFound;
job.secondsAll = (Date.now() - started) / 1000;
fs.mkdirSync(out, { recursive: true });
fs.writeFileSync(path.join(out, "shots.json"), JSON.stringify(job, null, 1));
console.log(`bench.shots: ${Object.values(job.sets).flat().length} pictures in ${out} (${job.secondsAll.toFixed(1)} s); the page wrote ${job.pageErrors.length} error line(s)${job.pageErrors.length ? `: ${job.pageErrors.slice(0, 3).join(" | ")} (${notFound.join(", ")})` : ""}`);
