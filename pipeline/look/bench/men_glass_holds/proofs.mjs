#!/usr/bin/env node
// One glass at each place and one fan in each man's hand (the lead's B510, B505, B621, B651): the pictures and
// the frame's cost at Vince's and Donnie's place, taken the same way on any commit so that two commits compare.
//   node pipeline/look/bench/men_glass_holds/proofs.mjs --tier rough|film --tag before|after [--man donnie|vince] [--rest-only] [--rows <holds.measured.json>] [--out <folder>]
// For the pictures before, the same file is copied to the same place in a worktree at the earlier commit and run
// there with --rows and --out naming this tree's; the records name the commit of the tree that drew them, with
// "+changes" when a tracked file differs, and list the untracked files beside it (the copy of this script, the
// worktree's node_modules link).
// The night night.first at seed 2 is started live with the made-up player playing the player's moves, as a take
// of the whole night. For each man the night is stepped to the next sip of his that is still his at its last
// step, and four frames are drawn at ticks of that sip: at rest (its first step), lifted (the step the glass is
// steepest, which is on its way up), at the lips (the step the rim is nearest his lips), and set down (the step
// after the set-down). The steps are read from --rows (the file `npm run men:holds` writes; by default this
// commit's), so the same file gives the same ticks on two commits.
// Each frame is drawn from the player's seat at 3 times the seat view's size: the free camera of capture at the
// eye place of room.v1, aimed 0.36 of the way up from the man's glass at its rest to his head mount, with the field of view
// that makes everything 3 times as large. No text is drawn in any picture. With --rest-only only the frame at
// rest is drawn (the film tier's pair). The four frames are also joined side by side into one strip.
// Written to out/work/men_glass_holds/ with a .record.json each and counts_<tag>_<tier>.json: the draws and the
// triangles of each frame (window.vrPoker.stats()), the glasses and the fans drawn at each man's place by name.
import { execFileSync } from "node:child_process";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join, relative, resolve } from "node:path";
import { args, openPage, pngOf, writeRecord } from "../../../../tools/lib/page.mjs";
import { root } from "../../../../tools/lib/paths.mjs";

const a = args();
const tier = a.flag("tier", "rough");
const tag = a.flag("tag", "after");
const only = a.flag("man", "");
const restOnly = a.has("rest-only");
const rowsFile = resolve(a.flag("rows", join(root, "src", "scenes", "men", "holds.measured.json")));
const format = tier === "film" ? { width: 2720, height: 1530, name: "2720x1530" } : { width: 1280, height: 720, name: "1280x720" };
const outDir = resolve(a.flag("out", join(root, "out", "work", "men_glass_holds")));
mkdirSync(outDir, { recursive: true });
const git = (...argv) => execFileSync("git", argv, { cwd: root, encoding: "utf8" }).trim();
const fullCommit = () => git("rev-parse", "HEAD") + (git("status", "--porcelain", "--untracked-files=no").length > 0 ? "+changes" : "");
const untracked = () => git("ls-files", "--others", "--exclude-standard", "--directory").split("\n").filter(Boolean);
const SEED = 2;
const PRESET = "night.first";
// room.v1 as src/scenes/room/views.ts gives it: the eye place and the upright field of view.
const EYE = [0, 1.2, 0.9];
const FOV = 70;
const TIMES = 3;
const AIM_UP = 0.36;
const fov3 = (2 * Math.atan(Math.tan((FOV * Math.PI) / 360) / TIMES) * 180) / Math.PI;
const MEN = [["Donnie", "donnie"], ["Vince", "vince"]].filter(([, low]) => !only || only === low);
const measured = JSON.parse(readFileSync(rowsFile, "utf8"));
const LAST_TICK = 60000;

