#!/usr/bin/env node
// node pipeline/look/bench/hands_tools/watch_up.mjs --out <file.png> [--tier rough] [--preset hand.before-draw]
// The page's own code in live play (mouse hands): the watch brought up by the mouse hands' own key (W), one still from the
// eyes once the wrist stands still. Nothing of the page is changed, hidden or moved, and the pointer is never moved.
// Writes the PNG and its record (with both wrists' places in the room, metres).
import { execFileSync } from "node:child_process";
import { writeFileSync, mkdirSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { args, openPage, pngOf, record } from "../../../../tools/lib/page.mjs";
import { root } from "../../../../tools/lib/paths.mjs";
const a = args();
const out = resolve(a.flag("out", "out/work/watch_up/watch_up.png"));
const tier = a.flag("tier", "rough");
const preset = a.flag("preset", "hand.before-draw");
const dirty = execFileSync("git", ["status", "--porcelain"], { cwd: root, encoding: "utf8" }).trim();
const made = { ...record({}), commit: execFileSync("git", ["rev-parse", "HEAD"], { cwd: root, encoding: "utf8" }).trim() + (dirty ? "+changes" : "") };
mkdirSync(dirname(out), { recursive: true });
const { page, close } = await openPage({ width: 1360, height: 765, tier, query: { mode: "live", preset } });
let code = 0;
try {
  const raised = await page.evaluate(async () => {
    const v = window.vrPoker;
    await v.ready;
    v.sit();
    v.step(30);
    const took = v.mouse({ type: "key", code: "KeyW", down: true });
    v.step(1);
    v.mouse({ type: "key", code: "KeyW", down: false });
    let ticks = 1, last = null;
    for (; ticks < 360; ticks++) {
      const w = v.step(1);
      const p = w.hands.left.wrist.p;
      const still = last && Math.hypot(p[0] - last[0], p[1] - last[1], p[2] - last[2]) < 1e-6;
      last = [...p];
      if (w.ui.watchUp && still) break;
    }
    const w = v.state();
    return { took, ticks, tick: w.tick, watchUp: w.ui.watchUp, helpOpen: w.ui.helpOpen, leftWrist: w.hands.left.wrist.p, rightWrist: w.hands.right.wrist.p };
  });
  const eyes = await page.evaluate(() => window.vrPoker.still("eyes"));
  writeFileSync(out, pngOf(eyes));
  writeFileSync(out + ".record.json", JSON.stringify({ ...made, what: "the watch brought up by the W key in live play, one still from the eyes", tier, preset, format: "1360x765", raised }, null, 1));
  console.log(`watch up ${raised.watchUp} after ${raised.ticks} ticks, tier ${tier}, ${out}`);
} catch (e) { console.error(String(e).slice(0, 400)); code = 1; } finally { await close(); }
process.exit(code);
