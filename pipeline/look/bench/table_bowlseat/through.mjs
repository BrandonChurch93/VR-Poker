#!/usr/bin/env node
// The drawn hand in the opening of the drawn bowl of peanuts, from the seat (the lead's B3937 (3), Dec 8, 2026:
// "the drawn hand through the drawn bowl in px from the seat at the worst tick, both tiers").
//   node pipeline/look/bench/table_bowlseat/through.mjs --tier rough|film --out DIR [--fov 30] [--leave MM --after N --tag T]
// The worst tick of the level leave, read from the stand-ins (tools/table-scratch/bowl-seat/print-b3918.txt): the
// tick before the leave begins, the open right hand at rest in the opening of the seated bowl, its grip point
// 20 mm over the bowl's middle; a stand-in ball of the skin is then 32.5 mm under the rim inside the stand-in
// wall's ring. Nothing of the page can be switched off in the game's scene, so the same tick of the page's own
// night (night.later, seed 1987) is drawn four times, each from a new start of the night, the hands' unit stepped
// with it, the right hand led by scripted input rows:
//   both   the open hand brought down from 0.25 m over the seated bowl into its opening, 10 ticks at rest there;
//   bowl   the hand held where its wrist rested: the bowl in its seat alone;
//   hand   the bowl taken first, carried 0.45 m west and 0.3 m toward the middle of the table and let go there,
//          then the open hand brought down into the same place over the empty seat, 10 ticks at rest there;
//   none   as `hand`, but after the bowl is let go the hand is led back to where its wrist rested and held there.
// (In `both` the hand is held where its wrist rested until it is brought down.)
// Every still is drawn on the same tick of the night (the tick `hand` needs), with the captions switched off by
// capture's own switch and the camera of strip.mjs: the free camera at the player's head as the world says it,
// aimed at the bowl's place. Writes DIR/<tier>_<name>.png, each with a .record.json (the full commit, "+changes"
// after it if the tree was not clean), and DIR/<tier>.through.json with what the world says on that tick. The
// pixels are counted by through.py.
// THE LEAVE (the lead's B3994 (3): "with the draw of the bowl's leave"). With --leave MM --after N the hand of `both`
// and of `hand` is led on from its rest in the opening level to the west (toward -x, the way of the row "let go
// within 40 mm of its seat" in tests/table.peanutreach.test.ts), MM mm a tick for N ticks, and `bowl` and `none`
// are stepped N ticks more, so the four stills are again of one tick: tick 240 + N. The hand here did not hold the
// bowl before it leaves (in the row it opens and leaves on one tick). --tag T is put after the tier in every file's
// name (<tier><T>_<name>.png, <tier><T>.through.json), so several ticks of the leave lie in one folder.
import { execFileSync } from "node:child_process";
import { mkdirSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { args, openPage, pngOf, writeRecord } from "../../../../tools/lib/page.mjs";
import { root } from "../../../../tools/lib/paths.mjs";

const a = args();
const tier = a.flag("tier", "rough");
const outDir = resolve(a.flag("out", join(root, "out", "work", "table_bowlthrough")));
const fov = Number(a.flag("fov", "30"));
const leaveMm = Number(a.flag("leave", "0"));
const after = Math.round(Number(a.flag("after", "0")));
const tag = a.flag("tag", "");
const format = { width: 1280, height: 720, name: "1280x720" };
const PRESET = "night.later";
const SEED = 1987;
/** The grip point from the wrist, in the wrist's own frame (src/scenes/table/queries.ts, HAND.gripOffset). */
const GRIP = [0, -0.02, -0.08];
/** The legs of `hand` and `none` before the hand comes down: 20 up, 20 over, 20 down, 10 closed, 20 away, 10, 30 to the far place, 10 open there. */
const CARRY_TICKS = 20 + 20 + 20 + 10 + 20 + 10 + 30 + 10;
/** The hand's way into the opening: 20 up, 20 over, 20 down, 10 at rest. */
const IN_TICKS = 20 + 20 + 20 + 10;
mkdirSync(outDir, { recursive: true });
const git = (...argv) => execFileSync("git", argv, { cwd: root, encoding: "utf8" }).trim();
const fullCommit = () => git("rev-parse", "HEAD") + (git("status", "--porcelain").length > 0 ? "+changes" : "");

const { page, close, consoleLines } = await openPage({ width: format.width, height: format.height, tier, seed: SEED, query: { preset: PRESET } });
let code = 0;
try {
  const info = await page.evaluate(() => window.vrPoker.info());
  const scenes = [];
  for (const name of ["both", "bowl", "hand", "none"]) {
    const read = await page.evaluate(async ({ preset, seed, GRIP, name, CARRY_TICKS, IN_TICKS, leaveMm, after }) => {
      window.vrPoker.reset(seed, preset);
      await window.vrPoker.ready;
      window.vrPoker.setCaptions(false);
      window.vrPoker.step(30);
      const s = () => window.vrPoker.state();
      const bowlOf = () => s().things.list.find((t) => t.kind === "peanut_bowl");
      const bowl = bowlOf();
      const home = [bowl.p[0], bowl.p[1], bowl.p[2]];
      const w0 = s().hands.right.wrist;
      const q = w0.q;
      // The grip offset turned by the wrist's turn: v + 2w(u x v) + 2 u x (u x v), u the turn's vector part.
      const cross = (u, v) => [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
      const u = [q[0], q[1], q[2]];
      const c1 = cross(u, GRIP);
      const c2 = cross(u, c1);
      const g = [GRIP[0] + 2 * (q[3] * c1[0] + c2[0]), GRIP[1] + 2 * (q[3] * c1[1] + c2[1]), GRIP[2] + 2 * (q[3] * c1[2] + c2[2])];
      let wrist = [w0.p[0], w0.p[1], w0.p[2]];
      const at = (x, y, z) => [x - g[0], y - g[1], z - g[2]];
      const far = [home[0] - 0.45, home[1] + 0.12, home[2] - 0.3];
      const carry = [
        { ticks: 20, to: [wrist[0], home[1] + 0.25 - g[1], wrist[2]] },
        { ticks: 20, to: at(home[0], home[1] + 0.25, home[2]) },
        { ticks: 20, to: at(home[0], home[1] + 0.02, home[2]) },
        { ticks: 10, closed: true },
        { ticks: 20, closed: true, to: at(home[0] - 0.2, home[1] + 0.22, home[2]) },
        { ticks: 10, closed: true },
        { ticks: 30, closed: true, to: at(far[0], far[1], far[2]) },
        { ticks: 10 },
      ];
      const into = [
        { ticks: 20, to: at(home[0] - 0.2, home[1] + 0.25, home[2]) },
        { ticks: 20, to: at(home[0], home[1] + 0.25, home[2]) },
        { ticks: 20, to: at(home[0], home[1] + 0.02, home[2]) },
        { ticks: 10 },
      ];
      let heldTicks = 0;
      const lead = (legs) => {
        for (const leg of legs) {
          for (let k = 0; k < leg.ticks; k++) {
            const left = leg.ticks - k;
            if (leg.to) wrist = wrist.map((v, i) => v + (leg.to[i] - v) / left);
            const right = leg.closed ? { wrist: { p: wrist, q }, pinch: 1, curl: [1, 1, 1, 1, 1], holds: bowl.id } : { wrist: { p: wrist, q } };
            window.vrPoker.hands([{ tick: 0, right }]);
            window.vrPoker.step(1);
            if (s().hands.right.holds === bowl.id) heldTicks++;
          }
        }
      };
      const rest = [w0.p[0], w0.p[1], w0.p[2]];
      if (name === "both") {
        lead([{ ticks: CARRY_TICKS }]);
        lead(into);
      } else if (name === "bowl") lead([{ ticks: CARRY_TICKS + IN_TICKS }]);
      else if (name === "hand") {
        lead(carry);
        lead(into);
      } else {
        lead(carry);
        lead([{ ticks: 20, to: rest }, { ticks: IN_TICKS - 20 }]);
      }
      // the leave: level to the west from where the wrist is, or as many ticks held
      if (after > 0) lead(name === "both" || name === "hand" ? [{ ticks: after, to: [wrist[0] - (leaveMm / 1000) * after, wrist[1], wrist[2]] }] : [{ ticks: after }]);
      const b = bowlOf();
      const hand = s().hands.right;
      return { name, tick: s().tick, home, head: s().hands.head.p, heldTicks, handHolds: hand.holds, wrist: hand.wrist.p, wristLed: wrist, bowlAt: b.p, bowlWhere: b.where, bowlOffMm: Math.sqrt((b.p[0] - home[0]) ** 2 + (b.p[2] - home[2]) ** 2) * 1000, bowlFlatSpeed: Math.sqrt(b.v[0] ** 2 + b.v[2] ** 2) };
    }, { preset: PRESET, seed: SEED, GRIP, name, CARRY_TICKS, IN_TICKS, leaveMm, after });
    const camera = { place: read.head, aim: read.home, fov };
    await page.evaluate(({ place, aim, fov }) => window.vrPoker.setCamera(place, aim, fov), camera);
    const dataUrl = await page.evaluate(() => window.vrPoker.still("room.v1"));
    const out = join(outDir, `${tier}${tag}_${name}.png`);
    writeFileSync(out, pngOf(dataUrl));
    writeRecord(out, { commit: fullCommit(), what: `the hand in the opening of the bowl of peanuts, one of four stills of one tick: ${name}`, madeBy: "pipeline/look/bench/table_bowlseat/through.mjs", tier, samples: info.samples, format, preset: PRESET, seed: SEED, view: "free camera at the player's head, aimed at the bowl's place", camera, captions: "off", leaveMmATick: leaveMm, leaveTicks: after, world: read });
    scenes.push({ file: `${tier}${tag}_${name}.png`, camera, ...read });
    console.log(`Through (${tier}) ${name}: tick ${read.tick}; the bowl ${read.bowlOffMm.toFixed(1)} mm from its place where "${read.bowlWhere}"; the hand holds ${String(read.handHolds)}; in the hand ${read.heldTicks} ticks; wrist (${read.wrist.map((v) => v.toFixed(3)).join(", ")})`);
  }
  writeFileSync(join(outDir, `${tier}${tag}.through.json`), JSON.stringify({ commit: fullCommit(), leaveMmATick: leaveMm, leaveTicks: after, tier, samples: info.samples, preset: PRESET, seed: SEED, format, scenes }, null, 1) + "\n");
  for (const l of consoleLines.filter((l) => /^(warning|error|pageerror)/.test(l)).slice(-8)) console.log("  page " + l);
} catch (e) {
  code = 1;
  console.error(`Through failed: ${e.message}`);
  for (const l of consoleLines.slice(-12)) console.error("  page " + l);
} finally {
  await close();
}
process.exit(code);
