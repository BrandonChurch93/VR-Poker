#!/usr/bin/env node
// A hand's way into rest drawn (the lead's B1104 (1)): one sheet of a run of ticks, every second tick of it,
// from one camera line.
//   node pipeline/look/bench/men_glass_holds/wayin.mjs --seed 9 --from 132204 --ticks 17 --man Vince --hold R
//        [--every 2] [--tier rough] [--eye 0,1.2,0.9] [--aim x,y,z] [--tag after] [--out <folder>]
// THE TICK is one the night's tool names in a run WITH `--lines list` (npm run men:glassnight -- --reach --lines
// list: "runs of ticks at rest with his R hold moving"): the page reads the sound's list before a night, so its
// night is the tool's only then (src/sound/testing/listread.ts; MEASURED Dec 5, 2026, seed 9: the two nights
// part at tick 524).
// The night night.first of --seed is started on --tier with the made-up player playing the player's moves and
// stepped to --from. A picture is drawn there and at every --every'th tick after it while the tick is under
// --from + --ticks, each from --eye (default the seat's eye place) at 3 times the seat view's size, all with ONE
// camera line (B1104 (5)): aimed at --aim. With no --aim nothing is drawn: the man's hold at --from is printed
// and the command ends with 2 (the aim is then chosen by hand, 60 mm over the middle of that place and the
// place his hand rests in). The line is printed, written in the record and under the sheet, so that a sheet
// of another tree is drawn by the same line with the same --eye and --aim.
// The sheet: the pictures in rows of three in the order of their ticks; under each its tick, the man's action
// and where his hold stands; under them all what was drawn, the camera line and the action that came before the
// run's (the world's `cutOf` when the action was started over one that had not run out, else `before`).
//   node pipeline/look/bench/men_glass_holds/wayin.mjs --seed 2 --at 29400,55268 --man Sal --hold L
//        --eye 0,1.2,0.9 --eye2 0.45,0.95,-0.15 --aim x,y,z --tag handglass
// With --at the pictures are drawn at those ticks (rising) and not along a run; with --eye2 each tick is drawn
// again from each camera named there (the same aim and size), side by side in one row (the lead's B1135 (2): a
// hand against a glass from the seat and from the side). --eye2 names one or more eyes, `;` between them; an eye
// written +x,y,z is the aim plus that. With --aim hold the aim of each tick is that tick's own hold, --lift
// metres over it (0.06 unless said), said under each picture; else the one --aim.
// The words under a picture are the page's own at that tick (seed, tick, the world's action), the lead's B1142 (3).
// An eye that is not the seat's is said so under the sheet and in each frame of the record (`eyeIs`); each frame
// of the record also names every glass the page draws at that tick: its middle, its lean and whether it is
// drawn (`glasses`; the lead's B1304 (1)).
// NOTHING IS WRITTEN ON A PICTURE: every word stands in the bands between and under them.
// Written to out/work/men_glass_holds/: wayin_<man>_<hold>_<tag>_<tier>_s<seed>_t<from>.png (+ .record.json).
import { execFileSync } from "node:child_process";
import { mkdirSync, writeFileSync } from "node:fs";
import { join, relative, resolve } from "node:path";
import { args, openPage, pngOf, writeRecord } from "../../../../tools/lib/page.mjs";
import { root } from "../../../../tools/lib/paths.mjs";