const { page, close, consoleLines } = await openPage({ width: format.width, height: format.height, tier, seed: SEED, query: { preset: PRESET } });
let code = 0;
const counts = { commit: fullCommit(), untracked: untracked(), tier, tag, seed: SEED, preset: PRESET, format, rows: relative(root, rowsFile), men: {} };
try {
  await page.evaluate(async ({ seed, preset }) => {
    window.vrPoker.reset(seed, preset);
    await window.vrPoker.ready;
    window.vrPoker.setAutoplay(true);
  }, { seed: SEED, preset: PRESET });
  for (const [seat, low] of MEN) {
    // The steps of his sips by performance name, as measured on the rough files (both tiers agree on the rows).
    const sips = measured[seat].rough;
    const found = await page.evaluate(({ seat, low, sips, last }) => {
      const api = window.vrPoker;
      let s = api.state();
      const names = Object.keys(sips);
      let was = s.men[seat].action === "sip" ? s.men[seat].actionSince : -1;
      for (;;) {
        while (s.tick < last && !(s.men[seat].action === "sip" && s.men[seat].actionSince !== was)) { api.step(1); s = api.state(); }
        if (s.men[seat].action !== "sip") return { missing: true, tick: s.tick };
        was = s.men[seat].actionSince;
        // The performance of the puppet's variant: its own number where his file has it, else the file's sips in turn.
        const name = names.includes(`${low}.action.sip.${s.men[seat].variant + 1}`) ? `${low}.action.sip.${s.men[seat].variant + 1}` : names[s.men[seat].variant % names.length];
        const row = sips[name];
        if (s.men[seat].actionUntil - was >= (row.back + 2) * 4) return { since: was, until: s.men[seat].actionUntil, variant: s.men[seat].variant, name, row: { grab: row.grab, back: row.back, steps: row.steps, lips: row.rimToLipsStep, steepest: row.tiltMostStep } };
      }
    }, { seat, low, sips, last: LAST_TICK });
    if (found.missing) { console.log(`${tier} ${seat}: no whole sip before tick ${found.tick}`); code = 1; continue; }
    const r = found.row;
    const steps = restOnly ? [["rest", 0]] : [["rest", 0], ["lifted", Math.min(r.steepest ?? Math.round((r.grab + r.lips) / 2), r.lips - 1)], ["lips", r.lips], ["down", r.back + 1]];
    const row = (counts.men[seat] = { sip: found, frames: {} });
    const files = [];
    for (const [name, stepRaw] of steps) {
      const read = await page.evaluate(({ seat, low, since, step, name, grab, back }) => {
        const api = window.vrPoker;
        let scene = window.vrPokerWorld.lights.group;
        while (scene.parent) scene = scene.parent;
        const shown = (o) => { for (let x = o; x; x = x.parent) if (!x.visible) return false; return true; };
        let s = api.state();
        const tick = since + step * 4;
        if (s.tick > tick) return { late: true, tick: s.tick, want: tick };
        api.step(tick - s.tick);
        s = api.state();
        const top = scene.getObjectByName(`${low}.built`);
        const own = { glass: [], fan: [] };
        if (top) top.traverse((o) => {
          if (!o.isMesh || !shown(o)) return;
          for (let x = o; x && x !== top; x = x.parent) {
            if (/glass|whiskey/i.test(x.name)) { if (!own.glass.includes(x.name)) own.glass.push(x.name); break; }
            if (/card/i.test(x.name)) { if (!own.fan.includes(x.name)) own.fan.push(x.name); break; }
          }
        });
        const mount = scene.getObjectByName(`${low}_head_mount`);
        mount?.updateWorldMatrix(true, false);
        const head = mount ? [mount.matrixWorld.elements[12], mount.matrixWorld.elements[13], mount.matrixWorld.elements[14]] : null;
        const thing = s.things.list.find((x) => x.id === `glass.${seat}`);
        const cards = s.things.list.filter((x) => x.kind === "card" && x.data?.seat === seat && x.data?.spot === "fan").length;
        return { tick: s.tick, action: s.men[seat].action, variant: s.men[seat].variant, since: s.men[seat].actionSince, own, head, glassRest: thing ? thing.p : null, fanCards: cards, name };
      }, { seat, low, since: found.since, step: stepRaw, name, grab: r.grab, back: r.back });
      if (read.late) { console.log(`${tier} ${seat} ${name}: the night is past tick ${read.want} (at ${read.tick})`); code = 1; continue; }
      // The camera: the same aim for every frame of his.
      // 0.36 of the way up from the glass to the mount: the glass at its rest and his lips are both in the frame.
      row.aim ??= read.glassRest.map((g, i) => g + AIM_UP * (read.head[i] - g));
      const camera = { place: EYE, aim: row.aim, fov: fov3 };
      await page.evaluate(({ place, aim, fov }) => window.vrPoker.setCamera(place, aim, fov), camera);
      const dataUrl = await page.evaluate(() => window.vrPoker.still("room.v1"));
      const stats = await page.evaluate(() => window.vrPoker.stats());
      const drawnGlass = await page.evaluate(({ seat }) => {
        let scene = window.vrPokerWorld.lights.group;
        while (scene.parent) scene = scene.parent;
        const every = scene.getObjectByName("every glass");
        const rows = every?.userData?.rows ?? [];
        const i = rows.indexOf(`glass.${seat}`);
        if (!every || i < 0) return null;
        const e = every.instanceMatrix.array;
        const carried = scene.getObjectByName("carried liquid");
        return { tableGlasses: rows.filter((x) => x === `glass.${seat}`).length, tiltDegrees: (Math.acos(Math.max(-1, Math.min(1, e[i * 16 + 5]))) * 180) / Math.PI, at: [e[i * 16 + 12], e[i * 16 + 13], e[i * 16 + 14]], carriedLiquid: carried ? { shown: carried.visible, levels: carried.userData.levels } : null };
      }, { seat });
      await page.evaluate(() => window.vrPoker.setCamera(null));
      const out = join(outDir, `${low}_${name}_${tag}_${tier}.png`);
      writeFileSync(out, pngOf(dataUrl));
      const frame = { step: stepRaw, tick: read.tick, action: read.action, variant: read.variant, ownGlass: read.own.glass, ownFan: read.own.fan, fanCardsOfTheGame: read.fanCards, glass: drawnGlass, draws: stats.calls, triangles: stats.triangles, perSample: stats.perSample };
      row.frames[name] = frame;
      writeRecord(out, { commit: fullCommit(), untracked: untracked(), what: `men's glass and fan holds: ${seat}, ${name}, ${tag}`, tier, format, seed: SEED, preset: PRESET, live: { tick: read.tick }, view: "free camera", camera, times: TIMES, sip: found, frame });
      files.push(out);
      console.log(`${tier} ${tag} ${seat} ${name}: step ${stepRaw}, tick ${read.tick}, action ${read.action}; own glass ${read.own.glass.length} (${read.own.glass.join(", ") || "none"}), own fan ${read.own.fan.length} (${read.own.fan.join(", ") || "none"}), the game's cards in his fan ${read.fanCards}; the table's glass tilted ${drawnGlass ? drawnGlass.tiltDegrees.toFixed(1) : "?"} degrees; ${stats.calls} draws, ${stats.triangles} triangles  ${relative(root, out)}`);
    }
    if (!restOnly && files.length === 4) {
      const strip = join(outDir, `${low}_strip_${tag}_${tier}.png`);
      execFileSync("ffmpeg", ["-y", "-loglevel", "error", ...files.flatMap((f) => ["-i", f]), "-filter_complex", "hstack=inputs=4", strip]);
      writeRecord(strip, { commit: fullCommit(), untracked: untracked(), what: `men's glass and fan holds: ${seat}, four frames of one sip side by side (at rest, lifted, at the lips, set down), ${tag}`, tier, format: { width: format.width * 4, height: format.height }, seed: SEED, preset: PRESET, sip: found, frames: row.frames, times: TIMES });
      console.log(`  ${relative(root, strip)}`);
    }
  }
  const out = join(outDir, `counts_${tag}_${tier}${only ? "_" + only : ""}${restOnly ? "_rest" : ""}.json`);
  writeFileSync(out, JSON.stringify(counts, null, 1) + "\n");
  console.log(relative(root, out));
  for (const l of consoleLines.filter((l) => /^(error|pageerror)/.test(l)).slice(-8)) console.log("  page " + l);
} catch (e) {
  code = 1;
  console.error(`proofs.mjs failed: ${e.message}`);
  for (const l of consoleLines.slice(-12)) console.error("  page " + l);
} finally {
  await close();
}
process.exit(code);