const a = args();
const tag = a.flag("tag", "after");
const tier = a.flag("tier", "rough");
const SEED = Number(a.flag("seed", "2"));
const atFlag = a.flag("at", "");
const AT = atFlag === "" ? null : atFlag.split(",").map(Number);
if (AT && (AT.length === 0 || AT.some((v, i) => !Number.isInteger(v) || v < 0 || (i > 0 && v <= AT[i - 1])))) throw new Error("--at is whole ticks, rising, as 29400,55268");
const FROM = AT ? AT[0] : Number(a.flag("from", ""));
const TICKS = Number(a.flag("ticks", "17"));
const EVERY = Number(a.flag("every", "2"));
const man = a.flag("man", "Vince");
const SIDE = a.flag("hold", "R");
if (![FROM, TICKS, EVERY, SEED].every((v) => Number.isInteger(v) && v >= 0) || EVERY < 1 || TICKS < 1) throw new Error("--seed, --from, --ticks and --every are whole numbers");
if (SIDE !== "L" && SIDE !== "R") throw new Error("--hold is L or R");
const three = (text, name) => {
  const v = text.split(",").map(Number);
  if (v.length !== 3 || v.some((x) => !Number.isFinite(x))) throw new Error(`--${name} is three numbers, as 0.30,1.05,0.55`);
  return v;
};
const EYE = three(a.flag("eye", "0,1.2,0.9"), "eye");
const aimFlag = a.flag("aim", "");
const AIM = aimFlag === "" ? null : aimFlag === "hold" ? "hold" : three(aimFlag, "aim");
const eye2Flag = a.flag("eye2", "");
const EYE2 = eye2Flag === "" ? null : eye2Flag.split(";").map((e) => ({ plus: e.trim().startsWith("+"), at: three(e.trim().replace(/^\+/, ""), "eye2") }));
/** The seat's eye place: an --eye that is not this is said under the sheet and in the record (the lead's B1304 (1)). */
const SEAT = [0, 1.2, 0.9];
const LIFT = Number(a.flag("lift", "0.06"));
if (!Number.isFinite(LIFT)) throw new Error("--lift is metres, as 0.06");
const PRESET = "night.first";
const FOV = 70;
const TIMES = 3;
const fov3 = (2 * Math.atan(Math.tan((FOV * Math.PI) / 360) / TIMES) * 180) / Math.PI;
const cell = { width: 960, height: 540, name: "960x540" };
const HOLD = `${man.toLowerCase()}_hold_${SIDE}`;
const outDir = resolve(a.flag("out", join(root, "out", "work", "men_glass_holds")));
mkdirSync(outDir, { recursive: true });
const git = (...argv) => execFileSync("git", argv, { cwd: root, encoding: "utf8" }).trim();
const fullCommit = () => git("rev-parse", "HEAD") + (git("status", "--porcelain", "--untracked-files=no").length > 0 ? "+changes" : "");
const untracked = () => git("ls-files", "--others", "--exclude-standard", "--directory").split("\n").filter(Boolean);
const commit = fullCommit();

const { page, close } = await openPage({ width: cell.width, height: cell.height, tier, seed: SEED, query: { preset: PRESET } });
let code = 0;
try {
  const info = await page.evaluate(async ({ seed, preset }) => {
    window.vrPoker.reset(seed, preset);
    await window.vrPoker.ready;
    window.vrPoker.setAutoplay(true);
    return window.vrPoker.info();
  }, { seed: SEED, preset: PRESET });
  const made = await page.evaluate(async ({ FROM, TICKS, EVERY, EYE, EYE2, LIFT, AT, AIM, fov, HOLD, man, cell, words, SEAT }) => {
    const api = window.vrPoker;
    const holdAt = () => {
      api.still("room.v1");
      let scene = window.vrPokerWorld.lights.group;
      while (scene.parent) scene = scene.parent;
      const o = scene.getObjectByName(HOLD);
      if (!o) return null;
      o.updateWorldMatrix(true, false);
      return [o.matrixWorld.elements[12], o.matrixWorld.elements[13], o.matrixWorld.elements[14]];
    };
    // Every glass as the page draws it at this tick (the lead's B1304 (1)): its name, where its middle stands,
    // how far it leans, and whether it is drawn (the instance has a size and nothing over it is hidden).
    const glassesAt = () => {
      let scene = window.vrPokerWorld.lights.group;
      while (scene.parent) scene = scene.parent;
      const every = scene.getObjectByName("every glass");
      if (!every) return null;
      every.updateWorldMatrix(true, false);
      let seen = true;
      for (let o = every; o; o = o.parent) if (!o.visible) seen = false;
      const rows = every.userData.rows ?? [];
      const e = new Float32Array(16);
      const out = [];
      for (let r = 0; r < every.count; r++) {
        every.instanceMatrix.array.slice(r * 16, r * 16 + 16).forEach((v, i) => { e[i] = v; });
        const w = every.matrixWorld.elements;
        const m = new Array(16).fill(0);
        for (let c = 0; c < 4; c++) for (let q = 0; q < 4; q++) for (let k = 0; k < 4; k++) m[c * 4 + q] += w[k * 4 + q] * e[c * 4 + k];
        const size = Math.hypot(m[4], m[5], m[6]);
        out.push({ id: rows[r] ?? `glass ${r}`, middle: [m[12], m[13], m[14]].map((v) => Number(v.toFixed(4))), fromUprightDeg: size > 1e-9 ? Number(((Math.acos(Math.min(1, Math.max(-1, m[5] / size))) * 180) / Math.PI).toFixed(1)) : null, drawn: seen && size > 1e-6 });
      }
      return out;
    };
    let s = api.state();
    if (s.tick > FROM) return { fault: `the night stands at tick ${s.tick}, past ${FROM}` };
    api.step(FROM - s.tick);
    s = api.state();
    if (s.tick !== FROM) return { fault: `the night stands at tick ${s.tick}, not ${FROM}` };
    const m0 = s.men[man];
    const b = m0.cut && m0.cutOf ? m0.cutOf : m0.before;
    const before = b
      ? `"${b.action}" variant ${b.variant} begun at tick ${b.since}, ${m0.cut ? `CUT ${m0.actionSince - b.since} ticks in` : `left ${m0.actionSince - b.since} ticks in, not marked a cut`}`
      : "nothing (his first start)";
    const first = holdAt();
    if (!first) return { fault: `no hold named ${HOLD} in the scene` };
    // The night is walked once: a picture is drawn when its tick is reached.
    const aim = AIM;
    const frames = [];
    const stepsOf = [];
    if (AT) stepsOf.push(...AT);
    else for (let t = FROM; t < FROM + TICKS; t += EVERY) stepsOf.push(t);
    if (!aim) return { needAim: true, first, before };
    const eyes = EYE2 ? [{ plus: false, at: EYE }, ...EYE2] : [{ plus: false, at: EYE }];
    for (const t of stepsOf) {
      s = api.state();
      if (s.tick < t) { api.step(t - s.tick); s = api.state(); }
      const at = holdAt();
      const m = s.men[man];
      const aimNow = aim === "hold" ? [at[0], at[1] + LIFT, at[2]] : aim;
      const glasses = glassesAt();
      for (const e of eyes) {
        const eye = e.plus ? e.at.map((v, i) => Number((v + aimNow[i]).toFixed(4))) : e.at;
        api.setCamera(eye, aimNow, fov);
        const png = api.still("room.v1");
        frames.push({ tick: s.tick, action: m.action, variant: m.variant, since: m.actionSince, hold: at, eye, aim: aimNow, eyeIs: Math.hypot(eye[0] - SEAT[0], eye[1] - SEAT[1], eye[2] - SEAT[2]) < 1e-6 ? "the seat's eye" : "NOT the seat's eye", glasses, png });
      }
    }
    api.setCamera(null);
    // The sheet: rows of three (of two with a second camera: a tick a row), a band of words under each picture and one under them all.
    const cols = EYE2 ? eyes.length : 3;
    const rows = Math.ceil(frames.length / cols);
    const band = EYE2 || aim === "hold" ? 64 : 34;
    const foot = 30 * (words.length + 3) + 16;
    const sheet = document.createElement("canvas");
    sheet.width = cols * cell.width;
    sheet.height = rows * (cell.height + band) + foot;
    const g = sheet.getContext("2d");
    g.fillStyle = "#ffffff";
    g.fillRect(0, 0, sheet.width, sheet.height);
    const load = (src) => new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = src; });
    g.fillStyle = "#000000";
    g.font = "20px sans-serif";
    g.textBaseline = "middle";
    for (let i = 0; i < frames.length; i++) {
      const f = frames[i];
      const x = (i % cols) * cell.width;
      const y = Math.floor(i / cols) * (cell.height + band);
      g.drawImage(await load(f.png), x, y, cell.width, cell.height);
      const said = `tick ${f.tick}: "${f.action}" since ${f.since}; his hold at [${f.hold.map((v) => v.toFixed(3)).join(", ")}]`;
      if (EYE2 || aim === "hold") {
        g.fillText(said, x + 8, y + cell.height + 17);
        g.fillText(`eye [${f.eye.map((v) => v.toFixed(3)).join(", ")}] (${f.eyeIs}), aim [${f.aim.map((v) => v.toFixed(3)).join(", ")}]`, x + 8, y + cell.height + 46);
      } else g.fillText(said, x + 8, y + cell.height + band / 2);
    }
    const lines = [...words, `The action before ${AT ? "the first tick's" : "the run's"}: ${before}.`, `Camera line: eye [${EYE.join(", ")}] (${Math.hypot(EYE[0] - SEAT[0], EYE[1] - SEAT[1], EYE[2] - SEAT[2]) < 1e-6 ? "the seat's eye" : "NOT the seat's eye"})${EYE2 ? ` (the left picture of a row), then ${EYE2.map((e) => `${e.plus ? "the aim plus" : "eye"} [${e.at.join(", ")}]`).join(", then ")}` : ""}, aim ${aim === "hold" ? `${Math.round(LIFT * 1000)} mm over his hold at each tick (under each picture)` : `[${aim.map((v) => v.toFixed(3)).join(", ")}]`}, ${fov.toFixed(2)} degrees up and down (3 times the seat view's size).`, "Nothing is written on a picture."];
    let y = rows * (cell.height + band) + 8 + 15;
    for (const line of lines) { g.fillText(line, 8, y); y += 30; }
    const png = sheet.toDataURL("image/png");
    return { png, before, aim, frames: frames.map(({ png: _p, ...rest }) => rest), width: sheet.width, height: sheet.height };
  }, {
    FROM, TICKS, EVERY, EYE, EYE2, LIFT, AT, AIM, fov: fov3, HOLD, man, cell, SEAT,
    words: [`${man}'s ${SIDE === "R" ? "right" : "left"} hand, ${tag}: tree ${commit}; night.first seed ${SEED}, the page's night (the list read), ${tier}; ${AT ? `ticks ${AT.join(", ")}` : `ticks ${FROM} to ${FROM + TICKS - 1}, every ${EVERY === 2 ? "second" : `${EVERY}th`} one`}.`],
  });
  if (made.fault) throw new Error(made.fault);
  if (made.needAim) {
    console.log(`${tag}: no --aim given. The hold at tick ${FROM}: [${made.first.map((v) => v.toFixed(3)).join(", ")}]. Run again with --aim: 60 mm over the middle of that and where the hold stands at rest (the tool's "the places his ${SIDE} hand rests in").`);
    code = 2;
  } else {
    const out = join(outDir, `wayin_${man.toLowerCase()}_${SIDE}_${tag}_${tier}_s${SEED}_t${FROM}.png`);
    writeFileSync(out, pngOf(made.png));
    writeRecord(out, { commit, untracked: untracked(), what: `${man}'s ${SIDE} hand's way into rest, ${tag}: a sheet of ${made.frames.length} pictures`, tier, format: { width: made.width, height: made.height, name: `${made.width}x${made.height}` }, cell, seed: SEED, preset: PRESET, lines: "the list read (the page's night)", camera: { place: EYE, aim: made.aim, fov: fov3 }, times: TIMES, hold: HOLD, before: made.before, frames: made.frames, renderer: info.renderer });
    console.log(`${tag}: ${relative(root, out)}  ${made.frames.length} pictures, ticks ${made.frames[0].tick} to ${made.frames[made.frames.length - 1].tick}; before: ${made.before}; aim ${made.aim === "hold" ? "his hold at each tick" : `[${made.aim.map((v) => v.toFixed(3)).join(", ")}]`}`);
    for (const f of made.frames) console.log(`  tick ${f.tick}: "${f.action}" variant ${f.variant} since ${f.since}; hold [${f.hold.map((v) => v.toFixed(3)).join(", ")}]`);
  }
} finally {
  await close();
}
process.exit(code);
